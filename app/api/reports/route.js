import * as XLSX from "xlsx";
import Policy from "@/models/Policy";
import Payment from "@/models/Payment";
import { api } from "@/lib/auth";

const fmt = (d) => (d ? new Date(d).toISOString().slice(0, 10) : "");

async function build(sp) {
  const type = sp.get("type") || "premium";
  const includeCommission = sp.get("commission") === "1";
  const from = sp.get("from");
  const to = sp.get("to");

  if (type === "payments") {
    const filter = {};
    if (from || to) filter.paymentDate = { ...(from && { $gte: new Date(from) }), ...(to && { $lte: new Date(to + "T23:59:59") }) };
    const rows = await Payment.find(filter)
      .populate("policy", "policyNo")
      .populate("customer", "name dob email mobile")
      .sort({ paymentDate: -1 })
      .lean();
    return rows.map((p) => ({
      "Policy No": p.policy?.policyNo || "",
      Name: p.customer?.name || "",
      DOB: fmt(p.customer?.dob),
      Email: p.customer?.email || "",
      Mobile: p.customer?.mobile || "",
      "Payment Date": fmt(p.paymentDate),
      Amount: p.amount ?? "",
      "Mode of Payment": p.modeOfPayment || "",
      Notes: p.notes || "",
    }));
  }

  const filter = { status: "Active" };
  if (from || to) filter.dueDate = { ...(from && { $gte: new Date(from) }), ...(to && { $lte: new Date(to + "T23:59:59") }) };
  const rows = await Policy.find(filter).populate("customer", "name").sort({ dueDate: 1 }).lean();
  return rows.map((p, i) => ({
    "S.No": i + 1,
    "Policy No": p.policyNo,
    "Name of Life Assured": p.customer?.name || "",
    "Date of Commencement": fmt(p.commencementDate),
    Mode: p.mode,
    Flg: p.flg,
    Premium: p.premium,
    Due: fmt(p.dueDate),
    ...(includeCommission && { Commission: p.commission || 0 }),
  }));
}

export const GET = api(async (req) => {
  const sp = new URL(req.url).searchParams;
  const rows = await build(sp);
  const format = sp.get("format");
  if (format === "xlsx" || format === "csv") {
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Report");
    const name = `${sp.get("type") || "premium"}-report`;
    if (format === "csv") {
      return new Response(XLSX.utils.sheet_to_csv(ws), {
        headers: { "Content-Type": "text/csv", "Content-Disposition": `attachment; filename="${name}.csv"` },
      });
    }
    const buf = XLSX.write(wb, { type: "buffer", bookType: "xlsx" });
    return new Response(buf, {
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="${name}.xlsx"`,
      },
    });
  }
  const pageSize = 50;
  const total = rows.length;
  const pages = Math.max(Math.ceil(total / pageSize), 1);
  const page = Math.min(Math.max(parseInt(sp.get("page")) || 1, 1), pages);
  return Response.json({ items: rows.slice((page - 1) * pageSize, page * pageSize), total, page, pages });
});
