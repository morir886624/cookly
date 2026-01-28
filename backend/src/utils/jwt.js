import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

/**
 * Generate access token (short-lived, 1 hour)
 * @param {number} userId - User ID
 * @param {string} role - User role (user, moderator, admin)
 * @param {string} email - User email
 * @returns {string} JWT access token
 */
const generateAccessToken = (userId, role, email) =>
  jwt.sign({ userId, role, email }, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRE });

/**
 * Generate refresh token (long-lived, 7 days)
 * Used to get new access tokens without re-logging in
 * @param {number} userId - User ID
 * @returns {string} JWT refresh token
 */
const generateRefreshToken = (userId) =>
  jwt.sign({ userId }, env.JWT_SECRET, { expiresIn: env.REFRESH_TOKEN_EXPIRE });

/**
 * Verify and decode token
 * @param {string} token - JWT token to verify
 * @returns {object} Decoded token payload
 * @throws {Error} If token invalid or expired
 */
const verifyToken = (token) => jwt.verify(token, env.JWT_SECRET);

/**
 * Generate email verification token (short-lived, 15 minutes)
 * @param {number} userId - User ID
 * @param {string} email - User email
 * @returns {string} JWT email verification token
 */
const generateEmailVerificationToken = (userId, email) =>
  jwt.sign({ userId, email }, env.JWT_SECRET, { expiresIn: '15m' });

/**
 * Verify and decode email verification token
 * @param {string} token - Email verification token
 * @returns {object} Decoded token payload
 * @throws {Error} If token invalid or expired
 */
const verifyEmailToken = (token) => jwt.verify(token, env.JWT_SECRET);

export {
  generateAccessToken,
  generateRefreshToken,
  verifyToken,
  generateEmailVerificationToken,
  verifyEmailToken
};
