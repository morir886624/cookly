import {
  submitReviewReport,
  fetchReviewById,
  updateUserReview,
  removeUserReview,
} from '../reviews.service.js';
import {
  findReviewById,
  createCommentReport,
  hideReview,
  updateReview,
  deleteReview,
} from '../../repositories/reviews.repository.js';
import { updateReportStatus } from '../../repositories/reports.repository.js';
import { ConflictError, NotFoundError, ForbiddenError } from '../../utils/errors.js';
import { mock } from 'node:test';

jest.mock('../../repositories/reviews.repository.js');
jest.mock('../../repositories/reports.repository.js');

const mockReview = {
  reviews_id: 9,
  recipe_id: 3,
  user_id: 4,
  comment_text: 'Super recette',
  quality_rating: 4,
  perceived_difficulty: 3,
  created_at: new Date('2026-01-01'),
  updated_at: new Date('2026-01-01'),
  users: { user_id: 4, pseudonyme: 'ChefMarie' },
  recipes: { recipe_id: 3, title: 'Couscous' },
};

describe('reviews.service - submitReviewReport', () => {
  beforeEach(() => jest.clearAllMocks());

  it('regular user: calls createCommentReport, does NOT call hideReview', async () => {
    findReviewById.mockResolvedValue(mockReview);
    createCommentReport.mockResolvedValue({ report_id: 10 });

    await submitReviewReport(9, 7, 'user', 'Contenu inapproprié', '', 5);

    expect(createCommentReport).toHaveBeenCalled();
    expect(hideReview).not.toHaveBeenCalled();
    expect(updateReportStatus).not.toHaveBeenCalled();
  });

  it('moderator: calls createCommentReport + hideReview + updateReportStatus', async () => {
    findReviewById.mockResolvedValue(mockReview);
    createCommentReport.mockResolvedValue({ report_id: 10 });

    await submitReviewReport(9, 2, 'moderator', 'Contenu inapproprié', '', 5);

    expect(createCommentReport).toHaveBeenCalled();
    expect(hideReview).toHaveBeenCalledWith(9);
    expect(updateReportStatus).toHaveBeenCalledWith(
      10,
      'review',
      expect.objectContaining({ status: 'hidden', treatedBy: 2 })
    );
  });

  it('throws ConflictError when user tries to report their own review', async () => {
    findReviewById.mockResolvedValue(mockReview); // user_id: 4

    await expect(submitReviewReport(9, 4, 'user', 'Signalement', '', 4)).rejects.toThrow(
      ConflictError
    );

    expect(createCommentReport).not.toHaveBeenCalled();
  });
});

describe('reviews.service - fetchReviewById', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws NotFoundError when review does not exists', async () => {
    findReviewById.mockResolvedValue(null);

    await expect(fetchReviewById(99)).rejects.toThrow(NotFoundError);
  });

  it('returns transformed review with camelCase fields', async () => {
    findReviewById.mockResolvedValue(mockReview);

    const result = await fetchReviewById(9);

    expect(result.reviewsId).toBe(9);
    expect(result.author.pseudonyme).toBe('ChefMarie');
    expect(result.recipe.title).toBe('Couscous');
    expect(result.createdAt).toBeInstanceOf(Date);
    expect(result.updatedAt).toBeInstanceOf(Date);
  });
});

describe('reviews.service - updateUserReview', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws NotFoundError when reviewdoes not exist', async () => {
    findReviewById.mockResolvedValue(null);

    await expect(updateUserReview(99, 4, 5, 3, 'super')).rejects.toThrow(NotFoundError);
  });

  it('throws ForbiddenError when user is not the owner', async () => {
    findReviewById.mockResolvedValue(mockReview);

    await expect(updateUserReview(9, 99, 5, 3, 'Super')).rejects.toThrow(ForbiddenError);
  });

  it('calls updateReview when user is the owner', async () => {
    findReviewById.mockResolvedValue(mockReview);
    updateReview.mockResolvedValue({});

    await expect(updateUserReview(9, 4, 5, 3, 'Super recette'));

    expect(updateReview).toHaveBeenCalledWith(9, 5, 3, 'Super recette');
  });
});

describe('reviews.service - removeUserReview', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws NotFoundError when review does not exist', async () => {
    findReviewById.mockResolvedValue(null);

    await expect(removeUserReview(99, 4, 'user')).rejects.toThrow(NotFoundError);
  });

  it('throws ForbiddenError when user is not owner and not admin', async () => {
    findReviewById.mockResolvedValue(mockReview);

    await removeUserReview(9, 4, 'user');

    await expect(removeUserReview(9, 99, 'user')).rejects.toThrow(ForbiddenError);
  });

  it('calls deleteReview when user is the owner', async () => {
    findReviewById.mockResolvedValue(mockReview);
    deleteReview.mockResolvedValue({});
    await removeUserReview(9, 4, 'user');

    expect(deleteReview).toHaveBeenCalledWith(9);
  });

  it('calls deleteReview when user is admin even if not owner', async () => {
    findReviewById.mockResolvedValue(mockReview);
    deleteReview.mockResolvedValue({});

    await removeUserReview(9, 99, 'admin');

    expect(deleteReview).toHaveBeenCalledWith(9);
  });
});
