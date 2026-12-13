import type { Metadata } from "next";
import EnquiryForm from "@/components/enquiry-form";
export const metadata: Metadata = { title: "Make an enquiry" };
export default async function EnquirePage({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const params = await searchParams;
  const initialType = ["room","event","dining","general"].includes(params.type || "") ? params.type as "room"|"event"|"dining"|"general" : "room";
  return (
    <>
      <section className="page-hero"><div className="site-container"><span className="eyebrow eyebrow-light"><i /> YOUR ENQUIRY BEGINS HERE</span><h1>Tell us what<br /><em>you have in mind.</em></h1><p>Share a few details and the hotel team can respond with the information available for your dates and requirements.</p></div></section>
      <section className="page-content"><div className="site-container form-layout"><div><h2>A personal response starts with a few details.</h2><p>Use this form for room, dining, event or general enquiries. A submission is a request for information only. It does not confirm availability, pricing or a booking.</p><p>For urgent enquiries, call <a href="tel:+2349090001001">+234 909 000 1001</a>.</p></div><EnquiryForm initialType={initialType} /></div></section>
    </>
  );
}