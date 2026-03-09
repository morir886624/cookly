import {
  findAllUsers,
  updateUserRole,
  deleteAccountService,
  banUserService,
  unbanUserService,
  restoreAccountService,
  updateUserProfileService,
  updateUserAvatarService,
  exportUserDataService,
  updatePasswordService,
} from '../services/users.service.js';
import { ForbiddenError, ValidationError } from '../utils/errors.js';

import { fetchUserFavorites, addFavorites, removeFavorites } from '../services/users.service.js';

import { fetchMyRecipes } from '../services/recipes.service.js';
import { updateDefaultServings } from '../repositories/users.repository.js';

const getAllUsers = async (req, res) => {
  const users = await findAllUsers();
  res.status(200).json({ users, total: users.length });
};

const updateUserRoleHandler = async (req, res) => {
  // Validate userId
  const userId = parseInt(req.params.id);
  if (isNaN(userId)) {
    throw new ValidationError('ID utilisateur invalide');
  }
  // Validate request body
  const { role } = req.body;
  if (!role) {
    throw new ValidationError('Le champ "rôle" est obligatoire');
  }

  const updatedUser = await updateUserRole(userId, role);

  return res.status(200).json({
    message: 'Rôle modifié',
    user: updatedUser,
  });
};

const getFavorites = async (req, res) => {
  const { id } = req.params;

  // Vérification des paramètres
  if (!id || isNaN(id)) {
    throw new ValidationError('ID utilisateur invalide');
  }

  // Appel du service
  const favorites = await fetchUserFavorites(Number(id));

  // Retour des données
  res.status(200).json({ recipes: favorites });
};

const addFavorite = async (req, res) => {
  const { id } = req.params;
  const { recipeId } = req.body;

  if (!recipeId || isNaN(recipeId)) {
    throw new ValidationError('recipeId requis et doit être un nombre');
  }

  // Appel du service
  const result = await addFavorites(Number(id), Number(recipeId));

  // Retourne la réponse
  res.status(201).json(result);
};

const removeFavorite = async (req, res) => {
  const { id, recipeId } = req.params;

  if (!recipeId || isNaN(recipeId)) {
    throw new ValidationError('recipeId requis et doit être un nombre');
  }

  // Appel du service
  await removeFavorites(Number(id), Number(recipeId));

  // Réponse vide (204)
  res.sendStatus(204);
};

/* ---------------------- ACCOUNT DELETION ---------------------- */

const deleteAccount = async (req, res) => {
  const userId = parseInt(req.params.id);

  if (req.user.userId !== userId && req.user.role !== 'admin')
    throw new ForbiddenError('Vous ne pouvez supprimer que votre propre compte');
  const { confirmPassword } = req.body;
  await deleteAccountService(userId, confirmPassword);

  res.sendStatus(204);
};

const restoreAccountHandler = async (req, res) => {
  const userId = parseInt(req.params.id);

  const data = await restoreAccountService(userId);
  res.status(200).json({ message: `Compte de ${data.email} restauré` });
};

/* ---------------------- BAN/UNBAN ---------------------- */

const banUserHandler = async (req, res) => {
  const userId = parseInt(req.params.id);
  if (isNaN(userId)) {
    throw new ValidationError('ID utilisateur invalide');
  }

  const { reason, until } = req.body;
  const result = await banUserService(userId, reason, until);

  return res.status(200).json({
    message: 'Utilisateur banni',
    user: result,
  });
};

const unbanUserHandler = async (req, res) => {
  const userId = parseInt(req.params.id);
  if (isNaN(userId)) {
    throw new ValidationError('ID utilisateur invalide');
  }

  const result = await unbanUserService(userId);

  return res.status(200).json({
    message: 'Utilisateur rétabli',
    user: result,
  });
};

const getMyRecipes = async (req, res) => {
  const user = req.user;
  if (!user) {
    throw new ForbiddenError('Authentification requise');
  }

  const statusQuery = req.query.status; // e.g., "draft,published"

  // Call service to handle business logic and filtering
  const recipes = await fetchMyRecipes(user, statusQuery);

  res.status(200).json({ recipes, total: recipes.length });
};

/* ---------------------- PROFILE UPDATE ---------------------- */

const updateProfileHandler = async (req, res) => {
  const userId = parseInt(req.params.id);
  if (isNaN(userId)) {
    throw new ValidationError('ID utilisateur invalide');
  }
  if (req.user.userId !== userId && req.user.role !== 'admin') {
    throw new ForbiddenError('Vous ne pouvez que modifier votre propre profil');
  }

  const { pseudonyme, email } = req.body;
  const result = await updateUserProfileService(userId, { pseudonyme, email });

  res.status(200).json({
    message: 'Profil mis à jour',
    user: result,
  });
};

const uploadUserAvatarHandler = async (req, res) => {
  const userId = parseInt(req.params.id);
  if (isNaN(userId)) {
    throw new ValidationError('ID utilisateur invalide');
  }
  if (req.user.userId !== userId && req.user.role !== 'admin') {
    throw new ForbiddenError('Vous ne pouvez que modifier votre propre profil');
  }

  const result = await updateUserAvatarService(userId, req.file);
  return res.status(200).json({
    message: 'Photo de profil modifiée.',
    ...result,
  });
};

const updatePrefencesHandler = async (req, res) => {
  const userId = Number(req.params.id);
  if (req.user.userId !== userId && req.user.role !== 'admin') {
    throw new ForbiddenError('Accès refusé');
  }

  const { defaultServings } = req.body;
  if (!Number.isInteger(defaultServings) || defaultServings < 1) {
    throw new ValidationError('Nombre de portions invalide');
  }

  await updateDefaultServings(userId, defaultServings);
  res.status(200).json({ message: 'Préférences mises à jour' });
};

const exportUserDataHandler = async (req, res) => {
  const userId = Number(req.params.id);
  console.log('userId:', userId, 'auth :', req.user.userId);
  if (isNaN(userId)) throw new ValidationError('ID utilisateur invalide');
  if (req.user.userId !== userId) {
    throw new ForbiddenError('Vous ne pouvez exporter que vos propres données');
  }
  const { buffer, date } = await exportUserDataService(userId);
  res.set({
    'Content-Type': 'application/zip',
    'Content-Disposition': `attachement; filename="mes-donnees-cookly-${date}.zip`,
    'Content-Length': buffer.length,
  });
  res.send(buffer);
};

const updateUserPassword = async (req, res) => {
  const userId = parseInt(req.params.id);
  if (isNaN(userId)) {
    throw new ValidationError('ID utilisateur invalide');
  }
  const { oldPassword, newPassword } = req.body;
  await updatePasswordService(userId, { oldPassword, newPassword }, req.user);
  return res.status(200).json({
    message: 'Mot de passe mis à jour aves succès',
  });
};

export {
  getAllUsers,
  updateUserRoleHandler,
  getFavorites,
  addFavorite,
  removeFavorite,
  deleteAccount,
  restoreAccountHandler,
  unbanUserHandler,
  banUserHandler,
  getMyRecipes,
  updateProfileHandler,
  uploadUserAvatarHandler,
  updatePrefencesHandler,
  exportUserDataHandler,
  updateUserPassword,
};
