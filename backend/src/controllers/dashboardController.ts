import { Request, Response } from 'express';
import { asyncHandler } from '../middleware/errorHandler';
import { dashboardService } from '../services/dashboardService';
import { operationsEmployeeReportService } from '../services/operationsEmployeeReportService';

export const dashboardController = {
  getOverview: asyncHandler(async (req: Request, res: Response) => {
    const data = await dashboardService.getOverview({
      from: req.query.from as string | undefined,
      to: req.query.to as string | undefined,
    });
    res.json(data);
  }),

  globalSearch: asyncHandler(async (req: Request, res: Response) => {
    const q = String(req.query.q || '');
    const results = await operationsEmployeeReportService.globalSearch(q);
    res.json(results);
  }),
};
