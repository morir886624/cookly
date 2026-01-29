import {
  loginService,
  fetchMe,
  refreshTokenService,
  registerService,
  verifyEmailService,
} from '../services/auth.service.js';
import { ValidationError } from '../utils/errors.js';
import { verifyToken } from '../utils/jwt.js';

/**
 * POST /api/auth/login
 * Login with email and password
 *
 * Request body: { email: string, password: string }
 * Response: { token, refreshToken }
 * Note: Call /auth/me to fetch user data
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
 * GET /api/auth/me
 * Get current authenticated user data
 *
 * Headers: Authorization: Bearer <token>
 * Response: { userId, email, pseudonyme, role }
 */
const getMe = async (req, res) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new ValidationError('Token requis');
  }

  // TODO: Create auth middleware
  const token = authHeader.substring(7);
  const decoded = verifyToken(token);

  const result = await fetchMe(decoded.userId);
  res.status(200).json(result);
};

/**
 * POST /api/auth/register
 * Create new user account and send verification email
 *
 * Request body: { email: string, password: string }
 * Response: { success: true }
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
 * GET /api/auth/verify-email?token=<token>
 * Verify email with token from email link
 *
 * Query params: { token: string }
 * Response: { accessToken, refreshToken }
 */
const verifyEmail = async (req, res) => {
  const { token } = req.query;

  if (!token) {
    throw new ValidationError('Token de vérification requis');
  }

  const result = await verifyEmailService(token);
  res.status(200).json(result);
};

export { login, getMe, register, refresh, verifyEmail };
