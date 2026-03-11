import {
  generateAccessToken,
  generateRefreshToken,
  verifyToken,
  generateEmailVerificationToken,
  verifyEmailToken,
} from '../jwt.js';

jest.mock('../../config/env.js', () => ({
  env: {
    JWT_SECRET: 'test-secret',
    JWT_EXPIRE: '1h',
    REFRESH_TOKEN_EXPIRE: '7d',
  },
}));

describe('jwt utils', () => {
  describe('generateAccessToken', () => {
    it('returns a JWT String', () => {
      const token = generateAccessToken(1);
      expect(typeof token).toBe('string');
      expect(token.split('.')).toHaveLength(3);
    });

    it('payload conatains userId', async () => {
      const token = generateAccessToken(42);
      const payload = JSON.parse(Buffer.from(token.split('.')[1], 'base64').toString());
      expect(payload.userId).toBe(42);
    });

    describe('generateRefreshToken', () => {
      it('returns a JWT string with userId in payload', () => {
        const token = generateRefreshToken(5);
        const payload = JSON.parse(Buffer.from(token.split('.')[1], 'base64').toString());
        expect(payload.userId).toBe(5);
      });
    });
    describe('verifyToken', () => {
      it('returns decoded payload for a valid token', () => {
        const token = generateAccessToken(99);
        const decoded = verifyToken(token);
        expect(decoded.userId).toBe(99);
      });

      it('throws for an invalid token', () => {
        expect(() => verifyToken('not.a.token')).toThrow();
      });

      it('throws for a tampered token', () => {
        const token = generateAccessToken(1);
        expect(() => verifyToken(token + 'tampered')).toThrow();
      });
    });

    describe('generateEmailVerificationToken', () => {
      it('payload contains userId and email', () => {
        const token = generateEmailVerificationToken(7, 'test@example.com');
        const decoded = verifyEmailToken(token);
        expect(decoded.userId).toBe(7);
        expect(decoded.email).toBe('test@example.com');
      });
    });
  });
});
