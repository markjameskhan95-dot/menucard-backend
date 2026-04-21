import mongoose from 'mongoose';

const planSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    price: { type: Number, required: true, default: 0 },
    currency: { type: String, required: true, default: 'USD' },
    limits: {
      maxProducts: { type: Number, default: 50 },
      maxCategories: { type: Number, default: 10 },
      maxImagesPerProduct: { type: Number, default: 3 },
    },
    features: {
      customDomain: { type: Boolean, default: false },
      analytics: { type: Boolean, default: false },
    },
    isDefault: { type: Boolean, default: false, index: true },
  },
  { timestamps: true },
);

export const Plan = mongoose.model('Plan', planSchema);
