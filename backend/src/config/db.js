import mongoose from 'mongoose';
import { MONGODB_URI } from './env.js';

export async function connectDB() {
  mongoose.set('strictQuery', true);

  mongoose.connection.on('connected', () => {
    console.log('MongoDB conectado');
  });

  mongoose.connection.on('error', (err) => {
    console.error('Error de MongoDB:', err.message);
  });

  await mongoose.connect(MONGODB_URI, {
    serverSelectionTimeoutMS: 10000
  });
}

export async function disconnectDB() {
  await mongoose.disconnect();
}
