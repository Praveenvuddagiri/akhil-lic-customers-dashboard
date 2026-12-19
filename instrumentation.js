export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs" && process.env.MONGODB_URI) {
    const { connectDB } = await import("@/lib/db");
    await connectDB().catch((e) => console.error("DB seed on start failed:", e.message));
  }
}
