import Payment from "@/models/Payment";
import Policy from "@/models/Policy";
import Customer from "@/models/Customer";
import { api } from "@/lib/auth";
import { paginate, regex } from "@/lib/crud";

const MONTHS = { Monthly: 1, Quarterly: 3, "Half-Yearly": 6, Yearly: 12 };

function addMonths(date, n) {
  const d = new Date(date);
  const day = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + n);
  const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  d.setUTCDate(Math.min(day, last));
  return d;
}

export const GET = api(async (req) => {
  const sp = new URL(req.url).searchParams;
  const q = sp.get("q")?.trim();
  const filter = {};
  for (const k of ["policy", "customer"]) if (sp.get(k)) filter[k] = sp.get(k);
  if (q) {
    const [customers, policies] = await Promise.all([
      Customer.find({ $or: [{ name: regex(q) }, { mobile: regex(q) }] }).select("_id").limit(500).lean(),
      Policy.find({ policyNo: regex(q) }).select("_id").limit(500).lean(),
    ]);
    filter.$or = [{ customer: { $in: customers.map((c) => c._id) } }, { policy: { $in: policies.map((p) => p._id) } }];
  }
  const query = Payment.find(filter)
    .populate("policy", "policyNo mode")
    .populate("customer", "name mobile email dob")
    .sort({ paymentDate: -1 });
  return Response.json(await paginate(query, Payment, filter, sp));
});

// Records a payment and advances the policy's next due date by its mode.
export const POST = api(async (req) => {
  const body = await req.json();
  const policy = await Policy.findById(body.policy);
  if (!policy) return Response.json({ error: "Policy not found" }, { status: 404 });
  const payment = await Payment.create({
    ...body,
    customer: policy.customer,
    amount: body.amount ?? policy.premium,
    forDueDate: policy.dueDate,
  });
  if (body.advanceDue !== false && policy.dueDate) {
    policy.dueDate = addMonths(policy.dueDate, MONTHS[policy.mode] || 12);
    await policy.save();
  }
  return Response.json(payment, { status: 201 });
});
