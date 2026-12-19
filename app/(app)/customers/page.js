"use client";
import { useState } from "react";
import Link from "next/link";
import { usePaged, Pager, showDate } from "@/components/ui";

export default function Customers() {
  const [q, setQ] = useState("");
  const { data, err, setPage } = usePaged("/api/customers", q, { fields: "name mobile email dob occupation" });

  return (
    <>
      <div className="head">
        <h2>Customers</h2>
        <input className="search" placeholder="Search name, mobile, email, address…" value={q} onChange={(e) => setQ(e.target.value)} />
        <Link className="btn" href="/customers/new">+ New customer</Link>
      </div>
      {err && <p className="error">{err}</p>}
      <div className="tablewrap">
        <table>
          <thead><tr><th>Name</th><th>Mobile</th><th>Email</th><th>DOB</th><th>Occupation</th></tr></thead>
          <tbody>
            {data?.items.map((c) => (
              <tr key={c._id}>
                <td><Link href={`/customers/${c._id}`}>{c.name}</Link></td>
                <td>{c.mobile}</td><td>{c.email}</td><td>{showDate(c.dob)}</td><td>{c.occupation}</td>
              </tr>
            ))}
            {data && !data.items.length && <tr><td colSpan="5" className="muted">No customers found</td></tr>}
          </tbody>
        </table>
      </div>
      <Pager data={data} onPage={setPage} />
    </>
  );
}
