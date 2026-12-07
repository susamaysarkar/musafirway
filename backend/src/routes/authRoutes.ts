import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { authController } from '../controllers/authController';
import { requireAuth } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { forgotPasswordSchema, loginSchema } from '../validators/schemas';

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: {
      code: 'RATE_LIMITED',
      message: 'Too many sign-in attempts. Please wait 15 minutes before retrying.',
    },
  },
});

export const authRouter = Router();

authRouter.post('/login', loginLimiter, validateBody(loginSchema), authController.login);
authRouter.post(
  '/forgot-password',
  loginLimiter,
  validateBody(forgotPasswordSchema),
  authController.forgotPassword
);
authRouter.post('/refresh', authController.refresh);
authRouter.post('/logout', authController.logout);
authRouter.get('/me', requireAuth, authController.me);
