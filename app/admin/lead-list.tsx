import Link from "next/link";
import { requireStaff } from "@/lib/admin-auth";
import { updateLead, createLeadFollowUp } from "./leads/actions";

type LeadSearchParams = Promise<Record<string, string | string[] | undefined>>;
type LeadListProps = {
  title: string;
  description: string;
  enquiryType?: "flight" | "holiday";
  qualifiedOnly?: boolean;
  searchParams?: LeadSearchParams;
};

const statuses = ["new", "qualified", "contacted", "in_progress", "escalated", "closed", "spam"];

export async function LeadListPage({ title, description, enquiryType, qualifiedOnly, searchParams }: LeadListProps) {
  const { supabase, profile, user } = await requireStaff();
  const params = searchParams ? await searchParams : {};
  const rawSearch = typeof params.q === "string" ? params.q : "";
  const search = rawSearch.trim().replace(/[^a-z0-9@+ _-]/gi, " ").slice(0, 80);
  const selectedStatus = typeof params.status === "string" && statuses.includes(params.status) ? params.status : "";
  let query = supabase.from("leads")
    .select("id,reference_code,enquiry_type,full_name,email,phone,origin,destination,departure_date,return_date,holiday_destination,travel_window,qualification_score,status,source,assigned_to,created_at")
    .order("created_at", { ascending: false }).limit(200);
  if (enquiryType) query = query.eq("enquiry_type", enquiryType);
  if (qualifiedOnly) query = query.gte("qualification_score", 65);
  if (selectedStatus) query = query.eq("status", selectedStatus);
  if (search) query = query.or("full_name.ilike.%"+search+"%,email.ilike.%"+search+"%,reference_code.ilike.%"+search+"%");
  const [{ data, error }, membersResult] = await Promise.all([
    query,
    profile.role === "admin"
      ? supabase.from("profiles").select("id,full_name,email").eq("is_active", true).in("role", ["staff", "admin"]).order("full_name")
      : Promise.resolve({ data: [{ id: user.id, full_name: profile.full_name, email: profile.email }], error: null })
  ]);
  const members = membersResult.data ?? [];

  return (
    <div className="admin-content">
      <div className="admin-heading">
        <div><span className="eyebrow"><i /> CUSTOMER RELATIONSHIPS</span><h1>{title}</h1><p>{description}</p></div>
        <span className="admin-result-count">{data?.length ?? 0} shown · newest first</span>
      </div>
      <section className="admin-panel">
        <form className="admin-filters" method="get">
          <label>Search enquiries<input type="search" name="q" defaultValue={rawSearch} placeholder="Name, email or reference" maxLength={80}/></label>
          <label>Status<select name="status" defaultValue={selectedStatus}><option value="">All statuses</option>{statuses.map((status) => <option key={status} value={status}>{status.replaceAll("_"," ")}</option>)}</select></label>
          <button type="submit">Apply filters</button>
          <Link href={enquiryType === "flight" ? "/admin/flights" : enquiryType === "holiday" ? "/admin/holidays" : qualifiedOnly ? "/admin/qualified" : "/admin/leads"}>Clear</Link>
        </form>
        {error ? <p className="admin-muted">Enquiries could not be loaded. Check the staff account and database access.</p> : data?.length ? (
          <div className="admin-table-wrap">
            <table className="admin-table admin-leads-table">
              <thead><tr><th>Reference / date</th><th>Customer</th><th>Enquiry</th><th>Travel details</th><th>Qualification</th><th>Workflow</th><th>Customer record</th></tr></thead>
              <tbody>{data.map((lead) => (
                <tr key={lead.id}>
                  <td><b>{lead.reference_code}</b><small>{new Intl.DateTimeFormat("en-GB",{dateStyle:"medium"}).format(new Date(lead.created_at))}</small></td>
                  <td><b>{lead.full_name}</b><small><a href={"mailto:"+lead.email}>{lead.email}</a></small><small><a href={"tel:"+lead.phone}>{lead.phone}</a></small></td>
                  <td><span className="admin-type">{lead.enquiry_type}</span><small>{lead.source.replaceAll("_"," ")}</small></td>
                  <td>{lead.enquiry_type === "flight" ? <><b>{lead.origin || "Origin pending"} → {lead.destination || "Destination pending"}</b><small>{lead.departure_date || "Date pending"}{lead.return_date ? " · Return "+lead.return_date : ""}</small></> : <><b>{lead.holiday_destination || "Destination to confirm"}</b><small>{lead.travel_window || "Travel dates to confirm"}</small></>}</td>
                  <td><b>{lead.qualification_score}/100</b><small>{lead.qualification_score >= 65 ? "Qualified" : "Needs review"}</small></td>
                  <td>
                    <form action={updateLead} className="admin-inline-form">
                      <input type="hidden" name="id" value={lead.id}/>
                      <select aria-label={"Status for "+lead.reference_code} name="status" defaultValue={lead.status}>
                        {statuses.map((status) => <option key={status} value={status}>{status.replaceAll("_"," ")}</option>)}
                      </select>
                      {profile.role === "admin" ? (
                        <select aria-label={"Assigned staff for "+lead.reference_code} name="assigned_to" defaultValue={lead.assigned_to || ""}>
                          <option value="">Unassigned</option>
                          {members.map((member) => <option key={member.id} value={member.id}>{member.full_name || member.email || "Team member"}</option>)}
                        </select>
                      ) : <input type="hidden" name="assigned_to" value={user.id}/>}
                      <button type="submit">Save</button>
                    </form>
                    <details className="admin-followup-details">
                      <summary>+ Add follow-up</summary>
                      <form action={createLeadFollowUp} className="admin-followup-form">
                        <input type="hidden" name="lead_id" value={lead.id}/>
                        <label>Title<input name="title" defaultValue="Contact customer about enquiry" maxLength={120} required/></label>
                        <label>Notes<textarea name="notes" rows={2} maxLength={2000} placeholder="What should the team do?"/></label>
                        <div className="admin-followup-form-row">
                          <label>Priority<select name="priority" defaultValue="normal"><option>low</option><option>normal</option><option>high</option><option>urgent</option></select></label>
                          <label>Due date<input type="datetime-local" name="due_at"/></label>
                        </div>
                        <button type="submit">Create task</button>
                      </form>
                    </details>
                  </td>
                  <td><Link href={"/admin/customers/"+lead.id} className="admin-row-link">View details ↗</Link></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        ) : <p className="admin-empty">No enquiries match these filters.</p>}
      </section>
      <p className="admin-preview-note">Changing status or assignment creates an activity record. A lead is an enquiry, not a confirmed fare, itinerary or booking.</p>
    </div>
  );
}
