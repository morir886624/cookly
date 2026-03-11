import validate from '../../middleware/validate';
import { ValidationError } from '../../utils/errors.js';

describe('validate middleware', () => {
  let req, res, next;

  beforeEach(() => {
    req = { body: { name: 'Thomas' } };
    res = {};
    next = jest.fn();
  });

  it('calls next() with no error when schema is valid', () => {
    const schema = {
      safeParse: jest.fn().mockReturnValue({ success: true, data: { name: 'Thomas' } }),
    };

    validate(schema)(req, res, next);

    expect(next).toHaveBeenCalledWith();
    expect(req.body).toEqual({ name: 'Thomas' });
  });

  it('sets req.body to the parsed data (strips unknown fields)', () => {
    const schema = {
      safeParse: jest.fn().mockReturnValue({ success: true, data: { name: 'Thomas' } }),
    };
    req.body = { name: 'Thomas', unknown: 'field' };

    validate(schema)(req, res, next);

    expect(req.body).toEqual({ name: 'Thomas' });
  });

  it('calls next() with ValidationError when schema fails', () => {
    const schema = {
      safeParse: jest.fn().mockReturnValue({
        success: false,
        error: { issues: [{ message: 'Champ requis' }] },
      }),
    };

    validate(schema)(req, res, next);

    expect(next).toHaveBeenCalledWith(expect.any(ValidationError));
  });

  it('joins multiple error messages with a comma', () => {
    const schema = {
      safeParse: jest.fn().mockReturnValue({
        success: false,
        error: { issues: [{ message: 'Champ requis' }, { message: 'Format invalide' }] },
      }),
    };

    validate(schema)(req, res, next);

    const error = next.mock.calls[0][0];
    expect(error.message).toBe('Champ requis, Format invalide');
  });
});
