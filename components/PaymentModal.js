"use client";
import { useState } from "react";
import { jfetch, dateVal, Field, Modal, uploadToCloudinary } from "@/components/ui";

// Records a payment against a policy (optionally advancing its next due date).
export default function PaymentModal({ policy, onClose, onSaved }) {
  const [pay, setPay] = useState({
    policy: policy._id,
    amount: policy.premium,
    paymentDate: dateVal(new Date()),
    modeOfPayment: "Cash",
    advanceDue: true,
  });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function attach(file) {
    setBusy(true);
    try { setPay((p) => ({ ...p, receipt: undefined })); const r = await uploadToCloudinary(file, "lic/receipts"); setPay((p) => ({ ...p, receipt: r })); }
    catch (ex) { setErr(ex.message); }
    setBusy(false);
  }

  async function submit(e) {
    e.preventDefault();
    setErr("");
    try {
      await jfetch("/api/payments", { method: "POST", body: pay });
      onSaved();
    } catch (ex) { setErr(ex.message); }
  }

  return (
    <Modal title={`Record payment – ${policy.policyNo}`} onClose={onClose}>
      <form onSubmit={submit}>
        <div className="grid">
          <Field label="Amount"><input type="number" value={pay.amount ?? ""} onChange={(e) => setPay({ ...pay, amount: e.target.value })} /></Field>
          <Field label="Payment date"><input type="date" required value={pay.paymentDate} onChange={(e) => setPay({ ...pay, paymentDate: e.target.value })} /></Field>
          <Field label="Mode of payment">
            <select value={pay.modeOfPayment} onChange={(e) => setPay({ ...pay, modeOfPayment: e.target.value })}>
              <option>Cash</option><option>UPI</option><option>Cheque</option><option>Online</option><option>Card</option>
            </select>
          </Field>
          <Field label="Receipt (image/PDF)"><input type="file" onChange={(e) => e.target.files[0] && attach(e.target.files[0])} /></Field>
          <Field label="Notes" wide><textarea rows="2" value={pay.notes || ""} onChange={(e) => setPay({ ...pay, notes: e.target.value })} /></Field>
          <label style={{ gridColumn: "1/-1" }}>
            <input type="checkbox" style={{ width: "auto" }} checked={pay.advanceDue} onChange={(e) => setPay({ ...pay, advanceDue: e.target.checked })} /> Move next due date forward by one mode period
          </label>
        </div>
        {busy && <p className="muted">Uploading receipt…</p>}
        {pay.receipt && <p className="muted">Receipt attached: {pay.receipt.name}</p>}
        {err && <p className="error">{err}</p>}
        <div className="actions">
          <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
          <button className="btn" disabled={busy}>Save payment</button>
        </div>
      </form>
    </Modal>
  );
}
