import { Request, Response } from 'express';
import { asyncHandler } from '../middleware/errorHandler';
import { catalogCmsService } from '../services/catalogCmsService';
import { operationsEmployeeReportService } from '../services/operationsEmployeeReportService';
import { resolveUploadedAsset } from '../config/storage';
import { AppError } from '../utils/errors';

export const catalogCmsController = {
  // Admin Catalog: Destinations & Tours (includes unpublished)
  listAdminDestinations: asyncHandler(async (_req: Request, res: Response) => {
    res.json(await catalogCmsService.listDestinations(true));
  }),

  upsertDestination: asyncHandler(async (req: Request, res: Response) => {
    const saved = await catalogCmsService.upsertDestination(
      { ...req.body, id: req.params.id || req.body.id },
      req.user!.id
    );
    res.json(saved);
  }),

  deleteDestination: asyncHandler(async (req: Request, res: Response) => {
    await catalogCmsService.deleteDestination(req.params.id, req.user!.id);
    res.json({ success: true });
  }),

  listAdminTours: asyncHandler(async (_req: Request, res: Response) => {
    res.json(await catalogCmsService.listTours(true));
  }),

  upsertTour: asyncHandler(async (req: Request, res: Response) => {
    const saved = await catalogCmsService.upsertTour(
      { ...req.body, id: req.params.id || req.body.id },
      req.user!.id
    );
    res.json(saved);
  }),

  deleteTour: asyncHandler(async (req: Request, res: Response) => {
    await catalogCmsService.deleteTour(req.params.id, req.user!.id);
    res.json({ success: true });
  }),

  // Admin CMS: Services, Blogs, Reviews, FAQs, SiteConfig, Newsletter
  listAdminServices: asyncHandler(async (_req: Request, res: Response) => {
    res.json(await catalogCmsService.listServices(true));
  }),

  upsertService: asyncHandler(async (req: Request, res: Response) => {
    const saved = await catalogCmsService.upsertService(
      { ...req.body, id: req.params.id || req.body.id },
      req.user!.id
    );
    res.json(saved);
  }),

  deleteService: asyncHandler(async (req: Request, res: Response) => {
    await catalogCmsService.deleteService(req.params.id);
    res.json({ success: true });
  }),

  listAdminBlogs: asyncHandler(async (_req: Request, res: Response) => {
    res.json(await catalogCmsService.listBlogs(true));
  }),

  upsertBlog: asyncHandler(async (req: Request, res: Response) => {
    const saved = await catalogCmsService.upsertBlog(
      { ...req.body, id: req.params.id || req.body.id },
      req.user!.id
    );
    res.json(saved);
  }),

  deleteBlog: asyncHandler(async (req: Request, res: Response) => {
    await catalogCmsService.deleteBlog(req.params.id);
    res.json({ success: true });
  }),

  listAdminReviews: asyncHandler(async (_req: Request, res: Response) => {
    res.json(await catalogCmsService.listReviews(true));
  }),

  moderateReview: asyncHandler(async (req: Request, res: Response) => {
    const saved = await catalogCmsService.moderateReview(
      req.params.id,
      req.body.status,
      req.user!.id
    );
    res.json(saved);
  }),

  listAdminFaqs: asyncHandler(async (_req: Request, res: Response) => {
    res.json(await catalogCmsService.listFaqs(true));
  }),

  upsertFaq: asyncHandler(async (req: Request, res: Response) => {
    const saved = await catalogCmsService.upsertFaq(
      { ...req.body, id: req.params.id || req.body.id },
      req.user!.id
    );
    res.json(saved);
  }),

  deleteFaq: asyncHandler(async (req: Request, res: Response) => {
    await catalogCmsService.deleteFaq(req.params.id);
    res.json({ success: true });
  }),

  updateSiteConfig: asyncHandler(async (req: Request, res: Response) => {
    const saved = await catalogCmsService.updateSiteConfig(req.body, req.user!.id);
    res.json(saved);
  }),

  listSubscribers: asyncHandler(async (_req: Request, res: Response) => {
    res.json(await catalogCmsService.listNewsletterSubscribers());
  }),

  // Operations, Employees, Reports, Notifications, Logs & Uploads
  listDepartures: asyncHandler(async (_req: Request, res: Response) => {
    res.json(await operationsEmployeeReportService.listDepartures());
  }),

  upsertDeparture: asyncHandler(async (req: Request, res: Response) => {
    const saved = await operationsEmployeeReportService.upsertDeparture(
      { ...req.body, id: req.params.id || req.body.id },
      req.user!.id
    );
    res.json(saved);
  }),

  listEmployees: asyncHandler(async (_req: Request, res: Response) => {
    res.json(await operationsEmployeeReportService.listEmployeesAndRoles());
  }),

  createEmployee: asyncHandler(async (req: Request, res: Response) => {
    const created = await operationsEmployeeReportService.createEmployee(req.body, req.user!.id);
    res.status(201).json(created);
  }),

  updateEmployee: asyncHandler(async (req: Request, res: Response) => {
    const updated = await operationsEmployeeReportService.updateEmployee(
      req.params.id,
      req.body,
      req.user!.id
    );
    res.json(updated);
  }),

  getReports: asyncHandler(async (req: Request, res: Response) => {
    const data = await operationsEmployeeReportService.getComprehensiveReports({
      from: req.query.from as string | undefined,
      to: req.query.to as string | undefined,
    });
    res.json(data);
  }),

  listNotifications: asyncHandler(async (req: Request, res: Response) => {
    res.json(await operationsEmployeeReportService.listNotifications(req.user!.id));
  }),

  markNotificationRead: asyncHandler(async (req: Request, res: Response) => {
    res.json(await operationsEmployeeReportService.markNotificationRead(req.params.id));
  }),

  markAllNotificationsRead: asyncHandler(async (req: Request, res: Response) => {
    res.json(await operationsEmployeeReportService.markAllNotificationsRead(req.user!.id));
  }),

  listActivityLogs: asyncHandler(async (req: Request, res: Response) => {
    res.json(
      await operationsEmployeeReportService.listActivityLogs(req.query.module as string | undefined)
    );
  }),

  uploadFileAndDocument: asyncHandler(async (req: Request, res: Response) => {
    if (!req.file) throw new AppError('No file uploaded.', 400);
    const asset = await resolveUploadedAsset(req.file);

    // If attached to a customer, booking, or departure, create a relational Document record too
    if (req.body.customerId || req.body.bookingId || req.body.departureId) {
      const doc = await operationsEmployeeReportService.attachDocument({
        title: req.body.title || asset.fileName,
        category: req.body.category || 'OTHER',
        fileUrl: asset.fileUrl,
        fileName: asset.fileName,
        mimeType: asset.mimeType,
        fileSizeBytes: asset.fileSizeBytes,
        customerId: req.body.customerId,
        bookingId: req.body.bookingId,
        departureId: req.body.departureId,
        uploadedById: req.user!.id,
      });
      res.status(201).json({ asset, document: doc });
      return;
    }

    res.status(201).json({ asset });
  }),
};
