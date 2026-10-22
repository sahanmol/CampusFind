import mongoose from 'mongoose';

export const connectDB = async () => {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/lostfound';

  try {
    const conn = await mongoose.connect(uri);
    console.log(`✅ MongoDB Connected successfully: ${conn.connection.host}`);
    return true;
  } catch (error) {
    console.error(`⚠️ MongoDB Connection Error: ${error.message}`);
    console.log('💡 Note: If running locally without MongoDB installed, ensure MongoDB service is active or configure MONGO_URI with MongoDB Atlas in server/.env.');
    return false;
  }
};

export default connectDB;
