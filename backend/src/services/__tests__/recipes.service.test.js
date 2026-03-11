import {
  fetchPublishedRecipes,
  fetchRecipesByStatus,
  fetchRecipeById,
  fetchRecipeByIdForEdit,
  fetchReviewsByRecipeId,
  submitRecipeReport,
  submitReview,
  updateRecipeStatus,
  updateRecipeBadge,
  fetchMyRecipes,
  softDeleteRecipeService,
  validateRecipeRefs,
  submitRecipe,
  editRecipe,
  uploadRecipePhotoService,
} from '../recipes.service.js';
import {
  findPublishedRecipes,
  findRecipesByStatus,
  findRecipeById,
  findRecipesByIds,
  createRecipeReport,
  findReviewsByRecipeId,
  updateStatus,
  updateBadge,
  findRecipesByAuthor,
  createRecipe,
  updateRecipeById,
  findChildVersionByParentId,
  mergeChildVersionIntoParent,
  setRecipeMarkedForDeletion,
  archiveRecipe,
} from '../../repositories/recipes.repository.js';
import { findUserReviewForRecipe, createReview } from '../../repositories/reviews.repository.js';
import { createNotification } from '../../repositories/notifications.repository.js';
import { updateReportStatus } from '../../repositories/reports.repository.js';
import { createNotificationService } from '../notifications.service.js';
import { ValidationError, NotFoundError, ForbiddenError, ConflictError } from '../../utils/errors.js';

jest.mock('../../repositories/recipes.repository.js');
jest.mock('../../repositories/reviews.repository.js');
jest.mock('../../repositories/notifications.repository.js');
jest.mock('../../repositories/reports.repository.js');
jest.mock('../notifications.service.js');
jest.mock('../../utils/userDisplay.js', () => ({
  getAuthorName: jest.fn((user) => user.pseudonyme),
}));
jest.mock('../../config/cloudinary.js', () => ({
  __esModule: true,
  default: { uploader: { upload_stream: jest.fn() } },
}));

// Minimal recipe shape returned by repository
const mockRecipe = {
  recipe_id: 3,
  user_id: 5,
  title: 'Couscous',
  description: 'Délicieux couscous',
  preparation_time: 20,
  cooking_time: 40,
  default_servings: 4,
  photo_url: null,
  is_official: false,
  is_sponsored: false,
  declared_difficulty: 3,
  average_difficulty: null,
  average_quality: null,
  review_count: 0,
  status: { label: 'published', status_id: 3 },
  status_id: 3,
  parent_recipe_id: null,
  deleted_at: null,
  created_at: new Date('2026-01-01'),
  updated_at: new Date('2026-01-01'),
  users: { user_id: 5, pseudonyme: 'ChefMarie', anonymized: false },
  recipe_tags: [{ tag_id: 1 }, { tag_id: 2 }],
  steps: [{ step_id: 1, step_order: 1, description: 'Étape 1', photo_url: null }],
  recipe_ingredients: [
    {
      ingredient_id: 1,
      ingredients: { name: 'Semoule', category_id: 1 },
      quantity: 500,
      unit_id: 1,
      ingredient_units: { units: { label: 'g' } },
    },
  ],
};

/* ---------------------- fetchPublishedRecipes ---------------------- */

describe('recipes.service - fetchPublishedRecipes', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws NotFoundError when repository returns null', async () => {
    findPublishedRecipes.mockResolvedValue(null);
    await expect(fetchPublishedRecipes()).rejects.toThrow(NotFoundError);
  });

  it('returns mapped recipes with difficulty and tagIds', async () => {
    findPublishedRecipes.mockResolvedValue([mockRecipe]);

    const result = await fetchPublishedRecipes();

    expect(result[0].id).toBe(3);
    expect(result[0].title).toBe('Couscous');
    expect(result[0].prepTime).toBe(20);
    expect(result[0].cookTime).toBe(40);
    expect(result[0].tagIds).toEqual([1, 2]);
    expect(result[0].author.pseudonyme).toBe('ChefMarie');
  });

  it('uses average_difficulty when review_count >= 30', async () => {
    findPublishedRecipes.mockResolvedValue([
      { ...mockRecipe, review_count: 30, average_difficulty: 4, declared_difficulty: 2 },
    ]);

    const [recipe] = await fetchPublishedRecipes();
    expect(recipe.difficulty).toBe(4);
  });

  it('uses declared_difficulty when review_count < 30', async () => {
    findPublishedRecipes.mockResolvedValue([
      { ...mockRecipe, review_count: 5, average_difficulty: 4, declared_difficulty: 2 },
    ]);

    const [recipe] = await fetchPublishedRecipes();
    expect(recipe.difficulty).toBe(2);
  });
});

/* ---------------------- fetchRecipesByStatus ---------------------- */

describe('recipes.service - fetchRecipesByStatus', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws NotFoundError when repository returns null', async () => {
    findRecipesByStatus.mockResolvedValue(null);
    await expect(fetchRecipesByStatus(['pending'])).rejects.toThrow(NotFoundError);
  });

  it('returns mapped recipes with status field', async () => {
    findRecipesByStatus.mockResolvedValue([{ ...mockRecipe, status: { label: 'pending' } }]);

    const [result] = await fetchRecipesByStatus(['pending']);
    expect(result.status).toBe('pending');
    expect(result.id).toBe(3);
  });
});

/* ---------------------- fetchRecipeById ---------------------- */

describe('recipes.service - fetchRecipeById', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws NotFoundError when recipe does not exist', async () => {
    findRecipeById.mockResolvedValue(null);
    await expect(fetchRecipeById(99)).rejects.toThrow(NotFoundError);
  });

  it('returns full recipe details with steps and ingredients', async () => {
    findRecipeById.mockResolvedValue(mockRecipe);

    const result = await fetchRecipeById(3);

    expect(result.id).toBe(3);
    expect(result.steps).toHaveLength(1);
    expect(result.steps[0].order).toBe(1);
    expect(result.ingredients[0].ingredientId).toBe(1);
    expect(result.ingredients[0].unit).toBe('g');
    expect(result.ingredients[0].quantity).toBe(500);
  });

  it('sorts steps by step_order', async () => {
    findRecipeById.mockResolvedValue({
      ...mockRecipe,
      steps: [
        { step_id: 2, step_order: 2, description: 'Étape 2', photo_url: null },
        { step_id: 1, step_order: 1, description: 'Étape 1', photo_url: null },
      ],
    });

    const result = await fetchRecipeById(3);
    expect(result.steps[0].order).toBe(1);
    expect(result.steps[1].order).toBe(2);
  });
});

/* ---------------------- fetchReviewsByRecipeId ---------------------- */

describe('recipes.service - fetchReviewsByRecipeId', () => {
  beforeEach(() => jest.clearAllMocks());

  const mockReview = {
    reviews_id: 9,
    quality_rating: 4,
    perceived_difficulty: 3,
    comment_text: 'Super recette',
    is_hidden: false,
    is_deleted: false,
    is_edited: false,
    created_at: new Date('2026-01-01'),
    updated_at: new Date('2026-01-01'),
    users: { user_id: 4, pseudonyme: 'ChefMarie', anonymized: false },
  };

  it('returns reviews with total count', async () => {
    findReviewsByRecipeId.mockResolvedValue([mockReview]);

    const result = await fetchReviewsByRecipeId(3);

    expect(result.total).toBe(1);
    expect(result.reviews[0].id).toBe(9);
    expect(result.reviews[0].comment).toBe('Super recette');
    expect(result.reviews[0].qualityRating).toBe(4);
  });

  it('obfuscates content for hidden reviews', async () => {
    findReviewsByRecipeId.mockResolvedValue([{ ...mockReview, is_hidden: true }]);

    const [review] = (await fetchReviewsByRecipeId(3)).reviews;

    expect(review.comment).toBe('[Commentaire masqué]');
    expect(review.qualityRating).toBeNull();
    expect(review.perceivedDifficulty).toBeNull();
    expect(review.isHidden).toBe(true);
  });

  it('obfuscates content for deleted reviews', async () => {
    findReviewsByRecipeId.mockResolvedValue([{ ...mockReview, is_deleted: true }]);

    const [review] = (await fetchReviewsByRecipeId(3)).reviews;

    expect(review.comment).toBe('[Commentaire supprimé]');
    expect(review.qualityRating).toBeNull();
    expect(review.isDeleted).toBe(true);
  });

  it('preserves createdAt as Date (snakeToCamel regression)', async () => {
    findReviewsByRecipeId.mockResolvedValue([mockReview]);

    const [review] = (await fetchReviewsByRecipeId(3)).reviews;
    expect(review.createdAt).toBeInstanceOf(Date);
    expect(review.updatedAt).toBeInstanceOf(Date);
  });
});

/* ---------------------- submitRecipeReport ---------------------- */

describe('recipes.service - submitRecipeReport', () => {
  beforeEach(() => jest.clearAllMocks());

  it('regular user: creates report without hiding recipe', async () => {
    createRecipeReport.mockResolvedValue({ report_id: 10 });

    const result = await submitRecipeReport(3, { userId: 7, role: 'user' }, 'Contenu inapproprié', '', 5);

    expect(createRecipeReport).toHaveBeenCalled();
    expect(updateStatus).not.toHaveBeenCalled();
    expect(result.reportId).toBe(10);
  });

  it('moderator: hides recipe + creates notification + updates report status', async () => {
    createRecipeReport.mockResolvedValue({ report_id: 10 });
    findRecipeById.mockResolvedValue(mockRecipe);
    updateStatus.mockResolvedValue({});
    setRecipeMarkedForDeletion.mockResolvedValue({});
    createNotification.mockResolvedValue({});
    updateReportStatus.mockResolvedValue({});

    const result = await submitRecipeReport(3, { userId: 2, role: 'moderator' }, 'Spam', '', 5);

    expect(updateStatus).toHaveBeenCalledWith(3, 'hidden');
    expect(setRecipeMarkedForDeletion).toHaveBeenCalledWith(3);
    expect(createNotification).toHaveBeenCalledWith(expect.objectContaining({ type: 'recipe_hidden' }));
    expect(updateReportStatus).toHaveBeenCalledWith(10, 'recipe', expect.objectContaining({ status: 'hidden', treatedBy: 2 }));
    expect(result.reportId).toBe(10);
  });
});

/* ---------------------- submitReview ---------------------- */

describe('recipes.service - submitReview', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws ValidationError when no rating or comment provided', async () => {
    await expect(submitReview(3, 1, null, null, null)).rejects.toThrow(ValidationError);
  });

  it('throws NotFoundError when recipe does not exist', async () => {
    findRecipeById.mockResolvedValue(null);
    await expect(submitReview(99, 1, 4, 3, 'Super')).rejects.toThrow(NotFoundError);
  });

  it('throws ConflictError when user already reviewed the recipe', async () => {
    findRecipeById.mockResolvedValue(mockRecipe);
    findUserReviewForRecipe.mockResolvedValue({ reviews_id: 5 });
    await expect(submitReview(3, 1, 4, 3, 'Super')).rejects.toThrow(ConflictError);
  });

  it('creates review and returns mapped result', async () => {
    findRecipeById.mockResolvedValue(mockRecipe);
    findUserReviewForRecipe.mockResolvedValue(null);
    createReview.mockResolvedValue({
      reviews_id: 20,
      quality_rating: 4,
      perceived_difficulty: 3,
      comment_text: 'Super',
      created_at: new Date('2026-01-01'),
      users: { user_id: 1, pseudonyme: 'TestUser', anonymized: false },
    });

    const result = await submitReview(3, 1, 4, 3, 'Super');

    expect(result.reviewId).toBe(20);
    expect(result.qualityRating).toBe(4);
    expect(result.message).toBeDefined();
  });
});

/* ---------------------- updateRecipeBadge ---------------------- */

describe('recipes.service - updateRecipeBadge', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws ValidationError for invalid badge', async () => {
    await expect(updateRecipeBadge(3, 'invalid')).rejects.toThrow(ValidationError);
  });

  it('throws ForbiddenError for "official" badge (auto-assigned only)', async () => {
    await expect(updateRecipeBadge(3, 'official')).rejects.toThrow(ForbiddenError);
  });

  it('throws NotFoundError when recipe does not exist', async () => {
    findRecipeById.mockResolvedValue(null);
    await expect(updateRecipeBadge(99, 'sponsored')).rejects.toThrow(NotFoundError);
  });

  it('toggles isSponsored and returns updated recipe', async () => {
    findRecipeById.mockResolvedValue({ ...mockRecipe, is_sponsored: false });
    updateBadge.mockResolvedValue({ is_sponsored: true, is_official: false });

    const result = await updateRecipeBadge(3, 'sponsored');

    expect(updateBadge).toHaveBeenCalledWith(3, { is_sponsored: true });
    expect(result.isSponsored).toBe(true);
  });
});

/* ---------------------- fetchMyRecipes ---------------------- */

describe('recipes.service - fetchMyRecipes', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws ForbiddenError when user is null', async () => {
    await expect(fetchMyRecipes(null)).rejects.toThrow(ForbiddenError);
  });

  it('throws ValidationError for invalid status filter', async () => {
    await expect(fetchMyRecipes({ userId: 1 }, 'invalid,draft')).rejects.toThrow(ValidationError);
  });

  it('fetches all statuses when no filter provided', async () => {
    findRecipesByAuthor.mockResolvedValue([]);

    await fetchMyRecipes({ userId: 1, role: 'user' });

    expect(findRecipesByAuthor).toHaveBeenCalledWith(
      1,
      expect.arrayContaining(['draft', 'pending', 'published', 'hidden'])
    );
  });

  it('maps recipes with status and parentRecipeId', async () => {
    findRecipesByAuthor.mockResolvedValue([
      {
        ...mockRecipe,
        status: { label: 'draft', status_id: 1 },
        parent_recipe_id: null,
      },
    ]);

    const [result] = await fetchMyRecipes({ userId: 5, role: 'user' });

    expect(result.id).toBe(3);
    expect(result.status).toBe('draft');
    expect(result.isPendingVersion).toBe(false);
  });
});

/* ---------------------- updateRecipeStatus ---------------------- */

describe('recipes.service - updateRecipeStatus', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws ValidationError when newStatusLabel is missing', async () => {
    await expect(updateRecipeStatus(3, '')).rejects.toThrow(ValidationError);
  });

  it('throws NotFoundError when recipe does not exist', async () => {
    findRecipeById.mockResolvedValue(null);
    await expect(updateRecipeStatus(99, 'hidden')).rejects.toThrow(NotFoundError);
  });

  it('creates notification when hiding a recipe', async () => {
    findRecipeById.mockResolvedValue(mockRecipe);
    updateStatus.mockResolvedValue({ ...mockRecipe, status: { label: 'hidden' } });
    createNotificationService.mockResolvedValue({});

    await updateRecipeStatus(3, 'hidden');

    expect(createNotificationService).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'recipe_hidden', userId: 5 })
    );
  });

  it('does NOT create notification for non-hidden status changes', async () => {
    findRecipeById.mockResolvedValue(mockRecipe);
    updateStatus.mockResolvedValue({ ...mockRecipe, status: { label: 'published' } });

    await updateRecipeStatus(3, 'published');

    expect(createNotificationService).not.toHaveBeenCalled();
  });
});

/* ---------------------- fetchRecipeByIdForEdit ---------------------- */

describe('recipes.service - fetchRecipeByIdForEdit', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws NotFoundError when recipe does not exist', async () => {
    findRecipeById.mockResolvedValue(null);
    await expect(fetchRecipeByIdForEdit(99, { userId: 5 })).rejects.toThrow(NotFoundError);
  });

  it('throws ForbiddenError when user is not the owner', async () => {
    findRecipeById.mockResolvedValue(mockRecipe); // user_id: 5
    await expect(fetchRecipeByIdForEdit(3, { userId: 99 })).rejects.toThrow(ForbiddenError);
  });

  it('returns child version when published parent has an existing draft child', async () => {
    const childRecipe = { ...mockRecipe, recipe_id: 10, parent_recipe_id: 3, status: { label: 'draft' } };
    findRecipeById.mockResolvedValue(mockRecipe); // published, no parent
    findChildVersionByParentId.mockResolvedValue(childRecipe);

    const result = await fetchRecipeByIdForEdit(3, { userId: 5 });

    expect(result.editRecipeId).toBe(10);
    expect(result.baseRecipeId).toBe(3);
  });

  it('returns base recipe directly when not a published parent', async () => {
    const draftRecipe = { ...mockRecipe, status: { label: 'draft' } };
    findRecipeById.mockResolvedValue(draftRecipe);

    const result = await fetchRecipeByIdForEdit(3, { userId: 5 });

    expect(result.editRecipeId).toBe(3);
    expect(result.baseRecipeId).toBe(3);
  });
});

/* ---------------------- submitRecipe ---------------------- */

describe('recipes.service - submitRecipe', () => {
  beforeEach(() => jest.clearAllMocks());

  const validData = {
    title: 'Couscous',
    preparationTime: 20,
    cookingTime: 40,
    defaultServings: 4,
    description: 'Délicieux',
    photoUrl: null,
    declaredDifficulty: 3,
    user: { userId: 5, role: 'user' },
    statusId: 2,
    tagIds: [1, 2],
    ingredients: [{ name: 'Semoule', ingredientId: 1, quantity: 500, unit: 'g', unitId: 1 }],
    steps: [{ description: 'Mélanger' }],
  };

  it('throws ValidationError when title is missing', async () => {
    await expect(submitRecipe({ ...validData, title: '' })).rejects.toThrow(ValidationError);
  });

  it('throws ValidationError when preparationTime is invalid', async () => {
    await expect(submitRecipe({ ...validData, preparationTime: -1 })).rejects.toThrow(ValidationError);
  });

  it('throws ValidationError when cookingTime is invalid', async () => {
    await expect(submitRecipe({ ...validData, cookingTime: 'abc' })).rejects.toThrow(ValidationError);
  });

  it('throws ValidationError when defaultServings is 0', async () => {
    await expect(submitRecipe({ ...validData, defaultServings: 0 })).rejects.toThrow(ValidationError);
  });

  it('throws ValidationError when declaredDifficulty is missing', async () => {
    await expect(submitRecipe({ ...validData, declaredDifficulty: 0 })).rejects.toThrow(ValidationError);
  });

  it('throws ValidationError when user is missing', async () => {
    await expect(submitRecipe({ ...validData, user: null })).rejects.toThrow(ValidationError);
  });

  it('throws ValidationError when statusId is missing', async () => {
    await expect(submitRecipe({ ...validData, statusId: null })).rejects.toThrow(ValidationError);
  });

  it('throws ValidationError when tagIds is empty', async () => {
    await expect(submitRecipe({ ...validData, tagIds: [] })).rejects.toThrow(ValidationError);
  });

  it('throws ValidationError when ingredients list is empty', async () => {
    await expect(submitRecipe({ ...validData, ingredients: [] })).rejects.toThrow(ValidationError);
  });

  it('throws ValidationError when ingredient is missing a name', async () => {
    await expect(
      submitRecipe({ ...validData, ingredients: [{ name: '', ingredientId: 1, quantity: 500, unit: 'g', unitId: 1 }] })
    ).rejects.toThrow(ValidationError);
  });

  it('throws ValidationError when ingredient has invalid ingredientId', async () => {
    await expect(
      submitRecipe({ ...validData, ingredients: [{ name: 'Semoule', ingredientId: 0, quantity: 500, unit: 'g', unitId: 1 }] })
    ).rejects.toThrow(ValidationError);
  });

  it('throws ValidationError when ingredient has invalid quantity', async () => {
    await expect(
      submitRecipe({ ...validData, ingredients: [{ name: 'Semoule', ingredientId: 1, quantity: -1, unit: 'g', unitId: 1 }] })
    ).rejects.toThrow(ValidationError);
  });

  it('throws ValidationError when an ingredient is missing a unit', async () => {
    await expect(
      submitRecipe({ ...validData, ingredients: [{ name: 'Semoule', ingredientId: 1, quantity: 500, unit: '', unitId: 1 }] })
    ).rejects.toThrow(ValidationError);
  });

  it('throws ValidationError when ingredient unitId is invalid', async () => {
    await expect(
      submitRecipe({ ...validData, ingredients: [{ name: 'Semoule', ingredientId: 1, quantity: 500, unit: 'g', unitId: 0 }] })
    ).rejects.toThrow(ValidationError);
  });

  it('throws ValidationError when steps list is empty', async () => {
    await expect(submitRecipe({ ...validData, steps: [] })).rejects.toThrow(ValidationError);
  });

  it('throws ValidationError when a step has no description', async () => {
    await expect(submitRecipe({ ...validData, steps: [{ description: '' }] })).rejects.toThrow(ValidationError);
  });

  it('creates recipe and returns draft message for user', async () => {
    createRecipe.mockResolvedValue({ recipe_id: 7 });

    const result = await submitRecipe({ ...validData, statusId: 1 });

    expect(createRecipe).toHaveBeenCalled();
    expect(result.recipeId).toBe(7);
    expect(result.message).toMatch(/brouillon/i);
  });

  it('auto-publishes and marks isOfficial for admin', async () => {
    createRecipe.mockResolvedValue({ recipe_id: 8 });
    updateStatus.mockResolvedValue({});

    const result = await submitRecipe({ ...validData, user: { userId: 1, role: 'admin' } });

    expect(updateStatus).toHaveBeenCalledWith(8, 'published');
    expect(result.recipeId).toBe(8);
  });
});

/* ---------------------- editRecipe ---------------------- */

describe('recipes.service - editRecipe', () => {
  beforeEach(() => jest.clearAllMocks());

  const editData = {
    title: 'Couscous modifié',
    preparationTime: 25,
    cookingTime: 40,
    defaultServings: 4,
    description: 'Délicieux',
    photoUrl: null,
    declaredDifficulty: 3,
    user: { userId: 5, role: 'user' },
    statusId: 2,
    tagIds: [1],
    ingredients: [{ name: 'Semoule', ingredientId: 1, quantity: 500, unit: 'g', unitId: 1 }],
    steps: [{ description: 'Mélanger' }],
  };

  it('throws NotFoundError when recipe does not exist', async () => {
    findRecipeById.mockResolvedValue(null);
    await expect(editRecipe(99, editData)).rejects.toThrow(NotFoundError);
  });

  it('throws ForbiddenError when user is not the owner', async () => {
    findRecipeById.mockResolvedValue(mockRecipe); // user_id: 5
    await expect(editRecipe(3, { ...editData, user: { userId: 99, role: 'user' } })).rejects.toThrow(ForbiddenError);
  });

  it('published parent + existing child: updates the child version', async () => {
    findRecipeById.mockResolvedValue(mockRecipe); // published, no parent
    const existingChild = { recipe_id: 10, status: { label: 'draft' } };
    findChildVersionByParentId.mockResolvedValue(existingChild);
    updateRecipeById.mockResolvedValue({ recipe_id: 10, status: { label: 'draft' } });

    const result = await editRecipe(3, editData);

    expect(updateRecipeById).toHaveBeenCalledWith(10, expect.any(Object));
    expect(result.recipeId).toBe(10);
    expect(result.baseRecipeId).toBe(3);
  });

  it('published parent + no child: creates a new child version', async () => {
    findRecipeById.mockResolvedValue(mockRecipe); // published, no parent
    findChildVersionByParentId.mockResolvedValue(null);
    createRecipe.mockResolvedValue({ recipe_id: 11 });

    const result = await editRecipe(3, editData);

    expect(createRecipe).toHaveBeenCalledWith(expect.objectContaining({ parentRecipeId: 3 }));
    expect(result.recipeId).toBe(11);
    expect(result.baseRecipeId).toBe(3);
  });

  it('non-published recipe: updates directly', async () => {
    const draftRecipe = { ...mockRecipe, status: { label: 'draft' } };
    findRecipeById.mockResolvedValue(draftRecipe);
    updateRecipeById.mockResolvedValue({ recipe_id: 3, status: { label: 'pending' } });

    const result = await editRecipe(3, editData);

    expect(updateRecipeById).toHaveBeenCalledWith(3, expect.any(Object));
    expect(result.recipeId).toBe(3);
  });
});

/* ---------------------- updateRecipeStatus — merge path ---------------------- */

describe('recipes.service - updateRecipeStatus (merge path)', () => {
  beforeEach(() => jest.clearAllMocks());

  it('merges child into parent when publishing a recipe with a parent_recipe_id', async () => {
    const childRecipe = { ...mockRecipe, recipe_id: 10, parent_recipe_id: 3 };
    findRecipeById.mockResolvedValue(childRecipe);
    mergeChildVersionIntoParent.mockResolvedValue(mockRecipe);

    const result = await updateRecipeStatus(10, 'published');

    expect(mergeChildVersionIntoParent).toHaveBeenCalledWith(10, 3);
    expect(result.message).toMatch(/fusionn/i);
  });
});

/* ---------------------- uploadRecipePhotoService ---------------------- */

describe('recipes.service - uploadRecipePhotoService', () => {
  beforeEach(() => jest.clearAllMocks());

  it('uploads to cloudinary and returns photoUrl', async () => {
    const { default: cloudinary } = await import('../../config/cloudinary.js');
    cloudinary.uploader.upload_stream.mockImplementation((options, callback) => {
      callback(null, { secure_url: 'https://res.cloudinary.com/recipe.jpg' });
      return { end: jest.fn() };
    });

    const result = await uploadRecipePhotoService({ buffer: Buffer.from('fake-image') });

    expect(result.photoUrl).toBe('https://res.cloudinary.com/recipe.jpg');
  });
});

/* ---------------------- softDeleteRecipeService ---------------------- */

describe('recipes.service - softDeleteRecipeService', () => {
  beforeEach(() => jest.clearAllMocks());

  it('calls archiveRecipe when recipe exists and user is owner', async () => {
    findRecipeById.mockResolvedValue({ recipe_id: 1, user_id: 5 });
    archiveRecipe.mockResolvedValue({});

    await softDeleteRecipeService(1, { userId: 5, role: 'user' });
    expect(archiveRecipe).toHaveBeenCalledWith(1);
  });

  it('throws NotFoundError when recipe does not exist', async () => {
    findRecipeById.mockResolvedValue(null);
    await expect(softDeleteRecipeService(1)).rejects.toThrow(NotFoundError);
  });

  it('throws ForbiddenError when user is not owner and not admin', async () => {
    findRecipeById.mockResolvedValue({ recipe_id: 1, user_id: 5 });
    await expect(softDeleteRecipeService(1, { userId: 99, role: 'user' })).rejects.toThrow(ForbiddenError);
  });

  it('allows admin to delete any recipe', async () => {
    findRecipeById.mockResolvedValue({ recipe_id: 1, user_id: 5 });
    archiveRecipe.mockResolvedValue({});

    await softDeleteRecipeService(1, { userId: 99, role: 'admin' });
    expect(archiveRecipe).toHaveBeenCalledWith(1);
  });
});

/* ---------------------- validateRecipeRefs ---------------------- */

describe('recipes.service - validateRecipeRefs', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns all valid when no recipes are deleted or modified', async () => {
    findRecipesByIds.mockResolvedValue([
      { recipe_id: 1, deleted_at: null, updated_at: new Date('2026-01-01') },
      { recipe_id: 2, deleted_at: null, updated_at: new Date('2026-01-01') },
    ]);

    const result = await validateRecipeRefs([
      { recipeId: 1, snapshotUpdatedAt: '2026-02-01' },
      { recipeId: 2, snapshotUpdatedAt: '2026-02-01' },
    ]);

    expect(result).toEqual({ valid: [1, 2], deleted: [], modified: [] });
  });

  it('returns deleted when recipe has deleted_at set', async () => {
    findRecipesByIds.mockResolvedValue([
      { recipe_id: 1, deleted_at: new Date('2026-02-01'), updated_at: new Date('2026-01-01') },
    ]);

    const result = await validateRecipeRefs([{ recipeId: 1, snapshotUpdatedAt: '2026-02-01' }]);
    expect(result).toEqual({ valid: [], deleted: [1], modified: [] });
  });

  it('returns modified when recipe updated_at is after snapshotUpdatedAt', async () => {
    findRecipesByIds.mockResolvedValue([
      { recipe_id: 1, deleted_at: null, updated_at: new Date('2026-03-01') },
    ]);

    const result = await validateRecipeRefs([{ recipeId: 1, snapshotUpdatedAt: '2026-01-01' }]);
    expect(result).toEqual({ valid: [], deleted: [], modified: [1] });
  });

  it('treats a missing recipe as deleted', async () => {
    findRecipesByIds.mockResolvedValue([]);

    const result = await validateRecipeRefs([{ recipeId: 99, snapshotUpdatedAt: '2026-01-01' }]);
    expect(result).toEqual({ valid: [], deleted: [99], modified: [] });
  });
});
