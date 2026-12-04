import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy notice preview",
  description: "Draft privacy information for the private Deurali Travel concept website."
};

export default function PrivacyPage() {
  return (
    <section className="section">
      <div className="container">
        <div className="privacy-panel">
          <span className="eyebrow"><i /> PRIVATE CONCEPT PREVIEW</span>
          <h1 className="section-title">Privacy notice</h1>
          <div className="preview-alert">
            <strong>Draft for review — not approved for live customer use.</strong>
            <p>This concept is not authorised to collect real customer enquiries. Do not enter genuine personal information in this preview.</p>
          </div>
          <h2>What the proposed form asks for</h2>
          <p>The enquiry interface is designed to request a name, email address, telephone number and travel details relevant to the question. It does not ask for passport numbers, dates of birth or payment-card information.</p>
          <h2>Why those details would be used</h2>
          <p>In a live, approved service, the details would be used to review and respond to the travel enquiry. Any additional use, including marketing, would require a separate and clearly explained choice.</p>
          <h2>Storage and access</h2>
          <p>The proposed technical design stores enquiries in a private database with server-side access controls. This preview does not represent that a production database, staff access policy, retention schedule or email-notification process has been approved or activated.</p>
          <h2>What must be completed before launch</h2>
          <p>Deurali must approve the data controller details, lawful basis, privacy wording, retention period, processors, staff access rules, data-subject request process and any international data transfers. A final notice must be reviewed before real customer data is collected.</p>
          <h2>Contact</h2>
          <p>For this concept preview, please do not submit genuine personal data. The final privacy contact details must be confirmed by Deurali before launch.</p>
        </div>
      </div>
    </section>
  );
}
