import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema(
  {
    storeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Store', required: true, index: true },
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, trim: true, lowercase: true },
    imageUrl: { type: String },
    sortOrder: { type: Number, default: 0 },
    parentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', default: null },
    isVisible: { type: Boolean, default: true },
    deletedAt: { type: Date, default: null, index: true },
  },
  { timestamps: true },
);

categorySchema.index({ storeId: 1, slug: 1 }, { unique: true });

export const Category = mongoose.model('Category', categorySchema);
