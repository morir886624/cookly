import { submitReviewReport } from '../reviews.service.js';
import {
  findReviewById,
  createCommentReport,
  hideReview,
} from '../../repositories/reviews.repository.js';
import { updateReportStatus } from '../../repositories/reports.repository.js';
import { ConflictError } from '../../utils/errors.js';

jest.mock('../../repositories/reviews.repository.js');
jest.mock('../../repositories/reports.repository.js');

const mockReview = {
  reviews_id: 9,
  recipe_id: 3,
  user_id: 4,
  comment_text: 'Super recette',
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
