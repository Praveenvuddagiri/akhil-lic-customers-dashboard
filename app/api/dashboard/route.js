import Policy from "@/models/Policy";
import Payment from "@/models/Payment";
import Customer from "@/models/Customer";
import { api } from "@/lib/auth";

const DAY = 86400000;
const BUCKETS = [10, 5, 3, 2, 1, 0];

async function sumPremium(from, to) {
  const [r] = await Policy.aggregate([
    { $match: { status: "Active", dueDate: { $gte: from, $lt: to } } },
    { $group: { _id: null, total: { $sum: "$premium" }, count: { $sum: 1 } } },
  ]);
  return { total: r?.total || 0, count: r?.count || 0 };
}

export const GET = api(async () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
  const nextMonthStart = new Date(today.getFullYear(), today.getMonth() + 1, 1);
  const monthAfterStart = new Date(today.getFullYear(), today.getMonth() + 2, 1);

  const policies = await Policy.find({ status: "Active", dueDate: { $ne: null, $lt: new Date(today.getTime() + 11 * DAY) } })
    .populate("customer", "name mobile")
    .populate("plan", "code")
    .select("-documents")
    .sort({ dueDate: 1 })
    .lean();

  const buckets = Object.fromEntries(BUCKETS.map((d) => [d, []]));
  const overdue = [];
  let upcomingCount = 0;
  for (const p of policies) {
    const due = new Date(p.dueDate);
    due.setHours(0, 0, 0, 0);
    const days = Math.round((due - today) / DAY);
    const item = { ...p, daysLeft: days };
    if (days < 0) overdue.push(item);
    else if (days <= 10) {
      upcomingCount++;
      buckets[BUCKETS.slice().reverse().find((x) => days <= x)].push(item);
    }
  }

  const [customers, activePolicies, pendingThisMonth, nextMonth, receivedThisMonthAgg, totalReceivedAgg] = await Promise.all([
    Customer.countDocuments(),
    Policy.countDocuments({ status: "Active" }),
    sumPremium(monthStart, nextMonthStart),
    sumPremium(nextMonthStart, monthAfterStart),
    Payment.aggregate([
      { $match: { paymentDate: { $gte: monthStart, $lt: nextMonthStart } } },
      { $group: { _id: null, total: { $sum: "$amount" }, count: { $sum: 1 } } },
    ]),
    Payment.aggregate([{ $group: { _id: null, total: { $sum: "$amount" }, count: { $sum: 1 } } }]),
  ]);

  const receivedThisMonth = receivedThisMonthAgg[0]?.total || 0;
  return Response.json({
    buckets,
    overdue,
    upcomingCount,
    customers,
    activePolicies,
    money: {
      monthLabel: monthStart.toLocaleString("en-IN", { month: "long", year: "numeric" }),
      nextMonthLabel: nextMonthStart.toLocaleString("en-IN", { month: "long", year: "numeric" }),
      thisMonthToReceive: pendingThisMonth.total,
      thisMonthToReceiveCount: pendingThisMonth.count,
      thisMonthReceived: receivedThisMonth,
      thisMonthTotal: pendingThisMonth.total + receivedThisMonth,
      nextMonthToReceive: nextMonth.total,
      nextMonthCount: nextMonth.count,
      totalReceived: totalReceivedAgg[0]?.total || 0,
      totalPayments: totalReceivedAgg[0]?.count || 0,
    },
  });
});
