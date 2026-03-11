import { getReports, getReportById, validateReport, resolveReport } from '../reports.service.js';
import {
  findReportById,
  findReports,
  updateReportStatus,
} from '../../repositories/reports.repository.js';
import {
  findRecipeById,
  updateStatus,
  setRecipeMarkedForDeletion,
  clearRecipeMarkedForDeletion,
} from '../../repositories/recipes.repository.js';
import { createNotification } from '../../repositories/notifications.repository.js';
import { hideReview, restoreReview, deleteReview } from '../../repositories/reviews.repository.js';
import { NotFoundError, ValidationError } from '../../utils/errors.js';

jest.mock('../../repositories/reports.repository.js');
jest.mock('../../repositories/recipes.repository.js');
jest.mock('../../repositories/reviews.repository.js');
jest.mock('../../repositories/notifications.repository.js');

const rawRecipeReport = {
  report_id: 1,
  recipe_id: 3,
  reviews_id: null,
  status: 'pending',
  treated_by: null,
  resolution: null,
  created_at: new Date('2026-01-01'),
  recipes: { user_id: 5, title: 'Couscous' },
  reviews: null,
};

const rawReviewReport = {
  report_id: 2,
  recipe_id: null,
  reviews_id: 9,
  status: 'pending',
  treated_by: null,
  resolution: null,
  created_at: new Date('2026-01-01'),
  recipes: null,
  reviews: { user_id: 4 },
};

const mockRecipe = {
  recipe_id: 3,
  user_id: 5,
  title: 'Couscous',
  status: { label: 'published' },
};

describe('reports.service - getReports', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws ValidationError for invalid type', async () => {
    await expect(getReports({ userId: 1, role: 'admin' }, { type: 'invalid' })).rejects.toThrow(
      ValidationError
    );
  });

  it('moderator: makes 4 findreports calls when no status filter', async () => {
    findReports.mockResolvedValue([]);
    await getReports({ userId: 2, role: 'moderator' }, {});
    expect(findReports).toHaveBeenCalledTimes(4);
    expect(findReports).toHaveBeenCalledWith({ type: undefined, status: 'pending' });
    expect(findReports).toHaveBeenCalledWith({ type: undefined, status: 'hidden', treatedBy: 2 });
    expect(findReports).toHaveBeenCalledWith({
      type: undefined,
      status: 'dismissed',
      treatedBy: 2,
    });
    expect(findReports).toHaveBeenCalledWith({ type: undefined, status: 'resolved', treatedBy: 2 });
  });

  it('moderator: makes 1 findReports call when status filter provided', async () => {
    findReports.mockResolvedValue([]);

    await getReports({ userId: 2, role: 'moderator' }, { status: 'hidden' });

    expect(findReports).toHaveBeenCalledTimes(1);
    expect(findReports).toHaveBeenCalledWith({
      type: undefined,
      status: 'hidden',
      treatedBy: 2,
    });
  });

  it('admin: calls finReports with all provided params', async () => {
    findReports.mockResolvedValue([]);

    await getReports(
      { userId: 1, role: 'admin' },
      { type: 'recipe', status: 'pending', reporterId: 5 }
    );
    expect(findReports).toHaveBeenCalledWith({ type: 'recipe', status: 'pending', reporterId: 5 });
  });
});

describe('reports.service - getReportById', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws ValidationError when type is missung', async () => {
    await expect(getReportById(1, undefined)).rejects.toThrow(ValidationError);
  });

  it('throws ValidationError for invalid type', async () => {
    await expect(getReportById(1, 'invalid')).rejects.toThrow(ValidationError);
  });

  it('throws NotFoundError when report does not exist', async () => {
    findReportById.mockResolvedValue(null);
    await expect(getReportById(99, 'recipe')).rejects.toThrow(NotFoundError);
  });

  it('returns camelCase report with nested keys converted', async () => {
    findReportById.mockResolvedValue(rawRecipeReport);

    const result = await getReportById(1, 'recipe');

    expect(result.reportId).toBe(1);
    expect(result.recipeId).toBe(3);
    expect(result.recipes.userId).toBe(5);
    expect(result.createdAt).toBeInstanceOf(Date);
  });
});

describe('reports.service - validateReport', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws ValidationError when report is already dismissed', async () => {
    findReportById.mockResolvedValue({ ...rawRecipeReport, status: 'dismissed' });

    await expect(validateReport(1, 'recipe', 'hide', 2)).rejects.toThrow(ValidationError);
  });

  it('throws ValidationError when report is already resolved', async () => {
    findReportById.mockResolvedValue({ ...rawRecipeReport, status: 'resolved' });
    await expect(validateReport(1, 'recipe', 'hide', 2)).rejects.toThrow(ValidationError);
  });

  it('hide + recipe (not hidden): calls updateStatus, setRecipeMarkedForDeletion, createNotification', async () => {
    findReportById.mockResolvedValue(rawRecipeReport);
    findRecipeById.mockResolvedValue(mockRecipe); // status.label = 'published'
    updateReportStatus.mockResolvedValue({});

    await validateReport(1, 'recipe', 'hide', 2);

    expect(updateStatus).toHaveBeenCalledWith(3, 'hidden');
    expect(setRecipeMarkedForDeletion).toHaveBeenCalledWith(3);
    expect(createNotification).toHaveBeenCalledWith(
      expect.objectContaining({ userId: 5, type: 'recipe_hidden' })
    );
    expect(updateReportStatus).toHaveBeenCalledWith(
      1,
      'recipe',
      expect.objectContaining({ status: 'hidden', resolution: 'hidden' })
    );
  });

  it('hide + recipe (already hidden): skips updateStatus and notification', async () => {
    findReportById.mockResolvedValue(rawRecipeReport);
    findRecipeById.mockResolvedValue({ ...mockRecipe, status: { label: 'hidden' } });
    updateReportStatus.mockResolvedValue({});

    await validateReport(1, 'recipe', 'hide', 2);

    expect(updateStatus).not.toHaveBeenCalled();
    expect(setRecipeMarkedForDeletion).not.toHaveBeenCalled();
    expect(createNotification).not.toHaveBeenCalled();
    expect(updateReportStatus).toHaveBeenCalled();
  });

  it('hide + review: calls hideReview and createNotification', async () => {
    findReportById.mockResolvedValue(rawReviewReport);
    updateReportStatus.mockResolvedValue({});

    await validateReport(2, 'review', 'hide', 2);

    expect(hideReview).toHaveBeenCalledWith(9);
    expect(createNotification).toHaveBeenCalledWith(
      expect.objectContaining({ userId: 4, type: 'review-hidden' })
    );
    expect(updateReportStatus).toHaveBeenCalledWith(
      2,
      'review',
      expect.objectContaining({ status: 'hidden' })
    );
  });

  it('dismiss + recipe, no remaining hidden reports : restores recipe to published', async () => {
    findReportById.mockResolvedValue(rawRecipeReport);
    updateReportStatus.mockResolvedValue({});
    findReports.mockResolvedValue([]);
    findRecipeById.mockResolvedValue({ ...mockRecipe, status: { label: 'hidden' } });

    await validateReport(1, 'recipe', 'dismiss', 2);

    expect(updateStatus).toHaveBeenCalledWith(3, 'published');
    expect(createNotification).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'recipe_restored' })
    );
  });

  it('dismiss + recipe, other hidden reports still active: does NOT restore', async () => {
    findReportById.mockResolvedValue(rawRecipeReport);
    updateReportStatus.mockResolvedValue({});
    findReports.mockResolvedValue([{ report_id: 99, recipe_id: 3 }]);

    await validateReport(1, 'recipe', 'dismiss', 2);

    expect(updateStatus).not.toHaveBeenCalled();
    expect(createNotification).not.toHaveBeenCalled();
  });

  it('dismiss + review: only calls upadteReportStatus', async () => {
    findReportById.mockResolvedValue(rawReviewReport);
    updateReportStatus.mockResolvedValue({});

    await validateReport(2, 'review', 'dismiss', 2);

    expect(hideReview).not.toHaveBeenCalled();
    expect(updateStatus).not.toHaveBeenCalled();
    expect(updateReportStatus).toHaveBeenCalledWith(
      2,
      'review',
      expect.objectContaining({ status: 'dismissed' })
    );
  });

  it('throws ValidationError for invalid action', async () => {
    findReportById.mockResolvedValue(rawRecipeReport);

    await expect(validateReport(1, 'recipe', 'invalid', 2)).rejects.toThrow(ValidationError);
  });
});

describe('report.service - resolveReport', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns early when report is already resolved (idempotent)', async () => {
    findReportById.mockResolvedValue({ ...rawRecipeReport, status: 'resolved' });

    await resolveReport(1, 'recipe', 'restore', 1);

    expect(updateStatus).not.toHaveBeenCalled();
    expect(updateReportStatus).not.toHaveBeenCalled();
  });

  it('restore + recipe: calls updateStatus(published), clearRecipeMarkedForDeletion, createNotification', async () => {
    findReportById.mockResolvedValue(rawRecipeReport);
    findReports.mockResolvedValue([]);
    updateReportStatus.mockResolvedValue({});

    await resolveReport(1, 'recipe', 'restore', 1);

    expect(updateStatus).toHaveBeenCalledWith(3, 'published');
    expect(clearRecipeMarkedForDeletion).toHaveBeenCalledWith(3);
    expect(createNotification).toHaveBeenCalledWith(
      expect.objectContaining({ userId: 5, type: 'recipe_restored' })
    );
    expect(updateReportStatus).toHaveBeenCalledWith(
      1,
      'recipe',
      expect.objectContaining({ status: 'resolved', resolution: 'restore' })
    );
  });

  it('restore + review: calls restoreReview then upadteReportStatus', async () => {
    findReportById.mockResolvedValue(rawReviewReport);
    findReports.mockResolvedValue([]);
    updateReportStatus.mockResolvedValue({});

    await resolveReport(2, 'review', 'restore', 1);

    expect(restoreReview).toHaveBeenCalledWith(9);
    expect(updateReportStatus).toHaveBeenCalledWith(
      2,
      'review',
      expect.objectContaining({ status: 'resolved', resolution: 'restore' })
    );
  });

  it('delete + review: calls deleteReview then udpdateReportStatus', async () => {
    findReportById.mockResolvedValue(rawReviewReport);
    findReports.mockResolvedValue([]);
    updateReportStatus.mockResolvedValue({});

    await resolveReport(2, 'review', 'delete', 1);

    expect(deleteReview).toHaveBeenCalledWith(9);
    expect(updateReportStatus).toHaveBeenCalledWith(
      2,
      'review',
      expect.objectContaining({ resolution: 'delete' })
    );
  });

  it('preserves original treatedBy (modo) over adminId', async () => {
    findReportById.mockResolvedValue({ ...rawRecipeReport, treated_by: 2 });
    findReports.mockResolvedValue([]);
    updateReportStatus.mockResolvedValue({});

    await resolveReport(1, 'recipe', 'restore', 1);

    expect(updateReportStatus).toHaveBeenCalledWith(
      1,
      'recipe',
      expect.objectContaining({ treatedBy: 2 })
    );
  });

  it('throws ValidatioError for invlaide action', async () => {
    findReportById.mockResolvedValue(rawRecipeReport);
    findReports.mockResolvedValue([]);
    await expect(resolveReport(1, 'recipe', 'invalid', 1)).rejects.toThrow(ValidationError);
  });

  it('restore + review: fan-out resolves related pending/hidden reports', async () => {
    findReportById.mockResolvedValue(rawReviewReport); // reviews_id: 9
    updateReportStatus.mockResolvedValue({});
    // Two related reports for the same review
    findReports
      .mockResolvedValueOnce([{ report_id: 20, reviews_id: 9, treated_by: null }]) // pending
      .mockResolvedValueOnce([{ report_id: 21, reviews_id: 9, treated_by: 2 }]); // hidden

    await resolveReport(2, 'review', 'restore', 1);

    // Fan-out calls for related reports
    expect(updateReportStatus).toHaveBeenCalledWith(
      20,
      'review',
      expect.objectContaining({ status: 'resolved', treatedBy: 1 })
    );
    expect(updateReportStatus).toHaveBeenCalledWith(
      21,
      'review',
      expect.objectContaining({ status: 'resolved', treatedBy: 2 }) // treated_by preserved
    );
  });

  it('restore + recipe: fan-out resolves related pending/hidden reports', async () => {
    findReportById.mockResolvedValue(rawRecipeReport); // recipe_id: 3
    updateReportStatus.mockResolvedValue({});
    findReports
      .mockResolvedValueOnce([{ report_id: 30, recipe_id: 3, treated_by: null }]) // pending
      .mockResolvedValueOnce([{ report_id: 31, recipe_id: 3, treated_by: null }]); // hidden

    await resolveReport(1, 'recipe', 'restore', 1);

    expect(updateReportStatus).toHaveBeenCalledWith(
      30,
      'recipe',
      expect.objectContaining({ status: 'resolved' })
    );
    expect(updateReportStatus).toHaveBeenCalledWith(
      31,
      'recipe',
      expect.objectContaining({ status: 'resolved' })
    );
  });
});
