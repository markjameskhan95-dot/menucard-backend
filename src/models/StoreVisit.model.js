import mongoose from 'mongoose';

const storeVisitSchema = new mongoose.Schema(
  {
    storeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Store', required: true, index: true },
    date: { type: String, required: true }, // YYYY-MM-DD
    count: { type: Number, default: 0 },
    uniqueVisitors: { type: Number, default: 0 },
  },
  { timestamps: true },
);

storeVisitSchema.index({ storeId: 1, date: 1 }, { unique: true });

export const StoreVisit = mongoose.model('StoreVisit', storeVisitSchema);
