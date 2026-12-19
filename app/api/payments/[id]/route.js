import Payment from "@/models/Payment";
import { api } from "@/lib/auth";
import { crud } from "@/lib/crud";
const h = crud(Payment);
export const PUT = h.update;
export const DELETE = api(async (_req, { id }) => {
  await Payment.findByIdAndDelete(id);
  return Response.json({ ok: true });
});
