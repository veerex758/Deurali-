import { LeadListPage } from "../lead-list";

export default function FlightLeadsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <LeadListPage title="Flight enquiries" description="Routes, dates and passenger requests submitted to Deurali." enquiryType="flight" searchParams={searchParams}/>;
}
