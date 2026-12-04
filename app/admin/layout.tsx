import "../phase-4-5.css";
import Link from "next/link";
import { requireStaff } from "@/lib/admin-auth";
import SignOutButton from "@/components/SignOutButton";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const { profile, user } = await requireStaff();
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link href="/" className="admin-brand">
          <span className="admin-brand-mark">D</span>
          <span><b>Deurali</b><small>TRAVEL · STAFF DESK</small></span>
        </Link>
        <nav aria-label="Staff navigation">
          <Link href="/admin">Overview</Link>
          <Link href="/admin/leads">Enquiries</Link>
          <Link href="/admin/follow-ups">Follow-ups</Link>
          <Link href="/contact">Public website</Link>
        </nav>
        <div className="admin-sidebar-bottom">
          <div className="admin-user"><b>{profile.full_name || user.email || "Team member"}</b><span>{profile.role === "admin" ? "Administrator" : "Staff"}</span></div>
          <SignOutButton />
        </div>
      </aside>
      <main className="admin-main">{children}</main>
    </div>
  );
}
