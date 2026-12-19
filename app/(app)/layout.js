import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import Nav from "@/components/Nav";

export default async function AppLayout({ children }) {
  if (!(await getSession())) redirect("/login");
  return (
    <>
      <Nav />
      <main className="page">{children}</main>
    </>
  );
}
