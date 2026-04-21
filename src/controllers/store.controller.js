import { z } from 'zod';
import * as storeService from '../services/store.service.js';
import { asyncHandler } from '../lib/asyncHandler.js';

export const getOwn = asyncHandler(async (req, res) => {
  const { store, business } = await storeService.getStoreByOwner(req.user._id.toString());
  res.json({ success: true, data: { store, business } });
});

export const updateOwnSchema = z.object({
  body: z.object({
    name: z.string().min(2).optional(),
    description: z.string().optional(),
    logoUrl: z.string().url().optional().or(z.literal('')),
    bannerUrl: z.string().url().optional().or(z.literal('')),
    currency: z.string().optional(),
    locale: z.string().optional(),
    category: z.enum(['retail', 'restaurant', 'service', 'other']).optional(),
    contact: z
      .object({
        phone: z.string().optional(),
        whatsapp: z.string().optional(),
        email: z.string().optional(),
        address: z.string().optional(),
      })
      .optional(),
    social: z
      .object({
        instagram: z.string().optional(),
        facebook: z.string().optional(),
        website: z.string().optional(),
      })
      .optional(),
    theme: z
      .object({
        primaryColor: z.string().optional(),
        accentColor: z.string().optional(),
      })
      .optional(),
    settings: z
      .object({
        showStock: z.boolean().optional(),
        acceptOrders: z.boolean().optional(),
        orderMessageTemplate: z.string().optional(),
      })
      .optional(),
  }),
});

export const updateOwn = asyncHandler(async (req, res) => {
  const store = await storeService.updateOwnStore(req.user._id.toString(), req.body);
  res.json({ success: true, data: store });
});

export const publishSchema = z.object({
  body: z.object({ isPublished: z.boolean() }),
});

export const togglePublish = asyncHandler(async (req, res) => {
  const store = await storeService.togglePublished(req.user._id.toString(), req.body.isPublished);
  res.json({ success: true, data: store });
});
