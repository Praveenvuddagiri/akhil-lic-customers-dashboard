import bcrypt from "bcryptjs";
import User from "@/models/User";
import { connectDB } from "@/lib/db";
import { createSession } from "@/lib/auth";

export async function POST(req) {
  try {
    const { username, password } = await req.json();
    await connectDB();
    const user = await User.findOne({ username });
    if (!user || !(await bcrypt.compare(password || "", user.passwordHash)))
      return Response.json({ error: "Invalid username or password" }, { status: 401 });
    await createSession(user.username);
    return Response.json({ ok: true });
  } catch (e) {
    console.error(e);
    return Response.json({ error: e.message }, { status: 500 });
  }
}
