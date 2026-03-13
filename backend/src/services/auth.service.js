import { DateTime } from 'luxon';
import {
  findByEmail,
  findByIdWithPassword,
  createUser,
  updateEmailVerificationToken,
  verifyEmailByToken,
  verifyEmailChange,
  storeRefreshToken,
  findRefreshToken,
  revokeRefreshToken,
  // revokeAllUserTokens,
  storeForgottenPasswordResetToken,
  resetUserForgottenPassword,
} from '../repositories/auth.repository.js';
import { AppError, ConflictError, UnauthorizedError, ValidationError } from '../utils/errors.js';
import bcrypt from 'bcrypt';
import crypto from 'crypto';
import {
  generateAccessToken,
  generateRefreshToken,
  generateEmailVerificationToken,
  verifyEmailToken,
} from '../utils/jwt.js';
import { sendResetPasswordEmail, sendValidationCreateUserEmail } from './mail.service.js';

// Refresh token hash utility
const hashToken = (token) => {
  return crypto.createHash('sha256').update(token).digest('hex');
};

/**
 * Login user with email and password
 * 1. Find user in database
 * 2. Verify password with bcrypt
 * 3. Generate JWT token
 * 4. Return user data and token
 */
const loginService = async (email, password) => {
  const user = await findByEmail(email);

  if (!user) {
    throw new UnauthorizedError('Email ou mot de passe incorrect');
  }

  const isValid = await bcrypt.compare(password, user.password_hash);

  if (!isValid) {
    throw new UnauthorizedError('Email ou mot de passe incorrect');
  }

  if (user.anonymized) {
    if (user.marked_for_deletion_at) {
      const deletionDate = new Date(user.marked_for_deletion_at);
      const thirtyDaysLater = new Date(deletionDate.getTime() + 30 * 24 * 60 * 60 * 1000);

      if (new Date() > thirtyDaysLater) {
        throw new UnauthorizedError('Ce compte a été définitivement supprimé.');
      }

      const formattedDate = thirtyDaysLater.toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });

      throw new UnauthorizedError(
        `Votre compte est inaccessible, il sera définitivement supprimé le ${formattedDate}. Pour tenter de le rétablir, contactez le support technique.`
      );
    }

    throw new UnauthorizedError(
      'Votre compte est inaccessible. Pour tenter de le rétablir, contactez le support technique.'
    );
  }

  if (!user.email_verified) {
    throw new UnauthorizedError('Veuillez vérifier votre email avant de vous connecter');
  }

  const accessToken = generateAccessToken(user.user_id);
  const refreshToken = generateRefreshToken(user.user_id);

  // expiresAt for database
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); //7 days
  await storeRefreshToken(user.user_id, hashToken(refreshToken), expiresAt);

  return {
    accessToken,
    refreshToken,
  };
};

const fetchMe = async (userId) => {
  const user = await findByIdWithPassword(userId);
  if (!user) {
    throw new UnauthorizedError('Utilisateur introuvable');
  }
  return {
    userId: user.user_id,
    email: user.email,
    avatarUrl: user.avatar_url,
    pseudonyme: user.pseudonyme,
    role: user.roles.label,
    createdAt: user.created_at,
    defaultServings: user.user_preferences?.default_servings,
    anonymized: user.anonymized,
    markedForDeletionAt: user.marked_for_deletion_at,
  };
};

const registerService = async (email, password) => {
  if (!email || !password) {
    throw new ValidationError('Email ou mot de passe requis');
  }

  const trimmedEmail = email.trim().toLowerCase();

  if (!trimmedEmail.includes('@')) {
    throw new ValidationError('Email invalide');
  }
  if (password.length < 12) {
    throw new ValidationError('Minimum 4 caractères');
  }

  const exists = await findByEmail(trimmedEmail);
  if (exists) throw new ConflictError('Ce compte existe déjà');

  const hashedPassword = await bcrypt.hash(password, 10);
  // Generate random pseudo from first part of email

  const emailPrefix = trimmedEmail.split('@')[0];
  const pseudonyme = `${emailPrefix}${Date.now().toString().slice(-4)}`;
  const newUser = await createUser({
    email: trimmedEmail,
    password_hash: hashedPassword,
    pseudonyme: pseudonyme,
    name: '',
    surname: '',
    is_active: true,
    role_id: 1,
    email_verified: false,
  });

  // Generate email verification token
  const emailVerificationToken = generateEmailVerificationToken(newUser.user_id, newUser.email);
  const expiresAt = DateTime.now().plus({ minute: 15 }).toJSDate();
  // Save token to database
  await updateEmailVerificationToken(newUser.user_id, emailVerificationToken, expiresAt);

  // Send verification email
  try {
    await sendValidationCreateUserEmail(newUser.email, emailVerificationToken);
  } catch (err) {
    console.error('Échec envoi email de vérification:', err.message);
    throw new AppError(
      "Compte créé mais l'envoi de l'email de vérification a échoué",
      503,
      'EMAIL_SERVICE_UNAVAILABLE'
    );
  }

  return {
    success: true,
  };
};

const refreshTokenService = async (refreshToken) => {
  const hash = hashToken(refreshToken);
  const stored = await findRefreshToken(hash);

  if (!stored) {
    throw new UnauthorizedError('Refresh token invalide');
  }

  if (stored.revoked_at) {
    //TODO: check. It is good safety, anti-theft protection
    // but kills multi-devices use in this set-up. Find stronger
    // management flow or keep commented
    // await revokeAllUserTokens(stored.user_id);
    throw new UnauthorizedError('Refresh token invalide');
  }

  if (stored.expires_at < new Date()) {
    await revokeRefreshToken(hash);
    throw new UnauthorizedError('Refresh token expiré');
  }

  const user = await findByIdWithPassword(stored.user_id);
  if (!user) throw new UnauthorizedError('Utilisateur introuvable');

  await revokeRefreshToken(hash);
  const newAccessToken = generateAccessToken(user.user_id);
  const newRefreshToken = generateRefreshToken(user.user_id);
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  await storeRefreshToken(user.user_id, hashToken(newRefreshToken), expiresAt);

  return { accessToken: newAccessToken, refreshToken: newRefreshToken };
};

/**
 * Verify email with token and mark email as verified
 * Backend handles ALL verification logic - no automatic login
 * 1. Verify email verification token
 * 2. Update user email_verified to true
 * 3. Return success message
 */
const verifyEmailService = async (verificationToken) => {
  const decoded = verifyEmailToken(verificationToken);
  const user = await findByIdWithPassword(decoded.userId);

  if (!user) {
    throw new UnauthorizedError('Utilisateur introuvable');
  }

  // Check if token is still valid (not expired in database)
  if (!user.email_verify_token || user.email_verify_token !== verificationToken) {
    throw new UnauthorizedError('Token de vérification invalide');
  }

  if (user.email_verify_expires && new Date() > user.email_verify_expires) {
    throw new UnauthorizedError('Token de vérification expiré');
  }

  // Email change verification
  if (user.pending_email) {
    if (user.pending_email !== decoded.email) {
      throw new UnauthorizedError('Token de vérification invalide');
    }
    await verifyEmailChange(user.user_id, user.pending_email);
  } else {
    // New account verification if no pending email
    await verifyEmailByToken(user.user_id);
  }

  const accessToken = generateAccessToken(user.user_id);
  const refreshToken = generateRefreshToken(user.user_id);

  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  await storeRefreshToken(user.user_id, hashToken(refreshToken), expiresAt);

  return {
    accessToken,
    refreshToken,
  };
};

const forgotPasswordService = async (email) => {
  const user = await findByEmail(email);
  if (!user || !user.email_verified) return;

  const resetToken = generateEmailVerificationToken(user.user_id, user.email);
  const expiresAt = DateTime.now().plus({ minute: 15 }).toJSDate();

  await storeForgottenPasswordResetToken(user.user_id, resetToken, expiresAt);

  try {
    await sendResetPasswordEmail(user.email, resetToken);
  } catch (error) {
    console.error('Échec envoi email de réinitialisation', error.message);
  }
};

const resetPasswordService = async (token, newPassword) => {
  let decoded;
  try {
    decoded = verifyEmailToken(token);
  } catch {
    throw new UnauthorizedError('Token invalide ou expiré, veuillez refaire une demande');
  }
  const user = await findByIdWithPassword(decoded.userId);

  if (!user) {
    throw new UnauthorizedError('Token invalide');
  }

  if (!user.password_reset_token || user.password_reset_token !== token) {
    throw new UnauthorizedError('Token invalide ou déjà utilisé');
  }

  if (user.password_reset_expires && new Date() > user.password_reset_expires) {
    throw new UnauthorizedError('Ce lien a expiré. Veuillez refaire une demande.');
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10);
  await resetUserForgottenPassword(user.user_id, hashedPassword);
};

export {
  loginService,
  fetchMe,
  registerService,
  refreshTokenService,
  verifyEmailService,
  forgotPasswordService,
  resetPasswordService,
};
