import { CookieOptions, Request, Response } from 'express';
import { env } from '../config/env';
import {
  ACCESS_COOKIE_NAME,
  LEGACY_ACCESS_COOKIE_NAME,
  LEGACY_REFRESH_COOKIE_NAME,
  REFRESH_COOKIE_NAME,
} from '../middleware/auth';
import { asyncHandler } from '../middleware/errorHandler';
import { authService } from '../services/authService';

const baseCookieOpts: CookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/',
};

function setAuthCookies(res: Response, accessToken: string, refreshToken: string) {
  res.cookie(ACCESS_COOKIE_NAME, accessToken, {
    ...baseCookieOpts,
    maxAge: 60 * 60 * 1000, // 60 min
  });
  res.cookie(REFRESH_COOKIE_NAME, refreshToken, {
    ...baseCookieOpts,
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });
}

export const authController = {
  login: asyncHandler(async (req: Request, res: Response) => {
    const result = await authService.login({
      email: req.body.email,
      password: req.body.password,
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
    });
    setAuthCookies(res, result.accessToken, result.refreshToken);
    res.json({ user: result.user });
  }),

  refresh: asyncHandler(async (req: Request, res: Response) => {
    const rawRefresh =
      req.cookies?.[REFRESH_COOKIE_NAME] || req.cookies?.[LEGACY_REFRESH_COOKIE_NAME];
    const result = await authService.refresh(rawRefresh);
    setAuthCookies(res, result.accessToken, result.refreshToken);
    res.json({ user: result.user });
  }),

  logout: asyncHandler(async (req: Request, res: Response) => {
    const rawRefresh =
      req.cookies?.[REFRESH_COOKIE_NAME] || req.cookies?.[LEGACY_REFRESH_COOKIE_NAME];
    await authService.logout(rawRefresh, req.user?.id);
    res.clearCookie(ACCESS_COOKIE_NAME, { path: '/' });
    res.clearCookie(REFRESH_COOKIE_NAME, { path: '/' });
    res.clearCookie(LEGACY_ACCESS_COOKIE_NAME, { path: '/' });
    res.clearCookie(LEGACY_REFRESH_COOKIE_NAME, { path: '/' });
    res.json({ success: true });
  }),

  forgotPassword: asyncHandler(async (req: Request, res: Response) => {
    const result = await authService.requestPasswordReset(req.body.email, req.ip);
    res.json(result);
  }),

  me: asyncHandler(async (req: Request, res: Response) => {
    const profile = await authService.getCurrentProfile(req.user!.id);
    res.json({ user: profile });
  }),
};
