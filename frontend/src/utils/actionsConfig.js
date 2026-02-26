export const RECIPE_ACTIONS = {
  draft: ['Continuer', 'Supprimer'],
  published: ['Modifier', 'Supprimer', 'Voir la recette'],
  pending: ['Voir la recette'],
  hidden: ['Corriger', 'Supprimer', 'Voir la recette'],
};

export const MODERATOR_ACTIONS = {
  recipe: ['Voir la recette', 'Masquer', 'Rejeter'],
  review: ['Voir le commentaire', 'Masquer', 'Rejeter'],
  myPending: ['Voir la recette', 'Annuler le signalement'],
};

export const ADMIN_ACTIONS = {
  // user: ['Promouvoir', 'Bannir', 'Voir profil'],
  ingredient: ['Modifier', 'Supprimer'],
  recipe: ['Valider', 'Supprimer', 'Badge'],
};

export const USER_ACTIONS_BY_ROLE = {
  user: ['Promouvoir modérateur', 'Suspendre', 'Bannir définitivement'],
  moderator: ['Rétrograder membre', 'Suspendre', 'Bannir définitivement'],
  admin: ['Suspendre'],
};

export const BANNED_USER_ACTIONS = ['Rétablir'];
export const MARKED_FOR_DELETION_ACTIONS = ['Annuler la suppression du compte'];

export const ADMINISTRATION_ACTIONS = {
  recipePending: ['Voir la recette', 'Valider', 'Refuser'],
  recipeHidden: ['Voir la recette', 'Rétablir', 'Supprimer'],
  review: ['Voir le contexte', 'Rétablir', 'Supprimer'],
};

export const CREATE_RECIPE_ACTION = ['Monter', 'Descendre', 'Supprimer']