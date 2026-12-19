import cloudinary from "@/lib/cloudinary";
import { api } from "@/lib/auth";

// Cloudinary blocks direct delivery of PDFs on many accounts (401), so serve files via a short-lived signed download URL.
export const GET = api(async (req) => {
  const raw = new URL(req.url).searchParams.get("url") || "";
  const m = raw.match(/^https:\/\/res\.cloudinary\.com\/([^/]+)\/(image|video|raw)\/(upload|authenticated|private)\/(?:v\d+\/)?(.+)$/);
  if (!m || m[1] !== process.env.CLOUDINARY_CLOUD_NAME) return Response.json({ error: "Invalid file URL" }, { status: 400 });
  const [, , resourceType, type, path] = m;
  let publicId = decodeURIComponent(path);
  let format = "";
  if (resourceType !== "raw") {
    const dot = publicId.lastIndexOf(".");
    if (dot > 0) { format = publicId.slice(dot + 1); publicId = publicId.slice(0, dot); }
  }
  const url = cloudinary.utils.private_download_url(publicId, format, {
    resource_type: resourceType,
    type,
    expires_at: Math.floor(Date.now() / 1000) + 300,
  });
  return Response.redirect(url, 302);
});
