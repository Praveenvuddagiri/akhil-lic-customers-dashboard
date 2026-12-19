import Plan from "@/models/Plan";
import Policy from "@/models/Policy";
import { api } from "@/lib/auth";
import { crud } from "@/lib/crud";
const h = crud(Plan);
export const GET = h.get;
export const PUT = h.update;
export const DELETE = api(async (_req, { id }) => {
  if (await Policy.exists({ plan: id }))
    return Response.json({ error: "This policy is assigned to customers. Remove those assignments first." }, { status: 400 });
  await Plan.findByIdAndDelete(id);
  return Response.json({ ok: true });
});
