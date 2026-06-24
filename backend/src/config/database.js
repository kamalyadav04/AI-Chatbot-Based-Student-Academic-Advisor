import mongoose from 'mongoose';

let memoryServer = null;

/**
 * Connects to MongoDB.
 * - If USE_MEMORY_DB=true OR the configured URI is unreachable, falls back to
 *   an in-memory MongoDB instance (great for local dev / demos).
 */
export async function connectDatabase(uri) {
  const useMemory = process.env.USE_MEMORY_DB === 'true';

  if (useMemory) {
    return startMemoryServer();
  }

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 3000 });
    console.log('MongoDB connected:', uri);
  } catch (error) {
    console.warn(`Could not reach ${uri} (${error.message}).`);
    console.warn('Falling back to in-memory MongoDB. Set USE_MEMORY_DB=false and run a real MongoDB to disable this.');
    await startMemoryServer();
  }
}

async function startMemoryServer() {
  const { MongoMemoryServer } = await import('mongodb-memory-server');
  memoryServer = await MongoMemoryServer.create();
  const memoryUri = memoryServer.getUri();
  await mongoose.connect(memoryUri);
  console.log('In-memory MongoDB started at', memoryUri);
  console.log('NOTE: data resets on every restart. Re-run `npm run seed` after starting.');
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
  if (memoryServer) await memoryServer.stop();
}
