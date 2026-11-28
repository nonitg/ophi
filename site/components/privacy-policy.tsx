import { copy } from "@/lib/copy";

const mail = copy.contactEmail;

const h2 = "mt-12 text-[22px] leading-[1.25] tracking-[-.4px]";
const p = "mt-3 text-[14px] leading-[1.75] text-muted";
const link = "text-ink underline decoration-pill-line underline-offset-4 hover:decoration-ink";
const num = "mr-2 font-medium text-ink";

export function PrivacyPolicy() {
  return (
    <section aria-labelledby="clinic-detail">
      <h2 id="clinic-detail" className="mt-12 text-[28px] leading-tight">Detail for clinics</h2>

      <h2 className={h2}>1. Scope and Definitions</h2>
      <p className={p}><span className={num}>1.1</span>This Policy describes how Ophi (“<strong className="font-medium text-ink">Ophi</strong>”, “<strong className="font-medium text-ink">we</strong>” or “<strong className="font-medium text-ink">us</strong>”) handles information in connection with (a) the telephone call service it provides to dental clinics (the “<strong className="font-medium text-ink">Call Service</strong>”) and (b) the website at ophi.app (the “<strong className="font-medium text-ink">Website</strong>”). Ophi is operated by its founders.</p>
      <p className={p}><span className={num}>1.2</span>“<strong className="font-medium text-ink">Clinic</strong>” means a dental clinic that uses or is evaluating the Call Service. “<strong className="font-medium text-ink">Patient Information</strong>” means information about an identifiable individual that is handled through the Call Service, including information about the individual’s health or care. “<strong className="font-medium text-ink">Clinic Records</strong>” means the records held in the Clinic’s practice management system.</p>
      <p className={p}><span className={num}>1.3</span>Sections 2 to 9 apply to the Call Service. The public notice above covers the Website and contacts.</p>

      <h2 className={h2}>2. Roles of Ophi and the Clinic</h2>
      <p className={p}><span className={num}>2.1</span>The Clinic is the health information custodian in Ontario and generally determines how patient information is used. Ophi would process it on the Clinic’s instructions as its agent. Privacy obligations can apply even to temporary processing. The Clinic must establish the applicable lawful basis and conditions for processing health data before use.</p>
      <p className={p}><span className={num}>2.2</span>Ophi does not sell Patient Information, does not use it for advertising and does not combine it with the information of any other Clinic.</p>
      <p className={p}><span className={num}>2.3</span>As at the date of this Policy, Ophi has not entered into a signed pilot agreement with any Clinic. A Clinic wishing to arrange a walkthrough using a fictional patient, or to discuss written terms, may <a className={link} href={`mailto:${mail}?subject=Clinic%20pilot%20privacy%20review`}>contact Ophi</a>.</p>

      <h2 className={h2}>3. Operation of the Call Service</h2>
      <p className={p}><span className={num}>3.1</span><strong className="font-medium text-ink">Disclosure to callers.</strong> Calls open with an introduction identifying Ophi as the office’s AI assistant. Callers can request staff; transfer depends on a configured staff line, and Ophi may take a message if no line is available. Speech processing may already have begun, so requesting staff is not an opt-out from processing. Ophi handles scheduling and refers clinical questions to the Clinic’s team.</p>
      <p className={p}><span className={num}>3.2</span><strong className="font-medium text-ink">Matching and approval.</strong> Ophi checks a caller’s name and date of birth against records, and on telephone calls that the calling number matches the one on file, before sharing appointment details. This is not robust proof of identity or authority, because a calling number can be falsified. Ophi looks up available times and submits a request to Clinic staff. A call does not, of itself, alter the schedule: a member of Clinic staff must approve a request before Ophi writes to the Clinic’s practice management system. Staff may decline a request without any change to the patient’s record.</p>
      <p className={p}><span className={num}>3.3</span><strong className="font-medium text-ink">Scope of access to Clinic Records.</strong> For booking purposes Ophi uses identifying details, upcoming appointments, provider schedules and visit types. A new-patient request may also include contact and insurance details. Ophi’s access to the Clinic Records is limited to reading and writing patient and appointment data.</p>
      <p className={p}><span className={num}>3.4</span><strong className="font-medium text-ink">Permitted changes.</strong> The changes Ophi can make depend on the Clinic’s practice management software. Writes are rolled back by default until the Clinic enables them. The account a Clinic connects may carry broader permissions than the actions Ophi offers. A Clinic should review that account’s permissions, and a test booking, before enabling writes.</p>

      <h2 className={h2}>4. Information Held by Ophi and Retention</h2>
      <p className={p}><span className={num}>4.1</span><strong className="font-medium text-ink">Pending requests.</strong> While Clinic staff review a request, the call server holds Patient Information in memory. A pending booking may include a name, date of birth, the requested visit and contact details. A callback request may include a name, a telephone number and the caller’s message, including any health information the caller volunteers.</p>
      <p className={p}><span className={num}>4.2</span><strong className="font-medium text-ink">Retention periods.</strong> By default, a request that has not been actioned expires after 24 hours. The server removes a request approximately one hour after it is approved, rejected or expired. These periods apply to the call server’s memory only. Approved changes remain in the Clinic Records.</p>
      <p className={p}><span className={num}>4.3</span><strong className="font-medium text-ink">Calls and recordings.</strong> A development diagnostic setting can save audio, transcripts and detailed logs. A real caller may disclose personal information even when a demo uses fictional records. Confirm the deployed setting and deletion arrangements before patient calls.</p>
      <p className={p}><span className={num}>4.4</span><strong className="font-medium text-ink">Access.</strong> Pending requests are visible to persons holding access to the Clinic’s dashboard. Ophi operators with access to the call server can also reach them.</p>

      <h2 className={h2}>5. Service Providers and Cross-Border Processing</h2>
      <p className={p}><span className={num}>5.1</span>Patient records are stored in Canada, in the Clinic’s practice management system. Call information is processed outside Canada, but is not stored there.</p>
      <p className={p}><span className={num}>5.2</span>Outside service providers process call information so that calls can be answered. Information handled abroad may be accessible to foreign authorities under their laws.</p>
      <p className={p}><span className={num}>5.3</span>Patient Information is not stored outside Canada.</p>

      <h2 className={h2}>6. Security Safeguards</h2>
      <p className={p}><span className={num}>6.1</span>Connections to the Clinic dashboard are encrypted in transit.</p>
      <p className={p}><span className={num}>6.2</span>The current dashboard uses a shared password. An action taken in the dashboard therefore does not identify the individual staff member who took it. Ophi plans to introduce individual user accounts and an access log that a Clinic can inspect. Until that is released, the Clinic and Ophi should agree, before the Clinic connects its records, on access to Patient Information and on the retention of access logs.</p>
      <p className={p}><span className={num}>6.3</span>Before a live pilot, a Clinic should establish who signs on behalf of Ophi, who handles urgent incidents, which persons may access patient requests for support purposes, and what record of that access the Clinic may inspect.</p>

      <p className={p}><span className={num}>6.4</span><strong className="font-medium text-ink">Independent assurance.</strong> Ophi has not been the subject of a SOC 2 examination or any other independent security attestation. Ophi has assessed its controls against the AICPA Trust Service Criteria for Security and has identified gaps, which it is addressing. A Clinic may request a summary of that assessment.</p>

      <h2 className={h2}>7. Termination of a Pilot</h2>
      <p className={p}><span className={num}>7.1</span>To end a pilot, the Clinic’s telephone administrator should restore the Clinic’s usual call routing and test an incoming call. The Clinic’s practice software administrator should revoke Ophi’s connection. Revoking the connection to the Clinic Records does not redirect the telephone line.</p>
      <p className={p}><span className={num}>7.2</span>Outstanding callbacks should be reviewed with Clinic staff before the call server is shut down, because a restart clears its in-memory queue. A Clinic should confirm with Ophi which provider logs, emails and Clinic Records remain, and when each can be deleted.</p>

      <h2 className={h2}>8. Incident Notification</h2>
      <p className={p}><span className={num}>8.1</span>If Ophi learns of a security incident or suspected unauthorized access affecting Patient Information, a live call or the Clinic’s connection, Ophi will notify the Clinic’s designated contact without undue delay and in any event within 72 hours of learning of it. The notice will state what is known, the steps taken to contain the incident and when a further update can be expected. This notice to the Clinic is separate from any reporting obligations the Clinic may have as custodian.</p>
      <p className={p}><span className={num}>8.2</span>Ophi will investigate the Call Service and involve the affected provider. The Clinic is responsible for coordinating the response for its patients and may involve its practice software vendor where that system is affected. A Clinic may report a concern, including one first noticed in its appointment book, by <a className={link} href={`mailto:${mail}?subject=Clinic%20privacy%20incident`}>emailing Ophi</a> with its name and a callback number. Patient details should not be included in the email. Patients seeking access to their records should contact their Clinic.</p>

      <h2 className={h2}>9. Individuals’ Rights in Respect of Patient Information</h2>
      <p className={p}><span className={num}>9.1</span>For patient information, contact your Clinic as custodian; Ophi would assist the Clinic with information it processes on its behalf. Depending on applicable law, you may request access, correction or deletion, and withdraw consent where consent is relied on. Rights may be subject to conditions or exceptions.</p>

      <h2 className={h2}>10. Amendments</h2>
      <p className={p}><span className={num}>10.1</span>We may amend this Policy from time to time. Each amendment will be reflected in the “Last updated” date above. Where an amendment affects how we handle information a person has already provided to us, we will notify that person by email before the amendment takes effect.</p>

    </section>
  );
}
