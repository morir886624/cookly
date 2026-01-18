export const RECIPE_ACTIONS = {
  draft: ['Continuer', 'Supprimer'],
  published: ['Modifier', 'Supprimer', 'Voir la recette'],
  pending: ['Voir la recette'],
  hidden: ['Corriger', 'Supprimer', 'Voir la recette'],
};

export const MODERATOR_ACTIONS = {
  review: ['Masquer', 'Signaler'],
  recipe: ['Masquer', 'Corriger', 'Signaler'],
};

export const ADMIN_ACTIONS = {
  user: ['Promouvoir', 'Bannir', 'Voir profil'],
  ingredient: ['Modifier', 'Supprimer'],
  recipe: ['Valider', 'Supprimer', 'Badge'],
};
