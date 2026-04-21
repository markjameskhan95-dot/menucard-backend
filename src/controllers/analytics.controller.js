import * as analyticsService from '../services/analytics.service.js';
import { asyncHandler } from '../lib/asyncHandler.js';

export const dashboard = asyncHandler(async (req, res) => {
  const data = await analyticsService.dashboard(req.user._id.toString());
  res.json({ success: true, data });
});

export const visits = asyncHandler(async (req, res) => {
  const data = await analyticsService.visits(req.user._id.toString());
  res.json({ success: true, data });
});
