import { verifyToken } from '../utils/jwt';
import { ForbiddenError, UnauthorizedError } from '../utils/errors';
import { findById } from '../repositories/users.repository';

const authenticate = async (req, res, next) => {
  try {
    const accessToken = req.cookies?.access_token;

    if (!accessToken) {
      throw new UnauthorizedError('Accès interdit.');
    }

    const decoded = verifyToken(accessToken);
    const user = await findById(decoded.userId);
    if (!user) {
      throw new UnauthorizedError('Utilisateur introuvable');
    }

    if (user.ban_until && new Date(user.ban_until) > new Date()) {
      throw new ForbiddenError(
        "Votre compte est banni jusqu'au " + new Date(user.ban_until).toLocaleDateString('fr-FR')
      );
    }

    req.user = {
      userId: decoded.userId,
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

const optionalAuthenticate = async (req, res, next) => {
  const accessToken = req.cookies?.access_token;

  if (!accessToken) {
    req.user = null;
    return next();
  }

  try {
    const decoded = verifyToken(accessToken);
    const user = await findById(decoded.userId);

    if (!user) {
      req.user = null;
      return next();
    }

    req.user = {
      userId: decoded.userId,
      role: user.roles.label,
    };
    next();
  } catch {
    // TODO: be aware that might cause issues, maybe remove if block
    // if (error.name === 'TokenExpiredError') {
    //   return next(new UnauthorizedError('Vous devez vous reconnecter pour réaliser cette action'));
    // }
    // Any other JWT error (malformed, etc.) → treat as guest
    req.user = null;
    next();
  }
};

export { authenticate, requireAdmin, requireModerator, optionalAuthenticate };
