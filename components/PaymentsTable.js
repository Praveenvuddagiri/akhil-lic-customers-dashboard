"use client";
import { useState } from "react";
import { usePaged, Pager, jfetch, showDate, money, fileHref } from "@/components/ui";

// Paginated payments table. Pass `filter` (e.g. { customer: id }) to scope it.
export default function PaymentsTable({ filter = {}, showSearch = false }) {
  const [q, setQ] = useState("");
  const { data, err, setPage, reload } = usePaged("/api/payments", q, filter);

  async function del(p) {
    if (!confirm("Delete this payment record? (Policy due date is not changed)")) return;
    await jfetch(`/api/payments/${p._id}`, { method: "DELETE" });
    reload();
  }

  return (
    <>
      {showSearch && (
        <div className="head">
          <input className="search" placeholder="Search customer, mobile, policy no…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      )}
      {err && <p className="error">{err}</p>}
      <div className="tablewrap">
        <table>
          <thead><tr><th>Date</th><th>Policy</th><th>Customer</th><th>Mobile</th><th>Amount</th><th>Mode</th><th>For due</th><th>Notes</th><th>Receipt</th><th></th></tr></thead>
          <tbody>
            {data?.items.map((p) => (
              <tr key={p._id}>
                <td>{showDate(p.paymentDate)}</td><td>{p.policy?.policyNo}</td><td>{p.customer?.name}</td><td>{p.customer?.mobile}</td>
                <td>{money(p.amount)}</td><td>{p.modeOfPayment}</td><td>{showDate(p.forDueDate)}</td><td>{p.notes}</td>
                <td>{p.receipt?.url ? <a href={fileHref(p.receipt.url)} target="_blank" rel="noreferrer">View</a> : "-"}</td>
                <td><button className="link danger" onClick={() => del(p)}>Delete</button></td>
              </tr>
            ))}
            {data && !data.items.length && <tr><td colSpan="10" className="muted">No payments</td></tr>}
          </tbody>
        </table>
      </div>
      <Pager data={data} onPage={setPage} />
    </>
  );
}
