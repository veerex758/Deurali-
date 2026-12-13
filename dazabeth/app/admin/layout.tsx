import Link from "next/link";
import {requireStaff} from "@/lib/admin";
import SignOutButton from "@/components/sign-out-button";
export default async function AdminLayout({children}:{children:React.ReactNode}){
 const profile=await requireStaff();
 return <section className="admin-shell"><div className="site-container admin-layout"><aside className="admin-side"><h2>Dazabeth</h2><p>HOTEL MANAGEMENT · {profile.role.toUpperCase()}</p><nav className="admin-nav"><Link href="/admin">Overview</Link><Link href="/admin/enquiries">Guest enquiries</Link><Link href="/admin/follow-ups">Follow-ups</Link><Link href="/admin/conversations">AI conversations</Link>{profile.role==="admin"&&<><Link href="/admin/knowledge">Guest information</Link><Link href="/admin/settings">Hotel settings</Link><Link href="/admin/activity">Activity history</Link></>}<Link href="/">View website ↗</Link></nav><SignOutButton/></aside><div className="admin-main">{children}</div></div></section>;
}