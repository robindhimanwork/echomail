const mongoose = require("mongoose");
const env = require("./env");

mongoose.set("bufferCommands", false);

async function connectDb() {
  if (!env.mongodbUri) {
    throw new Error("MONGODB_URI is missing.");
  }
  try {
    await mongoose.connect(env.mongodbUri, {
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
    });
    console.log("MongoDB connected");
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    throw error;
  }
}

module.exports = { connectDb };
