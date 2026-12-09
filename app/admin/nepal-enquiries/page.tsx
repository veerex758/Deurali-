import { requireStaff } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export default async function NepalEnquiriesPage() {
  const { supabase } = await requireStaff();
  const { data, error } = await supabase
    .from("nepal_enquiries")
    .select("id,reference_code,enquiry_type,full_name,email,phone,destination,travel_window,travel_start_date,travel_end_date,party_size,interests,message,status,created_at")
    .order("created_at", { ascending: false })
    .limit(200);

  return (
    <div className="admin-content">
      <div className="admin-heading">
        <div><span className="eyebrow"><i /> NEPAL TRAVEL DESK</span><h1>Nepal enquiries</h1><p>Enquiries submitted through the Nepal concept website. These records are kept separate from the UK Deurali lead list.</p></div>
        <span className="admin-result-count">{data?.length ?? 0} shown · newest first</span>
      </div>
      <section className="admin-panel">
        {error ? <p className="admin-muted">Nepal enquiries could not be loaded. Confirm the migration has been applied and the staff role is active.</p> : data?.length ? (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead><tr><th>Reference / date</th><th>Traveller</th><th>Interest</th><th>Trip details</th><th>Message</th><th>Status</th></tr></thead>
              <tbody>{data.map((row) => (
                <tr key={row.id}>
                  <td><b>{row.reference_code}</b><small>{new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" }).format(new Date(row.created_at))}</small></td>
                  <td><b>{row.full_name}</b><small><a href={"mailto:" + row.email}>{row.email}</a></small><small><a href={"tel:" + row.phone}>{row.phone}</a></small></td>
                  <td><span className="admin-type">{row.enquiry_type}</span><small>{row.interests || "—"}</small></td>
                  <td><b>{row.destination || "Destination to discuss"}</b><small>{row.travel_window || "Travel window not supplied"}</small><small>{row.party_size ? row.party_size + " traveller(s)" : "Party size not supplied"}</small></td>
                  <td><span>{row.message || "—"}</span></td>
                  <td><span className={"admin-status status-" + row.status}>{row.status.replaceAll("_", " ")}</span></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        ) : <p className="admin-empty">No Nepal enquiries have been received yet.</p>}
      </section>
      <p className="admin-preview-note">A submitted enquiry is not a confirmed booking. Confirm all services, itinerary details, prices and availability with the traveller and suppliers.</p>
    </div>
  );
}