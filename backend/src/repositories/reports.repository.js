import { prisma } from '../config/database.js';

const findReports = async ({ type, status, reporterId, treatedBy }) => {
  const where = {};
  if (status) where.status = status;
  if (reporterId) where.user_id = reporterId;
  if (treatedBy) where.treated_by = treatedBy;
  let recipeReports = [];
  let commentReports = [];

  if (!type || type === 'recipe') {
    const results = await prisma.recipe_reports.findMany({
      where: { ...where, recipes: { deleted_at: null } },
      include: {
        users: { select: { user_id: true, pseudonyme: true } },
        recipes: {
          select: { recipe_id: true, title: true, users: { select: { pseudonyme: true } } },
        },
        treated_by_user: { select: { user_id: true, pseudonyme: true } },
      },
      orderBy: { created_at: 'desc' },
    });
    recipeReports = results.map((r) => ({ ...r, type: 'recipe' }));
  }

  if (!type || type === 'review') {
    const results = await prisma.comment_reports.findMany({
      where,
      include: {
        users: { select: { user_id: true, pseudonyme: true } },
        reviews: {
          select: {
            reviews_id: true,
            comment_text: true,
            recipe_id: true,
            users: { select: { pseudonyme: true } },
          },
        },
        treated_by_user: { select: { user_id: true, pseudonyme: true } },
      },
      orderBy: { created_at: 'desc' },
    });
    commentReports = results.map((r) => ({ ...r, type: 'review' }));
  }
  const all = [...recipeReports, ...commentReports];
  all.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  return all;
};

const findReportById = async (reportId, type) => {
  if (type === 'recipe') {
    return await prisma.recipe_reports.findUnique({
      where: { report_id: reportId },
      include: {
        users: { select: { user_id: true, pseudonyme: true } },
        recipes: { select: { recipe_id: true, title: true, user_id: true } },
        treated_by_user: { select: { user_id: true, pseudonyme: true } },
      },
    });
  }

  if (type === 'review') {
    return await prisma.comment_reports.findUnique({
      where: { report_id: reportId },
      include: {
        users: { select: { user_id: true, pseudonyme: true } },
        reviews: {
          select: { reviews_id: true, comment_text: true, recipe_id: true, user_id: true },
        },
        treated_by_user: { select: { user_id: true, pseudonyme: true } },
      },
    });
  }
};

const updateReportStatus = async (reportId, type, { status, treatedBy, resolution }) => {
  const data = {
    status,
    treated_by: treatedBy,
    treated_at: new Date(),
    resolution: resolution || null,
  };

  if (type === 'recipe') {
    return prisma.recipe_reports.update({
      where: { report_id: reportId },
      data,
    });
  }

  if (type === 'review') {
    return prisma.comment_reports.update({
      where: { report_id: reportId },
      data,
    });
  }
};

const findHiddenReasonForRecipe = async (recipeId) => {
  const reports = await prisma.recipe_reports.findMany({
    where: { recipe_id: recipeId, status: 'hidden' },
    orderBy: { treated_at: 'desc' },
    select: { reason: true },
  });

  return reports.map((r) => r.reason);
};

export { findReports, findReportById, updateReportStatus, findHiddenReasonForRecipe };
