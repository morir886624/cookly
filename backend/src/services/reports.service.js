import {
  clearRecipeMarkedForDeletion,
  findRecipeById,
  setRecipeMarkedForDeletion,
  updateStatus,
} from '../repositories/recipes.repository.js';
import {
  findReportById,
  findReports,
  updateReportStatus,
} from '../repositories/reports.repository.js';
import { createNotification } from '../repositories/notifications.repository.js';
import { NotFoundError, ValidationError } from '../utils/errors.js';
import { snakeToCamel } from '../utils/formatKeys.js';
import { deleteReview, hideReview, restoreReview } from '../repositories/reviews.repository.js';
const VALID_TYPES = ['recipe', 'review'];
const ADMIN_ACTIONS = ['restore', 'delete', 'dismiss'];

const getReports = async (user, { type, status, reporterId }) => {
  if (type && !VALID_TYPES.includes(type)) {
    throw new ValidationError(`Type invalide. Valeurs autorisées : ${VALID_TYPES.join(', ')}`);
  }

  const isModerator = user.role === 'moderator';
  const isAdmin = user.role === 'admin';

  if (isModerator) {
    if (status) {
      const reports = await findReports({
        type,
        status,
        treatedBy: status !== 'pending' ? user.userId : undefined,
      });
      return snakeToCamel(reports);
    }
    const pending = await findReports({ type, status: 'pending' });
    const ownHidden = await findReports({ type, status: 'hidden', treatedBy: user.userId });
    const ownDismissed = await findReports({ type, status: 'dismissed', treatedBy: user.userId });
    const ownResolved = await findReports({ type, status: 'resolved', treatedBy: user.userId });
    const all = [...pending, ...ownHidden, ...ownDismissed, ...ownResolved];
    all.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    return snakeToCamel(all);
  }

  if (isAdmin) {
    const reports = await findReports({ type, status, reporterId });
    return snakeToCamel(reports);
  }
};

const getReportById = async (reportId, type) => {
  if (!type || !VALID_TYPES.includes(type)) {
    throw new ValidationError(`Type invalide. Valeurs autorisées : ${VALID_TYPES.join(', ')}`);
  }

  const report = await findReportById(reportId, type);
  if (!report) {
    throw new NotFoundError('Signalement introuvable');
  }
  return snakeToCamel(report);
};

// Modo actions
const validateReport = async (reportId, type, action, moderatorId) => {
  const report = await getReportById(reportId, type);

  if (report.status !== 'pending' && report.status !== 'hidden') {
    throw new ValidationError('Ce signalement a déjà été traité');
  }

  if (action === 'hide') {
    if (type === 'recipe') {
      const recipe = await findRecipeById(report.recipeId);
      if (recipe.status.label !== 'hidden') {
        await updateStatus(report.recipeId, 'hidden');
        await setRecipeMarkedForDeletion(report.recipeId);
        await createNotification({
          userId: report.recipes.userId,
          type: 'recipe_hidden',
          message: `votre recette "${report.recipes.title}" a été masquée après signalement.`,
          targetType: 'recipe',
          targetId: report.recipeId,
        });
      }
    }
    if (type === 'review') {
      await hideReview(report.reviewsId);
      await createNotification({
        userId: report.reviews.userId,
        type: 'review-hidden',
        message: 'Votre commentaire a été masqué suite à un signalement',
        targetType: 'review',
        targetId: report.reportId,
      });
    }

    return updateReportStatus(reportId, type, {
      status: 'hidden',
      treatedBy: moderatorId,
      resolution: 'hidden',
    });
  }

  if (action === 'dismiss') {
    const result = await updateReportStatus(reportId, type, {
      status: 'dismissed',
      treatedBy: moderatorId,
      resolution: 'dismissed',
    });

    if (type === 'recipe') {
      const remainingReports = await findReports({
        type: 'recipe',
        status: 'hidden',
      });
      const stillActive = remainingReports.filter((r) => r.recipe_id === report.recipeId);

      if (stillActive.length === 0) {
        const recipe = await findRecipeById(report.recipeId);
        if (recipe.status.label === 'hidden') {
          await updateStatus(report.recipeId, 'published');
          await createNotification({
            userId: report.recipes.userId,
            type: 'recipe_restored',
            message: `Votre recette "${report.recipes.title}" a été rétablie.`,
            targetType: 'recipe',
            targetId: report.recipeId,
          });
        }
      }
    }
    return result;
  }

  throw new ValidationError('Action invalide. Actions autorisées : hide, dismiss');
};

// Admin actions
const resolveReport = async (reportId, type, action, adminId) => {
  const report = await getReportById(reportId, type);

  if (report.status === 'resolved') {
    return snakeToCamel(report);
  }

  if (action === 'restore') {
    if (type === 'recipe') {
      await updateStatus(report.recipeId, 'published');
      await clearRecipeMarkedForDeletion(report.recipeId);
      await createNotification({
        userId: report.recipes.userId,
        type: 'recipe_restored',
        message: `Votre recette "${report.recipes.title}" a été rétablie `,
        targetType: 'recipe',
        targetId: report.recipeId,
      });
    }
    if (type === 'review') {
      await restoreReview(report.reviewsId);
    }
  }

  if (action === 'delete') {
    if (type === 'review') {
      try {
        await deleteReview(report.reviewsId);
      } catch {
        // Review may already be deleted by a previous report in the same group
      }
    }
    // TODO: delete recipe (soft delete for now)
  }

  if (!ADMIN_ACTIONS.includes(action)) {
    throw new ValidationError(`Action invalide. Actions autorisées : ${ADMIN_ACTIONS.join(', ')}`);
  }

  // Fan-out: resolve all other open reports for the same target
  if (type === 'review') {
    const pendingReports = await findReports({ type: 'review', status: 'pending' });
    const hiddenReports = await findReports({ type: 'review', status: 'hidden' });
    const related = [...pendingReports, ...hiddenReports].filter(
      (r) => r.reviews_id === report.reviewsId && r.report_id !== Number(reportId)
    );
    for (const r of related) {
      await updateReportStatus(r.report_id, 'review', {
        status: 'resolved',
        treatedBy: r.treated_by || adminId,
        resolution: action,
      });
    }
  }

  if (type === 'recipe' && action === 'restore') {
    const pendingReports = await findReports({ type: 'recipe', status: 'pending' });
    const hiddenReports = await findReports({ type: 'recipe', status: 'hidden' });
    const related = [...pendingReports, ...hiddenReports].filter(
      (r) => r.recipe_id === report.recipeId && r.report_id !== Number(reportId)
    );
    for (const r of related) {
      await updateReportStatus(r.report_id, 'recipe', {
        status: 'resolved',
        treatedBy: r.treated_by || adminId,
        resolution: action,
      });
    }
  }

  return updateReportStatus(reportId, type, {
    status: 'resolved',
    treatedBy: report.treatedBy || adminId,
    resolution: action,
  });
};

export { getReports, getReportById, validateReport, resolveReport };
