// src/services/__tests__/users.service.test.js
import { findAllUsers } from '../users.service.js';
import { fetchAll } from '../../repositories/users.repository.js';

jest.mock('../../repositories/users.repository.js');
jest.mock('../mail.service.js');

describe('users.service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should transform user data correctly', async () => {
    fetchAll.mockResolvedValue([
      {
        user_id: 1,
        name: 'Marie',
        surname: 'Dupont',
        pseudonyme: 'ChefMarie',
        email: 'marie@example.com',
        is_active: true,
        created_at: '2025-01-05T10:00:00Z',
        updated_at: '2025-01-05T10:00:00Z',
        roles: { role_id: 1, label: 'admin' },
      },
    ]);

    const result = await findAllUsers();

    expect(result[0].userId).toBe(1);
    expect(result[0].roles.label).toBe('admin');
    expect(result[0].isActive).toBe(true);
  });

  it('should return empty array when no users', async () => {
    fetchAll.mockResolvedValue([]);

    const result = await findAllUsers();

    expect(result).toEqual([]);
  });
});
