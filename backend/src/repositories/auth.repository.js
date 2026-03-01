import { prisma } from '../config/database.js';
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

export {
  findByEmail,
  findByIdWithPassword,
  createUser,
  updateEmailVerificationToken,
  verifyEmailByToken,
  verifyEmailChange,
};
