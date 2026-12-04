import Link from "next/link";
import { requireStaff } from "@/lib/admin-auth";

export default async function AdminOverviewPage() {
  const { supabase, profile } = await requireStaff();
  const [allLeads, newLeads, followUps, latest] = await Promise.all([
    supabase.from("leads").select("id", { count: "exact", head: true }),
    supabase.from("leads").select("id", { count: "exact", head: true }).in("status", ["new", "qualified"]),
    supabase.from("follow_ups").select("id", { count: "exact", head: true }).in("status", ["open", "in_progress"]),
    supabase.from("leads").select("id,reference_code,full_name,enquiry_type,status,created_at").order("created_at", { ascending: false }).limit(6)
  ]);
  const formatDate = (value: string) => new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" }).format(new Date(value));

  return (
    <div className="admin-content">
      <div className="admin-heading">
        <div><span className="eyebrow"><i /> DEURALI STAFF DESK</span><h1>Good day{profile.full_name ? \`, \${profile.full_name.split(" ")[0]}\` : ""}.</h1><p>Your enquiry and follow-up overview.</p></div>
        <Link className="button button-dark" href="/admin/leads">View enquiries <span>↗</span></Link>
      </div>
      <div className="admin-stat-grid">
        <article><span>Total enquiries</span><strong>{allLeads.count ?? "—"}</strong><small>All recorded enquiries</small></article>
        <article><span>Needs attention</span><strong>{newLeads.count ?? "—"}</strong><small>New or qualified leads</small></article>
        <article><span>Open follow-ups</span><strong>{followUps.count ?? "—"}</strong><small>Awaiting staff action</small></article>
      </div>
      <section className="admin-panel">
        <div className="admin-panel-heading"><div><span className="eyebrow"><i /> RECENT ACTIVITY</span><h2>Latest enquiries</h2></div><Link href="/admin/leads">All enquiries ↗</Link></div>
        {latest.error ? <p className="admin-muted">The enquiry list could not be loaded. Check the Supabase role and RLS policy.</p> : latest.data?.length ? (
          <div className="admin-table-wrap"><table className="admin-table">
            <thead><tr><th>Reference</th><th>Customer</th><th>Type</th><th>Status</th><th>Received</th></tr></thead>
            <tbody>{latest.data.map((lead) => (
              <tr key={lead.id}><td>{lead.reference_code}</td><td>{lead.full_name}</td><td>{lead.enquiry_type}</td><td><span className={\`admin-status status-\${lead.status}\`}>{lead.status.replaceAll("_", " ")}</span></td><td>{formatDate(lead.created_at)}</td></tr>
            ))}</tbody>
          </table></div>
        ) : <p className="admin-empty">No enquiries have been received yet. New website and assistant enquiries will appear here.</p>}
      </section>
      <p className="admin-preview-note">Customer details are visible only to authorised staff. Do not export or share them outside Deurali’s approved process.</p>
    </div>
  );
}
