import { z } from 'zod';
import * as productService from '../services/product.service.js';
import { asyncHandler } from '../lib/asyncHandler.js';

export const listSchema = z.object({
  query: z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(20),
    category: z.string().optional(),
    search: z.string().optional(),
  }),
});

export const list = asyncHandler(async (req, res) => {
  const { items, pagination } = await productService.listForOwner(
    req.user._id.toString(),
    req.query,
  );
  res.json({ success: true, data: items, pagination });
});

export const get = asyncHandler(async (req, res) => {
  const product = await productService.getForOwner(req.user._id.toString(), req.params.id);
  res.json({ success: true, data: product });
});

const imageSchema = z.object({
  url: z.string().min(1),
  alt: z.string().optional(),
  sortOrder: z.number().int().optional(),
});

const variantOptionSchema = z.object({
  label: z.string(),
  priceDelta: z.number().default(0),
});

const variantSchema = z.object({
  name: z.string(),
  options: z.array(variantOptionSchema),
});

export const createSchema = z.object({
  body: z.object({
    categoryIds: z.array(z.string()).optional(),
    type: z.enum(['physical', 'digital', 'service', 'food']).optional(),
    name: z.string().min(1),
    description: z.string().optional(),
    shortDescription: z.string().max(150).optional(),
    images: z.array(imageSchema).optional(),
    price: z.number().min(0),
    compareAtPrice: z.number().min(0).optional(),
    currency: z.string().optional(),
    sku: z.string().optional(),
    trackStock: z.boolean().optional(),
    stock: z.number().int().optional(),
    isVisible: z.boolean().optional(),
    isFeatured: z.boolean().optional(),
    tags: z.array(z.string()).optional(),
    variants: z.array(variantSchema).optional(),
  }),
});

export const create = asyncHandler(async (req, res) => {
  const product = await productService.createForOwner(req.user._id.toString(), req.body);
  res.status(201).json({ success: true, data: product });
});

export const updateSchema = z.object({
  body: createSchema.shape.body.partial(),
});

export const update = asyncHandler(async (req, res) => {
  const product = await productService.updateForOwner(
    req.user._id.toString(),
    req.params.id,
    req.body,
  );
  res.json({ success: true, data: product });
});

export const remove = asyncHandler(async (req, res) => {
  const product = await productService.removeForOwner(req.user._id.toString(), req.params.id);
  res.json({ success: true, data: product });
});

export const toggleVisibility = asyncHandler(async (req, res) => {
  const product = await productService.toggleVisibility(req.user._id.toString(), req.params.id);
  res.json({ success: true, data: product });
});

export const toggleFeatured = asyncHandler(async (req, res) => {
  const product = await productService.toggleFeatured(req.user._id.toString(), req.params.id);
  res.json({ success: true, data: product });
});
