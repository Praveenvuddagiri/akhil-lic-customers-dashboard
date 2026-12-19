"use client";
import { useState } from "react";
import { usePaged, Pager, jfetch, dateVal, showDate, money } from "@/components/ui";
import PolicyModal from "@/components/PolicyModal";
import PaymentModal from "@/components/PaymentModal";

// Paginated list of policy assignments with assign/edit/delete/record-payment.
// `filter` scopes the list (e.g. { customer: id }); `lockCustomer` hides the customer picker in the form.
export default function PoliciesTable({ filter = {}, lockCustomer, showSearch = true, initialQ = "", onChanged, allowAssign = true }) {
  const [q, setQ] = useState(initialQ);
  const [edit, setEdit] = useState(null);
  const [pay, setPay] = useState(null);
  const { data, err, setPage, reload } = usePaged("/api/policies", q, filter);

  const done = () => { setEdit(null); setPay(null); reload(); onChanged?.(); };

  async function open(p) {
    setEdit(await jfetch(`/api/policies/${p._id}`));
  }

  async function del(p) {
    if (!confirm(`Delete policy ${p.policyNo} and its payments?`)) return;
    await jfetch(`/api/policies/${p._id}`, { method: "DELETE" });
    done();
  }

  return (
    <>
      <div className="head">
        {showSearch && <input className="search" placeholder="Search policy no, plan, customer, mobile…" value={q} onChange={(e) => setQ(e.target.value)} />}
        {allowAssign && <button className="btn" style={{ marginLeft: "auto" }} onClick={() => setEdit({})}>+ Assign policy</button>}
      </div>
      {err && <p className="error">{err}</p>}
      <div className="tablewrap">
        <table>
          <thead><tr><th>Policy No</th><th>Plan</th>{!lockCustomer && <th>Customer</th>}<th>Mode</th><th>Flg</th><th>Premium</th><th>Next due</th><th>Maturity</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {data?.items.map((p) => (
              <tr key={p._id}>
                <td><button className="link" onClick={() => open(p)}>{p.policyNo}</button></td>
                <td>{p.plan ? `${p.plan.code}${p.plan.name ? ` – ${p.plan.name}` : ""}` : "-"}</td>
                {!lockCustomer && <td>{p.customer?.name}</td>}
                <td>{p.mode}</td><td>{p.flg}</td><td>{money(p.premium)}</td><td>{showDate(p.dueDate)}</td><td>{showDate(p.maturityDate)}</td><td>{p.status}</td>
                <td>
                  <button className="link" onClick={() => setPay(p)}>Record payment</button>
                  <button className="link danger" onClick={() => del(p)}>Delete</button>
                </td>
              </tr>
            ))}
            {data && !data.items.length && <tr><td colSpan="10" className="muted">No policies</td></tr>}
          </tbody>
        </table>
      </div>
      <Pager data={data} onPage={setPage} />
      {edit && <PolicyModal initial={edit} lockCustomer={lockCustomer} onClose={() => setEdit(null)} onSaved={done} />}
      {pay && <PaymentModal policy={pay} onClose={() => setPay(null)} onSaved={done} />}
    </>
  );
}
