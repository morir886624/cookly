import { verifyToken } from '../utils/jwt';
import { ForbiddenError, UnauthorizedError } from '../utils/errors';
import { prisma } from '../config/database';

const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedError('Token requis');
    }

    const token = authHeader.substring(7);

    if (!token || token === 'undefined' || token === 'null') {
      throw new UnauthorizedError('Accès interdit.');
    }

    const decoded = verifyToken(token);

    const user = await prisma.users.findUnique({
      where: { user_id: decoded.userId },
      include: { roles: true },
    });

    if (!user) {
      throw new UnauthorizedError('Utilisateur introuvable');
    }

    if (user.ban_until && new Date(user.ban_until) > new Date()) {
      throw new ForbiddenError(
        "Votre compte est banni jusqu'au " + new Date(user.ban_until).toLocaleDateString('fr-FR')
      );
    }

    req.user = {
      user_id: decoded.userId,
      role: user.roles.label,
    };
    next();
  } catch (error) {
    // Convert JWT library errors to our UnauthorizedError
    if (error.name === 'TokenExpiredError') {
      next(new UnauthorizedError('Vous devez vous reconnecter pour réaliser cette action'));
    } else if (error.name === 'JsonWebTokenError') {
      next(new UnauthorizedError("Erreur d'authentification"));
    } else {
      next(error); // Pass through custom errors
    }
  }
};
/**
 * Middleware to require admin role
 * Must be used AFTER authenticate middleware
 */
const requireAdmin = (req, res, next) => {
  if (req.user?.role !== 'admin') {
    throw new ForbiddenError('Accès réservé aux administrateurs');
  }
  next();
};

/**
 * Middleware to require moderator role
 * Must be used AFTER authenticate middleware
 */
const requireModerator = (req, res, next) => {
  if (req.user?.role !== 'moderator' && req.user.role !== 'admin') {
    throw new ForbiddenError('Accès réservé aux modérateurs');
  }
  next();
};

export { authenticate, requireAdmin, requireModerator };
