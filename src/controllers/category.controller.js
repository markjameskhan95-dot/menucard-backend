import { z } from 'zod';
import * as categoryService from '../services/category.service.js';
import { asyncHandler } from '../lib/asyncHandler.js';

export const list = asyncHandler(async (req, res) => {
  const items = await categoryService.listForOwner(req.user._id.toString());
  res.json({ success: true, data: items });
});

export const createSchema = z.object({
  body: z.object({
    name: z.string().min(1),
    imageUrl: z.string().optional(),
    sortOrder: z.number().int().optional(),
    parentId: z.string().optional().nullable(),
    isVisible: z.boolean().optional(),
  }),
});

export const create = asyncHandler(async (req, res) => {
  const cat = await categoryService.createForOwner(req.user._id.toString(), req.body);
  res.status(201).json({ success: true, data: cat });
});

export const updateSchema = z.object({
  body: z.object({
    name: z.string().min(1).optional(),
    imageUrl: z.string().optional(),
    sortOrder: z.number().int().optional(),
    parentId: z.string().optional().nullable(),
    isVisible: z.boolean().optional(),
  }),
});

export const update = asyncHandler(async (req, res) => {
  const cat = await categoryService.updateForOwner(
    req.user._id.toString(),
    req.params.id,
    req.body,
  );
  res.json({ success: true, data: cat });
});

export const remove = asyncHandler(async (req, res) => {
  const cat = await categoryService.removeForOwner(req.user._id.toString(), req.params.id);
  res.json({ success: true, data: cat });
});

export const sortSchema = z.object({
  body: z.object({
    items: z.array(z.object({ id: z.string(), sortOrder: z.number().int() })),
  }),
});

export const sort = asyncHandler(async (req, res) => {
  const items = await categoryService.reorderForOwner(
    req.user._id.toString(),
    req.body.items,
  );
  res.json({ success: true, data: items });
});
