import { Request, Response } from 'express';
import { asyncHandler } from '../middleware/errorHandler';
import { catalogCmsService } from '../services/catalogCmsService';
import { leadService } from '../services/leadService';
import { serializeLeadAsPublicInquiry } from '../utils/serializers';

export const publicController = {
  health: asyncHandler(async (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      platform: 'MusafirWay Tour & Travel Management API',
      tagline: 'Every Journey Has a Story.',
      database: 'PostgreSQL + Prisma',
      timestamp: new Date().toISOString(),
    });
  }),

  getSiteConfig: asyncHandler(async (_req: Request, res: Response) => {
    const cfg = await catalogCmsService.getSiteConfig();
    res.json(cfg);
  }),

  getDestinations: asyncHandler(async (_req: Request, res: Response) => {
    const list = await catalogCmsService.listDestinations(false);
    res.json(list);
  }),

  getDestinationBySlug: asyncHandler(async (req: Request, res: Response) => {
    const item = await catalogCmsService.getDestinationBySlug(req.params.slug, false);
    res.json(item);
  }),

  getTours: asyncHandler(async (_req: Request, res: Response) => {
    const list = await catalogCmsService.listTours(false);
    res.json(list);
  }),

  getTourBySlug: asyncHandler(async (req: Request, res: Response) => {
    const item = await catalogCmsService.getTourBySlug(req.params.slug, false);
    res.json(item);
  }),

  getServices: asyncHandler(async (req: Request, res: Response) => {
    const includeDisabled = req.query.all === 'true';
    const list = await catalogCmsService.listServices(includeDisabled);
    res.json(list);
  }),

  getServiceBySlug: asyncHandler(async (req: Request, res: Response) => {
    const item = await catalogCmsService.getServiceBySlug(req.params.slug);
    res.json(item);
  }),

  getBlogs: asyncHandler(async (_req: Request, res: Response) => {
    const list = await catalogCmsService.listBlogs(false);
    res.json(list);
  }),

  getBlogBySlug: asyncHandler(async (req: Request, res: Response) => {
    const item = await catalogCmsService.getBlogBySlug(req.params.slug, false);
    res.json(item);
  }),

  getFaqs: asyncHandler(async (_req: Request, res: Response) => {
    const list = await catalogCmsService.listFaqs(false);
    res.json(list);
  }),

  getReviews: asyncHandler(async (req: Request, res: Response) => {
    const includeUnmoderated = req.query.all === 'true';
    const list = await catalogCmsService.listReviews(includeUnmoderated);
    res.json(list);
  }),

  submitReview: asyncHandler(async (req: Request, res: Response) => {
    const created = await catalogCmsService.submitPublicReview(req.body);
    res.status(201).json(created);
  }),

  submitInquiry: asyncHandler(async (req: Request, res: Response) => {
    const lead = await leadService.createFromPublicInquiry(req.body);
    res.status(201).json(serializeLeadAsPublicInquiry(lead));
  }),

  subscribeNewsletter: asyncHandler(async (req: Request, res: Response) => {
    const result = await catalogCmsService.subscribeNewsletter(req.body.email);
    res.status(201).json(result);
  }),
};
