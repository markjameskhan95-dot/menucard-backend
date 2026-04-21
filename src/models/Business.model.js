import mongoose from 'mongoose';

const businessSchema = new mongoose.Schema(
  {
    ownerUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    planId: { type: mongoose.Schema.Types.ObjectId, ref: 'Plan', required: true },
    planExpiresAt: { type: Date, default: null },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, trim: true },
    whatsappNumber: { type: String, trim: true },
    status: {
      type: String,
      enum: ['pending', 'active', 'suspended'],
      default: 'pending',
      index: true,
    },
    approvedAt: { type: Date },
    approvedByUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    notes: { type: String },
    deletedAt: { type: Date, default: null, index: true },
  },
  { timestamps: true },
);

export const Business = mongoose.model('Business', businessSchema);
