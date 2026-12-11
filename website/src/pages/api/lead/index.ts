import type { APIRoute } from 'astro';
import { waitUntil } from '@vercel/functions';
import { hubspotContext, contactFields, loanPurpose, propertyType, fundsUse, nonEmpty } from '../../../lib/hubspot-fields';
import { resolveLoanOfficer, LO_VIA_LABEL } from '../../../lib/lo-attribution';
import { routeLead, emailRecipients, maskEmail, submitHubSpotForm, setContactOwner, ROUTE_LABEL, type LeadRoute } from '../../../lib/lead-routing';

// Prerender behavior is set per-target in astro.config.mjs (astro:route:setup hook).

const ALLOWED_DOMAIN = 'cliffcomortgage.com';

// HubSpot is the primary lead destination; SMTP2GO is the routed
// notification channel (and the fallback record if HubSpot fails).
const HUBSPOT_PORTAL_ID = import.meta.env.HUBSPOT_PORTAL_ID ?? '21616430';
const HUBSPOT_FORM_GUID = import.meta.env.HUBSPOT_FORM_GUID ?? '3cf23f62-cce8-4c0f-acd4-fb27d09cc627';

function validateRecipients(raw: string): string[] {
  return raw
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter((e) => e.endsWith(`@${ALLOWED_DOMAIN}`));
}

function row(label: string, value: string, shade = false): string {
  const bg = shade ? 'background:#f9f8fa;' : '';
  return `<tr style="${bg}"><td style="padding:8px 4px;color:#5a5d5d;font-size:13px;width:160px;">${label}</td><td style="padding:8px 4px;font-weight:500;">${value}</td></tr>`;
}

type Lead = {
  name: string; email: string; phone: string;
  state: string; program: string; message: string; notes: string;
  situation: string; incomeType: string; purpose: string;
  creditRange: string; priceRange: string;
  tcpa: string; smsConsent: string; terms: string;
  formSource: string; recipients: string[];
  pageUri: string; loanOfficer: string; loanOfficerName: string; loVia: string;
  route: LeadRoute;
  hutk: string; pageName: string; propertyType: string; cashPurpose: string;
};



async function submitToHubSpot(lead: Lead, request: Request): Promise<void> {
  // The qualifier already sends every answer in its own words as `notes`, so a structured
  // line is only added when that answer isn't already in the text (it used to repeat four).
  const base = lead.message || lead.notes;
  const extra = (label: string, value: string) => (value && !base.includes(value) ? `${label}: ${value}` : '');
  const detailLines = [
    base,
    lead.state ? `State: ${lead.state}` : '',
    extra('Situation', lead.situation),
    extra('Income type', lead.incomeType),
    extra('Purpose', lead.purpose),
    extra('Credit range', lead.creditRange),
    extra('Price range', lead.priceRange),
    lead.program ? `Interested in: ${lead.program}` : '',
    lead.loanOfficer ? `Loan officer: ${lead.loanOfficerName} (${lead.loVia})` : 'Loan officer: none (corporate lead)',
    `Routing: ${ROUTE_LABEL[lead.route.method]}`,
  ].filter(Boolean).join('\n');

  const nameParts = lead.name.split(/\s+/);
  const firstName = nameParts.slice(0, 1).join(' ');
  const lastName  = nameParts.slice(1).join(' ');

  const payload = {
    fields: [
      { name: 'email', value: lead.email },
      { name: 'firstname', value: firstName },
      { name: 'lastname', value: lastName },
      // Phone as `mobilephone` too (the form's field) and State/Region: see lib/hubspot-fields.ts
      ...contactFields(lead.phone, lead.state),
      { name: 'message', value: detailLines },
      // Structured answers to their own properties, only where they map onto the option list
      ...nonEmpty([
        { name: 'loan_purpose', value: loanPurpose(lead.formSource.replace(/^qualifier-/, ''), lead.purpose) },
        { name: 'property_type', value: propertyType(lead.propertyType) },
        { name: 'what_would_you_use_the_funds_for', value: fundsUse(lead.cashPurpose) },
      ]),
      { name: 'sms_consent', value: lead.smsConsent ? 'true' : 'false' },
      { name: 'product_interest', value: lead.program || lead.purpose || 'Pre-Qualification' },
      // Bare slug, no prefix: the form is already named "Website 2.0 Lead Intake", so the
      // prefix was redundant and forced every HubSpot filter to use "contains" instead of
      // "is equal to". That matters - "contains loan-conventional" also matches
      // loan-conventional-govt, which would silently merge two audiences.
      { name: 'form_source', value: lead.formSource },
      { name: 'website_page', value: lead.pageUri ? new URL(lead.pageUri).pathname : '' },
      { name: 'corporate_initiatives_name', value: 'corporate_lead_front_deskwebsite' },
      { name: 'notification_route', value: lead.route.to.join(',') },
      // Empty for corporate leads, so a workflow can split LO-attributed from house leads.
      { name: 'loan_officer', value: lead.loanOfficer },
      // The first routed person on an LO or branch lead, empty on a corporate one.
      { name: 'lead_notification_email', value: lead.route.method === 'corporate' ? '' : lead.route.to[0] },
    ],
    // hutk links the visitor's HubSpot cookie (source attribution); ipAddress locates the
    // lead by the visitor rather than Vercel's server. Their absence was HubSpot's two warnings.
    context: hubspotContext(request, { hutk: lead.hutk, pageUri: lead.pageUri, pageName: lead.pageName }),
  };

  await submitHubSpotForm(
    `https://api.hsforms.com/submissions/v3/integration/submit/${HUBSPOT_PORTAL_ID}/${HUBSPOT_FORM_GUID}`,
    payload,
  );
}

// SMTP2GO delivery. One HTTP call, no SDK. Throws unless the API confirms
// every recipient was accepted, so callers can treat success as delivered-to-relay.
async function smtp2goSend(msg: {
  to: string[]; from: string; fromName: string;
  replyTo?: string; subject: string; html: string;
}): Promise<void> {
  const apiKey = import.meta.env.SMTP2GO_API_KEY;
  if (!apiKey) throw new Error('SMTP2GO_API_KEY not set');
  const res = await fetch('https://api.smtp2go.com/v3/email/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Smtp2go-Api-Key': apiKey },
    body: JSON.stringify({
      sender: `${msg.fromName} <${msg.from}>`,
      to: msg.to,
      subject: msg.subject,
      html_body: msg.html,
      ...(msg.replyTo ? { custom_headers: [{ header: 'Reply-To', value: msg.replyTo }] } : {}),
    }),
  });
  const body = await res.json().catch(() => null);
  if (!res.ok || (body?.data?.failed ?? 0) > 0 || (body?.data?.succeeded ?? 0) < 1) {
    // Counts only: the API body can echo recipient addresses, which must not reach the logs.
    throw new Error(`SMTP2GO send failed: ${res.status} (succeeded ${body?.data?.succeeded ?? 0}, failed ${body?.data?.failed ?? 0})`);
  }
}

async function sendViaEmail(lead: Lead, isFallback: boolean): Promise<void> {
  const fromEmail = import.meta.env.EMAIL_FROM ?? 'websiteleads@cliffcomortgage.com';

  const subject = `New Lead from cliffcomortgage.com: ${lead.name}`;

  const rows = [
    row('Name',        lead.name),
    row('Email',       `<a href="mailto:${lead.email}">${lead.email}</a>`, true),
    row('Phone',       lead.phone ? `<a href="tel:${lead.phone.replace(/\D/g,'')}">${lead.phone}</a>` : '—'),
    ...(lead.state       ? [row('State',         lead.state,       true)] : []),
    ...(lead.situation   ? [row('Situation',     lead.situation       )] : []),
    ...(lead.incomeType  ? [row('Income type',   lead.incomeType,  true)] : []),
    ...(lead.purpose     ? [row('Purpose',       lead.purpose         )] : []),
    ...(lead.creditRange ? [row('Credit range',  lead.creditRange, true)] : []),
    ...(lead.priceRange  ? [row('Price range',   lead.priceRange      )] : []),
    ...(lead.program     ? [row('Interested in', lead.program,     true)] : []),
    ...((lead.message || lead.notes) ? [row('Message', lead.message || lead.notes, true)] : []),
    row('Form source',   lead.formSource),
    row('Loan officer',  lead.loanOfficer ? `${lead.loanOfficerName}<br><span style="font-size:12px;color:#5a5d5d;">${lead.loVia}</span>` : 'None: corporate lead', true),
    row('TCPA consent',  lead.tcpa    ? '✓ Agreed' : '—',    true),
    row('Terms & Privacy', lead.terms ? '✓ Agreed' : '—'),
    row('Text messages', lead.smsConsent ? '✓ Opted in' : 'Not opted in: do not text'),
    ...(isFallback ? [row('⚠ HubSpot', 'Submission failed. This email is the only record of this lead.', true)] : []),
  ].join('');

  const html = `
    <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:24px;">
      <h2 style="color:#000000;border-bottom:2px solid #000000;padding-bottom:12px;">
        New Mortgage Inquiry
      </h2>
      <table style="width:100%;border-collapse:collapse;margin-top:16px;">
        ${rows}
      </table>
      <p style="margin-top:24px;font-size:11px;color:#aaa;">
        Sent from cliffcomortgage.com · ${new Date().toLocaleString('en-US', { timeZone: 'America/New_York' })} ET
      </p>
    </div>
  `;

  await smtp2goSend({
    to: emailRecipients(lead.route, !isFallback),
    from: fromEmail,
    fromName: 'Cliffco Website',
    replyTo: lead.email,
    subject,
    html,
  });
}

// Confirmation to the borrower. Sent from a no-reply address (CONFIRM_FROM) rather than
// websiteleads@, so bounces and auto-replies stop landing in that inbox (Sivon, 2026-12-11).
// Its own send: a failure here never marks the lead itself as undelivered.
async function sendConfirmation(lead: Lead): Promise<void> {
  const fromEmail = import.meta.env.CONFIRM_FROM ?? 'noreply@cliffcomortgage.com';
  const confirmHtml = `
    <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:24px;">
      <div style="border-top:4px solid #000000;padding-top:20px;">
        <h2 style="color:#000000;margin-top:0;">We received your message.</h2>
        <p style="color:#444;line-height:1.6;">
          Hi ${lead.name}, thanks for reaching out to Cliffco. A loan officer will review your
          inquiry and follow up within <strong>1 business day</strong>.
        </p>
        <p style="color:#444;line-height:1.6;">
          If you'd like to speak with someone sooner, call us at
          <a href="tel:+18008344040" style="color:#000000;font-weight:600;">(800) 834-4040</a>
          Mon–Fri 9am–6pm ET.
        </p>
        <hr style="border:none;border-top:1px solid #eee;margin:24px 0;" />
        <p style="font-size:12px;color:#aaa;margin:0;">
          Cliffco Mortgage Bankers · NMLS #65328 ·
          <a href="https://cliffcomortgage.com" style="color:#aaa;">cliffcomortgage.com</a>
        </p>
      </div>
    </div>
  `;

  await smtp2goSend({
    to: [lead.email],
    from: fromEmail,
    fromName: 'Cliffco Mortgage',
    subject: 'We received your message: a Cliffco loan officer will be in touch',
    html: confirmHtml,
  });
}

export const POST: APIRoute = async ({ request }) => {
  try {
    const data = await request.formData();

    const name        = (data.get('name')         as string | null)?.trim() ?? '';
    const email       = (data.get('email')        as string | null)?.trim() ?? '';
    const phone       = (data.get('phone')        as string | null)?.trim() ?? '';
    const formTo      = (data.get('form_to')      as string | null)?.trim() ?? '';
    const formSource  = (data.get('form_source')  as string | null)?.trim() ?? 'website';
    const honeypot    = (data.get('website')      as string | null)?.trim() ?? '';

    // Silently discard bot submissions
    if (honeypot) {
      return new Response(JSON.stringify({ success: true }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }

    // Reject submissions faster than a human can fill the form (bots submit in ms)
    const loadedStr = (data.get('_loaded') as string | null)?.trim() ?? '';
    const elapsed   = loadedStr ? Date.now() - parseInt(loadedStr, 10) : 0;
    if (!loadedStr || elapsed < 3000) {
      return new Response(JSON.stringify({ success: true }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }

    // Optional fields
    const state       = (data.get('state')        as string | null)?.trim() ?? '';
    const program     = (data.get('program')      as string | null)?.trim() ?? '';
    const message     = (data.get('message')      as string | null)?.trim() ?? '';
    const notes       = (data.get('notes')        as string | null)?.trim() ?? '';
    const situation   = (data.get('situation')    as string | null)?.trim() ?? '';
    const incomeType  = (data.get('income_type')  as string | null)?.trim() ?? '';
    const purpose     = (data.get('purpose')      as string | null)?.trim() ?? '';
    const creditRange = (data.get('credit_range') as string | null)?.trim() ?? '';
    const priceRange  = (data.get('price_range')  as string | null)?.trim() ?? '';
    const tcpa        = (data.get('tcpa_consent') as string | null)?.trim() ?? '';
    const smsConsent  = (data.get('sms_consent')  as string | null)?.trim() ?? '';
    const terms       = (data.get('terms_consent') as string | null)?.trim() ?? '';
    const hutk        = (data.get('hutk')         as string | null)?.trim() ?? '';
    const pageUriIn   = (data.get('page_uri')     as string | null)?.trim() ?? '';
    const pageName    = (data.get('page_name')    as string | null)?.trim() ?? '';
    const propType    = (data.get('property_type') as string | null)?.trim() ?? '';
    const cashPurpose = (data.get('cash_purpose') as string | null)?.trim() ?? '';

    if (!name || !email) {
      return new Response(
        JSON.stringify({ error: 'Please fill in all required fields.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // The page's form_to: used only to tell which LO a team or article page belongs to.
    // Who is emailed is decided by lib/lead-routing.ts, not by the page.
    const recipients = validateRecipients(formTo);

    // Which LO this lead belongs to (see lib/lo-attribution.ts): their own page, the one the
    // borrower picked in the qualifier, the LO the page routes to, or the LO whose page the
    // visitor came through (cliffco_lo cookie). The LO's address is resolved server-side so it
    // never ships in page source, and goes first so it becomes lead_notification_email.
    const loSlug = (data.get('lo_slug') as string | null)?.trim() ?? '';
    const loCookie = (data.get('lo_cookie') as string | null)?.trim() ?? '';
    const attribution = resolveLoanOfficer({ formSource, selectedSlug: loSlug, cookieSlug: loCookie, recipients });
    const loAddress = attribution ? validateRecipients(attribution.address)[0] : undefined;
    const route = routeLead(attribution, loAddress, formSource);

    const lead: Lead = {
      name, email, phone, state, program, message, notes, situation,
      incomeType, purpose, creditRange, priceRange, tcpa, smsConsent, terms,
      formSource, recipients,
      pageUri: pageUriIn || (request.headers.get('referer') ?? ''),
      loanOfficer: attribution?.lo.slug ?? '',
      loanOfficerName: attribution?.lo.displayName ?? '',
      loVia: attribution ? LO_VIA_LABEL[attribution.via] : '',
      route,
      hutk, pageName, propertyType: propType, cashPurpose,
    };

    // Dual delivery: HubSpot for the CRM record, owner and Sivon's notification;
    // SMTP2GO for the routed email (lib/lead-routing.ts) + borrower confirmation.
    // Success requires at least one channel to deliver.
    let hubspotOk = false;
    try {
      await submitToHubSpot(lead, request);
      hubspotOk = true;
    } catch (hsErr) {
      console.error('HubSpot submission failed:', String(hsErr));
    }

    let emailOk = false;
    try {
      await sendViaEmail(lead, !hubspotOk);
      emailOk = true;
    } catch (sgErr) {
      console.error('Email send failed:', String(sgErr));
    }

    let confirmOk = false;
    try {
      await sendConfirmation(lead);
      confirmOk = true;
    } catch (cErr) {
      console.error('Borrower confirmation failed:', String(cErr));
    }

    // Independent ledger of every attempted delivery (searchable in Vercel
    // function logs) - HubSpot has returned 200 and silently discarded
    // submissions before, so success responses alone can't be trusted.
    console.log(JSON.stringify({
      evt: 'lead_submission',
      endpoint: 'lead',
      formSource,
      loSlug: attribution?.lo.slug,
      loVia: attribution?.via,
      route: route.method,
      email: maskEmail(email),
      emailedTo: emailRecipients(route, hubspotOk),
      hubspotOk,
      emailOk,
      confirmOk,
    }));

    // Contact owner (lib/lead-routing.ts), after the visitor has their answer: HubSpot needs a
    // few seconds to create the contact from the form. waitUntil keeps the function alive for it.
    if (hubspotOk) {
      waitUntil(setContactOwner(email, route.ownerId).then((owner) =>
        console.log(JSON.stringify({ evt: 'lead_owner', formSource, route: route.method, ownerId: route.ownerId, owner }))));
    }

    if (!hubspotOk && !emailOk) {
      return new Response(
        JSON.stringify({ error: 'We couldn\'t send your message right now. Please try again or call us at (800) 834-4040, Mon–Fri 9am–6pm ET.' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ success: true }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );

  } catch (err: any) {
    const detail = err?.response?.body ? JSON.stringify(err.response.body) : String(err);
    console.error('Lead form error:', detail);
    return new Response(
      JSON.stringify({ error: 'We couldn\'t send your message right now. Please try again or call us at (800) 834-4040, Mon–Fri 9am–6pm ET.' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
