import { requireStaff } from "@/lib/admin-auth";
import { updateFollowUpStatus } from "./actions";

export default async function AdminFollowUpsPage() {
  const { supabase } = await requireStaff();
  const { data, error } = await supabase
    .from("follow_ups")
    .select("id,title,notes,priority,status,due_at,created_at,lead:leads(reference_code,full_name,email,phone)")
    .order("created_at", { ascending: false })
    .limit(100);

  const formatDate = (value: string | null) => value
    ? new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value))
    : "Not scheduled";

  return (
    <div className="admin-content">
      <div className="admin-heading">
        <div><span className="eyebrow"><i /> HUMAN HANDOFFS</span><h1>Follow-ups</h1><p>Questions and enquiries that need attention from the Deurali team.</p></div>
      </div>
      <section className="admin-panel">
        {error ? <p className="admin-muted">Follow-up records could not be loaded. Check your staff role and database access.</p> : data?.length ? (
          <div className="admin-followups">
            {data.map((item) => {
              const lead = Array.isArray(item.lead) ? item.lead[0] : item.lead;
              return (
                <article className="admin-followup" key={item.id}>
                  <div className="admin-followup-top">
                    <div>
                      <span className={\`admin-status status-\${item.status}\`}>{item.status.replaceAll("_", " ")}</span>
                      <span className={\`admin-priority priority-\${item.priority}\`}>{item.priority} priority</span>
                    </div>
                    <small>Created {formatDate(item.created_at)}</small>
                  </div>
                  <h2>{item.title}</h2>
                  <p>{item.notes || "No additional notes were provided."}</p>
                  {lead ? <div className="admin-followup-customer"><b>{lead.full_name}</b><span>{lead.reference_code}</span><a href={\`mailto:\${lead.email}\`}>{lead.email}</a><a href={\`tel:\${lead.phone}\`}>{lead.phone}</a></div> : null}
                  <div className="admin-followup-bottom">
                    <span>Due: {formatDate(item.due_at)}</span>
                    <form action={updateFollowUpStatus}>
                      <input type="hidden" name="id" value={item.id} />
                      <label className="visually-hidden" htmlFor={\`status-\${item.id}\`}>Update follow-up status</label>
                      <select id={\`status-\${item.id}\`} name="status" defaultValue={item.status}>
                        <option value="open">Open</option>
                        <option value="in_progress">In progress</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                      <button type="submit">Save status</button>
                    </form>
                  </div>
                </article>
              );
            })}
          </div>
        ) : <p className="admin-empty">No follow-ups have been created yet. AI assistant escalations will appear here.</p>}
      </section>
      <p className="admin-preview-note">A follow-up means a staff member should review the enquiry. It is not a promise that a reply has been sent or that a booking is confirmed.</p>
    </div>
  );
}
