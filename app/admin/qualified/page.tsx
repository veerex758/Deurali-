import { LeadListPage } from "../lead-list";

export default function QualifiedLeadsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <LeadListPage title="Qualified leads" description="High-intent enquiries with a qualification score of 65 or above." qualifiedOnly searchParams={searchParams}/>;
}
