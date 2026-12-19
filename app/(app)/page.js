"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { jfetch, showDate, money, Pager } from "@/components/ui";
import PaymentModal from "@/components/PaymentModal";

const label = (d) => (d === "0" ? "Due today" : d === "1" ? "Due in 1 day" : `Due in ${d} days`);
const SIZE = 10;

function Table({ rows, onPay }) {
  const [page, setPage] = useState(1);
  if (!rows.length) return <p className="muted">Nothing here.</p>;
  const pages = Math.ceil(rows.length / SIZE);
  const cur = Math.min(page, pages);
  return (
    <>
      <div className="tablewrap">
        <table>
          <thead><tr><th>Policy No</th><th>Plan</th><th>Customer</th><th>Mobile</th><th>Mode</th><th>Premium</th><th>Due</th><th>Days</th><th></th></tr></thead>
          <tbody>
            {rows.slice((cur - 1) * SIZE, cur * SIZE).map((p) => (
              <tr key={p._id}>
                <td><Link href={`/policies?q=${p.policyNo}`}>{p.policyNo}</Link></td>
                <td>{p.plan?.code}</td>
                <td>{p.customer?.name}</td>
                <td>{p.customer?.mobile}</td>
                <td>{p.mode}</td>
                <td>{money(p.premium)}</td>
                <td>{showDate(p.dueDate)}</td>
                <td><span className={"badge " + (p.daysLeft < 0 ? "red" : p.daysLeft <= 2 ? "amber" : "green")}>{p.daysLeft}</span></td>
                <td><button className="btn" onClick={() => onPay(p)}>+ Add payment</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pager data={{ page: cur, pages, total: rows.length }} onPage={setPage} />
    </>
  );
}

export default function Dashboard() {
  const [d, setD] = useState(null);
  const [err, setErr] = useState("");
  const [pay, setPay] = useState(null);
  const load = () => jfetch("/api/dashboard").then(setD).catch((e) => setErr(e.message));
  useEffect(() => { load(); }, []);

  if (err) return <p className="error">{err}</p>;
  if (!d) return <p className="muted">Loading…</p>;
  const m = d.money;

  return (
    <>
      <div className="head"><h2>Dashboard</h2></div>

      <div className="stats">
        <div className="stat"><b style={{ color: "var(--amber)" }}>{money(m.thisMonthToReceive)}</b>To receive in {m.monthLabel}<br /><span className="muted">{m.thisMonthToReceiveCount} policies pending</span></div>
        <div className="stat"><b style={{ color: "var(--green)" }}>{money(m.thisMonthReceived)}</b>Received in {m.monthLabel}<br /><span className="muted">of {money(m.thisMonthTotal)} total this month</span></div>
        <div className="stat"><b style={{ color: "var(--blue)" }}>{money(m.nextMonthToReceive)}</b>To receive in {m.nextMonthLabel}<br /><span className="muted">{m.nextMonthCount} policies</span></div>
        <div className="stat"><b>{money(m.totalReceived)}</b>Total premium received till now<br /><span className="muted">{m.totalPayments} payments</span></div>
      </div>

      <div className="stats">
        <div className="stat"><b>{d.customers}</b>Customers</div>
        <div className="stat"><b>{d.activePolicies}</b>Active policies</div>
        <div className="stat"><b>{d.upcomingCount}</b>Due in next 10 days</div>
        <div className="stat"><b style={{ color: "var(--red)" }}>{d.overdue.length}</b>Overdue</div>
      </div>
      <div className="stats">
        {Object.keys(d.buckets).sort((a, b) => b - a).map((k) => (
          <div className="stat" key={k}><b>{d.buckets[k].length}</b>{label(k)}</div>
        ))}
      </div>
      {d.overdue.length > 0 && (
        <div className="card"><h3 className="error">Overdue</h3><Table rows={d.overdue} onPay={setPay} /></div>
      )}
      {Object.keys(d.buckets).sort((a, b) => a - b).map((k) => (
        <div className="card" key={k}>
          <h3>{label(k)} <span className="muted">({d.buckets[k].length})</span></h3>
          <Table rows={d.buckets[k]} onPay={setPay} />
        </div>
      ))}
      {pay && <PaymentModal policy={pay} onClose={() => setPay(null)} onSaved={() => { setPay(null); load(); }} />}
    </>
  );
}
