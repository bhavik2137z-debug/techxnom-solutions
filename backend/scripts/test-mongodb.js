import mongoose from 'mongoose';

try {
  await mongoose.connect(process.env.MONGODB_URI, {
    dbName: 'technoxnom_db',
    serverSelectionTimeoutMS: 10000
  });
  console.log('Connected!');
  await mongoose.disconnect();
} catch (error) {
  console.log('Error Type:', error.name);
  console.log('Error Message:', error.message.replace(/mongodb\+srv:\/\/[^@\s]+@/g, 'mongodb+srv://***@'));
}
