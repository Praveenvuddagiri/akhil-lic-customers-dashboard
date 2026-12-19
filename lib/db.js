import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "@/models/User";

let cached = globalThis._mongo || (globalThis._mongo = { conn: null, promise: null });

async function seedAdmin() {
  const username = process.env.ADMIN_USERNAME;
  const password = process.env.ADMIN_PASSWORD;
  if (!username || !password) return console.warn("ADMIN_USERNAME/ADMIN_PASSWORD not set; skipping admin seed");
  if (await User.exists({ username })) return;
  await User.create({ username, passwordHash: await bcrypt.hash(password, 10) });
  console.log(`Seeded admin user "${username}"`);
}

export async function connectDB() {
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is not set");
  if (cached.conn) return cached.conn;
  if (!cached.promise) {
    cached.promise = mongoose
      .connect(process.env.MONGODB_URI, { bufferCommands: false })
      .then(async (m) => {
        await seedAdmin();
        return m;
      });
  }
  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    throw e;
  }
  return cached.conn;
}
