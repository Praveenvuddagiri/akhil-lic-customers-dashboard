"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { jfetch } from "@/components/ui";
import Logo from "@/components/Logo";

export default function Login() {
  const router = useRouter();
  const [f, setF] = useState({ username: "", password: "" });
  const [show, setShow] = useState(false);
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
    <div className="login-bg">
      <form className="login-card" onSubmit={submit}>
        <div className="login-logo"><Logo size={64} /></div>
        <h1>LIC Dashboard</h1>
        <p className="muted">Sign in to manage your customers</p>

        <label className="field">
          <span>Username</span>
          <input autoFocus autoComplete="username" placeholder="Enter username" value={f.username} onChange={(e) => setF({ ...f, username: e.target.value })} required />
        </label>

        <label className="field">
          <span>Password</span>
          <div className="pw">
            <input
              type={show ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter password"
              value={f.password}
              onChange={(e) => setF({ ...f, password: e.target.value })}
              required
            />
            <button type="button" className="pw-toggle" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"}>
              {show ? "Hide" : "Show"}
            </button>
          </div>
        </label>

        {err && <div className="login-error">{err}</div>}
        <button className="btn login-btn" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
      </form>
    </div>
  );
}
