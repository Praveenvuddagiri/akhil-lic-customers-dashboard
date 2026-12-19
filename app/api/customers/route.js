import Customer from "@/models/Customer";
import { crud } from "@/lib/crud";
const h = crud(Customer, { searchFields: ["name", "mobile", "email", "address"], sort: { name: 1 } });
export const GET = h.list;
export const POST = h.create;
