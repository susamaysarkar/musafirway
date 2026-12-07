import { Request, Response } from 'express';
import { asyncHandler } from '../middleware/errorHandler';
import { bookingService } from '../services/bookingService';

export const bookingFinanceController = {
  listBookings: asyncHandler(async (req: Request, res: Response) => {
    const list = await bookingService.listBookings({
      search: req.query.search as string,
      bookingStatus: req.query.bookingStatus as string,
      paymentStatus: req.query.paymentStatus as string,
      scope: req.query.scope as string,
    });
    res.json(list);
  }),

  getBookingById: asyncHandler(async (req: Request, res: Response) => {
    const item = await bookingService.getBookingById(req.params.id);
    res.json(item);
  }),

  createBooking: asyncHandler(async (req: Request, res: Response) => {
    const created = await bookingService.createBooking(req.body, req.user!.id);
    res.status(201).json(created);
  }),

  updateBooking: asyncHandler(async (req: Request, res: Response) => {
    const updated = await bookingService.updateBooking(req.params.id, req.body, req.user!.id);
    res.json(updated);
  }),

  cancelBooking: asyncHandler(async (req: Request, res: Response) => {
    const cancelled = await bookingService.cancelBooking(
      req.params.id,
      {
        reason: req.body.reason || 'Cancelled by administrator',
        cancellationChargeINR: Number(req.body.cancellationChargeINR || 0),
      },
      req.user!.id
    );
    res.json(cancelled);
  }),

  renderInvoice: asyncHandler(async (req: Request, res: Response) => {
    const html = await bookingService.renderInvoiceHtml(req.params.id);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(html);
  }),

  listFinancials: asyncHandler(async (_req: Request, res: Response) => {
    const data = await bookingService.listPaymentsAndFinancials();
    res.json(data);
  }),

  recordPayment: asyncHandler(async (req: Request, res: Response) => {
    const payment = await bookingService.recordPayment(req.body, req.user!.id);
    res.status(201).json(payment);
  }),

  recordRefund: asyncHandler(async (req: Request, res: Response) => {
    const refund = await bookingService.recordRefund(req.body, req.user!.id);
    res.status(201).json(refund);
  }),
};
