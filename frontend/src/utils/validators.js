/**
 * Validation utilities for form fields
 *
 * Each validator is a factory function that returns a validation function.
 * Validation functions return null if valid, or an error message if invalid.
 *
 * @module validators
 *
 * @example
 * // In a form validation schema:
 * const schema = {
 *   email: [required('Email requis'), email('Format email invalide')],
 *   password: [required('Mot de passe requis'), minLength(8, 'Minimum 8 caractères')]
 * };
 */

/**
 * Required field validator
 *
 * @param {string} [message='Ce champ est requis'] - Custom error message
 * @returns {Function} Validator function that checks if value is truthy
 *
 * @example
 * const validator = required('Email obligatoire');
 * validator('') // returns 'Email obligatoire'
 * validator('test@mail.com') // returns null
 */
const required = (message = 'Ce champ est requis') => {
  return (value) => {
    if (!value || (typeof value === 'string' && value.trim() === '')) {
      return message;
    }
    return null;
  };
};

/**
 * Email format validator
 *
 * @param {string} [message='Format email invalide'] - Custom error message
 * @returns {Function} Validator function
 *
 * @example
 * const validator = email();
 * validator('invalid-email') // returns error message
 * validator('test@mail.com') // returns null
 */
const emailCheck = (message = 'Format email invalide') => {
  return (value) => {
    if (!value) return null;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(value) ? null : message;
  };
};

/**
 * Minimum length validator
 *
 * @param {number} length - Minimum required length
 * @param {string} [message] - Custom error message
 * @returns {Function} Validator function
 */
const minLength = (length, message = `Minimum ${length} caractères`) => {
  return (value) => {
    if (!value) return null;
    return value.length >= length ? null : message;
  };
};

/**
 * Maximum length validator
 *
 * @param {number} length - Maximum allowed length
 * @param {string} [message] - Custom error message
 * @returns {Function} Validator function
 */
const maxLength = (length, message = `Maximum ${length} caractères`) => {
  return (value) => {
    if (!value) return null;
    return value.length <= length ? null : message;
  };
};

/**
 * Password strength validator
 * Requires: at least 12 chars, at least 1 uppercase, at least 1 number
 *
 * @param {string} [message] - Custom error message
 * @returns {Function} Validator function
 *
 * @example
 * const validator = passwordStrength();
 * validator('weak') // returns error message
 * validator('Strong1234') // returns null
 */
const passwordStrength = (
  message = 'Le mot de passe doit contenir au moins 12 caractères, une majuscule et un chiffre'
) => {
  return (value) => {
    if (!value) return null;
    const hasMinLength = value.length >= 12;
    const hasUpperCase = /[A-Z]/.test(value);
    const hasNumber = /\d/.test(value);

    if (hasMinLength && hasUpperCase && hasNumber) {
      return null;
    }
    return message;
  };
};

/**
 * Duplicate name validator (case-insensitive, trimmed)
 *
 * @param {string[]} existingNames - Array of names to check against
 * @param {string} [message='Ce nom existe déjà'] - Custom error message
 * @returns {Function} Validator function
 */
const noDuplicate = (existingNames, message = 'Ce nom existe déjà') => {
  return (value) => {
    if (!value) return null;
    const normalised = value.trim().toLowerCase();
    const exists = existingNames.some((name) => name.trim().toLowerCase() === normalised);
    return exists ? message : null;
  };
};

export { required, emailCheck, minLength, maxLength, passwordStrength, noDuplicate };
