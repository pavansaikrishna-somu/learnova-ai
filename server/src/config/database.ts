import mongoose from 'mongoose';
import { env } from './env';

let mongoConnected = false;

export async function connectDatabase(): Promise<'mongodb' | 'memory'> {
  if (!env.mongodbUri) {
    mongoConnected = false;
    return 'memory';
  }

  await mongoose.connect(env.mongodbUri);
  mongoConnected = true;
  return 'mongodb';
}

export async function disconnectDatabase(): Promise<void> {
  if (mongoConnected) {
    await mongoose.disconnect();
    mongoConnected = false;
  }
}

export function isMongoConnected(): boolean {
  return mongoConnected && mongoose.connection.readyState === 1;
}

