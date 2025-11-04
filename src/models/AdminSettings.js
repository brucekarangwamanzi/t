import mongoose from 'mongoose';

const adminSettingsSchema = new mongoose.Schema({
  companyInfo: {
    name: { type: String, default: 'Tuma-Africa Link Cargo' },
    address: { type: String, default: 'Kigali, Rwanda' },
    phone: { type: String, default: '+250-XXX-XXX-XXX' },
    email: { type: String, default: 'info@tuma-africa.com' },
    website: String,
    logo: String,
    description: String
  },
  pricing: {
    serviceFeePercentage: { type: Number, default: 10 },
    shippingRatePerKg: { type: Number, default: 2500 },
    customsDutyRate: { type: Number, default: 15 },
    expressShippingMultiplier: { type: Number, default: 1.5 },
    insuranceRate: { type: Number, default: 2 }
  },
  currency: {
    primary: { type: String, default: 'RWF' },
    exchangeRates: {
      USD: { type: Number, default: 1300 },
      EUR: { type: Number, default: 1400 },
      CNY: { type: Number, default: 180 }
    },
    lastUpdated: { type: Date, default: Date.now }
  },
  shipping: {
    methods: [{
      name: String,
      description: String,
      estimatedDays: Number,
      priceMultiplier: Number,
      isActive: { type: Boolean, default: true }
    }],
    restrictions: {
      maxWeight: { type: Number, default: 100 }, // kg
      maxDimensions: {
        length: { type: Number, default: 200 }, // cm
        width: { type: Number, default: 200 },
        height: { type: Number, default: 200 }
      },
      prohibitedItems: [String]
    }
  },
  notifications: {
    email: {
      enabled: { type: Boolean, default: true },
      templates: {
        orderConfirmation: String,
        statusUpdate: String,
        deliveryNotification: String
      }
    },
    sms: {
      enabled: { type: Boolean, default: false },
      provider: String,
      apiKey: String
    }
  },
  businessHours: {
    monday: { open: String, close: String, isOpen: { type: Boolean, default: true } },
    tuesday: { open: String, close: String, isOpen: { type: Boolean, default: true } },
    wednesday: { open: String, close: String, isOpen: { type: Boolean, default: true } },
    thursday: { open: String, close: String, isOpen: { type: Boolean, default: true } },
    friday: { open: String, close: String, isOpen: { type: Boolean, default: true } },
    saturday: { open: String, close: String, isOpen: { type: Boolean, default: false } },
    sunday: { open: String, close: String, isOpen: { type: Boolean, default: false } }
  },
  maintenance: {
    isMaintenanceMode: { type: Boolean, default: false },
    maintenanceMessage: String,
    scheduledMaintenance: Date
  },
  analytics: {
    trackingEnabled: { type: Boolean, default: true },
    retentionDays: { type: Number, default: 365 }
  }
}, {
  timestamps: true
});

// Ensure only one settings document exists
adminSettingsSchema.statics.getSettings = async function() {
  let settings = await this.findOne();
  if (!settings) {
    settings = await this.create({});
  }
  return settings;
};

export default mongoose.model('AdminSettings', adminSettingsSchema);