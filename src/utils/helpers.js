import jwt from 'jsonwebtoken';
import nodemailer from 'nodemailer';
import crypto from 'crypto';

// Generate JWT token
export const generateToken = (payload, expiresIn = process.env.JWT_EXPIRES_IN || '7d') => {
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn });
};

// Generate random string
export const generateRandomString = (length = 32) => {
  return crypto.randomBytes(length).toString('hex');
};

// Format currency
export const formatCurrency = (amount, currency = 'RWF') => {
  const formatter = new Intl.NumberFormat('rw-RW', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  });
  
  return formatter.format(amount);
};

// Convert currency
export const convertCurrency = (amount, fromCurrency, toCurrency, exchangeRates) => {
  if (fromCurrency === toCurrency) return amount;
  
  // Convert to USD first if not already
  let usdAmount = amount;
  if (fromCurrency !== 'USD') {
    usdAmount = amount / (exchangeRates[fromCurrency] || 1);
  }
  
  // Convert from USD to target currency
  if (toCurrency === 'USD') {
    return usdAmount;
  }
  
  return usdAmount * (exchangeRates[toCurrency] || 1);
};

// Calculate shipping cost
export const calculateShippingCost = (weight, method = 'air', settings) => {
  const baseRate = settings?.pricing?.shippingRatePerKg || 2500;
  let multiplier = 1;
  
  switch (method) {
    case 'express':
      multiplier = settings?.pricing?.expressShippingMultiplier || 1.5;
      break;
    case 'sea':
      multiplier = 0.7; // Sea shipping is cheaper
      break;
    default:
      multiplier = 1; // Air shipping
  }
  
  return Math.round(weight * baseRate * multiplier);
};

// Calculate service fee
export const calculateServiceFee = (subtotal, settings) => {
  const feePercentage = settings?.pricing?.serviceFeePercentage || 10;
  return Math.round(subtotal * (feePercentage / 100));
};

// Calculate customs duty
export const calculateCustomsDuty = (subtotal, settings) => {
  const dutyRate = settings?.pricing?.customsDutyRate || 15;
  return Math.round(subtotal * (dutyRate / 100));
};

// Validate email format
export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Validate phone number (international format)
export const isValidPhone = (phone) => {
  const phoneRegex = /^\+?[1-9]\d{1,14}$/;
  return phoneRegex.test(phone);
};

// Sanitize filename
export const sanitizeFilename = (filename) => {
  return filename
    .replace(/[^a-zA-Z0-9.-]/g, '_')
    .replace(/_{2,}/g, '_')
    .toLowerCase();
};

// Generate order tracking number
export const generateTrackingNumber = () => {
  const prefix = 'TMA';
  const timestamp = Date.now().toString().slice(-8);
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}${timestamp}${random}`;
};

// Calculate estimated delivery date
export const calculateEstimatedDelivery = (shippingMethod) => {
  const now = new Date();
  let days = 14; // Default air shipping
  
  switch (shippingMethod) {
    case 'express':
      days = 7;
      break;
    case 'sea':
      days = 30;
      break;
    case 'air':
    default:
      days = 14;
  }
  
  return new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
};

// Email transporter setup
let emailTransporter = null;

export const getEmailTransporter = () => {
  if (!emailTransporter && process.env.EMAIL_HOST) {
    emailTransporter = nodemailer.createTransporter({
      host: process.env.EMAIL_HOST,
      port: parseInt(process.env.EMAIL_PORT) || 587,
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });
  }
  return emailTransporter;
};

// Send email
export const sendEmail = async (to, subject, html, attachments = []) => {
  try {
    const transporter = getEmailTransporter();
    if (!transporter) {
      console.log('Email not configured, skipping email send');
      return false;
    }

    const mailOptions = {
      from: `"${process.env.COMPANY_NAME || 'Tuma-Africa'}" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
      attachments
    };

    const result = await transporter.sendMail(mailOptions);
    console.log('Email sent successfully:', result.messageId);
    return true;
  } catch (error) {
    console.error('Email send error:', error);
    return false;
  }
};

// Generate email templates
export const generateEmailTemplate = (type, data) => {
  const baseTemplate = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background-color: #f8f9fa; padding: 20px; text-align: center;">
        <h1 style="color: #333; margin: 0;">${process.env.COMPANY_NAME || 'Tuma-Africa Link Cargo'}</h1>
      </div>
      <div style="padding: 20px;">
        {{CONTENT}}
      </div>
      <div style="background-color: #f8f9fa; padding: 20px; text-align: center; font-size: 12px; color: #666;">
        <p>© ${new Date().getFullYear()} ${process.env.COMPANY_NAME || 'Tuma-Africa Link Cargo'}. All rights reserved.</p>
        <p>${process.env.COMPANY_ADDRESS || 'Kigali, Rwanda'} | ${process.env.COMPANY_PHONE || '+250-XXX-XXX-XXX'}</p>
      </div>
    </div>
  `;

  let content = '';

  switch (type) {
    case 'order_confirmation':
      content = `
        <h2>Order Confirmation</h2>
        <p>Dear ${data.customerName},</p>
        <p>Thank you for your order! We have received your order <strong>#${data.orderNumber}</strong> and it is being processed.</p>
        <div style="background-color: #f8f9fa; padding: 15px; margin: 20px 0;">
          <h3>Order Details:</h3>
          <p><strong>Order Number:</strong> ${data.orderNumber}</p>
          <p><strong>Total Amount:</strong> ${formatCurrency(data.total)}</p>
          <p><strong>Status:</strong> ${data.status}</p>
        </div>
        <p>We will keep you updated on your order progress.</p>
        <p>Best regards,<br>Tuma-Africa Team</p>
      `;
      break;

    case 'status_update':
      content = `
        <h2>Order Status Update</h2>
        <p>Dear ${data.customerName},</p>
        <p>Your order <strong>#${data.orderNumber}</strong> status has been updated.</p>
        <div style="background-color: #f8f9fa; padding: 15px; margin: 20px 0;">
          <p><strong>New Status:</strong> ${data.status}</p>
          ${data.trackingNumber ? `<p><strong>Tracking Number:</strong> ${data.trackingNumber}</p>` : ''}
          ${data.notes ? `<p><strong>Notes:</strong> ${data.notes}</p>` : ''}
        </div>
        <p>Best regards,<br>Tuma-Africa Team</p>
      `;
      break;

    default:
      content = '<p>Thank you for using our service!</p>';
  }

  return baseTemplate.replace('{{CONTENT}}', content);
};

// Pagination helper
export const paginate = (page = 1, limit = 10) => {
  const pageNum = Math.max(1, parseInt(page));
  const limitNum = Math.min(100, Math.max(1, parseInt(limit)));
  const skip = (pageNum - 1) * limitNum;
  
  return {
    page: pageNum,
    limit: limitNum,
    skip
  };
};

// API response helper
export const apiResponse = (res, success, message, data = null, statusCode = 200) => {
  return res.status(statusCode).json({
    success,
    message,
    data,
    timestamp: new Date().toISOString()
  });
};

// Error response helper
export const errorResponse = (res, message, statusCode = 500, errors = null) => {
  return res.status(statusCode).json({
    success: false,
    message,
    errors,
    timestamp: new Date().toISOString()
  });
};