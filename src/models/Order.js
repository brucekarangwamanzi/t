import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
  productName: {
    type: String,
    required: true
  },
  productUrl: {
    type: String,
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 1
  },
  unitPrice: {
    type: Number,
    required: true,
    min: 0
  },
  totalPrice: {
    type: Number,
    required: true,
    min: 0
  },
  specifications: String,
  images: [String],
  weight: Number,
  dimensions: {
    length: Number,
    width: Number,
    height: Number
  }
});

const orderSchema = new mongoose.Schema({
  orderNumber: {
    type: String,
    unique: true,
    required: false // Will be generated in pre-save hook
  },
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  items: [orderItemSchema],
  status: {
    type: String,
    enum: [
      'pending',
      'confirmed',
      'purchased',
      'shipped_china',
      'in_transit',
      'arrived_rwanda',
      'customs_clearance',
      'ready_pickup',
      'delivered',
      'cancelled'
    ],
    default: 'pending'
  },
  pricing: {
    subtotal: { type: Number, required: true },
    shippingCost: { type: Number, default: 0 },
    customsDuty: { type: Number, default: 0 },
    serviceFee: { type: Number, default: 0 },
    total: { type: Number, required: true }
  },
  currency: {
    type: String,
    default: 'RWF'
  },
  shippingDetails: {
    method: {
      type: String,
      enum: ['air', 'sea', 'express'],
      default: 'air'
    },
    estimatedDelivery: Date,
    actualDelivery: Date,
    trackingNumber: String,
    weight: Number,
    dimensions: {
      length: { type: Number, default: 0 },
      width: { type: Number, default: 0 },
      height: { type: Number, default: 0 }
    }
  },
  deliveryAddress: {
    street: { type: String, required: true },
    city: { type: String, required: true },
    province: { type: String, required: true },
    country: { type: String, default: 'Rwanda' },
    postalCode: String,
    contactPhone: String
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'partial', 'paid', 'refunded'],
    default: 'pending'
  },
  paymentMethod: {
    type: String,
    enum: ['mobile_money', 'bank_transfer', 'cash', 'card'],
    default: 'mobile_money'
  },
  notes: String,
  internalNotes: String,
  assignedEmployee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  statusHistory: [{
    status: String,
    timestamp: { type: Date, default: Date.now },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    notes: String
  }],
  documents: [{
    name: String,
    url: String,
    type: String,
    uploadedAt: { type: Date, default: Date.now }
  }]
}, {
  timestamps: true
});

// Generate order number
orderSchema.pre('save', async function(next) {
  if (!this.orderNumber) {
    try {
      const count = await this.constructor.countDocuments();
      this.orderNumber = `TMA${Date.now().toString().slice(-6)}${(count + 1).toString().padStart(3, '0')}`;
    } catch (error) {
      console.error('Error generating order number:', error);
      this.orderNumber = `TMA${Date.now().toString().slice(-6)}001`;
    }
  }
  next();
});

// Calculate total weight
orderSchema.virtual('totalWeight').get(function() {
  return this.items.reduce((total, item) => total + (item.weight || 0) * item.quantity, 0);
});

// Calculate total items
orderSchema.virtual('totalItems').get(function() {
  return this.items.reduce((total, item) => total + item.quantity, 0);
});

orderSchema.set('toJSON', { virtuals: true });

export default mongoose.model('Order', orderSchema);