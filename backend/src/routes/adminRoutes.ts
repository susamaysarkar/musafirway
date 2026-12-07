import { Router } from 'express';
import { requireAuth } from '../middleware/auth';
import { requirePermissions } from '../middleware/rbac';
import { validateBody } from '../middleware/validate';
import { secureUpload } from '../middleware/upload';
import {
  bookingCreateSchema,
  communicationSchema,
  customerUpsertSchema,
  employeeCreateSchema,
  followUpSchema,
  leadUpsertSchema,
  paymentRecordSchema,
  refundRecordSchema,
} from '../validators/schemas';
import { dashboardController } from '../controllers/dashboardController';
import { crmController } from '../controllers/crmController';
import { bookingFinanceController } from '../controllers/bookingFinanceController';
import { catalogCmsController } from '../controllers/catalogCmsController';

export const adminRouter = Router();

// Every /api/v1/admin/* endpoint requires verified authentication
adminRouter.use(requireAuth);

// Dashboard & Global Search
adminRouter.get('/dashboard', requirePermissions('dashboard:view'), dashboardController.getOverview);
adminRouter.get('/search', requirePermissions('dashboard:view'), dashboardController.globalSearch);

// CRM: Leads
adminRouter.get('/leads', requirePermissions('leads:view'), crmController.listLeads);
adminRouter.get('/leads/export.csv', requirePermissions('leads:view'), crmController.exportLeadsCsv);
adminRouter.post(
  '/leads',
  requirePermissions('leads:manage'),
  validateBody(leadUpsertSchema),
  crmController.createLead
);
adminRouter.patch('/leads/bulk', requirePermissions('leads:manage'), crmController.bulkUpdateLeads);
adminRouter.get('/leads/:id', requirePermissions('leads:view'), crmController.getLeadById);
adminRouter.patch('/leads/:id', requirePermissions('leads:manage'), crmController.updateLead);
adminRouter.delete('/leads/:id', requirePermissions('leads:delete'), crmController.deleteLead);
adminRouter.post('/leads/:id/notes', requirePermissions('leads:manage'), crmController.addLeadNote);
adminRouter.post(
  '/leads/:id/convert-customer',
  requirePermissions('leads:manage', 'customers:manage'),
  crmController.convertLeadToCustomer
);
adminRouter.post(
  '/leads/:id/convert-booking',
  requirePermissions('leads:manage', 'bookings:manage'),
  crmController.convertLeadToBooking
);

// CRM: Customers
adminRouter.get('/customers', requirePermissions('customers:view'), crmController.listCustomers);
adminRouter.get(
  '/customers/:id',
  requirePermissions('customers:view'),
  crmController.getCustomerProfile
);
adminRouter.post(
  '/customers',
  requirePermissions('customers:manage'),
  validateBody(customerUpsertSchema),
  crmController.createCustomer
);
adminRouter.patch(
  '/customers/:id',
  requirePermissions('customers:manage'),
  crmController.updateCustomer
);

// CRM: Follow-Ups & Communications
adminRouter.get('/follow-ups', requirePermissions('followups:view'), crmController.listFollowUps);
adminRouter.post(
  '/follow-ups',
  requirePermissions('followups:manage'),
  validateBody(followUpSchema),
  crmController.createFollowUp
);
adminRouter.patch(
  '/follow-ups/:id',
  requirePermissions('followups:manage'),
  crmController.updateFollowUp
);
adminRouter.post(
  '/communications',
  requirePermissions('leads:manage'),
  validateBody(communicationSchema),
  crmController.createCommunication
);

// Bookings & Invoices
adminRouter.get(
  '/bookings',
  requirePermissions('bookings:view'),
  bookingFinanceController.listBookings
);
adminRouter.get(
  '/bookings/:id',
  requirePermissions('bookings:view'),
  bookingFinanceController.getBookingById
);
adminRouter.post(
  '/bookings',
  requirePermissions('bookings:manage'),
  validateBody(bookingCreateSchema),
  bookingFinanceController.createBooking
);
adminRouter.patch(
  '/bookings/:id',
  requirePermissions('bookings:manage'),
  bookingFinanceController.updateBooking
);
adminRouter.post(
  '/bookings/:id/cancel',
  requirePermissions('bookings:cancel'),
  bookingFinanceController.cancelBooking
);
adminRouter.get(
  '/bookings/:id/invoice',
  requirePermissions('bookings:view'),
  bookingFinanceController.renderInvoice
);

// Payments & Financial Ledger
adminRouter.get(
  '/financials',
  requirePermissions('payments:view'),
  bookingFinanceController.listFinancials
);
adminRouter.post(
  '/payments',
  requirePermissions('payments:manage'),
  validateBody(paymentRecordSchema),
  bookingFinanceController.recordPayment
);
adminRouter.post(
  '/refunds',
  requirePermissions('refunds:manage'),
  validateBody(refundRecordSchema),
  bookingFinanceController.recordRefund
);

// Catalog: Destinations & Tour Packages
adminRouter.get(
  '/destinations',
  requirePermissions('destinations:manage'),
  catalogCmsController.listAdminDestinations
);
adminRouter.post(
  '/destinations',
  requirePermissions('destinations:manage'),
  catalogCmsController.upsertDestination
);
adminRouter.put(
  '/destinations/:id',
  requirePermissions('destinations:manage'),
  catalogCmsController.upsertDestination
);
adminRouter.delete(
  '/destinations/:id',
  requirePermissions('destinations:manage'),
  catalogCmsController.deleteDestination
);

adminRouter.get('/tours', requirePermissions('tours:manage'), catalogCmsController.listAdminTours);
adminRouter.post('/tours', requirePermissions('tours:manage'), catalogCmsController.upsertTour);
adminRouter.put('/tours/:id', requirePermissions('tours:manage'), catalogCmsController.upsertTour);
adminRouter.delete(
  '/tours/:id',
  requirePermissions('tours:manage'),
  catalogCmsController.deleteTour
);

// CMS: Services, Blogs, Reviews, FAQs, SiteConfig, Subscribers
adminRouter.get('/services', requirePermissions('cms:manage'), catalogCmsController.listAdminServices);
adminRouter.post('/services', requirePermissions('cms:manage'), catalogCmsController.upsertService);
adminRouter.put('/services/:id', requirePermissions('cms:manage'), catalogCmsController.upsertService);
adminRouter.delete('/services/:id', requirePermissions('cms:manage'), catalogCmsController.deleteService);

adminRouter.get('/blogs', requirePermissions('cms:manage'), catalogCmsController.listAdminBlogs);
adminRouter.post('/blogs', requirePermissions('cms:manage'), catalogCmsController.upsertBlog);
adminRouter.put('/blogs/:id', requirePermissions('cms:manage'), catalogCmsController.upsertBlog);
adminRouter.delete('/blogs/:id', requirePermissions('cms:manage'), catalogCmsController.deleteBlog);

adminRouter.get('/reviews', requirePermissions('cms:manage'), catalogCmsController.listAdminReviews);
adminRouter.patch(
  '/reviews/:id/moderate',
  requirePermissions('cms:manage'),
  catalogCmsController.moderateReview
);

adminRouter.get('/faqs', requirePermissions('cms:manage'), catalogCmsController.listAdminFaqs);
adminRouter.post('/faqs', requirePermissions('cms:manage'), catalogCmsController.upsertFaq);
adminRouter.put('/faqs/:id', requirePermissions('cms:manage'), catalogCmsController.upsertFaq);
adminRouter.delete('/faqs/:id', requirePermissions('cms:manage'), catalogCmsController.deleteFaq);

adminRouter.patch(
  '/site-config',
  requirePermissions('cms:manage'),
  catalogCmsController.updateSiteConfig
);
adminRouter.get(
  '/newsletter-subscribers',
  requirePermissions('cms:manage'),
  catalogCmsController.listSubscribers
);

// Travel Operations & Departures
adminRouter.get(
  '/departures',
  requirePermissions('operations:view'),
  catalogCmsController.listDepartures
);
adminRouter.post(
  '/departures',
  requirePermissions('operations:manage'),
  catalogCmsController.upsertDeparture
);
adminRouter.put(
  '/departures/:id',
  requirePermissions('operations:manage'),
  catalogCmsController.upsertDeparture
);

// Employees & RBAC
adminRouter.get(
  '/employees',
  requirePermissions('employees:view'),
  catalogCmsController.listEmployees
);
adminRouter.post(
  '/employees',
  requirePermissions('employees:manage'),
  validateBody(employeeCreateSchema),
  catalogCmsController.createEmployee
);
adminRouter.patch(
  '/employees/:id',
  requirePermissions('employees:manage'),
  catalogCmsController.updateEmployee
);

// Reports
adminRouter.get('/reports', requirePermissions('reports:view'), catalogCmsController.getReports);

// Notifications & Activity Logs
adminRouter.get('/notifications', catalogCmsController.listNotifications);
adminRouter.patch('/notifications/read-all', catalogCmsController.markAllNotificationsRead);
adminRouter.patch('/notifications/:id/read', catalogCmsController.markNotificationRead);
adminRouter.get(
  '/activity-logs',
  requirePermissions('dashboard:view'),
  catalogCmsController.listActivityLogs
);

// Secure File & Document Uploads
adminRouter.post(
  '/uploads',
  secureUpload.single('file'),
  catalogCmsController.uploadFileAndDocument
);
