import { LeadListPage } from "../lead-list";

export default function AllLeadsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <LeadListPage title="All customer leads" description="Every website and AI-assisted enquiry in one place." searchParams={searchParams}/>;
}
