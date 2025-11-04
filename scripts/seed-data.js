#!/usr/bin/env node

/**
 * Seed Database Script
 * Populates the database with sample data for development and testing
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables
dotenv.config({ path: join(__dirname, '../.env') });

// Import models (simplified schemas for seeding)
import '../src/models/User.js';
import '../src/models/Order.js';
import '../src/models/AdminSettings.js';

const User = mongoose.model('User');
const Order = mongoose.model('Order');
const AdminSettings = mongoose.model('AdminSettings');

const sampleUsers = [
  {
    firstName: 'Jean',
    lastName: 'Uwimana',
    email: 'jean.uwimana@example.com',
    phone: '+250788123456',
    password: 'password123',
    role: 'customer',
    address: {
      street: 'KG 15 Ave',
      city: 'Kigali',
      province: 'Kigali City',
      country: 'Rwanda'
    }
  },
  {
    firstName: 'Marie',
    lastName: 'Mukamana',
    email: 'marie.mukamana@example.com',
    phone: '+250788234567',
    password: 'password123',
    role: 'customer',
    address: {
      street: 'KK 25 St',
      city: 'Kigali',
      province: 'Kigali City',
      country: 'Rwanda'
    }
  },
  {
    firstName: 'David',
    lastName: 'Nkurunziza',
    email: 'david.support@tuma-africa.com',
    phone: '+250788345678',
    password: 'employee123',
    role: 'employee'
  }
];

const sampleOrders = [
  {
    items: [
      {
        productName: 'Wireless Bluetooth Headphones',
        productUrl: 'https://www.alibaba.com/product/wireless-headphones',
        quantity: 2,
        unitPrice: 25000,
        totalPrice: 50000,
        specifications: 'Black color, noise cancelling',
        weight: 0.5
      }
    ],
    status: 'pending',
    pricing: {
      subtotal: 50000,
      shippingCost: 15000,
      serviceFee: 5000,
      customsDuty: 7500,
      total: 77500
    },
    shippingDetails: {
      method: 'air',
      weight: 1.0,
      estimatedDelivery: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)
    },
    deliveryAddress: {
      street: 'KG 15 Ave',
      city: 'Kigali',
      province: 'Kigali City',
      country: 'Rwanda',
      contactPhone: '+250788123456'
    }
  }
];

const defaultSettings = {
  companyInfo: {
    name: 'Tuma-Africa Link Cargo',
    address: 'Kigali, Rwanda',
    phone: '+250-788-000-000',
    email: 'info@tuma-africa.com',
    description: 'Connecting African buyers with Chinese e-commerce stores'
  },
  pricing: {
    serviceFeePercentage: 10,
    shippingRatePerKg: 2500,
    customsDutyRate: 15,
    expressShippingMultiplier: 1.5,
    insuranceRate: 2
  },
  currency: {
    primary: 'RWF',
    exchangeRates: {
      USD: 1300,
      EUR: 1400,
      CNY: 180
    }
  },
  shipping: {
    methods: [
      {
        name: 'Air Shipping',
        description: 'Fast delivery via air freight',
        estimatedDays: 14,
        priceMultiplier: 1.0,
        isActive: true
      },
      {
        name: 'Sea Shipping',
        description: 'Economical delivery via sea freight',
        estimatedDays: 30,
        priceMultiplier: 0.7,
        isActive: true
      },
      {
        name: 'Express Shipping',
        description: 'Fastest delivery option',
        estimatedDays: 7,
        priceMultiplier: 1.5,
        isActive: true
      }
    ],
    restrictions: {
      maxWeight: 100,
      maxDimensions: {
        length: 200,
        width: 200,
        height: 200
      },
      prohibitedItems: [
        'Weapons and ammunition',
        'Illegal drugs',
        'Hazardous materials',
        'Counterfeit goods',
        'Live animals'
      ]
    }
  },
  businessHours: {
    monday: { open: '08:00', close: '17:00', isOpen: true },
    tuesday: { open: '08:00', close: '17:00', isOpen: true },
    wednesday: { open: '08:00', close: '17:00', isOpen: true },
    thursday: { open: '08:00', close: '17:00', isOpen: true },
    friday: { open: '08:00', close: '17:00', isOpen: true },
    saturday: { open: '09:00', close: '13:00', isOpen: true },
    sunday: { open: '00:00', close: '00:00', isOpen: false }
  }
};

async function seedDatabase() {
  try {
    console.log('🌱 Starting database seeding...');
    
    // Connect to database
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Database connected');

    // Clear existing data (optional - comment out for production)
    if (process.env.NODE_ENV === 'development') {
      console.log('🧹 Clearing existing data...');
      await User.deleteMany({ role: { $ne: 'admin' } }); // Keep admin users
      await Order.deleteMany({});
      console.log('✅ Existing data cleared');
    }

    // Seed users
    console.log('👥 Seeding users...');
    const createdUsers = [];
    for (const userData of sampleUsers) {
      try {
        const user = new User(userData);
        await user.save();
        createdUsers.push(user);
        console.log(`   ✅ Created user: ${user.email}`);
      } catch (error) {
        if (error.code === 11000) {
          console.log(`   ⚠️  User already exists: ${userData.email}`);
          const existingUser = await User.findOne({ email: userData.email });
          createdUsers.push(existingUser);
        } else {
          console.error(`   ❌ Error creating user ${userData.email}:`, error.message);
        }
      }
    }

    // Seed orders
    console.log('📦 Seeding orders...');
    const customerUsers = createdUsers.filter(user => user.role === 'customer');
    
    for (let i = 0; i < sampleOrders.length && i < customerUsers.length; i++) {
      try {
        const orderData = { ...sampleOrders[i], customer: customerUsers[i]._id };
        const order = new Order(orderData);
        await order.save();
        console.log(`   ✅ Created order: ${order.orderNumber}`);
      } catch (error) {
        console.error(`   ❌ Error creating order:`, error.message);
      }
    }

    // Seed admin settings
    console.log('⚙️  Seeding admin settings...');
    try {
      const existingSettings = await AdminSettings.findOne();
      if (!existingSettings) {
        const settings = new AdminSettings(defaultSettings);
        await settings.save();
        console.log('   ✅ Created admin settings');
      } else {
        console.log('   ⚠️  Admin settings already exist');
      }
    } catch (error) {
      console.error('   ❌ Error creating admin settings:', error.message);
    }

    console.log('\n🎉 Database seeding completed!');
    console.log('\n📊 Summary:');
    console.log(`   👥 Users: ${createdUsers.length} created/found`);
    console.log(`   📦 Orders: Sample orders created`);
    console.log(`   ⚙️  Settings: Default settings configured`);
    
    console.log('\n🔑 Test Credentials:');
    console.log('   Customer: jean.uwimana@example.com / password123');
    console.log('   Customer: marie.mukamana@example.com / password123');
    console.log('   Employee: david.support@tuma-africa.com / employee123');
    console.log(`   Admin: ${process.env.ADMIN_EMAIL} / ${process.env.ADMIN_PASSWORD}`);

  } catch (error) {
    console.error('❌ Seeding failed:', error.message);
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Database connection closed');
    process.exit(0);
  }
}

// Run the script
seedDatabase();