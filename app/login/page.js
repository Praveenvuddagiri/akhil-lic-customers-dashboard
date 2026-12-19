"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { jfetch } from "@/components/ui";

export default function Login() {
  const router = useRouter();
  const [f, setF] = useState({ username: "", password: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    try {
      await jfetch("/api/auth/login", { method: "POST", body: f });
      router.push("/");
      router.refresh();
    } catch (ex) {
      setErr(ex.message);
      setBusy(false);
    }
  }

  return (
    <form className="card login" onSubmit={submit}>
      <h2>LIC Dashboard</h2>
      <div className="grid" style={{ gridTemplateColumns: "1fr" }}>
        <input placeholder="Username" autoFocus value={f.username} onChange={(e) => setF({ ...f, username: e.target.value })} />
        <input placeholder="Password" type="password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
        {err && <div className="error">{err}</div>}
        <button className="btn" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
      </div>
    </form>
  );
}
