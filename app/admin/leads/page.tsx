import { requireStaff } from "@/lib/admin-auth";

export default async function AdminLeadsPage() {
  const { supabase } = await requireStaff();
  const { data, error } = await supabase.from("leads")
    .select("id,reference_code,enquiry_type,full_name,email,phone,origin,destination,departure_date,return_date,holiday_destination,travel_window,status,qualification_score,source,created_at")
    .order("created_at", { ascending: false }).limit(100);
  const formatDate = (value: string) => new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" }).format(new Date(value));

  return (
    <div className="admin-content">
      <div className="admin-heading"><div><span className="eyebrow"><i /> CUSTOMER RELATIONSHIPS</span><h1>Enquiries</h1><p>Flight, holiday and general enquiries recorded by the website and assistant.</p></div></div>
      <section className="admin-panel">
        {error ? <p className="admin-muted">Enquiries could not be loaded. Check the database connection and your staff role.</p> : data?.length ? (
          <div className="admin-table-wrap"><table className="admin-table admin-leads-table">
            <thead><tr><th>Reference / date</th><th>Customer</th><th>Enquiry</th><th>Travel details</th><th>Qualification</th><th>Status</th></tr></thead>
            <tbody>{data.map((lead) => (
              <tr key={lead.id}>
                <td><b>{lead.reference_code}</b><small>{formatDate(lead.created_at)}</small></td>
                <td><b>{lead.full_name}</b><small><a href={\`mailto:\${lead.email}\`}>{lead.email}</a></small><small><a href={\`tel:\${lead.phone}\`}>{lead.phone}</a></small></td>
                <td><span className="admin-type">{lead.enquiry_type}</span><small>{lead.source.replaceAll("_", " ")}</small></td>
                <td>{lead.enquiry_type === "flight" ? <><b>{lead.origin} → {lead.destination}</b><small>{lead.departure_date || "Date pending"}{lead.return_date ? \` · Return \${lead.return_date}\` : ""}</small></> : <><b>{lead.holiday_destination || "Destination to confirm"}</b><small>{lead.travel_window || "Travel dates to confirm"}</small></>}</td>
                <td>{lead.qualification_score}/100</td>
                <td><span className={\`admin-status status-\${lead.status}\`}>{lead.status.replaceAll("_", " ")}</span></td>
              </tr>
            ))}</tbody>
          </table></div>
        ) : <p className="admin-empty">No customer enquiries to display yet.</p>}
      </section>
      <p className="admin-preview-note">This dashboard is a staff workspace, not a booking management system. Confirm all fares, availability and arrangements directly with the relevant suppliers and customer.</p>
    </div>
  );
}
