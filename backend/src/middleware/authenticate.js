import { verifyToken } from '../utils/jwt';
import { UnauthorizedError } from '../utils/errors';
import { prisma } from '../config/database';

const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedError('Token requis');
    }

    const token = authHeader.substring(7);
    const decoded = verifyToken(token);

    const user = await prisma.users.findUnique({
      where: { user_id: decoded.userId },
      include: { roles: true },
    });

    if (!user) {
      throw new UnauthorizedError('Utilisateur introuvable');
    }

    req.user = {
      user_id: decoded.userId,
      role: user.roles.label,
    };
    next();
  } catch (error) {
    // Convert JWT library errors to our UnauthorizedError
    if (error.name === 'TokenExpiredError' || error.name === 'JsonWebTokenError') {
      next(new UnauthorizedError('Token invalide ou expiré'));
    } else {
      next(error); // Pass through custom errors
    }
  }
};
export { authenticate };
