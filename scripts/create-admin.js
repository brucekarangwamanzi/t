import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Connect to database
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/tuma-africa', {
      bufferCommands: false,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
      maxPoolSize: 10
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error('Database connection error:', error);
    process.exit(1);
  }
};

// Create admin user
const createAdmin = async () => {
  try {
    const adminData = {
      firstName: 'Super',
      lastName: 'Admin',
      email: 'admin@tuma-africa.com',
      password: 'admin123',
      role: 'super_admin',
      permissions: [
        'manage_settings',
        'manage_media',
        'manage_users',
        'view_analytics',
        'manage_employees'
      ],
      isActive: true,
      isLocked: false,
      forcePasswordChange: true
    };

    // Check if admin already exists using native MongoDB
    console.log('Checking if admin exists...');
    const existingAdmin = await mongoose.connection.db.collection('adminusers').findOne({ email: adminData.email });
    if (existingAdmin) {
      console.log('Admin user already exists!');
      console.log('Email:', existingAdmin.email);
      console.log('Role:', existingAdmin.role);
      return;
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(adminData.password, salt);

    // Create admin user document
    const adminDoc = {
      ...adminData,
      password: hashedPassword,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    // Insert using native MongoDB
    const result = await mongoose.connection.db.collection('adminusers').insertOne(adminDoc);
    const admin = { ...adminDoc, _id: result.insertedId };

    // Generate JWT token
    const token = jwt.sign(
      { id: admin._id },
      process.env.JWT_SECRET || 'your-jwt-secret-key',
      { expiresIn: '7d' }
    );

    console.log('✅ Admin user created successfully!');
    console.log('📧 Email:', admin.email);
    console.log('🔑 Password:', adminData.password);
    console.log('👤 Role:', admin.role);
    console.log('🔐 JWT Token:', token);
    console.log('\n⚠️  Please change the default password after first login!');
    console.log('🔗 Admin Panel: http://localhost:3000/admin (if frontend is running)');

  } catch (error) {
    console.error('Error creating admin user:', error);
    process.exit(1);
  }
};

// Main function
const main = async () => {
  console.log('🚀 Creating admin user for Tuma-Africa Admin System...\n');

  await connectDB();
  // Wait for connection to be fully established and ready
  await mongoose.connection.asPromise();
  console.log('Database connection is ready');
  await createAdmin();

  console.log('\n🎉 Setup complete!');
  process.exit(0);
};

// Run the script
main().catch((error) => {
  console.error('Script failed:', error);
  process.exit(1);
});
