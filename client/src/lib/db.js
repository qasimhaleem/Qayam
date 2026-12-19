import mongoose from 'mongoose';

const globalForMongoose = globalThis;

if (!globalForMongoose._qayamMongoose) {
  globalForMongoose._qayamMongoose = { conn: null, promise: null };
}

export function isDatabaseConfigured() {
  return Boolean(process.env.MONGO_URI);
}

export async function connectDB() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error('MONGO_URI is not configured');
  }

  const cached = globalForMongoose._qayamMongoose;
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(uri, {
        bufferCommands: false,
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 15000,
      })
      .then((mongooseInstance) => mongooseInstance);
  }

  try {
    cached.conn = await cached.promise;
  } catch (err) {
    cached.promise = null;
    throw err;
  }

  return cached.conn;
}
