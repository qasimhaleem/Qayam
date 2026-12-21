import mongoose, { type Mongoose } from "mongoose";

interface MongooseCache {
  conn: Mongoose | null;
  promise: Promise<Mongoose> | null;
}

declare global {
  var _qayamMongoose: MongooseCache | undefined;
}

const cached: MongooseCache = globalThis._qayamMongoose ?? {
  conn: null,
  promise: null,
};

globalThis._qayamMongoose = cached;

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.MONGO_URI);
}

export async function connectDB(): Promise<Mongoose> {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error("MONGO_URI is not configured");
  }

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
