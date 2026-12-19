import cloudinary from "@/lib/cloudinary";
import { api } from "@/lib/auth";

// Returns a signed payload so the browser uploads straight to Cloudinary (avoids Vercel's 4.5MB body limit).
export const POST = api(async (req) => {
  const { folder = "lic" } = await req.json().catch(() => ({}));
  const timestamp = Math.round(Date.now() / 1000);
  const signature = cloudinary.utils.api_sign_request({ timestamp, folder }, process.env.CLOUDINARY_API_SECRET);
  return Response.json({
    timestamp,
    folder,
    signature,
    apiKey: process.env.CLOUDINARY_API_KEY,
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
  });
});
