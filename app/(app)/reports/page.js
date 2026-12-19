"use client";
import { useState } from "react";
import { usePaged, Pager, Field } from "@/components/ui";

export default function Reports() {
  const [type, setType] = useState("premium");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [commission, setCommission] = useState(false);

  const params = { type, from, to, commission: commission ? 1 : 0 };
  const { data, err, setPage } = usePaged("/api/reports", "", params);
  const exportUrl = (format) => "/api/reports?" + new URLSearchParams({ ...params, format }).toString();
  const cols = data?.items.length ? Object.keys(data.items[0]) : [];

  return (
    <>
      <div className="head"><h2>Reports</h2></div>
      <div className="card">
        <div className="grid">
          <Field label="Report">
            <select value={type} onChange={(e) => setType(e.target.value)}>
              <option value="premium">Premium due report</option>
              <option value="payments">Payment report</option>
            </select>
          </Field>
          <Field label={type === "premium" ? "Due from" : "Paid from"}><input type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></Field>
          <Field label={type === "premium" ? "Due to" : "Paid to"}><input type="date" value={to} onChange={(e) => setTo(e.target.value)} /></Field>
          {type === "premium" && (
            <label style={{ alignSelf: "end", paddingBottom: 8 }}>
              <input type="checkbox" style={{ width: "auto" }} checked={commission} onChange={(e) => setCommission(e.target.checked)} /> Include commission
            </label>
          )}
        </div>
        <div className="actions">
          <a className="btn ghost" href={exportUrl("csv")}>Export CSV (all rows)</a>
          <a className="btn" href={exportUrl("xlsx")}>Export Excel (all rows)</a>
        </div>
      </div>
      {err && <p className="error">{err}</p>}
      <div className="tablewrap">
        <table>
          <thead><tr>{cols.map((c) => <th key={c}>{c}</th>)}</tr></thead>
          <tbody>
            {data?.items.map((r, i) => <tr key={i}>{cols.map((c) => <td key={c}>{String(r[c])}</td>)}</tr>)}
            {data && !data.items.length && <tr><td className="muted">No data</td></tr>}
          </tbody>
        </table>
      </div>
      <Pager data={data} onPage={setPage} />
    </>
  );
}
