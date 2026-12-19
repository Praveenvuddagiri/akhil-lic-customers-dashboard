import Personal from "@/models/Personal";
import { crud } from "@/lib/crud";
const h = crud(Personal, { searchFields: ["name", "aadhaar", "mobile", "policyNumbers"], sort: { name: 1 } });
export const GET = h.list;
export const POST = h.create;
