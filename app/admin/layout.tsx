import "../phase-4-5.css";
import "./operations.css";
import Link from "next/link";
import { requireStaff } from "@/lib/admin-auth";
import SignOutButton from "@/components/SignOutButton";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const { profile, user } = await requireStaff();
  const nav = [
    ["/admin", "Overview"],
    ["/admin/leads", "All leads"],
    ["/admin/nepal-enquiries", "Nepal enquiries"],
    ["/admin/qualified", "Qualified"],
    ["/admin/flights", "Flights"],
    ["/admin/holidays", "Holidays"],
    ["/admin/customers", "Customers"],
    ["/admin/conversations", "AI chats"],
    ["/admin/follow-ups", "Follow-ups"],
    ["/admin/activity", "Activity"],
    ["/admin/settings", "Settings"]
  ];
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link href="/" className="admin-brand">
          <span className="admin-brand-mark">D</span>
          <span><b>Deurali</b><small>TRAVEL · STAFF DESK</small></span>
        </Link>
        <nav aria-label="Staff navigation">
          {nav.map(([href, label]) => <Link href={href} key={href}>{label}</Link>)}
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