/**
 * Custom error classes for consistent error throwing and handling
 * Each error has a statusCode and errorCode for API responses
 *
 */
class AppError extends Error {
  constructor(message, statusCode = 500, errorCode = 'INTERNAL_ERROR') {
    super(message);
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}
class NotFoundError extends AppError {
  constructor(message = 'Ressource introuvable') {
    super(message, 404, 'NOT_FOUND');
  }
}

class ForbiddenError extends AppError {
  constructor(message = 'Accès refusé') {
    super(message, 403, 'FORBIDDEN');
  }
}
class ValidationError extends AppError {
  constructor(message = 'Validation échouée') {
    super(message, 400, 'VALIDATION_ERROR');
  }
}
class UnauthorizedError extends AppError {
  constructor(message = 'Authentification requise') {
    super(message, 401, 'UNAUTHORIZED');
  }
}
class ConflictError extends AppError {
  constructor(message = 'Ressource dupliquée') {
    super(message, 409, 'CONFLICT');
  }
}
class UnprocessableEntityError extends AppError {
  constructor(message = 'Validation métier échouée') {
    super(message, 422, 'UNPROCESSABLE_ENTITY');
  }
}

export {
  AppError,
  NotFoundError,
  ForbiddenError,
  ValidationError,
  UnauthorizedError,
  ConflictError,
  UnprocessableEntityError,
};
