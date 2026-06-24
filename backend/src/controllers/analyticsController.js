import { getDashboardStats } from '../services/analytics/analyticsService.js';
import { asyncHandler } from '../middleware/errorHandler.js';

export const dashboard = asyncHandler(async (req, res) => {
  const stats = await getDashboardStats();
  res.json(stats);
});
