import type { Request, Response, NextFunction } from 'express';
import { parse } from 'cookie';
import { UserFactory } from '../utils/user/UserFactory';
import { logger } from '../logger';
import { Role } from '../utils/RoleUtils';
import type { User } from '../utils/user/User';

// Extend Express Request type
declare global {
    namespace Express {
        interface Request {
            user?: User;
        }
    }
}

export const authMiddleware = (routeName: string | null = null) => {
    const userFactory = new UserFactory();

    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            // If NextAuth is storing JWT in a cookie, it might be '__Secure-next-auth.session-token' or 'next-auth.session-token'.
            const cookies = parse(req.headers.cookie || '');
            const token = cookies['__Secure-next-auth.session-token'] || cookies['next-auth.session-token'];
            if (!token) {
                throw new Error('No token found in cookies');
            }

            if (routeName) {
                logger.info(`Auth ${routeName}: token found in cookies. Authenticating user.`);
            }
            // Trust only the token; body is optional extra data, not for auth
            req.user = await userFactory.createUserFromTokenAsync(token);

            if (routeName) {
                logger.info(`Auth ${routeName}: finished authenticating user`);
            }

            return next();
        } catch (error) {
            logger.error('Error with authentication: ', { error: { message: error.message, stack: error.stack } });
            return res.status(401).json({ success: false, message: 'Authentication failed' });
        }
    };
};

/**
 * Middleware to check if the authenticated user has one of the required roles
 * @param allowedRoles - One or more roles that are allowed to access the route
 * @returns Express middleware function
 *
 * @example
 * // Single role
 * router.post('/legendary-only', authMiddleware(), requireRole(Role.Legendary), handler);
 *
 * // Multiple roles
 * router.post('/admin', authMiddleware(), requireRole(Role.Legendary, Role.SuperMod), handler);
 */
export const requireRole = (...allowedRoles: Role[]) => {
    return (req: Request, res: Response, next: NextFunction) => {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required'
            });
        }

        const userRole = req.user.getRole();

        if (!allowedRoles.includes(userRole)) {
            logger.warn(`Access denied for user ${req.user.getId()} with role ${userRole}. Required: ${allowedRoles.join(', ')}`);
            return res.status(403).json({
                success: false,
                message: 'Insufficient permissions'
            });
        }

        next();
    };
};

/**
 * Middleware to check if the user has SuperMod role
 * Allows: SuperMod only
 */
export const requireModerator = () => requireRole(Role.SuperMod);

/**
 * Middleware to check if the user can handle card variants
 * Allows: Iconic, Enchanted
 */
export const requireCardVariantHandler = () => requireRole(Role.SuperMod, Role.Iconic, Role.Enchanted, Role.Bot);


/**
 * Middleware to check if the user can handle card backs
 * Allows: Iconic, Enchanted, Legendary
 */
export const requireCardBackHandler = () => requireRole(Role.SuperMod, Role.Iconic, Role.Enchanted, Role.Legendary, Role.Bot);


/**
 * Middleware to check if the user can handle backgrounds
 * Allows: SuperMod, Iconic, Enchanted, Legendary
 */
export const requireBackgroundHandler = () => requireRole(Role.SuperMod, Role.Iconic, Role.Enchanted, Role.Legendary, Role.Bot);