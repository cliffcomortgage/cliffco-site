import type { APIRoute } from 'astro';
import { waitUntil } from '@vercel/functions';
import { hubspotContext, contactFields, loanPurpose, nonEmpty } from '../../../lib/hubspot-fields';
import { resolveLoanOfficer, LO_VIA_LABEL } from '../../../lib/lo-attribution';
import { routeLead, emailRecipients, maskEmail, submitHubSpotForm, setContactOwner, ROUTE_LABEL, type LeadRoute } from '../../../lib/lead-routing';

// Prerender behavior is set per-target in astro.config.mjs (astro:route:setup hook):
// server-rendered on Vercel, prerendered stub on the GitHub Pages preview. A
// `prerender` export here would need to be a literal boolean — Astro can't
// statically analyze an env-var expression and silently falls back to static.

// All recipients must be @cliffcomortgage.com for security
// Catch-all inboxes that already receive the form's built-in notification.
const ALLOWED_DOMAIN = 'cliffcomortgage.com';

// HubSpot is the primary lead destination; SMTP2GO is the fallback if the
// HubSpot submission fails (and the only path that emails the borrower a
// confirmation until a follow-up email is configured on the HubSpot form).
const HUBSPOT_PORTAL_ID = import.meta.env.HUBSPOT_PORTAL_ID ?? '21616430';
const HUBSPOT_FORM_GUID = import.meta.env.HUBSPOT_FORM_GUID ?? '3cf23f62-cce8-4c0f-acd4-fb27d09cc627';

function validateRecipients(raw: string): string[] {
  return raw
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter((e) => e.endsWith(`@${ALLOWED_DOMAIN}`));
}

/**
 * Recipients added server-side by form_source, so an address that shouldn't be published
 * never ships in page source. Homebuyer Advantage employer inquiries route to the
 * partnership contact; whether his details also appear on the page is still open (spec 4.2).
 */
const SERVER_ROUTES: Record<string, string[]> = {
  'homebuyer-advantage-employer': ['rriddle@cliffcomortgage.com'],
};

/**
 * Optional context fields a page can send. Each one that arrives is added as a labelled line
 * to the HubSpot `message` and as a row in the notification email - never as its own HubSpot
 * field, because a field missing from the HubSpot form's definition can make HubSpot reject
 * the whole submission. Mapping them to real properties (utm_source, jobtitle, ...) means
 * adding them as hidden fields on the HubSpot form first.
 */
const EXTRA_FIELDS: { name: string; label: string }[] = [
  { name: 'profession', label: 'Profession' },
  { name: 'employer', label: 'Employer or union' },
  { name: 'job_title', label: 'Title' },
  { name: 'organization', label: 'Organization' },
  { name: 'headcount', label: 'Approx. employees' },
  { name: 'timeline', label: 'Hoping to buy' },
  { name: 'location', label: 'Looking to buy in' },
  { name: 'utm_source', label: 'utm_source' },
  { name: 'utm_medium', label: 'utm_medium' },
  { name: 'utm_campaign', label: 'utm_campaign' },
  { name: 'utm_content', label: 'utm_content' },
  { name: 'landing_url', label: 'Landing URL' },
  { name: 'referrer', label: 'Referrer' },
];

type Extra = { label: string; value: string };

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');


async function submitToHubSpot(lead: {
  firstName: string; lastName: string; email: string; phone: string;
  purpose: string; state: string; notes: string; tcpa: string; smsConsent: string; terms: string;
  formSource: string; recipients: string[];
  hutk: string; pageUri: string; pageName: string; loanOfficer: string; loanOfficerName: string; loVia: string;
  route: LeadRoute;
  extras: Extra[];
}, request: Request): Promise<void> {
  const message = [
    lead.notes,
    lead.state ? `State: ${lead.state}` : '',
    lead.purpose ? `Looking to: ${lead.purpose}` : '',
    ...lead.extras.map((x) => `${x.label}: ${x.value}`),
    lead.loanOfficer ? `Loan officer: ${lead.loanOfficerName} (${lead.loVia})` : 'Loan officer: none (corporate lead)',
    `Routing: ${ROUTE_LABEL[lead.route.method]}`,
  ].filter(Boolean).join('\n');

  const payload = {
    fields: [
      { name: 'email', value: lead.email },
      { name: 'firstname', value: lead.firstName },
      { name: 'lastname', value: lead.lastName },
      // Phone as `mobilephone` too (the form's field) and State/Region: see lib/hubspot-fields.ts
      ...contactFields(lead.phone, lead.state),
      { name: 'message', value: message },
      ...nonEmpty([{ name: 'loan_purpose', value: loanPurpose(lead.purpose) }]),
      { name: 'sms_consent', value: lead.smsConsent ? 'true' : 'false' },
      { name: 'product_interest', value: lead.purpose || 'General Inquiry' },
      // Bare slug, no prefix: the form is already named "Website 2.0 Lead Intake", so the
      // prefix was redundant and forced every HubSpot filter to use "contains" instead of
      // "is equal to". That matters - "contains loan-conventional" also matches
      // loan-conventional-govt, which would silently merge two audiences.
      { name: 'form_source', value: lead.formSource },
      { name: 'loan_officer', value: lead.loanOfficer },
      { name: 'website_page', value: lead.pageUri ? new URL(lead.pageUri).pathname : '' },
      { name: 'corporate_initiatives_name', value: 'corporate_lead_front_deskwebsite' },
      { name: 'notification_route', value: lead.route.to.join(',') },
      // The first routed person on an LO or branch lead, empty on a corporate one.
      { name: 'lead_notification_email', value: lead.route.method === 'corporate' ? '' : lead.route.to[0] },
    ],
    // Adds ipAddress, so leads are located by the visitor rather than Vercel's server.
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

async function sendViaEmail(lead: {
  firstName: string; lastName: string; email: string; phone: string;
  purpose: string; state: string; notes: string; smsConsent: string; terms: string;
  formSource: string; recipients: string[];
  loanOfficer: string; loanOfficerName: string; loVia: string;
  route: LeadRoute;
  extras: Extra[];
}, isFallback: boolean): Promise<void> {
  const fromEmail = import.meta.env.EMAIL_FROM ?? 'websiteleads@cliffcomortgage.com';

  const subject = `New Lead from cliffcomortgage.com: ${lead.firstName} ${lead.lastName}`;

  const html = `
    <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:24px;">
      <h2 style="color:#000000;border-bottom:2px solid #000000;padding-bottom:12px;">
        New Mortgage Inquiry
      </h2>
      <table style="width:100%;border-collapse:collapse;margin-top:16px;">
        <tr><td style="padding:8px 0;color:#5a5d5d;font-size:13px;width:160px;">Name</td>
            <td style="padding:8px 0;font-weight:600;">${lead.firstName} ${lead.lastName}</td></tr>
        <tr style="background:#f9f8fa;"><td style="padding:8px 4px;color:#5a5d5d;font-size:13px;">Email</td>
            <td style="padding:8px 4px;"><a href="mailto:${lead.email}">${lead.email}</a></td></tr>
        <tr><td style="padding:8px 0;color:#5a5d5d;font-size:13px;">Phone</td>
            <td style="padding:8px 0;"><a href="tel:${lead.phone.replace(/\D/g,'')}">${lead.phone}</a></td></tr>
        <tr style="background:#f9f8fa;"><td style="padding:8px 4px;color:#5a5d5d;font-size:13px;">Looking to</td>
            <td style="padding:8px 4px;">${lead.purpose}</td></tr>
        <tr><td style="padding:8px 0;color:#5a5d5d;font-size:13px;">State</td>
            <td style="padding:8px 0;">${lead.state}</td></tr>
        ${lead.notes ? `<tr style="background:#f9f8fa;"><td style="padding:8px 4px;color:#5a5d5d;font-size:13px;vertical-align:top;">Notes</td>
            <td style="padding:8px 4px;">${lead.notes}</td></tr>` : ''}
        ${lead.extras.map((x) => `<tr><td style="padding:8px 0;color:#5a5d5d;font-size:13px;vertical-align:top;">${escapeHtml(x.label)}</td>
            <td style="padding:8px 0;word-break:break-all;">${escapeHtml(x.value)}</td></tr>`).join('')}
        <tr><td style="padding:8px 0;color:#5a5d5d;font-size:13px;">Form source</td>
            <td style="padding:8px 0;font-size:12px;color:#888;">${lead.formSource}</td></tr>
        <tr style="background:#f9f8fa;"><td style="padding:8px 4px;color:#5a5d5d;font-size:13px;vertical-align:top;">Loan officer</td>
            <td style="padding:8px 4px;font-weight:600;">${lead.loanOfficer ? `${escapeHtml(lead.loanOfficerName)}<br><span style="font-size:12px;font-weight:400;color:#5a5d5d;">${escapeHtml(lead.loVia)}</span>` : 'None: corporate lead'}</td></tr>
        <tr style="background:#f9f8fa;"><td style="padding:8px 4px;color:#5a5d5d;font-size:13px;">TCPA consent</td>
            <td style="padding:8px 4px;color:#22c55e;font-weight:600;">✓ Agreed</td></tr>
        <tr><td style="padding:8px 4px;color:#5a5d5d;font-size:13px;">Terms &amp; Privacy</td>
            <td style="padding:8px 4px;font-weight:600;">${lead.terms ? '✓ Agreed' : '—'}</td></tr>
        <tr><td style="padding:8px 4px;color:#5a5d5d;font-size:13px;">Text messages</td>
            <td style="padding:8px 4px;font-weight:600;">${lead.smsConsent ? '✓ Opted in' : 'Not opted in: do not text'}</td></tr>
        ${isFallback ? `<tr><td style="padding:8px 0;color:#c00;font-size:12px;" colspan="2">
            The HubSpot submission failed for this lead. This email is the only record. Check HubSpot before assuming it was recorded.</td></tr>` : ''}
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

export const POST: APIRoute = async ({ request }) => {
  try {
    const data = await request.formData();

    const firstName   = (data.get('first_name')   as string | null)?.trim() ?? '';
    const lastName    = (data.get('last_name')    as string | null)?.trim() ?? '';
    const email       = (data.get('email')        as string | null)?.trim() ?? '';
    const phone       = (data.get('phone')        as string | null)?.trim() ?? '';
    const purpose     = (data.get('purpose')      as string | null)?.trim() ?? '';
    const state       = (data.get('state')        as string | null)?.trim() ?? '';
    const notes       = (data.get('notes')        as string | null)?.trim() ?? '';
    const formTo      = (data.get('form_to')      as string | null)?.trim() ?? '';
    const tcpa        = (data.get('tcpa_consent') as string | null)?.trim() ?? '';
    // Texts need their own opt-in (the optional SMS Consent box); tcpa_consent covers calls and email.
    const smsConsent  = (data.get('sms_consent')  as string | null)?.trim() ?? '';
    const terms       = (data.get('terms_consent') as string | null)?.trim() ?? '';
    const formSource  = (data.get('form_source')  as string | null)?.trim() ?? 'website';
    const honeypot    = (data.get('website')      as string | null)?.trim() ?? '';
    const hutk        = (data.get('hutk')         as string | null)?.trim() ?? '';
    const pageUri     = (data.get('page_uri')     as string | null)?.trim() ?? '';
    const pageName    = (data.get('page_name')    as string | null)?.trim() ?? '';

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

    // Validate required fields. purpose/state are optional here because the
    // shared ContactForm can hide them per page (showPurpose/showState) - the
    // form enforces `required` in the browser wherever they're actually shown.
    if (!firstName || !lastName || !email || !phone || !tcpa) {
      return new Response(
        JSON.stringify({ error: 'Please fill in all required fields.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // The page's form_to (+ any server-side route): used only to tell which LO a team or
    // article page belongs to. Who is emailed is decided by lib/lead-routing.ts.
    const recipients = validateRecipients(formTo);
    for (const r of validateRecipients((SERVER_ROUTES[formSource] ?? []).join(','))) {
      if (!recipients.includes(r)) recipients.push(r);
    }

    // Which LO this lead belongs to (lib/lo-attribution.ts). Their address goes first, so it
    // becomes lead_notification_email; on a corporate page that's the LO whose page the visitor
    // came through (cliffco_lo cookie), who previously never heard about the lead.
    const loCookie = (data.get('lo_cookie') as string | null)?.trim() ?? '';
    const attribution = resolveLoanOfficer({ formSource, cookieSlug: loCookie, recipients });
    const loAddress = attribution ? validateRecipients(attribution.address)[0] : undefined;
    const route = routeLead(attribution, loAddress, formSource);

    // Optional context fields (absent on every form except the ones that send them)
    const extras: Extra[] = EXTRA_FIELDS
      .map(({ name, label }) => ({ label, value: ((data.get(name) as string | null) ?? '').trim().slice(0, 500) }))
      .filter((x) => x.value);

    const lead = {
      firstName, lastName, email, phone, purpose, state, notes, tcpa, smsConsent, terms,
      formSource, recipients, hutk, pageUri, pageName,
      loanOfficer: attribution?.lo.slug ?? '',
      loanOfficerName: attribution?.lo.displayName ?? '',
      loVia: attribution ? LO_VIA_LABEL[attribution.via] : '',
      route,
      extras,
    };

    // Dual delivery:
    //  - HubSpot: CRM record, contact owner and Sivon's notification (form settings)
    //  - SMTP2GO: the routed email (lib/lead-routing.ts): the LO, or cliffcorpteam@;
    //    websiteleads@ is copied only when HubSpot failed.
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

    // Independent ledger of every attempted delivery (searchable in Vercel
    // function logs) - HubSpot has returned 200 and silently discarded
    // submissions before, so success responses alone can't be trusted.
    console.log(JSON.stringify({
      evt: 'lead_submission',
      endpoint: 'contact',
      formSource,
      loSlug: attribution?.lo.slug,
      loVia: attribution?.via,
      route: route.method,
      email: maskEmail(email),
      emailedTo: emailRecipients(route, hubspotOk),
      hubspotOk,
      emailOk,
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
    console.error('Contact form error:', detail);
    return new Response(
      JSON.stringify({ error: 'We couldn\'t send your message right now. Please try again or call us at (800) 834-4040, Mon–Fri 9am–6pm ET.' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
