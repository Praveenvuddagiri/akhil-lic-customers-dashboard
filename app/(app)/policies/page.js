"use client";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { usePaged, Pager, jfetch, Field, Modal, Docs } from "@/components/ui";
import PoliciesTable from "@/components/PoliciesTable";

function PlanModal({ initial, onClose, onSaved }) {
  const [p, setP] = useState({ code: "", name: "", description: "", documents: [], ...initial });
  const [err, setErr] = useState("");
  const set = (k, v) => setP({ ...p, [k]: v });

  async function save(e) {
    e.preventDefault();
    setErr("");
    try {
      if (p._id) await jfetch(`/api/plans/${p._id}`, { method: "PUT", body: p });
      else await jfetch("/api/plans", { method: "POST", body: p });
      onSaved();
    } catch (ex) { setErr(ex.message); }
  }

  async function saveDocs(documents) {
    await jfetch(`/api/plans/${p._id}`, { method: "PUT", body: { documents } });
    setP({ ...p, documents });
  }

  return (
    <Modal title={p._id ? `Policy ${p.code}` : "New policy"} onClose={onClose}>
      <form onSubmit={save}>
        <div className="grid">
          <Field label="Policy code / number * (e.g. 986)"><input required value={p.code} onChange={(e) => set("code", e.target.value)} /></Field>
          <Field label="Name"><input value={p.name || ""} onChange={(e) => set("name", e.target.value)} /></Field>
          <Field label="Description" wide><textarea rows="2" value={p.description || ""} onChange={(e) => set("description", e.target.value)} /></Field>
        </div>
        <h4>Documents (brochure, forms…)</h4>
        <Docs docs={p.documents} onChange={saveDocs} folder={`lic/plans/${p._id || "new"}`} disabled={!p._id} disabledText="Save the policy first to enable document uploads." />
        {err && <p className="error">{err}</p>}
        <div className="actions">
          <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
          <button className="btn">Save</button>
        </div>
      </form>
    </Modal>
  );
}

function Plans() {
  const [q, setQ] = useState("");
  const [edit, setEdit] = useState(null);
  const { data, err, setPage, reload } = usePaged("/api/plans", q);

  async function del(p) {
    if (!confirm(`Delete policy ${p.code}?`)) return;
    try { await jfetch(`/api/plans/${p._id}`, { method: "DELETE" }); reload(); }
    catch (ex) { alert(ex.message); }
  }

  return (
    <div className="card">
      <div className="head">
        <h3 style={{ margin: 0, marginRight: "auto" }}>Policies (plans)</h3>
        <input className="search" placeholder="Search code or name…" value={q} onChange={(e) => setQ(e.target.value)} />
        <button className="btn" onClick={() => setEdit({})}>+ New policy</button>
      </div>
      {err && <p className="error">{err}</p>}
      <div className="tablewrap">
        <table>
          <thead><tr><th>Code</th><th>Name</th><th>Description</th><th>Docs</th><th></th></tr></thead>
          <tbody>
            {data?.items.map((p) => (
              <tr key={p._id}>
                <td><button className="link" onClick={() => jfetch(`/api/plans/${p._id}`).then(setEdit)}>{p.code}</button></td>
                <td>{p.name}</td><td>{p.description}</td><td>{p.documents?.length || 0}</td>
                <td><button className="link danger" onClick={() => del(p)}>Delete</button></td>
              </tr>
            ))}
            {data && !data.items.length && <tr><td colSpan="5" className="muted">No policies yet. Create one (e.g. 986), then assign it to customers.</td></tr>}
          </tbody>
        </table>
      </div>
      <Pager data={data} onPage={setPage} />
      {edit && <PlanModal initial={edit} onClose={() => setEdit(null)} onSaved={() => { setEdit(null); reload(); }} />}
    </div>
  );
}

function Page() {
  const sp = useSearchParams();
  return (
    <>
      <div className="head"><h2>Policy Maintenance</h2></div>
      <Plans />
      <div className="card">
        <h3>Assigned policies</h3>
        <PoliciesTable initialQ={sp.get("q") || ""} />
      </div>
    </>
  );
}

export default function PolicyMaintenance() {
  return <Suspense fallback={<p className="muted">Loading…</p>}><Page /></Suspense>;
}
