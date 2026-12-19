"use client";
import { useEffect, useState } from "react";
import { jfetch, dateVal, Field, Modal, Docs } from "@/components/ui";

const BLANK = { policyNo: "", customer: "", plan: "", mode: "Yearly", flg: "FY", status: "Active", premium: "", commission: "", documents: [] };

// Assigns a policy (plan) to a customer, or edits an existing assignment.
// Pass `lockCustomer` (customer id) to hide the customer picker.
export default function PolicyModal({ initial, lockCustomer, onClose, onSaved }) {
  const [p, setP] = useState({ ...BLANK, ...initial, ...(lockCustomer ? { customer: lockCustomer } : {}) });
  const [plans, setPlans] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [err, setErr] = useState("");

  useEffect(() => {
    jfetch("/api/plans?limit=all&fields=code name").then((d) => setPlans(d.items)).catch((e) => setErr(e.message));
    if (!lockCustomer) jfetch("/api/customers?limit=all&fields=name mobile").then((d) => setCustomers(d.items)).catch(() => {});
  }, [lockCustomer]);

  const set = (k, v) => setP({ ...p, [k]: v });
  const id = (v) => v?._id || v || "";

  async function save(e) {
    e.preventDefault();
    setErr("");
    try {
      const body = { ...p, customer: id(p.customer), plan: id(p.plan) || undefined };
      if (p._id) await jfetch(`/api/policies/${p._id}`, { method: "PUT", body });
      else await jfetch("/api/policies", { method: "POST", body });
      onSaved();
    } catch (ex) { setErr(ex.message); }
  }

  async function saveDocs(documents) {
    if (!p._id) return setErr("Save the policy first, then upload documents");
    await jfetch(`/api/policies/${p._id}`, { method: "PUT", body: { documents } });
    setP({ ...p, documents });
  }

  return (
    <Modal title={p._id ? `Policy ${p.policyNo}` : "Assign policy to customer"} onClose={onClose}>
      <form onSubmit={save}>
        <div className="grid">
          <Field label="Policy (plan) *">
            <select required value={id(p.plan)} onChange={(e) => set("plan", e.target.value)}>
              <option value="">Select…</option>
              {plans.map((pl) => <option key={pl._id} value={pl._id}>{pl.code}{pl.name ? ` – ${pl.name}` : ""}</option>)}
            </select>
          </Field>
          {!lockCustomer && (
            <Field label="Customer (life assured) *">
              <select required value={id(p.customer)} onChange={(e) => set("customer", e.target.value)}>
                <option value="">Select…</option>
                {customers.map((c) => <option key={c._id} value={c._id}>{c.name} {c.mobile ? `(${c.mobile})` : ""}</option>)}
              </select>
            </Field>
          )}
          <Field label="Policy number *"><input required value={p.policyNo} onChange={(e) => set("policyNo", e.target.value)} /></Field>
          <Field label="Date of commencement"><input type="date" value={dateVal(p.commencementDate)} onChange={(e) => set("commencementDate", e.target.value)} /></Field>
          <Field label="Mode">
            <select value={p.mode} onChange={(e) => set("mode", e.target.value)}>
              <option>Monthly</option><option>Quarterly</option><option>Half-Yearly</option><option>Yearly</option>
            </select>
          </Field>
          <Field label="Flg">
            <select value={p.flg} onChange={(e) => set("flg", e.target.value)}>
              <option value="FY">FY – First year</option><option value="ST">ST – Second term</option><option value="Other">Other</option>
            </select>
          </Field>
          <Field label="Premium amount"><input type="number" value={p.premium ?? ""} onChange={(e) => set("premium", e.target.value)} /></Field>
          <Field label="Next due date"><input type="date" value={dateVal(p.dueDate)} onChange={(e) => set("dueDate", e.target.value)} /></Field>
          <Field label="Maturity date"><input type="date" value={dateVal(p.maturityDate)} onChange={(e) => set("maturityDate", e.target.value)} /></Field>
          <Field label="Sum assured"><input type="number" value={p.sumAssured ?? ""} onChange={(e) => set("sumAssured", e.target.value)} /></Field>
          <Field label="Term (years)"><input type="number" value={p.term ?? ""} onChange={(e) => set("term", e.target.value)} /></Field>
          <Field label="Commission"><input type="number" value={p.commission ?? ""} onChange={(e) => set("commission", e.target.value)} /></Field>
          <Field label="Status">
            <select value={p.status} onChange={(e) => set("status", e.target.value)}>
              <option>Active</option><option>Lapsed</option><option>Matured</option><option>Closed</option>
            </select>
          </Field>
          <Field label="Notes" wide><textarea rows="2" value={p.notes || ""} onChange={(e) => set("notes", e.target.value)} /></Field>
        </div>
        <h4>Policy documents (bond etc.)</h4>
        <Docs docs={p.documents || []} onChange={saveDocs} folder={`lic/policies/${p._id || "new"}`} disabled={!p._id} disabledText="Save the policy first to enable document uploads." />
        {err && <p className="error">{err}</p>}
        <div className="actions">
          <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
          <button className="btn">Save</button>
        </div>
      </form>
    </Modal>
  );
}
