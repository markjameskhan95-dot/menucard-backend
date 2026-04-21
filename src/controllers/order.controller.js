import { z } from 'zod';
import * as orderService from '../services/order.service.js';
import { asyncHandler } from '../lib/asyncHandler.js';

export const listSchema = z.object({
  query: z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(20),
    status: z.enum(['new', 'seen', 'done', 'cancelled']).optional(),
  }),
});

export const list = asyncHandler(async (req, res) => {
  const { items, pagination } = await orderService.listForOwner(
    req.user._id.toString(),
    req.query,
  );
  res.json({ success: true, data: items, pagination });
});

export const get = asyncHandler(async (req, res) => {
  const order = await orderService.getForOwner(req.user._id.toString(), req.params.id);
  res.json({ success: true, data: order });
});

export const updateStatusSchema = z.object({
  body: z.object({ status: z.enum(['new', 'seen', 'done', 'cancelled']) }),
});

export const updateStatus = asyncHandler(async (req, res) => {
  const order = await orderService.updateStatus(
    req.user._id.toString(),
    req.params.id,
    req.body.status,
  );
  res.json({ success: true, data: order });
});

export const updateNotesSchema = z.object({
  body: z.object({ adminNotes: z.string().max(2000) }),
});

export const updateNotes = asyncHandler(async (req, res) => {
  const order = await orderService.updateNotes(
    req.user._id.toString(),
    req.params.id,
    req.body.adminNotes,
  );
  res.json({ success: true, data: order });
});

export const remove = asyncHandler(async (req, res) => {
  const order = await orderService.removeForOwner(req.user._id.toString(), req.params.id);
  res.json({ success: true, data: order });
});
