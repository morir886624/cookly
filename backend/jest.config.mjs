/** @type {import('jest').Config} */
const config = {
  testEnvironment: 'node',

  // Transform ES modules with Babel
  transform: {
    '^.+\\.js$': 'babel-jest',
  },

  // Don't transform node_modules except specific packages if needed
  transformIgnorePatterns: [
    '/node_modules/',
    '/generated/', // Ignore Prisma generated files
  ],

  // Mock Prisma client automatically
  moduleNameMapper: {
    '^(\\.{1,2}/.*)\\.js$': '$1', // Handle .js extensions in imports
    '.*generated/prisma.*': '<rootDir>/src/__mocks__/prisma.js',
  },

  testMatch: ['**/__tests__/**/*.test.js'],
  collectCoverage: true,
  coverageDirectory: 'coverage',
  collectCoverageFrom: ['src/**/*.js', '!src/**/*.test.js', '!src/__mocks__/**'],
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  testTimeout: 10000,
};
export default config;
