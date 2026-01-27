import { prisma } from '../config/database.js';
const findByEmail = async (email) =>
  prisma.users.findUnique({
    where: { email },
    include: { roles: true },
  });

const findById = async (userId) =>
  prisma.users.findUnique({
    where: { user_id: userId },
    include: { roles: true },
  });

const createUser = async (data) =>
  prisma.users.create({
    data,
    include: { roles: true },
  });

export { findByEmail, findById, createUser };
