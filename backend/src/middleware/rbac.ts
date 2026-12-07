import { NextFunction, Request, Response } from 'express';
import { RoleName } from '@prisma/client';
import { AppError } from '../utils/errors';

export function requirePermissions(...requiredPermissions: string[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new AppError('Authentication required.', 401, 'UNAUTHORIZED'));
    }

    if (req.user.role === 'SUPER_ADMIN') {
      return next();
    }

    const missing = requiredPermissions.filter(
      (code) => !req.user!.permissions.includes(code)
    );

    if (missing.length > 0) {
      return next(
        new AppError(
          `Insufficient permissions for this action. Required: ${missing.join(', ')}`,
          403,
          'FORBIDDEN'
        )
      );
    }

    return next();
  };
}

export function requireRoles(...allowedRoles: RoleName[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new AppError('Authentication required.', 401, 'UNAUTHORIZED'));
    }
    if (req.user.role === 'SUPER_ADMIN' || allowedRoles.includes(req.user.role)) {
      return next();
    }
    return next(new AppError('Your role is not authorized to perform this action.', 403, 'FORBIDDEN'));
  };
}
