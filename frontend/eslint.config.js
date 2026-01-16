import js from '@eslint/js';
import globals from 'globals';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import prettier from 'eslint-config-prettier';
import jsdoc from 'eslint-plugin-jsdoc';

export default [
  // Ignore dist et node_modules
  {
    ignores: ['dist', 'node_modules'],
  },

  // Config globale
  js.configs.recommended,

  // Config React + JSDoc
  {
    files: ['**/*.{js,jsx}'],
    plugins: {
      react,
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
      jsdoc,
    },
    languageOptions: {
      globals: globals.browser,
      parserOptions: {
        ecmaVersion: 'latest',
        ecmaFeatures: { jsx: true },
        sourceType: 'module',
      },
    },
    settings: {
      react: {
        version: 'detect',
      },
    },
    rules: {
      // React
      ...react.configs.recommended.rules,
      ...react.configs['jsx-runtime'].rules,
      'react/prop-types': 'off',

      // React Hooks
      ...reactHooks.configs.recommended.rules,

      // React Refresh
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],

      // JavaScript général
      'no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
      'no-console': ['warn', { allow: ['warn', 'error'] }],

      // JSDoc - Version progressive
      'jsdoc/require-jsdoc': [
        'warn',
        {
          require: {
            ArrowFunctionExpression: true,
            FunctionExpression: true,
          },
          contexts: [
            // Composants React exportés (majuscule)
            'ExportNamedDeclaration > VariableDeclaration > VariableDeclarator[id.name=/^[A-Z]/] > ArrowFunctionExpression',
            // Custom hooks exportés (use*)
            'ExportNamedDeclaration > VariableDeclaration > VariableDeclarator[id.name=/^use/] > ArrowFunctionExpression',
          ],
          // Ignore les fonctions très courtes
          exemptEmptyFunctions: true,
        },
      ],
      'jsdoc/require-param': 'warn',
      'jsdoc/require-param-type': 'warn',
      'jsdoc/require-returns': 'warn',
      'jsdoc/require-returns-type': 'warn',
      'jsdoc/require-param-description': 'off',
      'jsdoc/require-returns-description': 'off',
      'jsdoc/check-types': 'warn',
      'jsdoc/check-param-names': ['warn', { enableFixer: false }],
    },
  },

  // Prettier (désactive les règles conflictuelles)
  prettier,
];
