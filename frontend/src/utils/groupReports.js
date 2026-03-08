const groupReports = (reports) => {
  const grouped = {};
  reports.forEach((r) => {
    const key = r.type === 'recipe' ? r.recipeId : r.reviews?.reviewsId;
    if (!grouped[key]) {
      grouped[key] = {
        targetId: key,
        type: r.type,
        title: r.type === 'recipe' ? r.recipes?.title : r.reviews?.commentText,
        reportCount: 0,
        reports: [],
        recipeId: r.type === 'recipe' ? r.recipeId : r.reviews?.recipeId,
        author: r.type === 'recipe' ? r.recipes?.users?.pseudonyme : r.reviews?.users?.pseudonyme,
      };
    }
    grouped[key].reportCount++;
    grouped[key].reports.push(r);
  });

  return Object.values(grouped)
    .sort((a, b) => b.reportCount - a.reportCount)
    .map((group) => {
      const motifCounts = {};
      group.reports.forEach((r) => {
        motifCounts[r.reason] = (motifCounts[r.reason] || 0) + 1;
      });

      group.motifs = Object.entries(motifCounts).map(([reason, count]) => ({
        reason,
        count,
      }));
      return group;
    });
};

export default groupReports;
