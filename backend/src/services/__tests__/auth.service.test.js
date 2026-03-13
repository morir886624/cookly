import {
  loginService,
  fetchMe,
  registerService,
  refreshTokenService,
  verifyEmailService,
  forgotPasswordService,
  resetPasswordService,
} from '../auth.service.js';
import {
  findByEmail,
  findByIdWithPassword,
  createUser,
  updateEmailVerificationToken,
  verifyEmailByToken,
  verifyEmailChange,
  storeRefreshToken,
  findRefreshToken,
  revokeRefreshToken,
  revokeAllUserTokens,
  storeForgottenPasswordResetToken,
  resetUserForgottenPassword,
} from '../../repositories/auth.repository.js';
import {
  generateAccessToken,
  generateRefreshToken,
  generateEmailVerificationToken,
  verifyEmailToken,
} from '../../utils/jwt.js';
import { sendResetPasswordEmail, sendValidationCreateUserEmail } from '../mail.service.js';
import bcrypt from 'bcrypt';
import { UnauthorizedError, ValidationError, ConflictError, AppError } from '../../utils/errors.js';

jest.mock('../../repositories/auth.repository.js');
jest.mock('../../utils/jwt.js');
jest.mock('../mail.service.js');
jest.mock('bcrypt');

const mockUser = {
  user_id: 1,
  email: 'marie@example.com',
  password_hash: 'hashed',
  email_verified: true,
  anonymized: false,
  marked_for_deletion_at: null,
  roles: { label: 'user' },
  avatar_url: null,
  pseudonyme: 'ChefMarie',
  created_at: new Date('2026-01-01'),
  user_preferences: { default_servings: 2 },
  email_verify_token: 'valid-token',
  email_verify_expires: new Date(Date.now() + 86400000),
  pending_email: null,
  password_reset_token: 'reset-token',
  password_reset_expires: new Date(Date.now() + 86400000),
};

describe('auth.service - loginService', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws UnauthorizedError when user not found', async () => {
    findByEmail.mockResolvedValue(null);
    await expect(loginService('unknown@example.com', 'password')).rejects.toThrow(
      UnauthorizedError
    );
  });

  it('throws UnauthorizedError when password is wrong', async () => {
    findByEmail.mockResolvedValue(mockUser);
    bcrypt.compare.mockResolvedValue(false);
    await expect(loginService('marie@example.com', 'wrong')).rejects.toThrow(UnauthorizedError);
  });

  it('throws UnauthorizedError when account is anonymized without deletion date', async () => {
    findByEmail.mockResolvedValue({ ...mockUser, anonymized: true, marked_for_deletion_at: null });
    bcrypt.compare.mockResolvedValue(true);
    await expect(loginService('marie@example.com', 'password')).rejects.toThrow(UnauthorizedError);
  });

  it('throws UnauthorizedError when account is past 30-day deletion window', async () => {
    const deletionDate = new Date(Date.now() - 31 * 24 * 60 * 60 * 1000); // 31 days ago
    findByEmail.mockResolvedValue({
      ...mockUser,
      anonymized: true,
      marked_for_deletion_at: deletionDate,
    });
    bcrypt.compare.mockResolvedValue(true);
    await expect(loginService('marie@example.com', 'password')).rejects.toThrow(UnauthorizedError);
  });

  it('throws UnauthorizedError when email is not verified', async () => {
    findByEmail.mockResolvedValue({ ...mockUser, email_verified: false });
    bcrypt.compare.mockResolvedValue(true);
    await expect(loginService('marie@example.com', 'password')).rejects.toThrow(UnauthorizedError);
  });

  it('returns accessToken and refreshToken on valid login', async () => {
    findByEmail.mockResolvedValue(mockUser);
    bcrypt.compare.mockResolvedValue(true);
    generateAccessToken.mockReturnValue('access-token');
    generateRefreshToken.mockReturnValue('refresh-token');
    storeRefreshToken.mockResolvedValue({});

    const result = await loginService('marie@example.com', 'password');

    expect(result).toEqual({ accessToken: 'access-token', refreshToken: 'refresh-token' });
    expect(storeRefreshToken).toHaveBeenCalled();
  });

  it('throws UnauthorizedError when account is anonymized within deletion window', async () => {
    const deletionDate = new Date(Date.now() - 5 * 24 * 60 * 60 * 1000); // 5 days ago
    findByEmail.mockResolvedValue({
      ...mockUser,
      anonymized: true,
      marked_for_deletion_at: deletionDate,
    });
    bcrypt.compare.mockResolvedValue(true);
    await expect(loginService('marie@example.com', 'password')).rejects.toThrow(UnauthorizedError);
  });
});

describe('auth.service - fetchMe', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws UnauthorizedError when user not found', async () => {
    findByIdWithPassword.mockResolvedValue(null);
    await expect(fetchMe(99)).rejects.toThrow(UnauthorizedError);
  });

  it('returns mapped user object', async () => {
    findByIdWithPassword.mockResolvedValue(mockUser);
    const result = await fetchMe(1);
    expect(result.userId).toBe(1);
    expect(result.pseudonyme).toBe('ChefMarie');
    expect(result.role).toBe('user');
    expect(result.defaultServings).toBe(2);
    expect(result.password_hash).toBeUndefined();
    expect(result.emailVerifyToken).toBeUndefined();
    expect(result.passwordResetToken).toBeUndefined();
  });
});

describe('auth.service - registerService', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws ValidationError when email is missing', async () => {
    await expect(registerService('', 'password123456')).rejects.toThrow(ValidationError);
  });

  it('throws ValidationError when email has no @', async () => {
    await expect(registerService('notanemail', 'password123456')).rejects.toThrow(ValidationError);
  });

  it('throws ValidationError when password is too short', async () => {
    await expect(registerService('marie@example.com', 'short')).rejects.toThrow(ValidationError);
  });

  it('throws ConflictError when email already exists', async () => {
    findByEmail.mockResolvedValue(mockUser);
    await expect(registerService('marie@example.com', 'password123456')).rejects.toThrow(
      ConflictError
    );
  });

  it('throws AppError when email sending fails', async () => {
    findByEmail.mockResolvedValue(null);
    bcrypt.hash.mockResolvedValue('hashed');
    createUser.mockResolvedValue({ user_id: 2, email: 'new@example.com' });
    generateEmailVerificationToken.mockReturnValue('token');
    updateEmailVerificationToken.mockResolvedValue({});
    sendValidationCreateUserEmail.mockRejectedValue(new Error('SMTP down'));

    await expect(registerService('new@example.com', 'password123456')).rejects.toThrow(AppError);
  });

  it('returns { success: true } on valid registration', async () => {
    findByEmail.mockResolvedValue(null);
    bcrypt.hash.mockResolvedValue('hashed');
    createUser.mockResolvedValue({ user_id: 2, email: 'new@example.com' });
    generateEmailVerificationToken.mockReturnValue('token');
    updateEmailVerificationToken.mockResolvedValue({});
    sendValidationCreateUserEmail.mockResolvedValue({});

    const result = await registerService('new@example.com', 'password123456');
    expect(result).toEqual({ success: true });
    expect(bcrypt.hash).toHaveBeenCalledWith('password123456', 10);
  });
});

describe('auth.service - refreshTokenService', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws UnauthorizedError when token not found', async () => {
    findRefreshToken.mockResolvedValue(null);
    await expect(refreshTokenService('bad-token')).rejects.toThrow(UnauthorizedError);
  });

  // TODO: check auth.service.js, refreshTokenService if (store.revoked_at)
  // This is disabled for now.
  // it('revokes all tokens and throws when token is revoked', async () => {
  //   findRefreshToken.mockResolvedValue({
  //     user_id: 1,
  //     revoked_at: new Date(),
  //     expires_at: new Date(Date.now() + 10000),
  //   });
  //   revokeAllUserTokens.mockResolvedValue({});
  //   await expect(refreshTokenService('revoked-token')).rejects.toThrow(UnauthorizedError);
  //   expect(revokeAllUserTokens).toHaveBeenCalledWith(1);
  // });

  it('throws UnauthorizedError when token is expired', async () => {
    findRefreshToken.mockResolvedValue({
      user_id: 1,
      revoked_at: null,
      expires_at: new Date(Date.now() - 1000),
    });
    revokeRefreshToken.mockResolvedValue({});
    await expect(refreshTokenService('expired-token')).rejects.toThrow(UnauthorizedError);
  });

  it('returns new tokens on valid refresh', async () => {
    findRefreshToken.mockResolvedValue({
      user_id: 1,
      revoked_at: null,
      expires_at: new Date(Date.now() + 86400000),
    });
    findByIdWithPassword.mockResolvedValue(mockUser);
    revokeRefreshToken.mockResolvedValue({});
    generateAccessToken.mockReturnValue('new-access');
    generateRefreshToken.mockReturnValue('new-refresh');
    storeRefreshToken.mockResolvedValue({});

    const result = await refreshTokenService('valid-token');
    expect(result).toEqual({ accessToken: 'new-access', refreshToken: 'new-refresh' });
  });
});

describe('auth.service - verifyEmailService', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws when token is invalid', async () => {
    verifyEmailToken.mockImplementation(() => {
      throw new Error('invalid');
    });
    await expect(verifyEmailService('bad-token')).rejects.toThrow();
  });

  it('throws UnauthorizedError when token does not match stored token', async () => {
    verifyEmailToken.mockReturnValue({ userId: 1 });
    findByIdWithPassword.mockResolvedValue({ ...mockUser, email_verify_token: 'different-token' });
    await expect(verifyEmailService('valid-token')).rejects.toThrow(UnauthorizedError);
  });

  it('calls verifyEmailByToken for new account verification', async () => {
    verifyEmailToken.mockReturnValue({ userId: 1 });
    findByIdWithPassword.mockResolvedValue({ ...mockUser, pending_email: null });
    verifyEmailByToken.mockResolvedValue({});
    generateAccessToken.mockReturnValue('access');
    generateRefreshToken.mockReturnValue('refresh');
    storeRefreshToken.mockResolvedValue({});

    await verifyEmailService('valid-token');
    expect(verifyEmailByToken).toHaveBeenCalledWith(1);
    expect(verifyEmailChange).not.toHaveBeenCalled();
  });

  it('calls verifyEmailChange for email change verification', async () => {
    verifyEmailToken.mockReturnValue({ userId: 1, email: 'new@example.com' });
    findByIdWithPassword.mockResolvedValue({ ...mockUser, pending_email: 'new@example.com' });
    verifyEmailChange.mockResolvedValue({});
    generateAccessToken.mockReturnValue('access');
    generateRefreshToken.mockReturnValue('refresh');
    storeRefreshToken.mockResolvedValue({});

    await verifyEmailService('valid-token');
    expect(verifyEmailChange).toHaveBeenCalledWith(1, 'new@example.com');
    expect(verifyEmailByToken).not.toHaveBeenCalled();
  });

  it('throws UnauthorizedError when verification token is expired', async () => {
    verifyEmailToken.mockReturnValue({ userId: 1 });
    findByIdWithPassword.mockResolvedValue({
      ...mockUser,
      email_verify_expires: new Date(Date.now() - 1000),
    });
    await expect(verifyEmailService('valid-token')).rejects.toThrow(UnauthorizedError);
  });
});

describe('auth.service - forgotPasswordService', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns silently when user not found', async () => {
    findByEmail.mockResolvedValue(null);
    await expect(forgotPasswordService('unknown@example.com')).resolves.toBeUndefined();
    expect(storeForgottenPasswordResetToken).not.toHaveBeenCalled();
    expect(sendResetPasswordEmail).not.toHaveBeenCalled();
  });

  it('returns silently when email not verified', async () => {
    findByEmail.mockResolvedValue({ ...mockUser, email_verified: false });
    await expect(forgotPasswordService('marie@example.com')).resolves.toBeUndefined();
    expect(storeForgottenPasswordResetToken).not.toHaveBeenCalled();
    expect(sendResetPasswordEmail).not.toHaveBeenCalled();
  });

  it('stores token and sends email for valid user', async () => {
    findByEmail.mockResolvedValue(mockUser);
    generateEmailVerificationToken.mockReturnValue('reset-token');
    storeForgottenPasswordResetToken.mockResolvedValue({});
    sendResetPasswordEmail.mockResolvedValue({});

    await forgotPasswordService('marie@example.com');

    expect(storeForgottenPasswordResetToken).toHaveBeenCalled();
    expect(sendResetPasswordEmail).toHaveBeenCalledWith('marie@example.com', 'reset-token');
  });
});

describe('auth.service - resetPasswordService', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws UnauthorizedError when token is invalid', async () => {
    verifyEmailToken.mockImplementation(() => {
      throw new Error('invalid');
    });
    await expect(resetPasswordService('bad-token', 'newpassword')).rejects.toThrow(
      UnauthorizedError
    );
  });

  it('throws UnauthorizedError when reset token does not match', async () => {
    verifyEmailToken.mockReturnValue({ userId: 1 });
    findByIdWithPassword.mockResolvedValue({ ...mockUser, password_reset_token: 'different' });
    await expect(resetPasswordService('reset-token', 'newpassword')).rejects.toThrow(
      UnauthorizedError
    );
  });

  it('throws UnauthorizedError when reset token is expired', async () => {
    verifyEmailToken.mockReturnValue({ userId: 1 });
    findByIdWithPassword.mockResolvedValue({
      ...mockUser,
      password_reset_expires: new Date(Date.now() - 1000),
    });
    await expect(resetPasswordService('reset-token', 'newpassword')).rejects.toThrow(
      UnauthorizedError
    );
  });

  it('hashes password and calls resetUserForgottenPassword on success', async () => {
    verifyEmailToken.mockReturnValue({ userId: 1 });
    findByIdWithPassword.mockResolvedValue(mockUser);
    bcrypt.hash.mockResolvedValue('new-hashed');
    resetUserForgottenPassword.mockResolvedValue({});

    await resetPasswordService('reset-token', 'newpassword123');

    expect(bcrypt.hash).toHaveBeenCalledWith('newpassword123', 10);
    expect(resetUserForgottenPassword).toHaveBeenCalledWith(1, 'new-hashed');
  });
});
