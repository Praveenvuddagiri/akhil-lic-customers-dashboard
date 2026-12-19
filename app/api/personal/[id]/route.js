import Personal from "@/models/Personal";
import { crud } from "@/lib/crud";
const h = crud(Personal);
export const GET = h.get;
export const PUT = h.update;
export const DELETE = h.remove;
