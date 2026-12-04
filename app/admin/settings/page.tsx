import {requireStaff} from "@/lib/admin-auth";
import {saveBusinessSettings} from "./actions";

export default async function BusinessSettingsPage() {
  const {supabase,profile}=await requireStaff();
  const [{data:settings,error},{data:members}]=await Promise.all([
    supabase.from("business_settings").select("*").eq("singleton",true).maybeSingle(),
    profile.role==="admin"?supabase.from("profiles").select("id,full_name,email").eq("is_active",true).in("role",["staff","admin"]).order("full_name"):Promise.resolve({data:[]})
  ]);
  const admin=profile.role==="admin";
  const resendConfigured=Boolean(process.env.RESEND_API_KEY&&process.env.RESEND_FROM_EMAIL);
  return <div className="admin-content">
    <div className="admin-heading"><div><span className="eyebrow"><i/> OPERATIONS CONTROL</span><h1>Business settings</h1><p>Manage how enquiries are routed and how automated follow-ups run.</p></div></div>
    <section className="admin-settings-status">
      <div><span className="admin-status status-qualified">Database connected</span><p>Settings are stored in the protected Deurali Supabase database.</p></div>
      <div><span className={"admin-status "+(resendConfigured?"status-qualified":"status-escalated")}>{resendConfigured?"Resend configured":"Resend setup pending"}</span><p>{resendConfigured?"Server-side email credentials and sender address are present.":"Add RESEND_API_KEY and RESEND_FROM_EMAIL to the Vercel project environment variables."}</p></div>
    </section>
    <section className="admin-panel admin-settings-panel">
      <div className="admin-panel-heading"><div><span className="eyebrow"><i/> BUSINESS PROFILE</span><h2>Enquiry operations</h2></div><span className="admin-result-count">{admin?"Administrator access":"Read only"}</span></div>
      {error?<p className="admin-muted">The settings record could not be loaded. Contact the project administrator.</p>:settings?<form action={saveBusinessSettings} className="admin-settings-form">
        <label>Business display name<input name="business_name" defaultValue={settings.business_name} maxLength={120} required disabled={!admin}/></label>
        <label>Team notification email<input name="team_notification_email" type="email" defaultValue={settings.team_notification_email||""} placeholder="team@your-domain.com" disabled={!admin}/><small>New flight and holiday enquiries will be routed to this inbox through Resend.</small></label>
        <label>Business timezone<select name="timezone" defaultValue={settings.timezone} disabled={!admin}><option value="Europe/London">Europe/London</option><option value="Africa/Lagos">Africa/Lagos</option><option value="UTC">UTC</option></select><small>Used when staff schedule and review follow-up tasks.</small></label>
        <div className="admin-settings-divider"><span>ROUTING RULES</span></div>
        <label>Flight enquiry owner<select name="flight_assignee_id" defaultValue={settings.flight_assignee_id||""} disabled={!admin}><option value="">Leave in unassigned queue</option>{(members??[]).map(member=><option key={member.id} value={member.id}>{member.full_name||member.email}</option>)}</select></label>
        <label>Holiday enquiry owner<select name="holiday_assignee_id" defaultValue={settings.holiday_assignee_id||""} disabled={!admin}><option value="">Leave in unassigned queue</option>{(members??[]).map(member=><option key={member.id} value={member.id}>{member.full_name||member.email}</option>)}</select></label>
        <div className="admin-settings-divider"><span>AUTOMATION RULES</span></div>
        <label className="admin-toggle"><input type="checkbox" name="auto_acknowledgement_enabled" defaultChecked={settings.auto_acknowledgement_enabled} disabled={!admin}/><span><b>Customer acknowledgement</b><small>Send a receipt email after an enquiry is saved and valid contact consent is recorded.</small></span></label>
        <label className="admin-toggle"><input type="checkbox" name="auto_follow_up_enabled" defaultChecked={settings.auto_follow_up_enabled} disabled={!admin}/><span><b>Automatic holiday follow-up</b><small>Create one staff task for each consented holiday enquiry, without creating a booking or promising a response.</small></span></label>
        <label>Holiday follow-up delay (hours)<input type="number" name="follow_up_delay_hours" min="1" max="720" step="1" defaultValue={settings.follow_up_delay_hours} disabled={!admin}/><small>Default 24 hours. Choose 1–720 hours.</small></label>
        {admin?<button className="button button-dark" type="submit">Save business settings</button>:<p className="admin-muted">Only an administrator can change business settings.</p>}
      </form>:<p className="admin-muted">Business settings have not been initialised.</p>}
    </section>
    <section className="admin-panel admin-resend-help">
      <div className="admin-panel-heading"><div><span className="eyebrow"><i/> EMAIL DELIVERY</span><h2>Resend connection</h2></div></div>
      <p>Keep Resend credentials in Vercel Environment Variables. Do not save the API key in this form, Supabase, GitHub or a public website variable.</p>
      <ul><li><code>RESEND_API_KEY</code> — encrypted Resend API key.</li><li><code>RESEND_FROM_EMAIL</code> — sender address on a domain verified in Resend.</li></ul>
      <p>Delivery attempts appear in Activity history. A saved enquiry remains available even when email delivery is skipped or fails.</p>
    </section>
  </div>;
}
