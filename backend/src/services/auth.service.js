import { findByEmail, findById, createUser, updateEmailVerificationToken, verifyEmailByToken } from '../repositories/auth.repository.js';
import { ConflictError, UnauthorizedError, ValidationError } from '../utils/errors.js';
import bcrypt from 'bcrypt';
import { generateAccessToken, generateRefreshToken, verifyToken, generateEmailVerificationToken, verifyEmailToken } from '../utils/jwt.js';
import { sendValidationCreateUserEmail } from './mail.service.js';
import { log } from 'node:console';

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

  console.log('Password comparison:');
  console.log('Provided password:', password);
  console.log('Stored hash:', user.password_hash);
  console.log('Match result:', isValid);

  if (!isValid) {
    throw new UnauthorizedError('Email ou mot de passe incorrect');
  }

  const token = generateAccessToken(user.user_id, user.roles.label, user.email);
  const refreshToken = generateRefreshToken(user.user_id);

  return {
    // TODO: Reduce object to onlt return Id and token. Other info should be translitted differently
    userId: user.user_id,
    email: user.email,
    pseudonyme: user.pseudonyme,
    role: user.roles.label,
    token,
    refreshToken,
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
  //TODO: set to 12 for prod, this is using 1234 as password
  if (password.length < 4) {
    throw new ValidationError('Minimum 4 caractères');
  }

  const exists = await findByEmail(trimmedEmail);
  if (exists) throw new ConflictError('Email déjà utilisé');

  const hashedPassword = await bcrypt.hash(password, 10);
  // Generate random pseudo from first part of email
  // TODO: maybe find better, more unique algo
  const emailPrefix = trimmedEmail.split('@')[0];
  const pseudonyme = `${emailPrefix}${Date.now().toString().slice(-4)}`;
  console.log(emailPrefix);
  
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
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes from now

  // Save token to database
  await updateEmailVerificationToken(newUser.user_id, emailVerificationToken, expiresAt);

  // Send verification email
  await sendValidationCreateUserEmail(newUser.email, emailVerificationToken);

  return {
    userId: newUser.user_id,
    email: newUser.email,
    pseudonyme: newUser.pseudonyme,
    message: 'Un email de vérification a été envoyé. Veuillez cliquer sur le lien pour confirmer votre compte.',
  };
};

const refreshTokenService = async (refreshToken) => {
  try {
    const decoded = verifyToken(refreshToken);
    const user = await findById(decoded.userId);
    if (!user) {
      throw new UnauthorizedError('Utilisateur introuvable');
    }

    const newToken = generateAccessToken(user.user_id, user.roles.label, user.email);
    const newRefreshToken = generateRefreshToken(user.user_id);


    return {
      token: newToken,
      refreshToken: newRefreshToken,
    };
  } catch {
    throw new UnauthorizedError('Refresh toke invalide ou expiré');
  }
};

/**
 * Verify email with token and mark email as verified
 * Backend handles ALL verification logic - no automatic login
 * 1. Verify email verification token
 * 2. Update user email_verified to true
 * 3. Return success message
 */
const verifyEmailService = async (token) => {
  try {
    const decoded = verifyEmailToken(token);
    const user = await findById(decoded.userId);

    if (!user) {
      throw new UnauthorizedError('Utilisateur introuvable');
    }

    // Check if token is still valid (not expired in database)
    if (!user.email_verify_token || user.email_verify_token !== token) {
      throw new UnauthorizedError('Token de vérification invalide');
    }

    if (user.email_verify_expires && new Date() > user.email_verify_expires) {
      throw new UnauthorizedError('Token de vérification expiré');
    }

    // Verify email in database - mark email as verified
    const verifiedUser = await verifyEmailByToken(user.user_id, user.email);

    return {
      success: true,
      userId: verifiedUser.user_id,
      email: verifiedUser.email,
      message: 'Email vérifié avec succès. Veuillez vous connecter avec vos identifiants.',
    };
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      throw error;
    }
    throw new UnauthorizedError('Vérification d\'email échouée');
  }
};

export { loginService, registerService, refreshTokenService, verifyEmailService };
