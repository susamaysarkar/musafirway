import { Router } from 'express';
import { authRouter } from './authRoutes';
import { publicRouter } from './publicRoutes';
import { adminRouter } from './adminRoutes';

export const apiV1Router = Router();

apiV1Router.use('/auth', authRouter);
apiV1Router.use('/admin', adminRouter);
apiV1Router.use('/', publicRouter);
