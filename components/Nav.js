"use client";
import Link from "next/link";
import Logo from "@/components/Logo";
import { usePathname, useRouter } from "next/navigation";

const TABS = [
  ["/", "Dashboard"],
  ["/customers", "Customers"],
  ["/policies", "Policy Maintenance"],
  ["/payments", "Payments"],
  ["/reports", "Reports"],
  ["/lapse", "Lapse"],
  ["/personal", "Personal"],
];

export default function Nav() {
  const path = usePathname();
  const router = useRouter();
  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }
  return (
    <nav className="nav">
      <strong className="brand"><Logo size={30} /> <span>LIC Dashboard</span></strong>
      {TABS.map(([href, label]) => (
        <Link key={href} href={href} className={(href === "/" ? path === "/" : path.startsWith(href)) ? "active" : ""}>
          {label}
        </Link>
      ))}
      <button className="btn ghost logout" onClick={logout}>Logout</button>
    </nav>
  );
}
