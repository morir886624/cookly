import {
  authenticate,
  requireAdmin,
  requireModerator,
  optionalAuthenticate,
} from '../authenticate.js';
import { verifyToken } from '../../utils/jwt.js';
import { findById } from '../../repositories/users.repository.js';
import { ForbiddenError, UnauthorizedError } from '../../utils/errors.js';

jest.mock('../../utils/jwt.js');
jest.mock('../../repositories/users.repository.js');

const mockUser = {
  user_id: 1,
  pseudonyme: 'ChefMarie',
  ban_until: null,
  roles: { label: 'user' },
};

describe('authenticate middleware', () => {
  let req, res, next;

  beforeEach(() => {
    req = { cookies: { access_token: 'valide-token' } };
    res = {};
    next = jest.fn();
    jest.clearAllMocks();
  });

  it('calls next(UnauthirizedError) when no cookie', async () => {
    req.cookies = {};

    await authenticate(req, res, next);
    expect(next).toHaveBeenCalledWith(expect.any(UnauthorizedError));
  });

  it('sets req.user and calls next() for valide token and existing user', async () => {
    verifyToken.mockReturnValue({ userId: 1 });
    findById.mockResolvedValue(mockUser);

    await authenticate(req, res, next);
    expect(req.user).toEqual({ userId: 1, role: 'user' });
    expect(next).toHaveBeenCalledWith();
  });

  it('calls next(UnauthorizedError) when user not found', async () => {
    verifyToken.mockReturnValue({ userId: 99 });
    findById.mockResolvedValue(null);

    await authenticate(req, res, next);

    expect(next).toHaveBeenCalledWith(expect.any(UnauthorizedError));
  });

  it('calls next(ForbiddenError) when user is banned', async () => {
    verifyToken.mockReturnValue({ userId: 1 });
    findById.mockResolvedValue({
      ...mockUser,
      ban_until: new Date(Date.now() + 86400000),
    });

    await authenticate(req, res, next);

    expect(next).toHaveBeenCalledWith(expect.any(ForbiddenError));
  });

  it('calls next(UnauthorizedError', async () => {
    const error = new Error('jwt expired');
    error.name = 'TokenExpiredError';
    verifyToken.mockImplementation(() => {
      throw error;
    });

    await authenticate(req, res, next);
    expect(next).toHaveBeenCalledWith(expect.any(UnauthorizedError));
  });

  it('calls next(UnauthorizedError) on JsonwebTokenError', async () => {
    const error = new Error('invalid token');
    error.name = 'JsonWebTokenError';
    verifyToken.mockImplementation(() => {
      throw error;
    });

    await authenticate(req, res, next);

    expect(next).toHaveBeenCalledWith(expect.any(UnauthorizedError));
  });
});

describe('requireAdmin', () => {
  let req, res, next;
  beforeEach(() => {
    res = {};
    next = jest.fn();
  });

  it('throws ForbiddenError when user is not admin', async () => {
    req = { user: { role: 'user' } };
    expect(() => requireAdmin(req, res, next)).toThrow(ForbiddenError);
  });

  it('calls next() when user is admin', async () => {
    req = { user: { role: 'admin' } };
    requireAdmin(req, res, next);
    expect(next).toHaveBeenCalledWith();
  });
});

describe('requireModerator middleware', () => {
  let req, res, next;
  beforeEach(() => {
    res = {};
    next = jest.fn();
  });

  it('throws ForbiddenError when for regular user', async () => {
    req = { user: { role: 'user' } };
    expect(() => requireModerator(req, res, next)).toThrow(ForbiddenError);
  });

  it('calls next() for moderator', async () => {
    req = { user: { role: 'moderator' } };
    requireModerator(req, res, next);
    expect(next).toHaveBeenCalledWith();
  });

  it('calls next() for admin', async () => {
    req = { user: { role: 'admin' } };
    requireModerator(req, res, next);
    expect(next).toHaveBeenCalledWith();
  });
});

describe('optionalAuthenticate middleware', () => {
  let req, res, next;
  beforeEach(() => {
    res = {};
    next = jest.fn();
    jest.clearAllMocks();
  });

  it('sets req.user to null and calls next() when no token', async () => {
    req = { cookies: {} };

    await optionalAuthenticate(req, res, next);

    expect(req.user).toBeNull();
    expect(next).toHaveBeenCalledWith();
  });

  it('sets req.user when token is valid', async () => {
    req = { cookies: { access_token: 'valid-token' } };
    verifyToken.mockReturnValue({ userId: 1 });
    findById.mockResolvedValue(mockUser);

    await optionalAuthenticate(req, res, next);

    expect(req.user).toEqual({ userId: 1, role: 'user' });
    expect(next).toHaveBeenCalledWith();
  });

  it('sets req.user to null when user not found', async () => {
    req = { cookies: { access_token: 'valid-token' } };
    verifyToken.mockReturnValue({ userId: 99 });
    findById.mockResolvedValue(null);

    await optionalAuthenticate(req, res, next);

    expect(req.user).toBeNull();
    expect(next).toHaveBeenCalledWith();
  });

  it('sets req.user to null on any JWT error — never propagates', async () => {
    req = { cookies: { access_token: 'expired-token' } };
    verifyToken.mockImplementation(() => {
      throw new Error('jwt expired');
    });

    await optionalAuthenticate(req, res, next);

    expect(req.user).toBeNull();
    expect(next).toHaveBeenCalledWith(); // no error passed to next
  });
});
