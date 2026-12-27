import { Db, MongoClient, ObjectId } from 'mongodb';

// "next dev" loads this file again after every change. Keeping the connection
// outside of it means there is always only one.
const store = globalThis as typeof globalThis & { roomDb?: Promise<Db> };

const connect = async () => {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is missing');

  // Fail after 5 seconds instead of 30, so users soon see a message
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });
  try {
    await client.connect();
    const db = client.db(process.env.MONGODB_DB || 'room');
    await Promise.all([
      db.collection('tasks').createIndex({ userId: 1, status: 1 }),
      db.collection('tasks').createIndex({ assigneeId: 1, status: 1 }),
      db.collection('notes').createIndex({ userId: 1, updatedAt: -1 }),
      // One note for each user and meeting
      db.collection('notes').createIndex(
        { userId: 1, meetingId: 1 },
        {
          unique: true,
          partialFilterExpression: { meetingId: { $type: 'string' } },
        },
      ),
    ]);
    return db;
  } catch (error) {
    await client.close();
    throw error;
  }
};

export const getDb = () => {
  store.roomDb ??= connect().catch((error) => {
    // The next request tries again
    store.roomDb = undefined;
    throw error;
  });
  return store.roomDb;
};

/** Refuses anything but an ID, so nobody can send a database query instead. */
export const toId = (id: unknown) => {
  if (typeof id !== 'string' || !/^[\da-f]{24}$/.test(id)) {
    throw new Error('Not an ID');
  }
  return new ObjectId(id);
};
