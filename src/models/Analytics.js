import mongoose from 'mongoose';

const analyticsSchema = new mongoose.Schema({
  date: {
    type: Date,
    required: true,
    index: true
  },
  type: {
    type: String,
    enum: ['daily', 'weekly', 'monthly'],
    required: true
  },
  metrics: {
    orders: {
      total: { type: Number, default: 0 },
      pending: { type: Number, default: 0 },
      confirmed: { type: Number, default: 0 },
      delivered: { type: Number, default: 0 },
      cancelled: { type: Number, default: 0 }
    },
    revenue: {
      total: { type: Number, default: 0 },
      serviceFees: { type: Number, default: 0 },
      shippingFees: { type: Number, default: 0 },
      currency: { type: String, default: 'RWF' }
    },
    customers: {
      new: { type: Number, default: 0 },
      active: { type: Number, default: 0 },
      returning: { type: Number, default: 0 }
    },
    shipping: {
      totalWeight: { type: Number, default: 0 },
      averageDeliveryTime: { type: Number, default: 0 },
      onTimeDeliveries: { type: Number, default: 0 }
    },
    support: {
      totalChats: { type: Number, default: 0 },
      resolvedChats: { type: Number, default: 0 },
      averageResponseTime: { type: Number, default: 0 },
      customerSatisfaction: { type: Number, default: 0 }
    },
    traffic: {
      pageViews: { type: Number, default: 0 },
      uniqueVisitors: { type: Number, default: 0 },
      bounceRate: { type: Number, default: 0 }
    }
  },
  topProducts: [{
    name: String,
    orders: Number,
    revenue: Number
  }],
  topCustomers: [{
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    orders: Number,
    revenue: Number
  }],
  performanceMetrics: {
    averageOrderValue: { type: Number, default: 0 },
    conversionRate: { type: Number, default: 0 },
    customerLifetimeValue: { type: Number, default: 0 }
  }
}, {
  timestamps: true
});

// Compound index for efficient queries
analyticsSchema.index({ date: 1, type: 1 }, { unique: true });

// Static method to get analytics for a date range
analyticsSchema.statics.getAnalytics = async function(startDate, endDate, type = 'daily') {
  return await this.find({
    date: { $gte: startDate, $lte: endDate },
    type: type
  }).sort({ date: 1 });
};

// Static method to aggregate metrics
analyticsSchema.statics.aggregateMetrics = async function(startDate, endDate) {
  const pipeline = [
    {
      $match: {
        date: { $gte: startDate, $lte: endDate },
        type: 'daily'
      }
    },
    {
      $group: {
        _id: null,
        totalOrders: { $sum: '$metrics.orders.total' },
        totalRevenue: { $sum: '$metrics.revenue.total' },
        totalCustomers: { $sum: '$metrics.customers.new' },
        averageOrderValue: { $avg: '$performanceMetrics.averageOrderValue' }
      }
    }
  ];
  
  const result = await this.aggregate(pipeline);
  return result[0] || {};
};

export default mongoose.model('Analytics', analyticsSchema);