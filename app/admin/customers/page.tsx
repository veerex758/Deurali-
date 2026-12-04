import Link from "next/link";
import { requireStaff } from "@/lib/admin-auth";

export default async function CustomersPage() {
  const { supabase } = await requireStaff();
  const { data, error } = await supabase.from("leads").select("id,full_name,email,phone,enquiry_type,created_at").order("created_at",{ascending:false}).limit(500);
  const customers = new Map<string,{id:string;name:string;email:string;phone:string;count:number;latest:string;types:Set<string>}>();
  for (const row of data ?? []) {
    const key = row.email.toLowerCase();
    const current = customers.get(key);
    if (current) { current.count += 1; current.types.add(row.enquiry_type); }
    else customers.set(key,{id:row.id,name:row.full_name,email:row.email,phone:row.phone,count:1,latest:row.created_at,types:new Set([row.enquiry_type])});
  }
  const entries=[...customers.values()];
  return <div className="admin-content">
    <div className="admin-heading"><div><span className="eyebrow"><i/> CUSTOMER RELATIONSHIPS</span><h1>Customers</h1><p>One contact record per email address, with related enquiries grouped together.</p></div><span className="admin-result-count">{entries.length} customers</span></div>
    <section className="admin-panel">
      {error ? <p className="admin-muted">Customer records could not be loaded.</p> : entries.length ? <div className="admin-table-wrap"><table className="admin-table">
        <thead><tr><th>Customer</th><th>Contact</th><th>Enquiries</th><th>Latest activity</th><th>Details</th></tr></thead>
        <tbody>{entries.map((customer)=><tr key={customer.email}>
          <td><b>{customer.name}</b><small>{[...customer.types].join(" · ")}</small></td>
          <td><a href={"mailto:"+customer.email}>{customer.email}</a><small><a href={"tel:"+customer.phone}>{customer.phone}</a></small></td>
          <td>{customer.count}</td><td>{new Intl.DateTimeFormat("en-GB",{dateStyle:"medium"}).format(new Date(customer.latest))}</td>
          <td><Link className="admin-row-link" href={"/admin/customers/"+customer.id}>Open record ↗</Link></td>
        </tr>)}</tbody>
      </table></div> : <p className="admin-empty">Customer profiles will appear after the first enquiry is received.</p>}
    </section>
    <p className="admin-preview-note">Customer profiles are consolidated from enquiries by email address; a separate customer master record has not been introduced.</p>
  </div>;
}
