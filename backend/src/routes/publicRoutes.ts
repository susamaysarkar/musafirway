import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { publicController } from '../controllers/publicController';
import { validateBody } from '../middleware/validate';
import { publicInquirySchema } from '../validators/schemas';

const publicSubmissionLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
});

export const publicRouter = Router();

publicRouter.get('/health', publicController.health);
publicRouter.get('/site-config', publicController.getSiteConfig);

publicRouter.get('/destinations', publicController.getDestinations);
publicRouter.get('/destinations/:slug', publicController.getDestinationBySlug);

publicRouter.get('/tours', publicController.getTours);
publicRouter.get('/tours/:slug', publicController.getTourBySlug);

publicRouter.get('/services', publicController.getServices);
publicRouter.get('/services/:slug', publicController.getServiceBySlug);

publicRouter.get('/blogs', publicController.getBlogs);
publicRouter.get('/blogs/:slug', publicController.getBlogBySlug);

publicRouter.get('/faqs', publicController.getFaqs);
publicRouter.get('/reviews', publicController.getReviews);

publicRouter.post('/reviews', publicSubmissionLimiter, publicController.submitReview);
publicRouter.post(
  '/inquiries',
  publicSubmissionLimiter,
  validateBody(publicInquirySchema),
  publicController.submitInquiry
);
publicRouter.post(
  '/newsletter',
  publicSubmissionLimiter,
  validateBody(z.object({ email: z.string().email() })),
  publicController.subscribeNewsletter
);
