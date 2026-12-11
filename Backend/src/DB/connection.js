import mongoose from "mongoose";

// On Vercel every request may land on a warm lambda that already has a
// connection, so the connection is cached on the global object and reused
// instead of opening a new pool per invocation.
let cached = global.__zaytonaMongooseConnection;
if (!cached) {
  cached = global.__zaytonaMongooseConnection = { conn: null, promise: null };
}

const connectDB = async () => {
  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  if (!process.env.DB_URI) {
    throw new Error("DB_URI is not set");
  }

  if (!cached.promise) {
    cached.promise = mongoose.connect(process.env.DB_URI, {
      serverSelectionTimeoutMS: 10000,
      bufferCommands: false,
      maxPoolSize: 5,
    });
  }

  try {
    cached.conn = await cached.promise;
    console.log("Connected to DB");
    return cached.conn;
  } catch (error) {
    // Clear the failed promise so the next request can try again.
    cached.promise = null;
    console.log("Error connecting to DB", error.message);
    throw error;
  }
};

export default connectDB;
