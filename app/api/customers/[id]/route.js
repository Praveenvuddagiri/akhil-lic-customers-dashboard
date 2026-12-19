import Customer from "@/models/Customer";
import Policy from "@/models/Policy";
import Payment from "@/models/Payment";
import { api } from "@/lib/auth";
import { crud } from "@/lib/crud";
const h = crud(Customer);
export const GET = h.get;
export const PUT = h.update;
export const DELETE = api(async (_req, { id }) => {
  if (await Policy.exists({ customer: id }))
    return Response.json({ error: "Delete or reassign this customer's policies first" }, { status: 400 });
  await Payment.deleteMany({ customer: id });
  await Customer.findByIdAndDelete(id);
  return Response.json({ ok: true });
});
