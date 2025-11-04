import mongoose from 'mongoose';

const employeeSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  employeeId: {
    type: String,
    unique: true,
    required: true
  },
  department: {
    type: String,
    enum: ['operations', 'customer_service', 'logistics', 'finance', 'management'],
    required: true
  },
  position: {
    type: String,
    required: true
  },
  permissions: [{
    type: String,
    enum: [
      'view_orders',
      'edit_orders',
      'delete_orders',
      'view_customers',
      'edit_customers',
      'view_chats',
      'respond_chats',
      'view_analytics',
      'manage_employees',
      'system_settings'
    ]
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  hireDate: {
    type: Date,
    required: true
  },
  salary: {
    amount: Number,
    currency: { type: String, default: 'RWF' }
  },
  workSchedule: {
    monday: { start: String, end: String },
    tuesday: { start: String, end: String },
    wednesday: { start: String, end: String },
    thursday: { start: String, end: String },
    friday: { start: String, end: String },
    saturday: { start: String, end: String },
    sunday: { start: String, end: String }
  },
  performance: {
    ordersHandled: { type: Number, default: 0 },
    customerRating: { type: Number, default: 0 },
    responseTime: { type: Number, default: 0 }, // in minutes
    lastEvaluation: Date
  },
  emergencyContact: {
    name: String,
    relationship: String,
    phone: String
  }
}, {
  timestamps: true
});

// Generate employee ID
employeeSchema.pre('save', async function(next) {
  if (!this.employeeId) {
    const count = await mongoose.model('Employee').countDocuments();
    this.employeeId = `EMP${(count + 1).toString().padStart(4, '0')}`;
  }
  next();
});

export default mongoose.model('Employee', employeeSchema);