import {
  AppError,
  NotFoundError,
  ForbiddenError,
  ValidationError,
  UnauthorizedError,
  ConflictError,
  UnprocessableEntityError,
} from '../errors';

describe('customm error classes', () => {
  beforeEach(() => jest.clearAllMocks());

  it('AppError sets message, statusCode and errorCode', async () => {
    const err = new AppError('test message', 418, 'TEAPOT');
    expect(err.message).toBe('test message');
    expect(err.statusCode).toBe(418);
    expect(err.errorCode).toBe('TEAPOT');
    expect(err).toBeInstanceOf(Error);
  });

  it('NotFoundError has status 404 and default message', async () => {
    const err = new NotFoundError();
    expect(err.statusCode).toBe(404);
    expect(err.errorCode).toBe('NOT_FOUND');
    expect(err.message).toBe('Ressource introuvable');
    expect(err).toBeInstanceOf(Error);
  });

  it('ForbiddenError has status 403', async () => {
    const err = new ForbiddenError();
    expect(err.statusCode).toBe(403);
    expect(err.errorCode).toBe('FORBIDDEN');
    expect(err).toBeInstanceOf(Error);
  });

  it('ValidationError has status 400', () => {
    const err = new ValidationError();
    expect(err.statusCode).toBe(400);
    expect(err.errorCode).toBe('VALIDATION_ERROR');
    expect(err).toBeInstanceOf(Error);
  });

  it('UnauthorizedError has status 401', () => {
    const err = new UnauthorizedError();
    expect(err.statusCode).toBe(401);
    expect(err.errorCode).toBe('UNAUTHORIZED');
    expect(err).toBeInstanceOf(Error);
  });

  it('ConflictError has status 409', () => {
    const err = new ConflictError();
    expect(err.statusCode).toBe(409);
    expect(err.errorCode).toBe('CONFLICT');
    expect(err).toBeInstanceOf(Error);
  });

  it('UnprocessableEntityError has status 422', () => {
    const err = new UnprocessableEntityError();
    expect(err.statusCode).toBe(422);
    expect(err.errorCode).toBe('UNPROCESSABLE_ENTITY');
    expect(err).toBeInstanceOf(Error);
  });

  it('custom message overrides default', () => {
    const err = new NotFoundError('Recette introuvable');
    expect(err.message).toBe('Recette introuvable');
    expect(err).toBeInstanceOf(Error);
  });
});
