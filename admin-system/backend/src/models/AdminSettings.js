import mongoose from 'mongoose';

const adminSettingsSchema = new mongoose.Schema({
  // Hero Section Configuration
  heroSection: {
    type: {
      type: String,
      enum: ['image_slides', 'hero_video'],
      default: 'image_slides'
    },
    imageSlides: [{
      url: String,
      alt: String,
      title: String,
      subtitle: String,
      ctaText: String,
      ctaLink: String,
      order: { type: Number, default: 0 }
    }],
    heroVideo: {
      type: {
        type: String,
        enum: ['upload', 'link'],
        default: 'upload'
      },
      url: String,
      thumbnail: String,
      title: String,
      subtitle: String,
      ctaText: String,
      ctaLink: String
    },
    autoplay: { type: Boolean, default: true },
    showControls: { type: Boolean, default: false },
    loop: { type: Boolean, default: true }
  },

  // Background Configuration
  background: {
    type: {
      type: String,
      enum: ['color', 'image', 'gradient'],
      default: 'color'
    },
    color: { type: String, default: '#ffffff' },
    gradient: {
      type: String,
      default: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
    },
    image: {
      url: String,
      position: { type: String, default: 'center center' },
      size: { type: String, default: 'cover' },
      repeat: { type: String, default: 'no-repeat' },
      attachment: { type: String, default: 'fixed' }
    },
    overlay: {
      enabled: { type: Boolean, default: false },
      color: { type: String, default: 'rgba(0,0,0,0.5)' }
    }
  },

  // Content Blocks
  contentBlocks: {
    homepage: {
      title: { type: String, default: 'Welcome to Tuma-Africa Link Cargo' },
      tagline: { type: String, default: 'Connecting Africa to China' },
      description: { 
        type: String, 
        default: 'Your trusted partner for importing goods from Chinese e-commerce platforms to Rwanda' 
      },
      features: [{
        icon: String,
        title: String,
        description: String,
        order: { type: Number, default: 0 }
      }],
      testimonials: [{
        name: String,
        company: String,
        content: String,
        avatar: String,
        rating: { type: Number, min: 1, max: 5, default: 5 },
        order: { type: Number, default: 0 }
      }],
      stats: [{
        label: String,
        value: String,
        icon: String,
        order: { type: Number, default: 0 }
      }]
    },
    aboutUs: {
      title: { type: String, default: 'About Tuma-Africa' },
      content: { 
        type: String, 
        default: 'We are a leading logistics company specializing in connecting African businesses with Chinese suppliers.' 
      },
      mission: String,
      vision: String,
      values: [String],
      team: [{
        name: String,
        position: String,
        bio: String,
        image: String,
        socialLinks: {
          linkedin: String,
          twitter: String,
          email: String
        }
      }]
    },
    services: {
      title: { type: String, default: 'Our Services' },
      subtitle: String,
      serviceList: [{
        name: String,
        description: String,
        icon: String,
        features: [String],
        pricing: String,
        order: { type: Number, default: 0 }
      }]
    },
    contact: {
      title: { type: String, default: 'Contact Us' },
      subtitle: String,
      address: { type: String, default: 'Kigali, Rwanda' },
      phone: { type: String, default: '+250-XXX-XXX-XXX' },
      email: { type: String, default: 'info@tuma-africa.com' },
      workingHours: { type: String, default: 'Mon-Fri: 8AM-6PM, Sat: 9AM-1PM' },
      mapEmbedUrl: String
    }
  },

  // Social Media Links
  socialLinks: {
    facebook: String,
    twitter: String,
    instagram: String,
    linkedin: String,
    youtube: String,
    tiktok: String,
    whatsapp: String,
    telegram: String
  },

  // Company Information
  companyInfo: {
    name: { type: String, default: 'Tuma-Africa Link Cargo' },
    tagline: { type: String, default: 'Connecting Africa to China' },
    description: String,
    logo: {
      light: String, // Logo for light backgrounds
      dark: String,  // Logo for dark backgrounds
      favicon: String
    },
    address: {
      street: String,
      city: { type: String, default: 'Kigali' },
      province: String,
      country: { type: String, default: 'Rwanda' },
      postalCode: String
    },
    contact: {
      phone: { type: String, default: '+250-XXX-XXX-XXX' },
      email: { type: String, default: 'info@tuma-africa.com' },
      website: String,
      supportEmail: String,
      salesEmail: String
    },
    businessHours: {
      monday: { open: String, close: String, isOpen: { type: Boolean, default: true } },
      tuesday: { open: String, close: String, isOpen: { type: Boolean, default: true } },
      wednesday: { open: String, close: String, isOpen: { type: Boolean, default: true } },
      thursday: { open: String, close: String, isOpen: { type: Boolean, default: true } },
      friday: { open: String, close: String, isOpen: { type: Boolean, default: true } },
      saturday: { open: String, close: String, isOpen: { type: Boolean, default: false } },
      sunday: { open: String, close: String, isOpen: { type: Boolean, default: false } }
    }
  },

  // Legal Pages
  legalPages: {
    termsOfService: {
      title: { type: String, default: 'Terms of Service' },
      content: String,
      lastUpdated: Date
    },
    privacyPolicy: {
      title: { type: String, default: 'Privacy Policy' },
      content: String,
      lastUpdated: Date
    },
    cookiePolicy: {
      title: { type: String, default: 'Cookie Policy' },
      content: String,
      lastUpdated: Date
    },
    refundPolicy: {
      title: { type: String, default: 'Refund Policy' },
      content: String,
      lastUpdated: Date
    }
  },

  // SEO Configuration
  seo: {
    title: { type: String, default: 'Tuma-Africa Link Cargo - Connecting Africa to China' },
    description: { 
      type: String, 
      default: 'Professional logistics services connecting African businesses with Chinese suppliers. Fast, reliable, and secure shipping solutions.' 
    },
    keywords: [String],
    ogImage: String,
    twitterCard: { type: String, default: 'summary_large_image' },
    canonicalUrl: String,
    robots: { type: String, default: 'index, follow' }
  },

  // Theme Configuration
  theme: {
    primaryColor: { type: String, default: '#0d6efd' },
    secondaryColor: { type: String, default: '#6c757d' },
    accentColor: { type: String, default: '#ffc107' },
    successColor: { type: String, default: '#198754' },
    warningColor: { type: String, default: '#fd7e14' },
    errorColor: { type: String, default: '#dc3545' },
    fontFamily: { type: String, default: 'Inter, system-ui, sans-serif' },
    fontSize: { type: String, default: '16px' },
    borderRadius: { type: String, default: '8px' },
    boxShadow: { type: String, default: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }
  },

  // Analytics and Tracking
  analytics: {
    googleAnalyticsId: String,
    facebookPixelId: String,
    hotjarId: String,
    customScripts: {
      header: String, // Custom scripts for <head>
      footer: String  // Custom scripts before </body>
    }
  },

  // Maintenance Mode
  maintenance: {
    enabled: { type: Boolean, default: false },
    title: { type: String, default: 'Site Under Maintenance' },
    message: { 
      type: String, 
      default: 'We are currently performing scheduled maintenance. Please check back soon.' 
    },
    estimatedCompletion: Date,
    allowedIPs: [String] // IPs that can access during maintenance
  },

  // Metadata
  lastUpdated: { type: Date, default: Date.now },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'AdminUser'
  },
  version: { type: Number, default: 1 },
  isActive: { type: Boolean, default: true }
}, {
  timestamps: true
});

// Update lastUpdated on save
adminSettingsSchema.pre('save', function(next) {
  this.lastUpdated = new Date();
  next();
});

// Static method to get current settings
adminSettingsSchema.statics.getCurrentSettings = async function() {
  let settings = await this.findOne({ isActive: true });
  if (!settings) {
    settings = await this.create({});
  }
  return settings;
};

// Method to create a backup before major changes
adminSettingsSchema.methods.createBackup = async function() {
  const backup = this.toObject();
  delete backup._id;
  backup.isActive = false;
  backup.version = this.version;
  backup.backupDate = new Date();
  
  return await this.constructor.create(backup);
};

export default mongoose.model('AdminSettings', adminSettingsSchema);