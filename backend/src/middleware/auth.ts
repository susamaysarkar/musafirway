import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { prisma } from '../config/prisma';
import { AppError } from '../utils/errors';

interface AccessTokenPayload {
  sub: string;
  email: string;
  role: string;
}

export const ACCESS_COOKIE_NAME = 'mw_access_token';
export const REFRESH_COOKIE_NAME = 'mw_refresh_token';
export const LEGACY_ACCESS_COOKIE_NAME = 'av_access_token';
export const LEGACY_REFRESH_COOKIE_NAME = 'av_refresh_token';

export async function requireAuth(req: Request, _res: Response, next: NextFunction) {
  try {
    const bearer = req.headers.authorization?.startsWith('Bearer ')
      ? req.headers.authorization.slice(7)
      : undefined;
    const token =
      req.cookies?.[ACCESS_COOKIE_NAME] ||
      req.cookies?.[LEGACY_ACCESS_COOKIE_NAME] ||
      bearer;

    if (!token) {
      throw new AppError('Authentication required. Please sign in.', 401, 'UNAUTHORIZED');
    }

    const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET) as AccessTokenPayload;
    const user = await prisma.user.findUnique({
      where: { id: decoded.sub },
      include: {
        role: {
          include: {
            permissions: {
              include: { permission: true },
            },
          },
        },
      },
    });

    if (!user || !user.isActive || user.deletedAt) {
      throw new AppError('Account is inactive or unavailable.', 401, 'ACCOUNT_INACTIVE');
    }

    req.user = {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role.name,
      roleLabel: user.role.label,
      permissions: user.role.permissions.map((rp) => rp.permission.code),
    };

    next();
  } catch (err) {
    if (err instanceof AppError) {
      next(err);
      return;
    }
    next(new AppError('Invalid or expired session token.', 401, 'TOKEN_EXPIRED'));
  }
}
