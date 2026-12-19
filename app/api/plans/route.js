import Plan from "@/models/Plan";
import { crud } from "@/lib/crud";
const h = crud(Plan, { searchFields: ["code", "name"], sort: { code: 1 } });
export const GET = h.list;
export const POST = h.create;
