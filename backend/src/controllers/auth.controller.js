import { log } from 'node:console';
import { loginService, refreshTokenService, registerService, verifyEmailService } from '../services/auth.service.js';
import { ValidationError } from '../utils/errors.js';

/**
 * POST /api/auth/login
 * Login with email and password
 *
 * Request body: { email: string, password: string }
 * Response: { userId, token, refreshToken, role, email, pseudonyme }
 */
const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new ValidationError('Email et mot de passe requis');
  }

  const result = await loginService(email, password);

  res.status(200).json(result);
};

/**
 * POST /api/auth/register
 * Create new user account
 *
 * Request body: { email: string, password: string }
 * Response: { userId, token, refreshToken, role, email, pseudonyme }
 */
const register = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    throw new ValidationError('Email et mot de passe requis');
  }
  const result = await registerService(email, password);
  res.status(201).json(result);
};

/**
 * POST /api/auth/refresh
 * Get new access token using refresh token
 *
 * Request body: { refreshToken: string }
 * Response: { token, refreshToken }
 */
const refresh = async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) {
    throw new ValidationError('Refresh token requis');
  }
  const result = await refreshTokenService(refreshToken);

  res.status(200).json(result);
};

/**
 * POST /api/auth/verify-email?token=<token>
 * Verify email with token from email link
 *
 * Query params: { token: string }
 * Response: { userId, token, refreshToken, role, email, pseudonyme, message }
 */
const verifyEmail = async (req, res) => {
  const { token } = req.query;

  if (!token) {
    throw new ValidationError('Token de vérification requis');
  }

  const result = await verifyEmailService(token);
  res.status(200).json(result);
};

export {
  login,
  register,
  refresh,
  verifyEmail
};
