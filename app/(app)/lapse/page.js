"use client";
import { useState } from "react";
import PoliciesTable from "@/components/PoliciesTable";

export default function Lapse() {
  const [status, setStatus] = useState("inactive");
  return (
    <>
      <div className="head">
        <h2>Lapse – inactive customer policies</h2>
        <select style={{ width: "auto" }} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="inactive">All inactive</option>
          <option>Lapsed</option>
          <option>Matured</option>
          <option>Closed</option>
        </select>
      </div>
      <p className="muted">Policies whose status is not Active. Open a policy and set status back to Active to revive it.</p>
      <PoliciesTable filter={{ status }} allowAssign={false} />
    </>
  );
}
