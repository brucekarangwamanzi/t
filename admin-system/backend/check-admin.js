import mongoose from 'mongoose';
import AdminUser from './src/models/AdminUser.js';
import dotenv from 'dotenv';

dotenv.config();

async function checkAdmin() {
  const databases = ['tuma-africa', 'tuma-admin'];

  for (const dbName of databases) {
    try {
      console.log(`\n=== Checking database: ${dbName} ===`);
      console.log('Attempting to connect to MongoDB...');
      const uri = `mongodb://localhost:27017/${dbName}`;
      console.log('Using URI:', uri);
      await mongoose.connect(uri);
      console.log('MongoDB connected successfully');

      console.log('Searching for admin user...');
      const admin = await AdminUser.findOne({ email: 'admin@tuma-africa.com' });

      if (admin) {
        console.log('Admin found:', {
          email: admin.email,
          forcePasswordChange: admin.forcePasswordChange,
          passwordHash: admin.password.substring(0,10) + '...',
          isActive: admin.isActive,
          role: admin.role
        });

        // Test password comparison
        const bcrypt = await import('bcryptjs');
        const isValid = await bcrypt.default.compare('admin123', admin.password);
        console.log('Password valid:', isValid);
        return; // Found admin, exit
      } else {
        console.log('No admin found via model');

        // Fallback: Check directly via native driver
        console.log('Checking directly via native collection...');
        const collection = mongoose.connection.db.collection('adminusers');
        const directAdmin = await collection.findOne({ email: 'admin@tuma-africa.com' });
        if (directAdmin) {
          console.log('Admin found directly:', {
            email: directAdmin.email,
            role: directAdmin.role,
            isActive: directAdmin.isActive
          });
          return; // Found admin, exit
        } else {
          console.log('No admin found even directly');
          // List collections for debugging
          const collections = await mongoose.connection.db.listCollections().toArray();
          console.log('Available collections:', collections.map(c => c.name));
        }
      }

      await mongoose.connection.close();
    } catch (error) {
      console.error(`Error checking database ${dbName}:`, error.message);
      if (error.name === 'MongoNetworkError' || error.name === 'MongoServerSelectionError') {
        console.log('MongoDB server might not be running. Start with: mongod');
      }
      try {
        await mongoose.connection.close();
      } catch (e) {
        // Ignore close errors
      }
    }
  }

  console.log('\nAdmin user not found in any database');
}

checkAdmin().then(() => process.exit(0)).catch(err => {
  console.error('Script failed:', err);
  process.exit(1);
});
