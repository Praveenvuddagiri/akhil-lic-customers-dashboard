import Policy from "@/models/Policy";
import Payment from "@/models/Payment";
import { api } from "@/lib/auth";
import { crud } from "@/lib/crud";
const h = crud(Policy, {
  populate: [
    { path: "customer", select: "name mobile email dob" },
    { path: "plan", select: "code name" },
  ],
});
export const GET = h.get;
export const PUT = h.update;
export const DELETE = api(async (_req, { id }) => {
  await Payment.deleteMany({ policy: id });
  await Policy.findByIdAndDelete(id);
  return Response.json({ ok: true });
});
