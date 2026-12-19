import Policy from "@/models/Policy";
import Plan from "@/models/Plan";
import Customer from "@/models/Customer";
import { api } from "@/lib/auth";
import { crud, paginate, regex } from "@/lib/crud";
const h = crud(Policy);

export const GET = api(async (req) => {
  const sp = new URL(req.url).searchParams;
  const q = sp.get("q")?.trim();
  const filter = {};
  for (const k of ["customer", "plan"]) if (sp.get(k)) filter[k] = sp.get(k);
  const status = sp.get("status");
  if (status === "inactive") filter.status = { $ne: "Active" };
  else if (status) filter.status = status;
  if (q) {
    const [customers, plans] = await Promise.all([
      Customer.find({ $or: [{ name: regex(q) }, { mobile: regex(q) }] }).select("_id").limit(500).lean(),
      Plan.find({ $or: [{ code: regex(q) }, { name: regex(q) }] }).select("_id").lean(),
    ]);
    filter.$or = [
      { policyNo: regex(q) },
      { customer: { $in: customers.map((c) => c._id) } },
      { plan: { $in: plans.map((p) => p._id) } },
    ];
  }
  const query = Policy.find(filter)
    .populate("customer", "name mobile email dob")
    .populate("plan", "code name")
    .select("-documents")
    .sort({ dueDate: 1 });
  return Response.json(await paginate(query, Policy, filter, sp));
});
export const POST = h.create;
