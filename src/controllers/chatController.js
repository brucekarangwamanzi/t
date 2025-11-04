import { validationResult } from 'express-validator';
import Chat from '../models/Chat.js';
import Order from '../models/Order.js';
import { apiResponse, errorResponse, paginate } from '../utils/helpers.js';

// Create new chat
export const createChat = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return errorResponse(res, 'Validation failed', 400, errors.array());
    }

    const { subject, chatType, orderId, priority, initialMessage } = req.body;

    // Validate order if provided
    if (orderId) {
      const order = await Order.findById(orderId);
      if (!order) {
        return errorResponse(res, 'Order not found', 404);
      }
      
      // Check if customer owns the order
      if (req.user.role === 'customer' && order.customer.toString() !== req.user._id.toString()) {
        return errorResponse(res, 'Access denied to this order', 403);
      }
    }

    // Create chat
    const chat = new Chat({
      participants: [req.user._id],
      order: orderId,
      chatType,
      subject,
      priority: priority || 'medium',
      messages: [{
        sender: req.user._id,
        content: initialMessage,
        messageType: 'text'
      }]
    });

    await chat.save();
    await chat.populate([
      { path: 'participants', select: 'firstName lastName email role' },
      { path: 'messages.sender', select: 'firstName lastName role' }
    ]);

    apiResponse(res, true, 'Chat created successfully', { chat }, 201);

  } catch (error) {
    console.error('Create chat error:', error);
    errorResponse(res, 'Failed to create chat', 500);
  }
};

// Get chats
export const getChats = async (req, res) => {
  try {
    const { page, limit, status, chatType, priority } = req.query;
    const { page: pageNum, limit: limitNum, skip } = paginate(page, limit);

    // Build filter
    const filter = {};
    
    // Role-based filtering
    if (req.user.role === 'customer') {
      filter.participants = req.user._id;
    }

    if (status) filter.status = status;
    if (chatType) filter.chatType = chatType;
    if (priority) filter.priority = priority;

    // Get chats with pagination
    const chats = await Chat.find(filter)
      .populate('participants', 'firstName lastName email role')
      .populate('order', 'orderNumber status')
      .populate('assignedTo', 'firstName lastName')
      .populate('messages.sender', 'firstName lastName role')
      .sort({ lastActivity: -1 })
      .skip(skip)
      .limit(limitNum);

    const total = await Chat.countDocuments(filter);

    // Add unread count for each chat
    const chatsWithUnread = chats.map(chat => {
      const chatObj = chat.toObject();
      chatObj.unreadCount = chat.getUnreadCount(req.user._id);
      return chatObj;
    });

    apiResponse(res, true, 'Chats retrieved successfully', {
      chats: chatsWithUnread,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum)
      }
    });

  } catch (error) {
    console.error('Get chats error:', error);
    errorResponse(res, 'Failed to retrieve chats', 500);
  }
};

// Get single chat
export const getChat = async (req, res) => {
  try {
    const { id } = req.params;
    
    const filter = { _id: id };
    
    // Role-based access control
    if (req.user.role === 'customer') {
      filter.participants = req.user._id;
    }

    const chat = await Chat.findOne(filter)
      .populate('participants', 'firstName lastName email role profileImage')
      .populate('order', 'orderNumber status customer')
      .populate('assignedTo', 'firstName lastName email')
      .populate('messages.sender', 'firstName lastName role profileImage');

    if (!chat) {
      return errorResponse(res, 'Chat not found', 404);
    }

    // Mark messages as read
    await chat.markAsRead(req.user._id);

    const chatObj = chat.toObject();
    chatObj.unreadCount = 0; // Since we just marked as read

    apiResponse(res, true, 'Chat retrieved successfully', { chat: chatObj });

  } catch (error) {
    console.error('Get chat error:', error);
    errorResponse(res, 'Failed to retrieve chat', 500);
  }
};

// Send message
export const sendMessage = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return errorResponse(res, 'Validation failed', 400, errors.array());
    }

    const { id } = req.params;
    const { content, messageType = 'text', attachments = [] } = req.body;

    const filter = { _id: id };
    
    // Role-based access control
    if (req.user.role === 'customer') {
      filter.participants = req.user._id;
    }

    const chat = await Chat.findOne(filter);
    
    if (!chat) {
      return errorResponse(res, 'Chat not found', 404);
    }

    // Add staff to participants if not already included
    if (req.user.role !== 'customer' && !chat.participants.includes(req.user._id)) {
      chat.participants.push(req.user._id);
    }

    // Add message
    const newMessage = {
      sender: req.user._id,
      content,
      messageType,
      attachments
    };

    chat.messages.push(newMessage);
    chat.lastActivity = new Date();

    // Update chat status if it was closed
    if (chat.status === 'closed') {
      chat.status = 'open';
    }

    await chat.save();
    
    // Populate the new message
    await chat.populate('messages.sender', 'firstName lastName role profileImage');
    
    const addedMessage = chat.messages[chat.messages.length - 1];

    // Emit socket event for real-time updates
    if (req.io) {
      req.io.to(`chat_${chat._id}`).emit('new_message', {
        chatId: chat._id,
        message: addedMessage
      });
    }

    apiResponse(res, true, 'Message sent successfully', { 
      message: addedMessage,
      chatId: chat._id 
    }, 201);

  } catch (error) {
    console.error('Send message error:', error);
    errorResponse(res, 'Failed to send message', 500);
  }
};

// Update chat (staff only)
export const updateChat = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return errorResponse(res, 'Validation failed', 400, errors.array());
    }

    const { id } = req.params;
    const { status, priority, assignedTo, tags } = req.body;

    const chat = await Chat.findById(id);
    
    if (!chat) {
      return errorResponse(res, 'Chat not found', 404);
    }

    // Update allowed fields
    if (status) {
      chat.status = status;
      
      if (status === 'resolved' || status === 'closed') {
        chat.resolvedAt = new Date();
        chat.resolvedBy = req.user._id;
      }
    }
    
    if (priority) chat.priority = priority;
    if (assignedTo) chat.assignedTo = assignedTo;
    if (tags) chat.tags = tags;

    await chat.save();
    await chat.populate([
      { path: 'assignedTo', select: 'firstName lastName email' },
      { path: 'resolvedBy', select: 'firstName lastName' }
    ]);

    apiResponse(res, true, 'Chat updated successfully', { chat });

  } catch (error) {
    console.error('Update chat error:', error);
    errorResponse(res, 'Failed to update chat', 500);
  }
};

// Rate chat (customer only)
export const rateChat = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return errorResponse(res, 'Validation failed', 400, errors.array());
    }

    const { id } = req.params;
    const { rating, feedback } = req.body;

    const chat = await Chat.findOne({
      _id: id,
      participants: req.user._id,
      status: { $in: ['resolved', 'closed'] }
    });
    
    if (!chat) {
      return errorResponse(res, 'Chat not found or not eligible for rating', 404);
    }

    // Check if already rated
    if (chat.customerSatisfaction.rating) {
      return errorResponse(res, 'Chat has already been rated', 400);
    }

    // Add rating
    chat.customerSatisfaction = {
      rating,
      feedback,
      ratedAt: new Date()
    };

    await chat.save();

    apiResponse(res, true, 'Chat rated successfully', { 
      rating: chat.customerSatisfaction 
    });

  } catch (error) {
    console.error('Rate chat error:', error);
    errorResponse(res, 'Failed to rate chat', 500);
  }
};

// Upload files to chat
export const uploadChatFiles = async (req, res) => {
  try {
    const { id } = req.params;
    const { message } = req.body;

    if (!req.files || req.files.length === 0) {
      return errorResponse(res, 'No files uploaded', 400);
    }

    const filter = { _id: id };
    
    // Role-based access control
    if (req.user.role === 'customer') {
      filter.participants = req.user._id;
    }

    const chat = await Chat.findOne(filter);
    
    if (!chat) {
      return errorResponse(res, 'Chat not found', 404);
    }

    // Process uploaded files
    const attachments = req.files.map(file => ({
      filename: file.originalname,
      url: `/uploads/${file.mimetype.startsWith('image/') ? 'images' : 'documents'}/${file.filename}`,
      fileType: file.mimetype,
      fileSize: file.size
    }));

    // Create message with attachments
    const newMessage = {
      sender: req.user._id,
      content: message || 'Sent file(s)',
      messageType: 'file',
      attachments
    };

    // Add staff to participants if not already included
    if (req.user.role !== 'customer' && !chat.participants.includes(req.user._id)) {
      chat.participants.push(req.user._id);
    }

    chat.messages.push(newMessage);
    chat.lastActivity = new Date();

    // Update chat status if it was closed
    if (chat.status === 'closed') {
      chat.status = 'open';
    }

    await chat.save();
    
    // Populate the new message
    await chat.populate('messages.sender', 'firstName lastName role profileImage');
    
    const addedMessage = chat.messages[chat.messages.length - 1];

    // Emit socket event for real-time updates
    if (req.io) {
      req.io.to(`chat_${chat._id}`).emit('new_message', {
        chatId: chat._id,
        message: addedMessage
      });
    }

    apiResponse(res, true, 'Files uploaded successfully', { 
      message: addedMessage,
      chatId: chat._id,
      attachments
    }, 201);

  } catch (error) {
    console.error('Upload chat files error:', error);
    errorResponse(res, 'Failed to upload files', 500);
  }
};

// Get chat statistics (staff only)
export const getChatStats = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    const matchFilter = {};
    if (startDate || endDate) {
      matchFilter.createdAt = {};
      if (startDate) matchFilter.createdAt.$gte = new Date(startDate);
      if (endDate) matchFilter.createdAt.$lte = new Date(endDate);
    }

    const stats = await Chat.aggregate([
      { $match: matchFilter },
      {
        $group: {
          _id: null,
          totalChats: { $sum: 1 },
          averageMessages: { $avg: { $size: '$messages' } },
          averageRating: { $avg: '$customerSatisfaction.rating' },
          statusBreakdown: { $push: '$status' },
          priorityBreakdown: { $push: '$priority' }
        }
      }
    ]);

    // Count by status and priority
    const statusCounts = await Chat.aggregate([
      { $match: matchFilter },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    const priorityCounts = await Chat.aggregate([
      { $match: matchFilter },
      { $group: { _id: '$priority', count: { $sum: 1 } } }
    ]);

    const result = stats[0] || {
      totalChats: 0,
      averageMessages: 0,
      averageRating: 0
    };

    result.statusCounts = statusCounts.reduce((acc, item) => {
      acc[item._id] = item.count;
      return acc;
    }, {});

    result.priorityCounts = priorityCounts.reduce((acc, item) => {
      acc[item._id] = item.count;
      return acc;
    }, {});

    apiResponse(res, true, 'Chat statistics retrieved successfully', result);

  } catch (error) {
    console.error('Get chat stats error:', error);
    errorResponse(res, 'Failed to retrieve chat statistics', 500);
  }
};