import mongoose from 'mongoose';

let connected = false;

export async function connectDB() {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    console.log('[Node-Connect DB] MONGODB_URI not configured; using persistent local store fallback (.data/node-connect-db.json).');
    connected = false;
    return false;
  }

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    connected = true;
    console.log(`[Node-Connect DB] Connected to MongoDB: ${mongoose.connection.host}`);
    return true;
  } catch (error) {
    console.error('[Node-Connect DB] MongoDB connection failed:', error.message);
    console.log('[Node-Connect DB] Falling back to persistent local store (.data/node-connect-db.json).');
    connected = false;
    return false;
  }
}

export function isMongoConnected() {
  return connected && mongoose.connection.readyState === 1;
}
