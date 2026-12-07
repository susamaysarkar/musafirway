import { Request, Response } from 'express';
import { asyncHandler } from '../middleware/errorHandler';
import { leadService } from '../services/leadService';
import { customerService } from '../services/customerService';

export const crmController = {
  // Leads
  listLeads: asyncHandler(async (req: Request, res: Response) => {
    const data = await leadService.listLeads({
      search: req.query.search as string,
      status: req.query.status as string,
      priority: req.query.priority as string,
      source: req.query.source as string,
      scope: req.query.scope as string,
      assignedToId: req.query.assignedToId as string,
      page: Number(req.query.page) || 1,
      pageSize: Number(req.query.pageSize) || 25,
    });
    res.json(data);
  }),

  exportLeadsCsv: asyncHandler(async (_req: Request, res: Response) => {
    const csv = await leadService.exportLeadsCsv();
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="musafirway-leads.csv"');
    res.send(csv);
  }),

  getLeadById: asyncHandler(async (req: Request, res: Response) => {
    const lead = await leadService.getLeadById(req.params.id);
    res.json(lead);
  }),

  createLead: asyncHandler(async (req: Request, res: Response) => {
    const created = await leadService.createLead(req.body, req.user!.id);
    res.status(201).json(created);
  }),

  updateLead: asyncHandler(async (req: Request, res: Response) => {
    const updated = await leadService.updateLead(req.params.id, req.body, req.user!.id);
    res.json(updated);
  }),

  bulkUpdateLeads: asyncHandler(async (req: Request, res: Response) => {
    const result = await leadService.bulkUpdateLeads(
      req.body.ids || [],
      req.body.patch || {},
      req.user!.id
    );
    res.json(result);
  }),

  deleteLead: asyncHandler(async (req: Request, res: Response) => {
    await leadService.deleteLead(req.params.id, req.user!.id);
    res.json({ success: true });
  }),

  addLeadNote: asyncHandler(async (req: Request, res: Response) => {
    const note = await leadService.addLeadNote(
      req.params.id,
      req.body.content,
      Boolean(req.body.isPinned),
      req.user!.id
    );
    res.status(201).json(note);
  }),

  convertLeadToCustomer: asyncHandler(async (req: Request, res: Response) => {
    const result = await leadService.convertLeadToCustomer(req.params.id, req.user!.id);
    res.json(result);
  }),

  convertLeadToBooking: asyncHandler(async (req: Request, res: Response) => {
    const booking = await leadService.convertLeadToBooking(
      req.params.id,
      req.body || {},
      req.user!.id
    );
    res.status(201).json(booking);
  }),

  // Customers
  listCustomers: asyncHandler(async (req: Request, res: Response) => {
    const list = await customerService.listCustomers({
      search: req.query.search as string,
      category: req.query.category as string,
      status: req.query.status as string,
    });
    res.json(list);
  }),

  getCustomerProfile: asyncHandler(async (req: Request, res: Response) => {
    const profile = await customerService.getCustomerProfile(req.params.id);
    res.json(profile);
  }),

  createCustomer: asyncHandler(async (req: Request, res: Response) => {
    const created = await customerService.createCustomer(req.body, req.user!.id);
    res.status(201).json(created);
  }),

  updateCustomer: asyncHandler(async (req: Request, res: Response) => {
    const updated = await customerService.updateCustomer(req.params.id, req.body, req.user!.id);
    res.json(updated);
  }),

  // Follow-ups & Communications
  listFollowUps: asyncHandler(async (req: Request, res: Response) => {
    const items = await leadService.listFollowUps({
      bucket: req.query.bucket as any,
      assignedToId: req.query.assignedToId as string,
    });
    res.json(items);
  }),

  createFollowUp: asyncHandler(async (req: Request, res: Response) => {
    const created = await leadService.createFollowUp(req.body, req.user!.id);
    res.status(201).json(created);
  }),

  updateFollowUp: asyncHandler(async (req: Request, res: Response) => {
    const updated = await leadService.updateFollowUp(req.params.id, req.body, req.user!.id);
    res.json(updated);
  }),

  createCommunication: asyncHandler(async (req: Request, res: Response) => {
    const created = await leadService.createCommunication(req.body, req.user!.id);
    res.status(201).json(created);
  }),
};
