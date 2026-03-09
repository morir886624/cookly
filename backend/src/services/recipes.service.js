import {
  findPublishedRecipes,
  findRecipesByStatus,
  findRecipeById,
  createRecipeReport,
  findReviewsByRecipeId,
  updateStatus,
  updateBadge,
  findRecipesByAuthor,
  createRecipe,
  updateRecipeById,
  findChildVersionByParentId,
  mergeChildVersionIntoParent,
  findRecipesByIds,
  setRecipeMarkedForDeletion,
  archiveRecipe,
} from '../repositories/recipes.repository.js';
import { findUserReviewForRecipe, createReview } from '../repositories/reviews.repository.js';
import { ConflictError, ForbiddenError, NotFoundError, ValidationError } from '../utils/errors.js';
import { getAuthorName } from '../utils/userDisplay.js';
import { createNotificationService } from '../services/notifications.service.js';
import { createNotification } from '../repositories/notifications.repository.js';
import { updateReportStatus } from '../repositories/reports.repository.js';
import cloudinary from '../config/cloudinary.js';

const mapRecipeForDetails = (recipe) => {
  const difficulty =
    recipe.review_count >= 30 ? recipe.average_difficulty : recipe.declared_difficulty;

  return {
    id: recipe.recipe_id,
    title: recipe.title,
    description: recipe.description,
    prepTime: recipe.preparation_time,
    cookTime: recipe.cooking_time,
    defaultServings: recipe.default_servings,
    photoUrl: recipe.photo_url,
    isOfficial: recipe.is_official,
    isSponsored: recipe.is_sponsored,
    status: recipe.status.label,
    statusId: recipe.status_id,
    difficulty,
    declaredDifficulty: recipe.declared_difficulty,
    averageQuality: recipe.average_quality,
    reviewCount: recipe.review_count,
    tagIds: recipe.recipe_tags.map((rt) => rt.tag_id),
    author: {
      id: recipe.users.user_id,
      pseudonyme: getAuthorName(recipe.users),
    },
    createdAt: recipe.created_at,
    steps: recipe.steps
      .slice()
      .sort((a, b) => a.step_order - b.step_order)
      .map((step) => ({
        stepId: step.step_id,
        order: step.step_order,
        description: step.description,
        photoUrl: step.photo_url,
      })),
    ingredients: recipe.recipe_ingredients.map((ri) => ({
      ingredientId: ri.ingredient_id,
      name: ri.ingredients.name,
      quantity: Number(ri.quantity),
      unit: ri.ingredient_units.units.label,
      unitId: ri.unit_id,
      categoryId: ri.ingredients.category_id,
    })),
  };
};

/**
 * Fetch all recipes and transform to API format
 * - Converts snake_case DB fields to camelCase
 * - Extracts tags from nested relation
 * - Calculates average ratings from reviews
 * - Transforms author object
 *
 */
const fetchPublishedRecipes = async () => {
  const recipes = await findPublishedRecipes();
  if (!recipes) {
    throw new NotFoundError('Aucune recette trouvée');
  }
  return recipes.map((recipe) => {
    const difficulty =
      recipe.review_count >= 30 ? recipe.average_difficulty : recipe.declared_difficulty;
    return {
      id: recipe.recipe_id,
      title: recipe.title,
      description: recipe.description,
      prepTime: recipe.preparation_time,
      cookTime: recipe.cooking_time,
      defaultServings: recipe.default_servings,
      photoUrl: recipe.photo_url,
      isOfficial: recipe.is_official,
      isSponsored: recipe.is_sponsored,
      difficulty,
      averageQuality: recipe.average_quality,
      reviewCount: recipe.review_count,
      tagIds: recipe.recipe_tags.map((rt) => rt.tag_id),
      author: {
        id: recipe.users.user_id,
        pseudonyme: getAuthorName(recipe.users),
      },
      createdAt: recipe.created_at,
    };
  });
};

const fetchRecipesByStatus = async (statuses) => {
  const recipes = await findRecipesByStatus(statuses);
  if (!recipes) {
    throw new NotFoundError('Aucune recette trouvée');
  }
  return recipes.map((recipe) => {
    const difficulty =
      recipe.review_count >= 30 ? recipe.average_difficulty : recipe.declared_difficulty;
    return {
      id: recipe.recipe_id,
      title: recipe.title,
      description: recipe.description,
      prepTime: recipe.preparation_time,
      cookTime: recipe.cooking_time,
      defaultServings: recipe.default_servings,
      photoUrl: recipe.photo_url,
      isOfficial: recipe.is_official,
      isSponsored: recipe.is_sponsored,
      status: recipe.status.label,
      difficulty,
      averageQuality: recipe.average_quality,
      reviewCount: recipe.review_count,
      tagIds: recipe.recipe_tags.map((rt) => rt.tag_id),
      author: {
        id: recipe.users.user_id,
        pseudonyme: getAuthorName(recipe.users),
      },
      createdAt: recipe.created_at,
    };
  });
};

const fetchRecipeById = async (recipeId) => {
  const recipe = await findRecipeById(recipeId);
  if (!recipe) {
    throw new NotFoundError("Cette recette n'existe pas");
  }
  return mapRecipeForDetails(recipe);
};

const fetchRecipeByIdForEdit = async (recipeId, user) => {
  const recipe = await findRecipeById(recipeId);
  if (!recipe) {
    throw new NotFoundError("Cette recette n'existe pas");
  }

  const isOwner = recipe.user_id === user.userId;
  if (!isOwner) {
    throw new ForbiddenError('Vous ne pouvez modifier que vos propres recettes');
  }
  const isPublishedParent = recipe.status?.label === 'published' && !recipe.parent_recipe_id;
  if (isPublishedParent) {
    const existingChild = await findChildVersionByParentId(recipe.recipe_id, user.userId);
    if (existingChild) {
      return {
        ...mapRecipeForDetails(existingChild),
        baseRecipeId: recipe.recipe_id,
        editRecipeId: existingChild.recipe_id,
      };
    }
  }

  return {
    ...mapRecipeForDetails(recipe),
    baseRecipeId: recipe.parent_recipe_id ?? recipe.recipe_id,
    editRecipeId: recipe.recipe_id,
  };
};

const updateRecipeStatus = async (recipeId, newStatusLabel) => {
  if (!newStatusLabel || typeof newStatusLabel !== 'string') {
    throw new ValidationError('Le status doit être fourni');
  }
  const currentRecipe = await findRecipeById(recipeId);
  if (!currentRecipe) {
    throw new NotFoundError("Cette recette n'existe pas");
  }

  if (newStatusLabel === 'published' && currentRecipe.parent_recipe_id) {
    const mergedRecipe = await mergeChildVersionIntoParent(
      currentRecipe.recipe_id,
      currentRecipe.parent_recipe_id
    );
    const mappedRecipe = mapRecipeForDetails(mergedRecipe);
    return {
      ...mappedRecipe,
      message: 'Version en attente fusionnée avec la recette publiée',
    };
  }

  if (newStatusLabel === 'hidden') {
    await createNotificationService({
      userId: currentRecipe.user_id,
      type: 'recipe_hidden',
      message: `Votre recette "${currentRecipe.title}" a été masquée après signalement.`,
      targetType: 'recipe',
      targetId: recipeId,
    });
  }

  const updateRecipe = await updateStatus(recipeId, newStatusLabel);

  return {
    id: currentRecipe.recipe_id,
    title: currentRecipe.title,
    description: currentRecipe.description,
    prepTime: currentRecipe.preparation_time,
    cookTime: currentRecipe.cooking_time,
    defaultServings: currentRecipe.default_servings,
    photoUrl: currentRecipe.photo_url,
    isOfficial: currentRecipe.is_official,
    isSponsored: currentRecipe.is_sponsored,
    status: updateRecipe.status.label,
    difficulty: currentRecipe.difficulty,
    averageQuality: currentRecipe.average_quality,
    reviewCount: currentRecipe.review_count,
    tagIds: currentRecipe.recipe_tags.map((rt) => rt.tag_id),
    author: {
      id: currentRecipe.users.user_id,
      pseudonyme: getAuthorName(currentRecipe.users),
    },
    createdAt: currentRecipe.created_at,
    steps: currentRecipe.steps,
    ingredients: currentRecipe.recipe_ingredients.map((ri) => ({
      id: ri.ingredient_id,
      name: ri.ingredients.name,
      quantity: ri.quantity,
      unit: ri.ingredient_units.units.label,
      categoryId: ri.ingredients.category_id,
    })),
  };
};

const submitRecipe = async (data) => {
  const {
    title,
    preparationTime,
    cookingTime,
    defaultServings,
    description,
    photoUrl,
    declaredDifficulty,
    user,
    statusId,
    tagIds,
    ingredients,
    steps,
  } = data;

  let isOfficial = false; // Les recettes soumises par les utilisateurs ne sont pas officielles
  const isNonNegativeNumber = (value) =>
    typeof value === 'number' && Number.isFinite(value) && value >= 0;
  const isPositiveNumber = (value) =>
    typeof value === 'number' && Number.isFinite(value) && value > 0;
  const preparationTimeNumber = Number(preparationTime);
  const cookingTimeNumber = Number(cookingTime);

  if (!title) {
    throw new ValidationError('Le titre est requis');
  }
  if (!isNonNegativeNumber(preparationTimeNumber)) {
    throw new ValidationError('La durée de préparation est requise');
  }
  if (!isNonNegativeNumber(cookingTimeNumber)) {
    throw new ValidationError('La durée de cuisson est requise');
  }
  if (!isPositiveNumber(defaultServings)) {
    throw new ValidationError('Le nombre de portions par défaut est requis');
  }
  if (!isPositiveNumber(declaredDifficulty)) {
    throw new ValidationError('La difficulté déclarée est requise');
  }
  if (!user || user.userId === undefined) {
    throw new ValidationError("L'auteur de la recette est requis");
  }

  const userRole = user.role ?? user.roles?.label;
  if (!userRole) {
    throw new ValidationError("Le rôle de l'auteur est requis");
  }

  if (userRole === 'admin') {
    isOfficial = true; // Les recettes d'admin sont officielles
  }

  if (!statusId || isNaN(statusId)) {
    throw new ValidationError("L'ID du status est requis");
  }
  if (!Array.isArray(tagIds) || tagIds.length === 0) {
    throw new ValidationError('Au moins un tag est requis');
  }
  if (!Array.isArray(ingredients) || ingredients.length === 0) {
    throw new ValidationError('La liste des ingrédients est requise');
  }
  for (const ingredient of ingredients) {
    if (!ingredient.name) {
      throw new ValidationError('Le nom de chaque ingrédient est requis');
    }
    if (!Number.isFinite(ingredient.ingredientId) || ingredient.ingredientId <= 0) {
      throw new ValidationError("L'ID de chaque ingrédient est requis");
    }
    if (!ingredient.quantity || isNaN(ingredient.quantity) || ingredient.quantity <= 0) {
      throw new ValidationError('La quantité de chaque ingrédient doit être un nombre positif');
    }
    if (!ingredient.unit) {
      throw new ValidationError("L'unité de chaque ingrédient est requise");
    }
    if (!Number.isFinite(ingredient.unitId) || ingredient.unitId <= 0) {
      throw new ValidationError("L'ID de l'unité est requis pour chaque ingrédient");
    }
  }
  if (!Array.isArray(steps) || steps.length === 0) {
    throw new ValidationError('La liste des étapes est requise');
  }
  for (const step of steps) {
    if (!step.description) {
      throw new ValidationError('La description de chaque étape est requise');
    }
  }

  const recipe = await createRecipe({
    title,
    preparationTime: preparationTimeNumber,
    cookingTime: cookingTimeNumber,
    defaultServings,
    description,
    photoUrl,
    declaredDifficulty,
    isOfficial,
    userId: user.userId,
    statusId,
    tagIds,
    ingredients,
    steps,
  });

  if (!recipe) {
    throw new Error('Erreur lors de la création de la recette');
  }

  if (userRole === 'admin') {
    await updateStatus(recipe.recipe_id, 'published');
    return {
      message: 'Recette publiée avec succès',
      recipeId: recipe.recipe_id,
    };
  }
  const messageByStatus = {
    1: 'Recette sauvegardée en brouillon',
    2: 'Recettte soumise avec succès, elle sera éxaminée prochainement',
  };
  return {
    message: messageByStatus[statusId] || 'Recette crée avec succès',
    recipeId: recipe.recipe_id,
  };
};

const editRecipe = async (recipeId, data) => {
  const currentRecipe = await findRecipeById(recipeId);
  if (!currentRecipe) {
    throw new NotFoundError("Cette recette n'existe pas");
  }

  const isOwner = currentRecipe.user_id === data.user.userId;
  if (!isOwner) {
    throw new ForbiddenError('Vous ne pouvez modifier que vos propres recettes');
  }

  const {
    title,
    preparationTime,
    cookingTime,
    defaultServings,
    description,
    photoUrl,
    declaredDifficulty,
    statusId,
    tagIds,
    ingredients,
    steps,
  } = data;

  // This is done via Zod

  // const isNonNegativeNumber = (value) =>
  //   typeof value === 'number' && Number.isFinite(value) && value >= 0;
  // const isPositiveNumber = (value) =>
  //   typeof value === 'number' && Number.isFinite(value) && value > 0;

  // if (!title) {
  //   throw new ValidationError('Le titre est requis');
  // }
  // if (!isNonNegativeNumber(preparationTimeNumber)) {
  //   throw new ValidationError('La durée de préparation est requise');
  // }
  // if (!isNonNegativeNumber(cookingTimeNumber)) {
  //   throw new ValidationError('La durée de cuisson est requise');
  // }
  // if (!isPositiveNumber(defaultServings)) {
  //   throw new ValidationError('Le nombre de portions par défaut est requis');
  // }
  // if (!isPositiveNumber(declaredDifficulty)) {
  //   throw new ValidationError('La difficulté déclarée est requise');
  // }
  // if (!statusId || isNaN(statusId)) {
  //   throw new ValidationError("L'ID du status est requis");
  // }
  // if (!Array.isArray(tagIds) || tagIds.length === 0) {
  //   throw new ValidationError('Au moins un tag est requis');
  // }
  // if (!Array.isArray(ingredients) || ingredients.length === 0) {
  //   throw new ValidationError('La liste des ingrédients est requise');
  // }
  // for (const ingredient of ingredients) {
  //   if (!ingredient.name) {
  //     throw new ValidationError('Le nom de chaque ingrédient est requis');
  //   }
  //   if (!Number.isFinite(ingredient.ingredientId) || ingredient.ingredientId <= 0) {
  //     throw new ValidationError("L'ID de chaque ingrédient est requis");
  //   }
  //   if (!ingredient.quantity || isNaN(ingredient.quantity) || ingredient.quantity <= 0) {
  //     throw new ValidationError('La quantité de chaque ingrédient doit être un nombre positif');
  //   }
  //   if (!ingredient.unit) {
  //     throw new ValidationError("L'unité de chaque ingrédient est requise");
  //   }
  //   if (!Number.isFinite(ingredient.unitId) || ingredient.unitId <= 0) {
  //     throw new ValidationError("L'ID de l'unité est requis pour chaque ingrédient");
  //   }
  // }
  // if (!Array.isArray(steps) || steps.length === 0) {
  //   throw new ValidationError('La liste des étapes est requise');
  // }
  // for (const step of steps) {
  //   if (!step.description) {
  //     throw new ValidationError('La description de chaque étape est requise');
  //   }
  // }

  const preparationTimeNumber = Number(preparationTime);
  const cookingTimeNumber = Number(cookingTime);
  const isPublishedParent =
    currentRecipe.status?.label === 'published' && !currentRecipe.parent_recipe_id;
  if (isPublishedParent) {
    const existingChild = await findChildVersionByParentId(
      currentRecipe.recipe_id,
      data.user.userId
    );

    if (existingChild) {
      const updatedChild = await updateRecipeById(existingChild.recipe_id, {
        title,
        preparationTime: preparationTimeNumber,
        cookingTime: cookingTimeNumber,
        defaultServings,
        description,
        photoUrl,
        declaredDifficulty,
        statusId,
        tagIds,
        ingredients,
        steps,
      });

      const messageByStatus = {
        1: 'Version brouillon mise à jour',
        2: 'Version en attente mise à jour',
      };

      return {
        message: messageByStatus[statusId] || 'Version recette mise à jour',
        recipeId: updatedChild.recipe_id,
        baseRecipeId: currentRecipe.recipe_id,
        status: updatedChild.status?.label,
      };
    }

    const createdChild = await createRecipe({
      title,
      preparationTime: preparationTimeNumber,
      cookingTime: cookingTimeNumber,
      defaultServings,
      description,
      photoUrl,
      declaredDifficulty,
      isOfficial: currentRecipe.is_official,
      userId: data.user.userId,
      statusId,
      tagIds,
      ingredients,
      steps,
      parentRecipeId: currentRecipe.recipe_id,
    });

    const messageByStatus = {
      1: 'Brouillon sauvegardé',
      2: 'Modification soumise à vérification, un administrateur traitera bientôt votre demande',
    };

    return {
      message: messageByStatus[statusId] || 'Version recette créée',
      recipeId: createdChild.recipe_id,
      baseRecipeId: currentRecipe.recipe_id,
      status: statusId === 1 ? 'draft' : 'pending',
    };
  }

  const updatedRecipe = await updateRecipeById(currentRecipe.recipe_id, {
    title,
    preparationTime: preparationTimeNumber,
    cookingTime: cookingTimeNumber,
    defaultServings,
    description,
    photoUrl,
    declaredDifficulty,
    statusId,
    tagIds,
    ingredients,
    steps,
  });

  const messageByStatus = {
    1: 'Brouillon mis à jour',
    2: 'Recette modifiée et soumise en validation',
  };

  return {
    message: messageByStatus[statusId] || 'Recette modifiée',
    recipeId: updatedRecipe.recipe_id,
    status: updatedRecipe.status?.label,
  };
};

const uploadRecipePhotoService = async (file) => {
  const uploadResult = await new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'cookly/recipes' },
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      }
    );
    stream.end(file.buffer);
  });
  return { photoUrl: uploadResult.secure_url };
};

/**
 * Fetch all reviews for a recipe
 * @param {number} recipeId - Recipe ID
 * @returns {Promise<object>} { reviews: array, total: number }
 */
const fetchReviewsByRecipeId = async (recipeId) => {
  const reviews = await findReviewsByRecipeId(recipeId);

  const transformed = reviews.map((review) => ({
    id: review.reviews_id,
    qualityRating: review.is_hidden || review.is_deleted ? null : review.quality_rating,
    perceivedDifficulty: review.is_hidden || review.is_deleted ? null : review.perceived_difficulty,
    comment: review.is_deleted
      ? '[Commentaire supprimé]'
      : review.is_hidden
        ? '[Commentaire masqué]'
        : review.comment_text,
    isHidden: review.is_hidden ?? false,
    isDeleted: review.is_deleted ?? false,
    isEdited: review.is_edited,
    author: {
      authorId: review.users.user_id,
      pseudonyme: getAuthorName(review.users),
    },
    createdAt: review.created_at,
    updatedAt: review.updated_at,
  }));

  return {
    reviews: transformed,
    total: reviews.length,
  };
};

const submitRecipeReport = async (recipeId, user, reason, details, authorId) => {
  const isModerator = user.role === 'moderator';
  const isAdmin = user.role === 'admin';

  const report = await createRecipeReport(recipeId, user.userId, reason, details, authorId);

  if (isModerator || isAdmin) {
    await updateStatus(recipeId, 'hidden');
    await setRecipeMarkedForDeletion(recipeId);
    const recipe = await findRecipeById(recipeId);
    await createNotification({
      userId: recipe.user_id,
      type: 'recipe_hidden',
      message: `Votre recette "${recipe.title}" a été masquée après signalement`,
      targetType: 'recipe',
      targetId: recipeId,
    });
    await updateReportStatus(report.report_id, 'recipe', {
      status: 'hidden',
      treatedBy: user.userId,
      resolution: 'hidden',
    });
  }

  return {
    reportId: report.report_id,
    message:
      isModerator || isAdmin
        ? 'Signalement envoyé et recette masquée'
        : 'Signalement envoyé avec succès',
  };
};

/**
 * Submit a review for a recipe
 *
 * @param {number} recipeId - Recipe ID
 * @param {number} userId - User ID (from auth token)
 * @param {number} qualityRating - Quality rating (1-5) or null
 * @param {number} perceivedDifficulty - Perceived difficulty (1-3) or null
 * @param {string} commentText - Comment text or null
 * @returns {Promise<object>} { reviewId, message }
 */
const submitReview = async (recipeId, userId, qualityRating, perceivedDifficulty, commentText) => {
  if (!qualityRating && !perceivedDifficulty && !commentText) {
    throw new ValidationError('Au moins un champ est requis');
  }

  const recipe = await findRecipeById(recipeId);
  if (!recipe) {
    throw new NotFoundError("Cette recette n'existe pas");
  }

  const existingReview = await findUserReviewForRecipe(userId, recipeId);
  if (existingReview) {
    throw new ConflictError('Vous avez déjà posté un avis sur cette recette');
  }

  const review = await createReview(
    recipeId,
    userId,
    qualityRating,
    perceivedDifficulty,
    commentText
  );
  return {
    reviewId: review.reviews_id,
    qualityRating: review.quality_rating,
    perceivedDifficulty: review.perceived_difficulty,
    comment: review.comment_text,
    createdAt: review.created_at,
    author: {
      id: review.users.user_id,
      pseudonyme: getAuthorName(review.users),
    },
    message: 'Avis créé avec succès',
  };
};

const VALID_BADGES = ['sponsored', 'official'];
const updateRecipeBadge = async (recipeId, badge) => {
  if (!VALID_BADGES.includes(badge)) {
    throw new ValidationError('Le badge doit être "sponsored" ou  "official"');
  }
  if (badge === 'official') {
    throw new ForbiddenError(
      "Le badge officiel est attribué automatiquement aux recettes d'administrateur"
    );
  }
  const recipe = await findRecipeById(recipeId);
  if (!recipe) {
    throw new NotFoundError('Recette introuvable');
  }

  const updated = await updateBadge(recipeId, { is_sponsored: !recipe.is_sponsored });
  return {
    id: recipe.recipe_id,
    title: recipe.title,
    isSponsored: updated.is_sponsored,
    isOfficial: updated.is_official,
  };
};

/**
 * Fetch all recipes created by the authenticated user
 * - Apply optional status filtering
 * - Enforce visibility rules:
 *   draft,pending ,published , hidden  : author only
 * @param {object} user - Authenticated user
 * @param {string} [statusQuery] - Optional comma-separated status filter (e.g., "draft,published")
 * @returns {Promise<Array>} Array of recipes
 */
const fetchMyRecipes = async (user, statusQuery) => {
  if (!user) throw new ForbiddenError('Authentication required');

  // Step 1: parse query param
  let statuses = ['draft', 'pending', 'published', 'hidden'];
  if (statusQuery) {
    statuses = statusQuery.split(',').map((s) => s.trim().toLowerCase());
    const invalidStatuses = statuses.filter(
      (s) => !['draft', 'pending', 'published', 'hidden'].includes(s)
    );
    if (invalidStatuses.length > 0) {
      throw new ValidationError(
        `Invalid status values: ${invalidStatuses.join(', ')}. Allowed: draft, pending, published, hidden`
      );
    }
  }

  // Step 2: fetch all recipes by author with optional status filter
  const recipes = await findRecipesByAuthor(user.userId, statuses);

  // Step 3: transform to API format
  return recipes.map((recipe) => {
    const difficulty =
      recipe.review_count >= 30 ? recipe.average_difficulty : recipe.declared_difficulty;

    return {
      id: recipe.recipe_id,
      title: recipe.title,
      description: recipe.description,
      prepTime: recipe.preparation_time,
      cookTime: recipe.cooking_time,
      defaultServings: recipe.default_servings,
      photoUrl: recipe.photo_url,
      isOfficial: recipe.is_official,
      isSponsored: recipe.is_sponsored,
      status: recipe.status.label,
      statusId: recipe.status.status_id,
      parentRecipeId: recipe.parent_recipe_id,
      isPendingVersion: Boolean(recipe.parent_recipe_id && recipe.status.label === 'pending'),
      difficulty,
      tagIds: recipe.recipe_tags?.map((rt) => rt.tag_id) || [],
      averageQuality: recipe.average_quality,
      reviewCount: recipe.review_count,
      author: {
        id: recipe.users.user_id,
        pseudonyme: getAuthorName(recipe.users),
      },
      createdAt: recipe.created_at,
      updatedAt: recipe.updated_at,
    };
  });
};

const softDeleteRecipeService = async (recipeId, requestingUser) => {
  const recipe = await findRecipeById(recipeId);
  if (!recipe) throw new NotFoundError('Recette introuvable');
  const isOwner = recipe.user_id === requestingUser.userId;
  const isAdmin = requestingUser.role === 'admin';
  if (!isOwner && !isAdmin) throw new ForbiddenError('Accès refusé');

  await archiveRecipe(recipeId);
};

// Used to check shoppin-lists integrity
const validateRecipeRefs = async (refs) => {
  const recipeIds = refs.map((r) => r.recipeId);
  const foundRecipes = await findRecipesByIds(recipeIds);

  const recipeMap = new Map(foundRecipes.map((r) => [r.recipe_id, r]));

  const result = { valid: [], deleted: [], modified: [] };

  for (const ref of refs) {
    const recipe = recipeMap.get(ref.recipeId);
    if (!recipe || recipe.deleted_at) {
      result.deleted.push(ref.recipeId);
    } else if (recipe.updated_at > new Date(ref.snapshotUpdatedAt)) {
      result.modified.push(ref.recipeId);
    } else {
      result.valid.push(ref.recipeId);
    }
  }

  return result;
};

// // Imagine refs (what the frontend sends) looks like this:
// const refs = [
//   { recipeId: 7, snapshotUpdatedAt: '2026-01-10' },
//   { recipeId: 12, snapshotUpdatedAt: '2026-01-10' },
//   { recipeId: 99, snapshotUpdatedAt: '2026-01-10' },
// ];

// // And foundRecipes (what the DB returns) looks like this:
// const foundRecipes = [
//   { recipe_id: 7,  deleted_at: null, updated_at: new Date('2026-01-01') },
//   { recipe_id: 12, deleted_at: null, updated_at: new Date('2026-03-01') },
//   // recipe 99 is missing — deleted from DB
// ];

// // WITHOUT a Map, to check if recipe 7 is in foundRecipes you'd do:
// foundRecipes.find((r) => r.recipe_id === 7) // scans the whole array every time
// // For 3 refs × 3 items = 9 comparisons. For 20 refs × 20 items = 400 comparisons.

// // WITH a Map, you build a lookup table once:
// const recipeMap = new Map(foundRecipes.map((r) => [r.recipe_id, r]));
// // recipeMap now looks like a dictionary:
// // {
// //   7  → { recipe_id: 7,  deleted_at: null, updated_at: Jan 1  }
// //   12 → { recipe_id: 12, deleted_at: null, updated_at: Mar 1  }
// // }
// // recipe 99 is simply absent from the map

// // Then for each ref, lookup is instant — no scanning:
// recipeMap.get(7)   // → { recipe_id: 7, deleted_at: null, ... }  → valid
// recipeMap.get(12)  // → { recipe_id: 12, deleted_at: null, ... } → modified (Mar 1 > Jan 10)
// recipeMap.get(99)  // → undefined (not in map)                   → deleted

// The key insight: Map.get() is always one operation regardless of size. array.find() scans from the start every time. For a shopping list with 15 recipes,
// it's not dramatic — but it's also a better habit that scales.

export {
  fetchPublishedRecipes,
  fetchRecipesByStatus,
  fetchRecipeById,
  fetchReviewsByRecipeId,
  submitRecipeReport,
  uploadRecipePhotoService,
  updateRecipeStatus,
  submitReview,
  updateRecipeBadge,
  fetchMyRecipes,
  fetchRecipeByIdForEdit,
  submitRecipe,
  editRecipe,
  softDeleteRecipeService,
  validateRecipeRefs,
};
