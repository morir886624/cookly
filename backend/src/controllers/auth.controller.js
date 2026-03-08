import { revokeAllUserTokens } from '../repositories/auth.repository.js';
import {
  loginService,
  fetchMe,
  refreshTokenService,
  registerService,
  verifyEmailService,
  forgotPasswordService,
  resetPasswordService,
} from '../services/auth.service.js';
import { ValidationError } from '../utils/errors.js';
import setAuthCookies from '../utils/setAuhCookies.js';

/**
 * POST /api/auth/login
 * Login with email and password
 *
 * Request body: { email: string, password: string }
 * Note: Call /auth/me to fetch user data
 */
const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new ValidationError('Email et mot de passe requis');
  }

  const result = await loginService(email, password);
  setAuthCookies(res, result.accessToken, result.refreshToken);
  res.status(200).json({ success: true });
};

/**
 * GET /api/auth/me
 * Get current authenticated user data
 *
 * Response: { userId, email, pseudonyme, role }
 */
const getMe = async (req, res) => {
  const result = await fetchMe(req.user.userId);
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
 * Get new accessToken using refreshToken
 *
 * Request body: { refreshToken: string }
 */
const refresh = async (req, res) => {
  const refreshToken = req.cookies?.refresh_token;
  if (!refreshToken) {
    throw new ValidationError('Refresh token requis');
  }
  const result = await refreshTokenService(refreshToken);
  setAuthCookies(res, result.accessToken, result.refreshToken);
  res.status(200).json({ success: true });
};

/**
 * GET /api/auth/verify-email?token=<token>
 * Verify email with token from email link
 *
 * Query params: { token: string }
 */
const verifyEmail = async (req, res) => {
  const { token } = req.query;

  if (!token) {
    throw new ValidationError('Token de vérification requis');
  }

  const result = await verifyEmailService(token);
  setAuthCookies(res, result.accessToken, result.refreshToken);
  res.status(200).json({ success: true });
};

const logout = async (req, res) => {
  await revokeAllUserTokens(req.user.userId);
  res.clearCookie('access_token').clearCookie('refresh_token').json({ success: true });
};

const forgotPasswordHandler = async (req, res) => {
  const { email } = req.body;
  await forgotPasswordService(email);
  res.status(200).json({
    message:
      'Si cette adresse est associée à un compte, vous recevrez un email dans quelques instants.',
  });
};

const resetPasswordHandler = async (req, res) => {
  const { token, newPassword } = req.body;
  await resetPasswordService(token, newPassword);
  res.status(200).json({ message: 'Mot de passe réinitialisé avec succès' });
};

export {
  login,
  getMe,
  register,
  refresh,
  verifyEmail,
  logout,
  forgotPasswordHandler,
  resetPasswordHandler,
};
