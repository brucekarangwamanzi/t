import { validationResult } from 'express-validator';
import User from '../models/User.js';
import Order from '../models/Order.js';
import Chat from '../models/Chat.js';
import Employee from '../models/Employee.js';
import AdminSettings from '../models/AdminSettings.js';
import Analytics from '../models/Analytics.js';
import { apiResponse, errorResponse, paginate } from '../utils/helpers.js';

// Dashboard overview
export const getDashboard = async (req, res) => {
  try {
    const today = new Date();
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const startOfWeek = new Date(today.setDate(today.getDate() - today.getDay()));

    // Get counts
    const [
      totalCustomers,
      totalOrders,
      totalRevenue,
      pendingOrders,
      activeChats,
      monthlyOrders,
      weeklyOrders
    ] = await Promise.all([
      User.countDocuments({ role: 'customer' }),
      Order.countDocuments(),
      Order.aggregate([
        { $group: { _id: null, total: { $sum: '$pricing.total' } } }
      ]),
      Order.countDocuments({ status: 'pending' }),
      Chat.countDocuments({ status: { $in: ['open', 'in_progress'] } }),
      Order.countDocuments({ createdAt: { $gte: startOfMonth } }),
      Order.countDocuments({ createdAt: { $gte: startOfWeek } })
    ]);

    // Recent orders
    const recentOrders = await Order.find()
      .populate('customer', 'firstName lastName email')
      .sort({ createdAt: -1 })
      .limit(5);

    // Order status breakdown
    const orderStatusBreakdown = await Order.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const dashboard = {
      overview: {
        totalCustomers,
        totalOrders,
        totalRevenue: totalRevenue[0]?.total || 0,
        pendingOrders,
        activeChats,
        monthlyOrders,
        weeklyOrders
      },
      recentOrders,
      orderStatusBreakdown: orderStatusBreakdown.reduce((acc, item) => {
        acc[item._id] = item.count;
        return acc;
      }, {})
    };

    apiResponse(res, true, 'Dashboard data retrieved successfully', dashboard);

  } catch (error) {
    console.error('Get dashboard error:', error);
    errorResponse(res, 'Failed to retrieve dashboard data', 500);
  }
};

// User management
export const getUsers = async (req, res) => {
  try {
    const { page, limit, role, search, isActive } = req.query;
    const { page: pageNum, limit: limitNum, skip } = paginate(page, limit);

    // Build filter
    const filter = {};
    if (role) filter.role = role;
    if (isActive !== undefined) filter.isActive = isActive === 'true';
    
    if (search) {
      filter.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } }
      ];
    }

    const users = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    const total = await User.countDocuments(filter);

    apiResponse(res, true, 'Users retrieved successfully', {
      users,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum)
      }
    });

  } catch (error) {
    console.error('Get users error:', error);
    errorResponse(res, 'Failed to retrieve users', 500);
  }
};

// Update user
export const updateUser = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return errorResponse(res, 'Validation failed', 400, errors.array());
    }

    const { id } = req.params;
    const updates = req.body;

    // Prevent updating sensitive fields
    delete updates.password;
    delete updates._id;

    const user = await User.findByIdAndUpdate(
      id,
      updates,
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return errorResponse(res, 'User not found', 404);
    }

    apiResponse(res, true, 'User updated successfully', { user });

  } catch (error) {
    console.error('Update user error:', error);
    errorResponse(res, 'Failed to update user', 500);
  }
};

// Delete user
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if user has orders
    const orderCount = await Order.countDocuments({ customer: id });
    if (orderCount > 0) {
      return errorResponse(res, 'Cannot delete user with existing orders', 400);
    }

    const user = await User.findByIdAndDelete(id);
    
    if (!user) {
      return errorResponse(res, 'User not found', 404);
    }

    apiResponse(res, true, 'User deleted successfully');

  } catch (error) {
    console.error('Delete user error:', error);
    errorResponse(res, 'Failed to delete user', 500);
  }
};

// Employee management
export const getEmployees = async (req, res) => {
  try {
    const { page, limit, department, isActive } = req.query;
    const { page: pageNum, limit: limitNum, skip } = paginate(page, limit);

    const filter = {};
    if (department) filter.department = department;
    if (isActive !== undefined) filter.isActive = isActive === 'true';

    const employees = await Employee.find(filter)
      .populate('user', 'firstName lastName email phone profileImage')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    const total = await Employee.countDocuments(filter);

    apiResponse(res, true, 'Employees retrieved successfully', {
      employees,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum)
      }
    });

  } catch (error) {
    console.error('Get employees error:', error);
    errorResponse(res, 'Failed to retrieve employees', 500);
  }
};

// Create employee
export const createEmployee = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return errorResponse(res, 'Validation failed', 400, errors.array());
    }

    const { userId, department, position, permissions, salary, workSchedule } = req.body;

    // Check if user exists and is not already an employee
    const user = await User.findById(userId);
    if (!user) {
      return errorResponse(res, 'User not found', 404);
    }

    const existingEmployee = await Employee.findOne({ user: userId });
    if (existingEmployee) {
      return errorResponse(res, 'User is already an employee', 400);
    }

    // Update user role
    user.role = 'employee';
    await user.save();

    // Create employee record
    const employee = new Employee({
      user: userId,
      department,
      position,
      permissions,
      salary,
      workSchedule,
      hireDate: new Date()
    });

    await employee.save();
    await employee.populate('user', 'firstName lastName email phone');

    apiResponse(res, true, 'Employee created successfully', { employee }, 201);

  } catch (error) {
    console.error('Create employee error:', error);
    errorResponse(res, 'Failed to create employee', 500);
  }
};

// Update employee
export const updateEmployee = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return errorResponse(res, 'Validation failed', 400, errors.array());
    }

    const { id } = req.params;
    const updates = req.body;

    const employee = await Employee.findByIdAndUpdate(
      id,
      updates,
      { new: true, runValidators: true }
    ).populate('user', 'firstName lastName email phone');

    if (!employee) {
      return errorResponse(res, 'Employee not found', 404);
    }

    apiResponse(res, true, 'Employee updated successfully', { employee });

  } catch (error) {
    console.error('Update employee error:', error);
    errorResponse(res, 'Failed to update employee', 500);
  }
};

// Settings management
export const getSettings = async (req, res) => {
  try {
    const settings = await AdminSettings.getSettings();
    apiResponse(res, true, 'Settings retrieved successfully', { settings });

  } catch (error) {
    console.error('Get settings error:', error);
    errorResponse(res, 'Failed to retrieve settings', 500);
  }
};

// Update settings
export const updateSettings = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return errorResponse(res, 'Validation failed', 400, errors.array());
    }

    const updates = req.body;
    
    let settings = await AdminSettings.findOne();
    if (!settings) {
      settings = new AdminSettings(updates);
    } else {
      Object.keys(updates).forEach(key => {
        if (typeof updates[key] === 'object' && !Array.isArray(updates[key])) {
          settings[key] = { ...settings[key], ...updates[key] };
        } else {
          settings[key] = updates[key];
        }
      });
    }

    await settings.save();

    apiResponse(res, true, 'Settings updated successfully', { settings });

  } catch (error) {
    console.error('Update settings error:', error);
    errorResponse(res, 'Failed to update settings', 500);
  }
};

// Analytics
export const getAnalytics = async (req, res) => {
  try {
    const { startDate, endDate, type = 'daily' } = req.query;
    
    const start = startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const end = endDate ? new Date(endDate) : new Date();

    const analytics = await Analytics.getAnalytics(start, end, type);
    const aggregated = await Analytics.aggregateMetrics(start, end);

    apiResponse(res, true, 'Analytics retrieved successfully', {
      analytics,
      summary: aggregated,
      period: { start, end, type }
    });

  } catch (error) {
    console.error('Get analytics error:', error);
    errorResponse(res, 'Failed to retrieve analytics', 500);
  }
};

// Generate analytics data (should be run periodically)
export const generateAnalytics = async (req, res) => {
  try {
    const { date = new Date(), type = 'daily' } = req.body;
    const targetDate = new Date(date);

    // Calculate date range based on type
    let startDate, endDate;
    
    if (type === 'daily') {
      startDate = new Date(targetDate.setHours(0, 0, 0, 0));
      endDate = new Date(targetDate.setHours(23, 59, 59, 999));
    } else if (type === 'weekly') {
      const dayOfWeek = targetDate.getDay();
      startDate = new Date(targetDate.setDate(targetDate.getDate() - dayOfWeek));
      endDate = new Date(targetDate.setDate(targetDate.getDate() + 6));
    } else if (type === 'monthly') {
      startDate = new Date(targetDate.getFullYear(), targetDate.getMonth(), 1);
      endDate = new Date(targetDate.getFullYear(), targetDate.getMonth() + 1, 0);
    }

    // Aggregate data
    const [orderMetrics, customerMetrics, chatMetrics] = await Promise.all([
      // Order metrics
      Order.aggregate([
        {
          $match: {
            createdAt: { $gte: startDate, $lte: endDate }
          }
        },
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            pending: { $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] } },
            confirmed: { $sum: { $cond: [{ $eq: ['$status', 'confirmed'] }, 1, 0] } },
            delivered: { $sum: { $cond: [{ $eq: ['$status', 'delivered'] }, 1, 0] } },
            cancelled: { $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] } },
            totalRevenue: { $sum: '$pricing.total' },
            serviceFees: { $sum: '$pricing.serviceFee' },
            shippingFees: { $sum: '$pricing.shippingCost' },
            totalWeight: { $sum: '$shippingDetails.weight' }
          }
        }
      ]),
      
      // Customer metrics
      User.aggregate([
        {
          $match: {
            role: 'customer',
            createdAt: { $gte: startDate, $lte: endDate }
          }
        },
        {
          $group: {
            _id: null,
            new: { $sum: 1 }
          }
        }
      ]),
      
      // Chat metrics
      Chat.aggregate([
        {
          $match: {
            createdAt: { $gte: startDate, $lte: endDate }
          }
        },
        {
          $group: {
            _id: null,
            totalChats: { $sum: 1 },
            resolvedChats: { $sum: { $cond: [{ $eq: ['$status', 'resolved'] }, 1, 0] } },
            averageRating: { $avg: '$customerSatisfaction.rating' }
          }
        }
      ])
    ]);

    // Create or update analytics record
    const analyticsData = {
      date: startDate,
      type,
      metrics: {
        orders: orderMetrics[0] || { total: 0, pending: 0, confirmed: 0, delivered: 0, cancelled: 0 },
        revenue: {
          total: orderMetrics[0]?.totalRevenue || 0,
          serviceFees: orderMetrics[0]?.serviceFees || 0,
          shippingFees: orderMetrics[0]?.shippingFees || 0,
          currency: 'RWF'
        },
        customers: {
          new: customerMetrics[0]?.new || 0,
          active: 0, // Would need more complex query
          returning: 0 // Would need more complex query
        },
        shipping: {
          totalWeight: orderMetrics[0]?.totalWeight || 0,
          averageDeliveryTime: 0, // Would need more complex calculation
          onTimeDeliveries: 0 // Would need more complex calculation
        },
        support: {
          totalChats: chatMetrics[0]?.totalChats || 0,
          resolvedChats: chatMetrics[0]?.resolvedChats || 0,
          averageResponseTime: 0, // Would need more complex calculation
          customerSatisfaction: chatMetrics[0]?.averageRating || 0
        }
      },
      performanceMetrics: {
        averageOrderValue: orderMetrics[0] ? orderMetrics[0].totalRevenue / orderMetrics[0].total : 0,
        conversionRate: 0, // Would need traffic data
        customerLifetimeValue: 0 // Would need more complex calculation
      }
    };

    await Analytics.findOneAndUpdate(
      { date: startDate, type },
      analyticsData,
      { upsert: true, new: true }
    );

    apiResponse(res, true, 'Analytics generated successfully', analyticsData);

  } catch (error) {
    console.error('Generate analytics error:', error);
    errorResponse(res, 'Failed to generate analytics', 500);
  }
};