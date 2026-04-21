import mongoose from 'mongoose';

const storeSchema = new mongoose.Schema(
  {
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Business',
      required: true,
      unique: true,
      index: true,
    },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    name: { type: String, required: true, trim: true },
    description: { type: String },
    logoUrl: { type: String },
    bannerUrl: { type: String },
    currency: { type: String, required: true, default: 'PKR' },
    locale: { type: String, required: true, default: 'en-PK' },
    category: {
      type: String,
      enum: ['retail', 'restaurant', 'service', 'other'],
      required: true,
      default: 'other',
    },
    contact: {
      phone: { type: String },
      whatsapp: { type: String },
      email: { type: String },
      address: { type: String },
    },
    social: {
      instagram: { type: String },
      facebook: { type: String },
      website: { type: String },
    },
    theme: {
      primaryColor: { type: String, default: '#0F766E' },
      accentColor: { type: String, default: '#14B8A6' },
    },
    settings: {
      showStock: { type: Boolean, default: true },
      acceptOrders: { type: Boolean, default: true },
      orderMessageTemplate: { type: String, default: '' },
    },
    isPublished: { type: Boolean, default: false, index: true },
    deletedAt: { type: Date, default: null, index: true },
  },
  { timestamps: true },
);

export const Store = mongoose.model('Store', storeSchema);
