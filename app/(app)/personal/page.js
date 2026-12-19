"use client";
import { useState } from "react";
import { usePaged, Pager, jfetch, dateVal, showDate, Field, Modal, Docs } from "@/components/ui";

const BLANK = { name: "", relation: "Self", policyNumbers: [], documents: [] };

export default function Personal() {
  const [q, setQ] = useState("");
  const [edit, setEdit] = useState(null);
  const [err, setErr] = useState("");
  const { data, err: listErr, setPage, reload } = usePaged("/api/personal", q, { fields: "name relation aadhaar dob mobile policyNumbers" });
  const set = (k, v) => setEdit({ ...edit, [k]: v });

  async function save(e) {
    e.preventDefault();
    setErr("");
    try {
      if (edit._id) await jfetch(`/api/personal/${edit._id}`, { method: "PUT", body: edit });
      else await jfetch("/api/personal", { method: "POST", body: edit });
      setEdit(null);
      reload();
    } catch (ex) { setErr(ex.message); }
  }

  async function saveDocs(documents) {
    await jfetch(`/api/personal/${edit._id}`, { method: "PUT", body: { documents } });
    setEdit({ ...edit, documents });
  }

  async function del(p) {
    if (!confirm(`Delete ${p.name}?`)) return;
    await jfetch(`/api/personal/${p._id}`, { method: "DELETE" });
    reload();
  }

  return (
    <>
      <div className="head">
        <h2>Personal (me &amp; family)</h2>
        <input className="search" placeholder="Search name, Aadhaar, mobile, policy…" value={q} onChange={(e) => setQ(e.target.value)} />
        <button className="btn" onClick={() => setEdit(BLANK)}>+ Add person</button>
      </div>
      {listErr && <p className="error">{listErr}</p>}
      <div className="tablewrap">
        <table>
          <thead><tr><th>Name</th><th>Relation</th><th>Aadhaar</th><th>DOB</th><th>Mobile</th><th>Policy numbers</th><th></th></tr></thead>
          <tbody>
            {data?.items.map((p) => (
              <tr key={p._id}>
                <td><button className="link" onClick={() => jfetch(`/api/personal/${p._id}`).then(setEdit)}>{p.name}</button></td>
                <td>{p.relation}</td><td>{p.aadhaar}</td><td>{showDate(p.dob)}</td><td>{p.mobile}</td>
                <td>{p.policyNumbers?.join(", ")}</td>
                <td><button className="link danger" onClick={() => del(p)}>Delete</button></td>
              </tr>
            ))}
            {data && !data.items.length && <tr><td colSpan="7" className="muted">No records</td></tr>}
          </tbody>
        </table>
      </div>
      <Pager data={data} onPage={setPage} />

      {edit && (
        <Modal title={edit._id ? edit.name : "Add person"} onClose={() => { setEdit(null); setErr(""); }}>
          <form onSubmit={save}>
            <div className="grid">
              <Field label="Name *"><input required value={edit.name} onChange={(e) => set("name", e.target.value)} /></Field>
              <Field label="Relation"><input value={edit.relation || ""} onChange={(e) => set("relation", e.target.value)} /></Field>
              <Field label="Aadhaar number"><input inputMode="numeric" maxLength={14} value={edit.aadhaar || ""} onChange={(e) => set("aadhaar", e.target.value)} /></Field>
              <Field label="Date of birth"><input type="date" value={dateVal(edit.dob)} onChange={(e) => set("dob", e.target.value)} /></Field>
              <Field label="Mobile"><input value={edit.mobile || ""} onChange={(e) => set("mobile", e.target.value)} /></Field>
              <Field label="Policy numbers (comma separated)">
                <input value={(edit.policyNumbers || []).join(", ")} onChange={(e) => set("policyNumbers", e.target.value.split(",").map((s) => s.trim()).filter(Boolean))} />
              </Field>
              <Field label="Notes" wide><textarea rows="2" value={edit.notes || ""} onChange={(e) => set("notes", e.target.value)} /></Field>
            </div>
            <h4>Documents (certificates, photo, Aadhaar proof, policy bonds)</h4>
            <Docs docs={edit.documents || []} onChange={saveDocs} folder={`lic/personal/${edit._id || "new"}`} disabled={!edit._id} disabledText="Save this person first to enable document uploads." />
            {err && <p className="error">{err}</p>}
            <div className="actions">
              <button type="button" className="btn ghost" onClick={() => setEdit(null)}>Cancel</button>
              <button className="btn">Save</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
