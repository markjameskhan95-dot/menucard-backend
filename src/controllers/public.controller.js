import { z } from 'zod';
import crypto from 'node:crypto';
import QRCode from 'qrcode';
import * as publicService from '../services/public.service.js';
import * as orderService from '../services/order.service.js';
import * as analyticsService from '../services/analytics.service.js';
import { asyncHandler, AppError } from '../lib/asyncHandler.js';

export const getStoreBySlug = asyncHandler(async (req, res) => {
  const data = await publicService.getPublicStoreBySlug(req.params.slug);
  res.json({ success: true, data });
});

export const listSlugs = asyncHandler(async (_req, res) => {
  const data = await publicService.listPublishedSlugs();
  res.json({ success: true, data });
});

export const createOrderSchema = z.object({
  body: z.object({
    storeId: z.string().min(1),
    customer: z.object({
      name: z.string().min(1).max(120),
      phone: z.string().min(1).max(40),
      note: z.string().max(500).optional(),
    }),
    items: z
      .array(
        z.object({
          productId: z.string().optional(),
          name: z.string().min(1),
          price: z.number().min(0),
          qty: z.number().int().min(1),
          image: z.string().optional(),
          attributes: z.record(z.string(), z.any()).optional(),
        }),
      )
      .min(1),
    subtotal: z.number().min(0),
    total: z.number().min(0).optional(),
  }),
});

export const createOrder = asyncHandler(async (req, res) => {
  const order = await orderService.createPublicOrder(req.body);
  res.status(201).json({
    success: true,
    data: { orderId: order._id, orderNumber: order.orderNumber },
  });
});

export const logVisit = asyncHandler(async (req, res) => {
  const { storeId } = req.params;
  const ipHash = crypto.createHash('sha256').update(req.ip || '').digest('hex').slice(0, 16);
  await analyticsService.logVisit(storeId, ipHash);
  res.json({ success: true });
});

export const storeQr = asyncHandler(async (req, res) => {
  const data = await publicService.getPublicStoreBySlug(req.params.slug);
  if (!data?.store) throw new AppError('Store not found', 404, 'NOT_FOUND');
  const storeUrl = `${process.env.STORE_URL || 'http://localhost:3001'}/s/${data.store.slug}`;
  const png = await QRCode.toBuffer(storeUrl, { width: 512, margin: 1 });
  res.type('image/png').send(png);
});
