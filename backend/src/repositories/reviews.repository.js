import { prisma } from '../config/database';

const findReviewById = async (reviewId) => {
  return prisma.reviews.findUnique({
    where: { reviews_id: reviewId },
    include: {
      users: {
        select: { user_id: true, pseudonyme: true },
      },
    },
  });
};

const createCommentReport = async (reviewId, reporterId, reason, details) => {
  return prisma.comment_reports.create({
    data: {
      reviews_id: reviewId,
      user_id: reporterId,
      reason,
      details,
    },
  });
};

export { findReviewById, createCommentReport };
