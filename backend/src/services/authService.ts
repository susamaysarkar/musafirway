import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { sendPlatformEmail } from '../config/mailer';
import { prisma } from '../config/prisma';
import { AppError } from '../utils/errors';
import { recordActivity } from '../utils/activity';
import { buildPasswordResetEmail } from '../utils/emailTemplates';

function hashToken(raw: string): string {
  return crypto.createHash('sha256').update(raw).digest('hex');
}

function signAccessToken(payload: { sub: string; email: string; role: string }): string {
  return jwt.sign(payload, env.JWT_ACCESS_SECRET, {
    expiresIn: env.JWT_ACCESS_EXPIRES_IN as jwt.SignOptions['expiresIn'],
  });
}

function signRefreshToken(payload: { sub: string }): string {
  return jwt.sign(payload, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRES_IN as jwt.SignOptions['expiresIn'],
  });
}

export const authService = {
  async login(params: { email: string; password: string; ipAddress?: string; userAgent?: string }) {
    const email = params.email.trim().toLowerCase();
    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        employeeProfile: true,
        role: {
          include: {
            permissions: { include: { permission: true } },
          },
        },
      },
    });

    if (!user || user.deletedAt) {
      throw new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS');
    }

    if (!user.isActive) {
      throw new AppError(
        'Your employee account has been deactivated. Contact a Super Admin.',
        403,
        'ACCOUNT_DEACTIVATED'
      );
    }

    const valid = await bcrypt.compare(params.password, user.passwordHash);
    if (!valid) {
      throw new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS');
    }

    const accessToken = signAccessToken({
      sub: user.id,
      email: user.email,
      role: user.role.name,
    });
    const refreshToken = signRefreshToken({ sub: user.id });

    await prisma.$transaction([
      prisma.user.update({
        where: { id: user.id },
        data: { lastLoginAt: new Date() },
      }),
      prisma.refreshToken.create({
        data: {
          tokenHash: hashToken(refreshToken),
          userId: user.id,
          ipAddress: params.ipAddress || null,
          userAgent: params.userAgent || null,
          expiresAt: new Date(Date.now() + 7 * 86400 * 1000),
        },
      }),
    ]);

    await recordActivity(prisma, {
      action: 'AUTH_LOGIN',
      module: 'Security',
      entityType: 'User',
      entityId: user.id,
      summary: `${user.fullName} (${user.role.label}) signed in to the Admin Platform`,
      actorId: user.id,
      ipAddress: params.ipAddress,
    });

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        phone: user.phone,
        role: user.role.name,
        roleLabel: user.role.label,
        department: user.employeeProfile?.department || 'Administration',
        designation: user.employeeProfile?.designation || user.role.label,
        permissions: user.role.permissions.map((rp) => rp.permission.code),
      },
    };
  },

  async refresh(rawRefreshToken?: string) {
    if (!rawRefreshToken) {
      throw new AppError('Refresh token missing.', 401, 'NO_REFRESH_TOKEN');
    }

    let decoded: { sub: string };
    try {
      decoded = jwt.verify(rawRefreshToken, env.JWT_REFRESH_SECRET) as { sub: string };
    } catch {
      throw new AppError('Refresh token expired or invalid.', 401, 'INVALID_REFRESH_TOKEN');
    }

    const tokenHash = hashToken(rawRefreshToken);
    const stored = await prisma.refreshToken.findUnique({
      where: { tokenHash },
      include: {
        user: {
          include: {
            employeeProfile: true,
            role: {
              include: { permissions: { include: { permission: true } } },
            },
          },
        },
      },
    });

    if (!stored || stored.revokedAt || stored.expiresAt < new Date() || stored.userId !== decoded.sub) {
      throw new AppError('Session expired. Please sign in again.', 401, 'SESSION_REVOKED');
    }

    if (!stored.user.isActive || stored.user.deletedAt) {
      throw new AppError('User account inactive.', 401, 'ACCOUNT_INACTIVE');
    }

    const newAccessToken = signAccessToken({
      sub: stored.user.id,
      email: stored.user.email,
      role: stored.user.role.name,
    });
    const newRefreshToken = signRefreshToken({ sub: stored.user.id });

    await prisma.$transaction([
      prisma.refreshToken.update({
        where: { id: stored.id },
        data: { revokedAt: new Date() },
      }),
      prisma.refreshToken.create({
        data: {
          tokenHash: hashToken(newRefreshToken),
          userId: stored.user.id,
          expiresAt: new Date(Date.now() + 7 * 86400 * 1000),
        },
      }),
    ]);

    return {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
      user: {
        id: stored.user.id,
        email: stored.user.email,
        fullName: stored.user.fullName,
        phone: stored.user.phone,
        role: stored.user.role.name,
        roleLabel: stored.user.role.label,
        department: stored.user.employeeProfile?.department || 'Administration',
        designation: stored.user.employeeProfile?.designation || stored.user.role.label,
        permissions: stored.user.role.permissions.map((rp) => rp.permission.code),
      },
    };
  },

  async logout(rawRefreshToken?: string, actorId?: string) {
    if (rawRefreshToken) {
      await prisma.refreshToken.updateMany({
        where: { tokenHash: hashToken(rawRefreshToken) },
        data: { revokedAt: new Date() },
      });
    }
    if (actorId) {
      await recordActivity(prisma, {
        action: 'AUTH_LOGOUT',
        module: 'Security',
        entityType: 'User',
        entityId: actorId,
        summary: 'User signed out from the Admin Platform',
        actorId,
      });
    }
  },

  async getCurrentProfile(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        employeeProfile: true,
        role: {
          include: { permissions: { include: { permission: true } } },
        },
      },
    });
    if (!user || !user.isActive || user.deletedAt) {
      throw new AppError('User not found', 404, 'USER_NOT_FOUND');
    }
    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      phone: user.phone,
      role: user.role.name,
      roleLabel: user.role.label,
      department: user.employeeProfile?.department || 'Administration',
      designation: user.employeeProfile?.designation || user.role.label,
      permissions: user.role.permissions.map((rp) => rp.permission.code),
    };
  },

  async requestPasswordReset(rawEmail: string, ipAddress?: string) {
    const email = rawEmail.trim().toLowerCase();
    const user = await prisma.user.findUnique({ where: { email } });

    // Non-enumerating response: send email only if active account exists
    if (user && user.isActive && !user.deletedAt) {
      const resetReference = `MWR-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
      const primaryOrigin = env.FRONTEND_URL.split(',')[0].trim().replace(/\/+$/, '');
      const emailPayload = buildPasswordResetEmail({
        fullName: user.fullName,
        email: user.email,
        resetReference,
        loginUrl: `${primaryOrigin}/admin/login`,
      });

      sendPlatformEmail({
        to: user.email,
        subject: emailPayload.subject,
        html: emailPayload.html,
      }).catch(() => undefined);

      await recordActivity(prisma, {
        action: 'AUTH_PASSWORD_RECOVERY_REQUESTED',
        module: 'Security',
        entityType: 'User',
        entityId: user.id,
        summary: `Password recovery instructions requested for ${user.email} (${resetReference})`,
        actorId: user.id,
        ipAddress,
      });
    }

    return {
      success: true,
      message:
        'If an active MusafirWay account matches that work email, password recovery instructions have been dispatched.',
    };
  },
};
