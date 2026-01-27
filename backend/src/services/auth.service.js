import { findByEmail, findById, createUser } from '../repositories/auth.repository.js';
import { ConflictError, UnauthorizedError, ValidationError } from '../utils/errors.js';
import bcrypt from 'bcrypt';
import { generateAccessToken, generateRefreshToken, verifyToken } from '../utils/jwt.js';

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

  const newUser = await createUser({
    email: trimmedEmail,
    password_hash: hashedPassword,
    pseudonyme: pseudonyme,
    name: '',
    surname: '',
    is_active: true,
    role_id: 1,
  });

  const token = generateAccessToken(newUser.user_id, newUser.roles.label, newUser.email);
  const refreshToken = generateRefreshToken(newUser.user_id);

  return {
    userId: newUser.user_id,
    email: newUser.email,
    pseudonyme: newUser.pseudonyme,
    role: newUser.roles.label,
    token,
    refreshToken,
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

export { loginService, registerService, refreshTokenService };
