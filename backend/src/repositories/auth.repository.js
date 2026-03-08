import { prisma } from '../config/database.js';
import { DateTime } from 'luxon';
const findByEmail = async (email) =>
  prisma.users.findUnique({
    where: { email },
    include: { roles: true },
  });

const findByIdWithPassword = async (userId) =>
  prisma.users.findUnique({
    where: { user_id: userId },
    include: { roles: true, user_preferences: true },
  });

const createUser = async (data) =>
  prisma.users.create({
    data,
    include: { roles: true },
  });

const updateEmailVerificationToken = async (userId, token, expiresAt) => {
  return prisma.users.update({
    where: { user_id: userId },
    data: {
      email_verify_token: token,
      email_verify_expires: expiresAt,
    },
    include: { roles: true },
  });
};
const verifyEmailByToken = async (userId) => {
  return prisma.users.update({
    where: { user_id: userId },
    data: {
      email_verified: true,
      email_verify_token: null,
      email_verify_expires: null,
    },
    include: { roles: true },
  });
};
const verifyEmailChange = async (userId, newEmail) => {
  return prisma.users.update({
    where: { user_id: userId },
    data: {
      email: newEmail,
      pending_email: null,
      email_verify_token: null,
      email_verify_expires: null,
    },
    include: { roles: true },
  });
};

const storeRefreshToken = async (userId, tokenHash, expiresAt) => {
  return prisma.refresh_tokens.create({
    data: { user_id: userId, token_hash: tokenHash, expires_at: expiresAt },
  });
};

const findRefreshToken = async (tokenHash) => {
  return prisma.refresh_tokens.findFirst({
    where: { token_hash: tokenHash },
  });
};

const revokeRefreshToken = async (tokenHash) => {
  return prisma.refresh_tokens.updateMany({
    where: { token_hash: tokenHash },
    data: { revoked_at: new Date() },
  });
};

const revokeAllUserTokens = async (userId) => {
  return prisma.refresh_tokens.updateMany({
    where: { user_id: userId, revoked_at: null },
    data: { revoked_at: new Date() },
  });
};

const deleteObsoleteTokens = async () => {
  return prisma.refresh_tokens.deleteMany({
    where: {
      OR: [
        { revoked_at: { lte: DateTime.now().minus({ days: 7 }).toJSDate() } },
        { expires_at: { lt: new Date() } },
      ],
    },
  });
};

const storeForgottenPasswordResetToken = async (userId, token, expiresAt) => {
  return prisma.users.update({
    where: { user_id: userId },
    data: {
      password_reset_token: token,
      password_reset_expires: expiresAt,
    },
  });
};

const resetUserForgottenPassword = async (userId, passwordHash) => {
  return prisma.users.update({
    where: { user_id: userId },
    data: {
      password_hash: passwordHash,
      password_reset_token: null,
      password_reset_expires: null,
    },
  });
};

export {
  findByEmail,
  findByIdWithPassword,
  createUser,
  updateEmailVerificationToken,
  verifyEmailByToken,
  verifyEmailChange,
  storeRefreshToken,
  findRefreshToken,
  revokeAllUserTokens,
  revokeRefreshToken,
  deleteObsoleteTokens,
  storeForgottenPasswordResetToken,
  resetUserForgottenPassword,
};
