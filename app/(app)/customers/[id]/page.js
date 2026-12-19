"use client";
import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { jfetch, dateVal, Field, Docs } from "@/components/ui";
import PoliciesTable from "@/components/PoliciesTable";
import PaymentsTable from "@/components/PaymentsTable";

const BLANK = { name: "", family: [], documents: [], nominee: {} };
const TEXT = [
  ["name", "Name *"], ["mobile", "Mobile"], ["email", "Email (optional)"], ["fatherName", "Father's name"],
  ["placeOfBirth", "Place of birth"], ["occupation", "Occupation"], ["employerName", "Employer's name"],
  ["lengthOfService", "Length of service"], ["salary", "Salary", "number"], ["qualification", "Qualification"],
  ["height", "Height"], ["weight", "Weight"], ["abdomen", "Abdomen"], ["anyOperation", "Any operation"],
  ["identificationMarks", "Identification marks"],
];
const TABS = ["Details", "Documents", "Policies", "Payments"];

export default function CustomerPage({ params }) {
  const { id } = use(params);
  const isNew = id === "new";
  const router = useRouter();
  const [c, setC] = useState(isNew ? BLANK : null);
  const [tab, setTab] = useState("Details");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  useEffect(() => {
    if (isNew) return;
    jfetch(`/api/customers/${id}`).then(setC).catch((e) => setErr(e.message));
  }, [id, isNew]);

  if (!c) return <p className={err ? "error" : "muted"}>{err || "Loading…"}</p>;
  const set = (k, v) => setC({ ...c, [k]: v });
  const setFam = (i, k, v) => set("family", c.family.map((f, j) => (j === i ? { ...f, [k]: v } : f)));

  async function save(e) {
    e.preventDefault();
    setErr(""); setMsg("");
    try {
      if (isNew) {
        const created = await jfetch("/api/customers", { method: "POST", body: c });
        router.replace(`/customers/${created._id}`);
      } else {
        setC(await jfetch(`/api/customers/${id}`, { method: "PUT", body: c }));
        setMsg("Saved");
      }
    } catch (ex) { setErr(ex.message); }
  }

  async function saveDocs(documents) {
    setC(await jfetch(`/api/customers/${id}`, { method: "PUT", body: { documents } }));
  }

  async function remove() {
    if (!confirm("Delete this customer?")) return;
    try { await jfetch(`/api/customers/${id}`, { method: "DELETE" }); router.push("/customers"); }
    catch (ex) { setErr(ex.message); }
  }

  const locked = (t) => isNew && t !== "Details";

  return (
    <>
      <div className="head">
        <h2>{isNew ? "New customer" : c.name}</h2>
        <Link className="btn ghost" href="/customers">← Back</Link>
        {!isNew && <button className="btn danger" onClick={remove}>Delete</button>}
      </div>

      <div className="tabs">
        {TABS.map((t) => (
          <button key={t} className={(tab === t ? "active " : "") + (locked(t) ? "disabled" : "")} disabled={locked(t)} onClick={() => setTab(t)}>{t}</button>
        ))}
      </div>
      {isNew && <p className="muted">Save the customer first to enable Documents, Policies and Payments.</p>}

      {tab === "Details" && (
        <form className="card" onSubmit={save}>
          <div className="grid">
            {TEXT.map(([k, l, t]) => (
              <Field key={k} label={l}><input type={t || "text"} required={k === "name"} value={c[k] ?? ""} onChange={(e) => set(k, e.target.value)} /></Field>
            ))}
            <Field label="Date of birth"><input type="date" value={dateVal(c.dob)} onChange={(e) => set("dob", e.target.value)} /></Field>
            <Field label="Gender">
              <select value={c.gender || ""} onChange={(e) => set("gender", e.target.value)}>
                <option value="">-</option><option>Male</option><option>Female</option><option>Other</option>
              </select>
            </Field>
            <Field label="Nominee name"><input value={c.nominee?.name || ""} onChange={(e) => set("nominee", { ...c.nominee, name: e.target.value })} /></Field>
            <Field label="Nominee relation"><input value={c.nominee?.relation || ""} onChange={(e) => set("nominee", { ...c.nominee, relation: e.target.value })} /></Field>
            <Field label="Nominee gender">
              <select value={c.nominee?.gender || ""} onChange={(e) => set("nominee", { ...c.nominee, gender: e.target.value })}>
                <option value="">-</option><option>Male</option><option>Female</option><option>Other</option>
              </select>
            </Field>
            <Field label="Address" wide><textarea rows="2" value={c.address || ""} onChange={(e) => set("address", e.target.value)} /></Field>
          </div>

          <h3 style={{ marginTop: 20 }}>Family details</h3>
          {c.family.map((f, i) => (
            <div className="row" key={i}>
              <input placeholder="Relation" value={f.relation || ""} onChange={(e) => setFam(i, "relation", e.target.value)} />
              <input placeholder="Name" value={f.name || ""} onChange={(e) => setFam(i, "name", e.target.value)} />
              <input placeholder="Age" type="number" value={f.age ?? ""} onChange={(e) => setFam(i, "age", e.target.value)} />
              <select value={f.livingState || "Alive"} onChange={(e) => setFam(i, "livingState", e.target.value)}>
                <option>Alive</option><option>Deceased</option>
              </select>
              <input placeholder="Age of death" type="number" value={f.ageOfDeath ?? ""} onChange={(e) => setFam(i, "ageOfDeath", e.target.value)} />
              <input placeholder="Cause of death" value={f.causeOfDeath || ""} onChange={(e) => setFam(i, "causeOfDeath", e.target.value)} />
              <button type="button" className="link danger" onClick={() => set("family", c.family.filter((_, j) => j !== i))}>✕</button>
            </div>
          ))}
          <button type="button" className="btn ghost" onClick={() => set("family", [...c.family, { livingState: "Alive" }])}>+ Add family member</button>

          <div className="actions">
            {msg && <span style={{ color: "var(--green)", alignSelf: "center" }}>{msg}</span>}
            {err && <span className="error" style={{ alignSelf: "center" }}>{err}</span>}
            <button className="btn">{isNew ? "Create customer" : "Save changes"}</button>
          </div>
        </form>
      )}

      {tab === "Documents" && (
        <div className="card">
          <h3>Documents (study certificates, photo, Aadhaar proof, policy bonds…)</h3>
          <Docs docs={c.documents} onChange={saveDocs} folder={`lic/customers/${id}`} disabled={isNew} />
        </div>
      )}

      {tab === "Policies" && !isNew && (
        <div className="card">
          <PoliciesTable filter={{ customer: id }} lockCustomer={id} showSearch={false} />
        </div>
      )}

      {tab === "Payments" && !isNew && (
        <div className="card">
          <PaymentsTable filter={{ customer: id }} />
        </div>
      )}
    </>
  );
}
