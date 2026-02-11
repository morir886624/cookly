import js from '@eslint/js';
import globals from 'globals';
import prettier from 'eslint-config-prettier';

export default [
  // Ignore node_modules
  {
    ignores: ['node_modules', '**/__tests__/*'],
  },

  // Global config
  js.configs.recommended,

  // Node.js specific config
  {
    files: ['**/*.js'],
    languageOptions: {
      globals: globals.node,
      parserOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module',
      },
    },
    rules: {
      // JavaScript général
      'no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
      'no-console': 'off',
      'no-process-exit': 'warn',
      'no-inner-declarations': 'off',
    },
  },

  // Prettier (désactive les règles conflictuelles)
  prettier,
];
