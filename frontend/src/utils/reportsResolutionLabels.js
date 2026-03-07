export const getResolutionLabel = (resolution, type) => {
  const isRecipe = type === 'recipe';
  switch (resolution) {
    case 'restore':
      return isRecipe ? 'Recette rétablie' : 'Commentaire rétabli';
    case 'delete':
      return isRecipe ? 'Recette supprimée' : 'Commentaire supprimé';
    case 'dismissed':
      return 'Signalement rejeté';
    case 'hidden':
      return isRecipe ? 'Recette masquée' : 'Commentaire masqué';
    default:
      return resolution;
  }
};

export const getResolutionStyleVariant = (resolution) => {
  switch (resolution) {
    case 'restore':
      return 'approved';
    case 'delete':
      return 'deleted';
    case 'dismissed':
    case 'hidden':
      return 'dismissed';
    default:
      return 'dismissed';
  }
};
