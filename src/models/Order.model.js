import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema(
  {
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    name: { type: String, required: true },
    price: { type: Number, required: true },
    qty: { type: Number, required: true, min: 1 },
    image: { type: String },
    attributes: { type: mongoose.Schema.Types.Mixed },
  },
  { _id: false },
);

const orderSchema = new mongoose.Schema(
  {
    storeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Store', required: true, index: true },
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Business',
      required: true,
      index: true,
    },
    orderNumber: { type: String, required: true },
    customer: {
      name: { type: String, required: true },
      phone: { type: String, required: true },
      note: { type: String },
    },
    items: { type: [orderItemSchema], required: true },
    subtotal: { type: Number, required: true },
    total: { type: Number, required: true },
    currency: { type: String, required: true },
    status: {
      type: String,
      enum: ['new', 'seen', 'done', 'cancelled'],
      default: 'new',
      index: true,
    },
    adminNotes: { type: String },
    deletedAt: { type: Date, default: null, index: true },
  },
  { timestamps: true },
);

orderSchema.index({ storeId: 1, orderNumber: 1 }, { unique: true });

export const Order = mongoose.model('Order', orderSchema);
