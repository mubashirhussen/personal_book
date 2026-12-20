import { getDashboardStats } from '../services/dashboardService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getDashboardHandler = asyncHandler(async (req, res) => {
  const stats = await getDashboardStats(req.user.id);

  res.status(200).json({
    success: true,
    data: stats,
  });
});
