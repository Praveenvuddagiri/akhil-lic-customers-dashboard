"use client";
import PaymentsTable from "@/components/PaymentsTable";

export default function Payments() {
  return (
    <>
      <div className="head"><h2>Payments</h2><span className="muted">Record payments from Policy Maintenance or a customer's page</span></div>
      <PaymentsTable showSearch />
    </>
  );
}
