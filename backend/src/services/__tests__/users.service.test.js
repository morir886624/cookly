import {
  findAllUsers,
  updateUserRole,
  fetchUserFavorites,
  addFavorites,
  removeFavorites,
  deleteAccountService,
  restoreAccountService,
  banUserService,
  unbanUserService,
  updateUserProfileService,
  updateUserAvatarService,
  exportUserDataService,
  updatePasswordService,
} from '../users.service.js';
import {
  fetchAll,
  updateRole,
  findById,
  findUserFavorites,
  addFavoriteToUser,
  removeFavoriteFromUser,
  markedForDeletion,
  banUser,
  unbanUser,
  restoreAccount,
  updateProfile,
  updateAvatar,
  updatePendingEmail,
  exportUserData,
  updatePassword,
} from '../../repositories/users.repository.js';
import {
  findByIdWithPassword,
  updateEmailVerificationToken,
} from '../../repositories/auth.repository.js';
import { generateEmailVerificationToken } from '../../utils/jwt.js';
import { sendEmailChangeVerification } from '../mail.service.js';
import bcrypt from 'bcrypt';
import cloudinary from '../../config/cloudinary.js';
import JSZip from 'jszip';
import { ValidationError, NotFoundError, ForbiddenError, UnauthorizedError } from '../../utils/errors.js';

jest.mock('../../repositories/users.repository.js');
jest.mock('../../repositories/auth.repository.js');
jest.mock('../../utils/jwt.js');
jest.mock('../mail.service.js');
jest.mock('bcrypt');
jest.mock('../../config/cloudinary.js', () => ({
  __esModule: true,
  default: { uploader: { upload_stream: jest.fn() } },
}));
jest.mock('jszip');

const mockUser = {
  user_id: 1,
  name: 'Marie',
  surname: 'Curie',
  pseudonyme: 'ChefMarie',
  email: 'marie@example.com',
  avatar_url: null,
  roles: { label: 'user' },
  password_hash: 'hashed',
  anonymized: false,
  marked_for_deletion_at: null,
  ban_until: null,
  created_at: new Date('2026-01-01'),
  updated_at: new Date('2026-01-01'),
};

/* ---------------------- findAllUsers ---------------------- */

describe('users.service - findAllUsers', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns users with recipesCreated and reviewsWritten mapped from _count', async () => {
    fetchAll.mockResolvedValue([
      {
        user_id: 1,
        pseudonyme: 'ChefMarie',
        roles: { label: 'user' },
        _count: { recipes: 3, reviews: 7 },
      },
    ]);

    const result = await findAllUsers();

    expect(result[0].userId).toBe(1);
    expect(result[0].pseudonyme).toBe('ChefMarie');
    expect(result[0].recipesCreated).toBe(3);
    expect(result[0].reviewsWritten).toBe(7);
    expect(result[0].Count).toBeUndefined();
  });

  it('defaults to 0 when _count is absent', async () => {
    fetchAll.mockResolvedValue([{ user_id: 2, pseudonyme: 'Nobody', roles: { label: 'user' } }]);

    const result = await findAllUsers();

    expect(result[0].recipesCreated).toBe(0);
    expect(result[0].reviewsWritten).toBe(0);
  });

  it('returns empty array when no users', async () => {
    fetchAll.mockResolvedValue([]);
    const result = await findAllUsers();
    expect(result).toEqual([]);
  });
});

/* ---------------------- updateUserRole ---------------------- */

describe('users.service - updateUserRole', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws ValidationError when newRoleLabel is missing', async () => {
    await expect(updateUserRole(1, '')).rejects.toThrow(ValidationError);
  });

  it('throws NotFoundError when user does not exist', async () => {
    findById.mockResolvedValue(null);
    await expect(updateUserRole(99, 'moderator')).rejects.toThrow(NotFoundError);
  });

  it('throws ForbiddenError when current user is admin', async () => {
    findById.mockResolvedValue({ ...mockUser, roles: { label: 'admin' } });
    await expect(updateUserRole(1, 'user')).rejects.toThrow(ForbiddenError);
  });

  it('throws ValidationError for invalid transition (user → admin)', async () => {
    findById.mockResolvedValue(mockUser);
    await expect(updateUserRole(1, 'admin')).rejects.toThrow(ValidationError);
  });

  it('promotes user to moderator', async () => {
    findById.mockResolvedValue(mockUser);
    updateRole.mockResolvedValue({ ...mockUser, roles: { label: 'moderator' } });

    const result = await updateUserRole(1, 'moderator');

    expect(updateRole).toHaveBeenCalledWith(1, 'moderator');
    expect(result.role).toBe('moderator');
  });

  it('demotes moderator to user', async () => {
    findById.mockResolvedValue({ ...mockUser, roles: { label: 'moderator' } });
    updateRole.mockResolvedValue(mockUser);

    const result = await updateUserRole(1, 'user');
    expect(result.role).toBe('user');
  });
});

/* ---------------------- fetchUserFavorites ---------------------- */

describe('users.service - fetchUserFavorites', () => {
  beforeEach(() => jest.clearAllMocks());

  it('uses average_difficulty when review_count >= 30', async () => {
    findUserFavorites.mockResolvedValue([
      {
        recipe_id: 5,
        title: 'Couscous',
        photo_url: null,
        declared_difficulty: 2,
        average_difficulty: 4,
        average_quality: 4.5,
        review_count: 35,
        created_at: new Date('2026-01-01'),
      },
    ]);

    const result = await fetchUserFavorites(1);

    expect(result[0].id).toBe(5);
    expect(result[0].difficulty).toBe(4);
  });

  it('uses declared_difficulty when review_count < 30', async () => {
    findUserFavorites.mockResolvedValue([
      {
        recipe_id: 6,
        title: 'Pizza',
        photo_url: null,
        declared_difficulty: 2,
        average_difficulty: 4,
        average_quality: 3,
        review_count: 5,
        created_at: new Date('2026-01-01'),
      },
    ]);

    const result = await fetchUserFavorites(1);
    expect(result[0].difficulty).toBe(2);
  });
});

/* ---------------------- addFavorites / removeFavorites ---------------------- */

describe('users.service - addFavorites', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws ValidationError when recipeId is missing', async () => {
    await expect(addFavorites(1, null)).rejects.toThrow(ValidationError);
  });

  it('returns success message on valid add', async () => {
    addFavoriteToUser.mockResolvedValue({});
    const result = await addFavorites(1, 5);
    expect(result.message).toBeDefined();
    expect(addFavoriteToUser).toHaveBeenCalledWith(1, 5);
  });
});

describe('users.service - removeFavorites', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws ValidationError when recipeId is missing', async () => {
    await expect(removeFavorites(1, null)).rejects.toThrow(ValidationError);
  });

  it('calls removeFavoriteFromUser on valid input', async () => {
    removeFavoriteFromUser.mockResolvedValue({});
    await removeFavorites(1, 5);
    expect(removeFavoriteFromUser).toHaveBeenCalledWith(1, 5);
  });
});

/* ---------------------- deleteAccountService ---------------------- */

describe('users.service - deleteAccountService', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws ValidationError when confirmPassword is missing', async () => {
    await expect(deleteAccountService(1, '')).rejects.toThrow(ValidationError);
  });

  it('throws NotFoundError when user does not exist', async () => {
    findByIdWithPassword.mockResolvedValue(null);
    await expect(deleteAccountService(99, 'password')).rejects.toThrow(NotFoundError);
  });

  it('throws ValidationError when user is admin', async () => {
    findByIdWithPassword.mockResolvedValue({ ...mockUser, roles: { label: 'admin' } });
    await expect(deleteAccountService(1, 'password')).rejects.toThrow(ValidationError);
  });

  it('throws UnauthorizedError when password is wrong', async () => {
    findByIdWithPassword.mockResolvedValue(mockUser);
    bcrypt.compare.mockResolvedValue(false);
    await expect(deleteAccountService(1, 'wrongpassword')).rejects.toThrow(UnauthorizedError);
  });

  it('calls markedForDeletion on success', async () => {
    findByIdWithPassword.mockResolvedValue(mockUser);
    bcrypt.compare.mockResolvedValue(true);
    markedForDeletion.mockResolvedValue({});

    await deleteAccountService(1, 'correctpassword');
    expect(markedForDeletion).toHaveBeenCalledWith(1);
  });
});

/* ---------------------- restoreAccountService ---------------------- */

describe('users.service - restoreAccountService', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws NotFoundError when user does not exist', async () => {
    findById.mockResolvedValue(null);
    await expect(restoreAccountService(99)).rejects.toThrow(NotFoundError);
  });

  it('throws ValidationError when account is not marked for deletion', async () => {
    findById.mockResolvedValue({ ...mockUser, anonymized: false });
    await expect(restoreAccountService(1)).rejects.toThrow(ValidationError);
  });

  it('throws ValidationError when 30-day window has passed', async () => {
    findById.mockResolvedValue({
      ...mockUser,
      anonymized: true,
      marked_for_deletion_at: new Date(Date.now() - 31 * 24 * 60 * 60 * 1000),
    });
    await expect(restoreAccountService(1)).rejects.toThrow(ValidationError);
  });

  it('calls restoreAccount and returns email when within 30-day window', async () => {
    findById.mockResolvedValue({
      ...mockUser,
      anonymized: true,
      marked_for_deletion_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    });
    restoreAccount.mockResolvedValue({});

    const result = await restoreAccountService(1);

    expect(restoreAccount).toHaveBeenCalledWith(1);
    expect(result.email).toBe('marie@example.com');
  });
});

/* ---------------------- banUserService ---------------------- */

describe('users.service - banUserService', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws ValidationError when reason is missing', async () => {
    await expect(banUserService(1, '', '2027-01-01')).rejects.toThrow(ValidationError);
  });

  it('throws ValidationError when until is missing', async () => {
    await expect(banUserService(1, 'Spam', null)).rejects.toThrow(ValidationError);
  });

  it('throws NotFoundError when user does not exist', async () => {
    findById.mockResolvedValue(null);
    await expect(banUserService(99, 'Spam', '2027-01-01')).rejects.toThrow(NotFoundError);
  });

  it('throws ForbiddenError when target is admin', async () => {
    findById.mockResolvedValue({ ...mockUser, roles: { label: 'admin' } });
    await expect(banUserService(1, 'Spam', '2027-01-01')).rejects.toThrow(ForbiddenError);
  });

  it('throws ValidationError when date is invalid', async () => {
    findById.mockResolvedValue(mockUser);
    await expect(banUserService(1, 'Spam', 'not-a-date')).rejects.toThrow(ValidationError);
  });

  it('calls banUser and returns mapped result on success', async () => {
    findById.mockResolvedValue(mockUser);
    const bannedAt = new Date();
    const banUntil = new Date('2027-01-01');
    banUser.mockResolvedValue({
      user_id: 1,
      pseudonyme: 'ChefMarie',
      email: 'marie@example.com',
      banned_at: bannedAt,
      ban_until: banUntil,
      ban_reason: 'Spam',
    });

    const result = await banUserService(1, 'Spam', '2027-01-01');

    expect(banUser).toHaveBeenCalledWith(1, 'Spam', expect.any(Date));
    expect(result.bannedAt).toBe(bannedAt);
    expect(result.banUntil).toBe(banUntil);
    expect(result.banReason).toBe('Spam');
  });
});

/* ---------------------- unbanUserService ---------------------- */

describe('users.service - unbanUserService', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws NotFoundError when user does not exist', async () => {
    findById.mockResolvedValue(null);
    await expect(unbanUserService(99)).rejects.toThrow(NotFoundError);
  });

  it('calls unbanUser and returns mapped result', async () => {
    findById.mockResolvedValue(mockUser);
    unbanUser.mockResolvedValue({ user_id: 1, pseudonyme: 'ChefMarie', email: 'marie@example.com' });

    const result = await unbanUserService(1);

    expect(unbanUser).toHaveBeenCalledWith(1);
    expect(result.id).toBe(1);
    expect(result.pseudonyme).toBe('ChefMarie');
  });
});

/* ---------------------- updateUserProfileService ---------------------- */

describe('users.service - updateUserProfileService', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws ValidationError when no field provided', async () => {
    await expect(updateUserProfileService(1, {})).rejects.toThrow(ValidationError);
  });

  it('throws NotFoundError when user does not exist', async () => {
    findById.mockResolvedValue(null);
    await expect(updateUserProfileService(99, { pseudonyme: 'New' })).rejects.toThrow(NotFoundError);
  });

  it('updates pseudonyme without triggering email flow', async () => {
    findById.mockResolvedValue(mockUser);
    updateProfile.mockResolvedValue({ ...mockUser, pseudonyme: 'NewName' });

    const result = await updateUserProfileService(1, { pseudonyme: 'NewName' });

    expect(updateProfile).toHaveBeenCalledWith(1, { pseudonyme: 'NewName' });
    expect(result.pseudonyme).toBe('NewName');
    expect(result.emailChangeRequested).toBe(false);
    expect(sendEmailChangeVerification).not.toHaveBeenCalled();
  });

  it('triggers email change flow when email differs from current', async () => {
    findById.mockResolvedValue(mockUser); // email: marie@example.com
    generateEmailVerificationToken.mockReturnValue('email-change-token');
    updatePendingEmail.mockResolvedValue({});
    updateEmailVerificationToken.mockResolvedValue({});
    sendEmailChangeVerification.mockResolvedValue({});

    const result = await updateUserProfileService(1, { email: 'new@example.com' });

    expect(updatePendingEmail).toHaveBeenCalledWith(1, 'new@example.com');
    expect(updateEmailVerificationToken).toHaveBeenCalledWith(1, 'email-change-token', expect.any(Date));
    expect(sendEmailChangeVerification).toHaveBeenCalledWith('new@example.com', 'email-change-token');
    expect(result.emailChangeRequested).toBe(true);
  });

  it('skips email flow when email is same as current', async () => {
    findById.mockResolvedValue(mockUser);
    updateProfile.mockResolvedValue({ ...mockUser, pseudonyme: 'NewName' });

    await updateUserProfileService(1, { email: 'marie@example.com', pseudonyme: 'NewName' });

    expect(sendEmailChangeVerification).not.toHaveBeenCalled();
    expect(updatePendingEmail).not.toHaveBeenCalled();
  });
});

/* ---------------------- updateUserAvatarService ---------------------- */

describe('users.service - updateUserAvatarService', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws ValidationError when no file provided', async () => {
    await expect(updateUserAvatarService(1, null)).rejects.toThrow(ValidationError);
  });

  it('throws NotFoundError when user does not exist', async () => {
    findById.mockResolvedValue(null);
    await expect(updateUserAvatarService(99, { buffer: Buffer.from('') })).rejects.toThrow(NotFoundError);
  });

  it('uploads to cloudinary and returns avatarUrl', async () => {
    findById.mockResolvedValue(mockUser);
    updateAvatar.mockResolvedValue({});

    cloudinary.uploader.upload_stream.mockImplementation((options, callback) => {
      callback(null, { secure_url: 'https://res.cloudinary.com/avatar.jpg' });
      return { end: jest.fn() };
    });

    const result = await updateUserAvatarService(1, { buffer: Buffer.from('fake-image') });

    expect(updateAvatar).toHaveBeenCalledWith(1, 'https://res.cloudinary.com/avatar.jpg');
    expect(result.avatarUrl).toBe('https://res.cloudinary.com/avatar.jpg');
  });
});

/* ---------------------- exportUserDataService ---------------------- */

describe('users.service - exportUserDataService', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws NotFoundError when user does not exist', async () => {
    exportUserData.mockResolvedValue(null);
    await expect(exportUserDataService(99)).rejects.toThrow(NotFoundError);
  });

  it('returns buffer and date, excludes sensitive fields from profil.json', async () => {
    exportUserData.mockResolvedValue({
      user_id: 1,
      name: 'Marie',
      surname: 'Curie',
      pseudonyme: 'ChefMarie',
      email: 'marie@example.com',
      avatar_url: null,
      pending_email: null,
      roles: { label: 'user' },
      created_at: new Date('2026-01-01'),
      updated_at: new Date('2026-01-01'),
      is_active: true,
      email_verified: true,
      password_hash: 'should-be-excluded',
      email_verify_token: 'should-be-excluded',
      password_reset_token: 'should-be-excluded',
      recipes: [],
      reviews: [],
      shopping_lists: [],
      active_shopping_lists: null,
      user_favorites: [],
      user_preferences: {},
      notifications: [],
    });

    const mockZipInstance = {
      file: jest.fn(),
      generateAsync: jest.fn().mockResolvedValue(Buffer.from('zip-content')),
    };
    JSZip.mockImplementation(() => mockZipInstance);

    const result = await exportUserDataService(1);

    expect(result.buffer).toBeInstanceOf(Buffer);
    expect(result.date).toBeDefined();

    const profilCall = mockZipInstance.file.mock.calls.find(([name]) => name === 'profil.json');
    expect(profilCall).toBeDefined();
    const profilData = JSON.parse(profilCall[1]);
    expect(profilData.passwordHash).toBeUndefined();
    expect(profilData.emailVerifyToken).toBeUndefined();
    expect(profilData.passwordResetToken).toBeUndefined();
    expect(profilData.userId).toBe(1);
    expect(profilData.email).toBe('marie@example.com');
  });
});

/* ---------------------- updatePasswordService ---------------------- */

describe('users.service - updatePasswordService', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws ForbiddenError when requestingUser is not the account owner', async () => {
    await expect(
      updatePasswordService(1, { oldPassword: 'old', newPassword: 'new' }, { userId: 99 })
    ).rejects.toThrow(ForbiddenError);
  });

  it('throws NotFoundError when user does not exist', async () => {
    findByIdWithPassword.mockResolvedValue(null);
    await expect(
      updatePasswordService(1, { oldPassword: 'old', newPassword: 'new' }, { userId: 1 })
    ).rejects.toThrow(NotFoundError);
  });

  it('throws UnauthorizedError when old password is wrong', async () => {
    findByIdWithPassword.mockResolvedValue(mockUser);
    bcrypt.compare.mockResolvedValue(false);
    await expect(
      updatePasswordService(1, { oldPassword: 'wrong', newPassword: 'new' }, { userId: 1 })
    ).rejects.toThrow(UnauthorizedError);
  });

  it('hashes new password with cost factor 10 and calls updatePassword', async () => {
    findByIdWithPassword.mockResolvedValue(mockUser);
    bcrypt.compare.mockResolvedValue(true);
    bcrypt.hash.mockResolvedValue('new-hashed');
    updatePassword.mockResolvedValue({});

    await updatePasswordService(1, { oldPassword: 'old', newPassword: 'newpassword123' }, { userId: 1 });

    expect(bcrypt.hash).toHaveBeenCalledWith('newpassword123', 10);
    expect(updatePassword).toHaveBeenCalledWith(1, 'new-hashed');
  });
});
