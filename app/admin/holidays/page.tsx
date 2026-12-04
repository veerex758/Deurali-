import { LeadListPage } from "../lead-list";

export default function HolidayLeadsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <LeadListPage title="Holiday enquiries" description="Destination interests and travel preferences captured by the website and assistant." enquiryType="holiday" searchParams={searchParams}/>;
}
