/* eslint-disable no-undef */
// Mock Prisma client for tests
export const prisma = {
  users: {
    findMany: jest.fn(),
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
  roles: {
    findMany: jest.fn(),
  },
};

export const PrismaClient = jest.fn(() => prisma);
