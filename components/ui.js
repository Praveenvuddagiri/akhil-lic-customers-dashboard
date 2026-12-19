"use client";
import { useEffect, useState } from "react";

export async function jfetch(url, opts = {}) {
  const res = await fetch(url, {
    ...opts,
    headers: { "Content-Type": "application/json", ...(opts.headers || {}) },
    body: opts.body && typeof opts.body !== "string" ? JSON.stringify(opts.body) : opts.body,
  });
  if (res.status === 401) {
    window.location.href = "/login";
    throw new Error("Unauthorized");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}

export const dateVal = (d) => (d ? new Date(d).toISOString().slice(0, 10) : "");
export const fileHref = (url) => `/api/files?url=${encodeURIComponent(url)}`;
export const showDate = (d) => (d ? new Date(d).toLocaleDateString("en-IN") : "-");
export const money = (n) => (n == null || n === "" ? "-" : "₹" + Number(n).toLocaleString("en-IN"));

export async function uploadToCloudinary(file, folder) {
  const sig = await jfetch("/api/upload/sign", { method: "POST", body: { folder } });
  const fd = new FormData();
  fd.append("file", file);
  fd.append("api_key", sig.apiKey);
  fd.append("timestamp", sig.timestamp);
  fd.append("signature", sig.signature);
  fd.append("folder", sig.folder);
  const res = await fetch(`https://api.cloudinary.com/v1_1/${sig.cloudName}/auto/upload`, { method: "POST", body: fd });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message || "Upload failed");
  return { name: file.name, url: data.secure_url, publicId: data.public_id, resourceType: data.resource_type };
}

export function Pager({ data, onPage }) {
  if (!data || data.pages <= 1) return data ? <p className="muted">{data.total} record{data.total === 1 ? "" : "s"}</p> : null;
  return (
    <div className="pager">
      <button className="btn ghost" disabled={data.page <= 1} onClick={() => onPage(data.page - 1)}>← Prev</button>
      <span>Page {data.page} of {data.pages} · {data.total} records</span>
      <button className="btn ghost" disabled={data.page >= data.pages} onClick={() => onPage(data.page + 1)}>Next →</button>
    </div>
  );
}

// Server-paginated list. `params` is an object of extra query params; page resets when q/params change.
export function usePaged(base, q = "", params = {}) {
  const [data, setData] = useState(null);
  const [page, setPage] = useState(1);
  const [err, setErr] = useState("");
  const [tick, setTick] = useState(0);
  const key = JSON.stringify([base, q, params]);

  useEffect(() => { setPage(1); }, [key]);
  useEffect(() => {
    let live = true;
    const t = setTimeout(() => {
      const qs = new URLSearchParams({ ...params, q, page }).toString();
      jfetch(`${base}?${qs}`).then((d) => live && (setData(d), setErr(""))).catch((e) => live && setErr(e.message));
    }, 250);
    return () => { live = false; clearTimeout(t); };
  }, [key, page, tick]); // eslint-disable-line react-hooks/exhaustive-deps

  return { data, err, page, setPage, reload: () => setTick((n) => n + 1) };
}

export function Field({ label, wide, children }) {
  return (
    <label className={"field" + (wide ? " wide" : "")}>
      <span>{label}</span>
      {children}
    </label>
  );
}

export function Modal({ title, onClose, children }) {
  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-head">
          <h3>{title}</h3>
          <button className="btn ghost" onClick={onClose}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

// Lists documents and uploads new ones to Cloudinary. onChange receives the new documents array.
export const DOC_CATEGORIES = ["Study Certificate", "Photo", "Aadhaar Proof", "Policy Bond", "Other"];

export function Docs({ docs = [], onChange, folder, disabled, disabledText = "Save first to enable document uploads." }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [category, setCategory] = useState(DOC_CATEGORIES[0]);
  const [label, setLabel] = useState("");

  if (disabled) return <p className="muted">{disabledText}</p>;

  async function add(e) {
    const files = [...e.target.files];
    e.target.value = "";
    setBusy(true);
    setErr("");
    try {
      const added = [];
      for (const f of files) added.push({ ...(await uploadToCloudinary(f, folder)), category, label: label.trim() });
      await onChange([...docs, ...added]);
      setLabel("");
    } catch (ex) {
      setErr(ex.message);
    }
    setBusy(false);
  }

  return (
    <div>
      {DOC_CATEGORIES.map((cat) => {
        const items = docs.map((d, i) => ({ d, i })).filter(({ d }) => (d.category || "Other") === cat);
        if (!items.length) return null;
        return (
          <div key={cat}>
            <strong>{cat}</strong>
            <ul className="docs">
              {items.map(({ d, i }) => (
                <li key={d._id || d.publicId || i}>
                  {d.resourceType === "image" && !/\.pdf$/i.test(d.url) && <img src={d.url} alt="" height="36" style={{ verticalAlign: "middle", marginRight: 8, borderRadius: 4 }} />}
                  <a href={fileHref(d.url)} target="_blank" rel="noreferrer">{d.label || d.name || "Document"}</a>{d.label && <span className="muted"> ({d.name})</span>}
                  <button className="link danger" onClick={() => onChange(docs.filter((_, j) => j !== i))}>remove</button>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
      {!docs.length && <p className="muted">No documents</p>}
      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <select style={{ width: "auto" }} value={category} onChange={(e) => setCategory(e.target.value)}>
          {DOC_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <input style={{ width: 200 }} placeholder="Custom label (optional)" value={label} onChange={(e) => setLabel(e.target.value)} />
        <input style={{ width: "auto" }} type="file" multiple onChange={add} disabled={busy} />
        {busy && <span className="muted">Uploading…</span>}
      </div>
      {err && <p className="error">{err}</p>}
    </div>
  );
}
