import mongoose from 'mongoose';

const connectDB = async () => {
  // Skip database connection if MONGODB_URI is not provided
  if (!process.env.MONGODB_URI) {
    console.log('📁 Using file-based storage (MongoDB connection skipped)');
    return;
  }

  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);

    console.log(`MongoDB Connected: ${conn.connection.host}`);
    
    // Handle connection events
    mongoose.connection.on('error', (err) => {
      console.error('MongoDB connection error:', err);
    });

    mongoose.connection.on('disconnected', () => {
      console.log('MongoDB disconnected');
    });

    // Graceful shutdown
    process.on('SIGINT', async () => {
      await mongoose.connection.close();
      console.log('MongoDB connection closed through app termination');
      process.exit(0);
    });

  } catch (error) {
    console.warn('Database connection failed, using file-based storage:', error.message);
    // Don't exit, continue with file-based storage
  }
};

export default connectDB;