import { validationResult } from 'express-validator';
import Order from '../models/Order.js';
import AdminSettings from '../models/AdminSettings.js';
import { 
  apiResponse, 
  errorResponse, 
  paginate, 
  calculateShippingCost,
  calculateServiceFee,
  calculateCustomsDuty,
  generateTrackingNumber,
  calculateEstimatedDelivery,
  sendEmail,
  generateEmailTemplate
} from '../utils/helpers.js';

// Create new order
export const createOrder = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return errorResponse(res, 'Validation failed', 400, errors.array());
    }

    const { items, deliveryAddress, shippingMethod, notes } = req.body;
    
    // Get settings with fallback
    let settings;
    try {
      settings = await AdminSettings.getSettings();
    } catch (settingsError) {
      console.error('Settings error:', settingsError);
      // Use default settings if AdminSettings fails
      settings = {
        pricing: {
          serviceFeePercentage: 10,
          shippingRatePerKg: 2500,
          customsDutyRate: 15
        }
      };
    }

    // Calculate pricing with error handling
    const subtotal = items.reduce((sum, item) => sum + (item.totalPrice || 0), 0);
    const totalWeight = items.reduce((sum, item) => sum + ((item.weight || 1) * item.quantity), 0);
    
    const shippingCost = calculateShippingCost(totalWeight, shippingMethod, settings) || 0;
    const serviceFee = calculateServiceFee(subtotal, settings) || 0;
    const customsDuty = calculateCustomsDuty(subtotal, settings) || 0;
    const total = subtotal + shippingCost + serviceFee + customsDuty;

    // Create order
    const order = new Order({
      customer: req.user._id,
      items,
      pricing: {
        subtotal,
        shippingCost,
        customsDuty,
        serviceFee,
        total
      },
      shippingDetails: {
        method: shippingMethod,
        estimatedDelivery: calculateEstimatedDelivery(shippingMethod),
        weight: totalWeight
      },
      deliveryAddress,
      notes,
      statusHistory: [{
        status: 'pending',
        updatedBy: req.user._id,
        notes: 'Order created'
      }]
    });

    await order.save();
    await order.populate('customer', 'firstName lastName email phone');

    // Send confirmation email
    try {
      const emailHtml = generateEmailTemplate('order_confirmation', {
        customerName: order.customer.fullName || `${order.customer.firstName} ${order.customer.lastName}`,
        orderNumber: order.orderNumber,
        total: order.pricing.total,
        status: order.status
      });
      
      await sendEmail(
        order.customer.email,
        `Order Confirmation - ${order.orderNumber}`,
        emailHtml
      );
    } catch (emailError) {
      console.error('Failed to send confirmation email:', emailError);
    }

    apiResponse(res, true, 'Order created successfully', { order }, 201);

  } catch (error) {
    console.error('Create order error:', error);
    console.error('Error details:', error.message);
    if (error.name === 'ValidationError') {
      const validationErrors = Object.values(error.errors).map(err => ({
        field: err.path,
        message: err.message
      }));
      return errorResponse(res, 'Order validation failed', 400, validationErrors);
    }
    errorResponse(res, 'Failed to create order', 500);
  }
};

// Get orders (with filtering and pagination)
export const getOrders = async (req, res) => {
  try {
    const { page, limit, status, customer, startDate, endDate } = req.query;
    const { page: pageNum, limit: limitNum, skip } = paginate(page, limit);

    // Build filter
    const filter = {};
    
    // Role-based filtering
    if (req.user.role === 'customer') {
      filter.customer = req.user._id;
    } else if (customer) {
      filter.customer = customer;
    }

    if (status) {
      filter.status = status;
    }

    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }

    // Get orders with pagination
    const orders = await Order.find(filter)
      .populate('customer', 'firstName lastName email phone')
      .populate('assignedEmployee', 'firstName lastName')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    const total = await Order.countDocuments(filter);

    apiResponse(res, true, 'Orders retrieved successfully', {
      orders,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum)
      }
    });

  } catch (error) {
    console.error('Get orders error:', error);
    errorResponse(res, 'Failed to retrieve orders', 500);
  }
};

// Get single order
export const getOrder = async (req, res) => {
  try {
    const { id } = req.params;
    
    const filter = { _id: id };
    
    // Role-based access control
    if (req.user.role === 'customer') {
      filter.customer = req.user._id;
    }

    const order = await Order.findOne(filter)
      .populate('customer', 'firstName lastName email phone address')
      .populate('assignedEmployee', 'firstName lastName email')
      .populate('statusHistory.updatedBy', 'firstName lastName');

    if (!order) {
      return errorResponse(res, 'Order not found', 404);
    }

    apiResponse(res, true, 'Order retrieved successfully', { order });

  } catch (error) {
    console.error('Get order error:', error);
    errorResponse(res, 'Failed to retrieve order', 500);
  }
};

// Update order (staff only)
export const updateOrder = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return errorResponse(res, 'Validation failed', 400, errors.array());
    }

    const { id } = req.params;
    const updates = req.body;

    const order = await Order.findById(id).populate('customer', 'firstName lastName email');
    
    if (!order) {
      return errorResponse(res, 'Order not found', 404);
    }

    // Update allowed fields
    const allowedUpdates = [
      'status', 'assignedEmployee', 'shippingDetails', 
      'paymentStatus', 'paymentMethod', 'internalNotes'
    ];

    Object.keys(updates).forEach(key => {
      if (allowedUpdates.includes(key)) {
        if (key === 'shippingDetails') {
          // Preserve existing shippingDetails structure and merge updates
          order.shippingDetails = {
            ...order.shippingDetails.toObject(),
            ...updates[key],
            // Ensure dimensions object is preserved
            dimensions: {
              ...order.shippingDetails.dimensions,
              ...(updates[key].dimensions || {})
            }
          };
        } else {
          order[key] = updates[key];
        }
      }
    });

    // Add status history if status changed
    if (updates.status && updates.status !== order.status) {
      order.statusHistory.push({
        status: updates.status,
        updatedBy: req.user._id,
        notes: updates.statusNotes || `Status updated to ${updates.status}`
      });

      // Generate tracking number for shipped orders
      if (updates.status === 'shipped_china' && !order.shippingDetails.trackingNumber) {
        order.shippingDetails.trackingNumber = generateTrackingNumber();
      }

      // Send status update email
      try {
        const emailHtml = generateEmailTemplate('status_update', {
          customerName: order.customer.fullName,
          orderNumber: order.orderNumber,
          status: updates.status,
          trackingNumber: order.shippingDetails.trackingNumber,
          notes: updates.statusNotes
        });
        
        await sendEmail(
          order.customer.email,
          `Order Status Update - ${order.orderNumber}`,
          emailHtml
        );
      } catch (emailError) {
        console.error('Failed to send status update email:', emailError);
      }
    }

    await order.save();
    await order.populate('assignedEmployee', 'firstName lastName');

    apiResponse(res, true, 'Order updated successfully', { order });

  } catch (error) {
    console.error('Update order error:', error);
    console.error('Error details:', error.message);
    if (error.name === 'ValidationError') {
      const validationErrors = Object.values(error.errors).map(err => ({
        field: err.path,
        message: err.message
      }));
      return errorResponse(res, 'Order validation failed', 400, validationErrors);
    }
    errorResponse(res, 'Failed to update order', 500);
  }
};

// Cancel order
export const cancelOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const filter = { _id: id };
    
    // Customers can only cancel their own orders
    if (req.user.role === 'customer') {
      filter.customer = req.user._id;
    }

    const order = await Order.findOne(filter).populate('customer', 'firstName lastName email');
    
    if (!order) {
      return errorResponse(res, 'Order not found', 404);
    }

    // Check if order can be cancelled
    const nonCancellableStatuses = ['delivered', 'cancelled'];
    if (nonCancellableStatuses.includes(order.status)) {
      return errorResponse(res, `Cannot cancel order with status: ${order.status}`, 400);
    }

    // Update order status
    order.status = 'cancelled';
    order.statusHistory.push({
      status: 'cancelled',
      updatedBy: req.user._id,
      notes: reason || 'Order cancelled by user'
    });

    await order.save();

    apiResponse(res, true, 'Order cancelled successfully', { order });

  } catch (error) {
    console.error('Cancel order error:', error);
    errorResponse(res, 'Failed to cancel order', 500);
  }
};

// Get order statistics (staff only)
export const getOrderStats = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    const matchFilter = {};
    if (startDate || endDate) {
      matchFilter.createdAt = {};
      if (startDate) matchFilter.createdAt.$gte = new Date(startDate);
      if (endDate) matchFilter.createdAt.$lte = new Date(endDate);
    }

    const stats = await Order.aggregate([
      { $match: matchFilter },
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          totalRevenue: { $sum: '$pricing.total' },
          averageOrderValue: { $avg: '$pricing.total' },
          statusBreakdown: {
            $push: '$status'
          }
        }
      },
      {
        $project: {
          _id: 0,
          totalOrders: 1,
          totalRevenue: 1,
          averageOrderValue: { $round: ['$averageOrderValue', 2] },
          statusBreakdown: 1
        }
      }
    ]);

    // Count orders by status
    const statusCounts = await Order.aggregate([
      { $match: matchFilter },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const result = stats[0] || {
      totalOrders: 0,
      totalRevenue: 0,
      averageOrderValue: 0
    };

    result.statusCounts = statusCounts.reduce((acc, item) => {
      acc[item._id] = item.count;
      return acc;
    }, {});

    apiResponse(res, true, 'Order statistics retrieved successfully', result);

  } catch (error) {
    console.error('Get order stats error:', error);
    errorResponse(res, 'Failed to retrieve order statistics', 500);
  }
};