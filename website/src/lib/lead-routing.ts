/**
 * Who gets a website lead's email, and who owns it in HubSpot. Shared by /api/lead and
 * /api/contact. Decided by Sivon 2026-12-11:
 *
 *  - LO lead (lib/lo-attribution.ts found an LO: their bio page, a team page, their article,
 *    the LO picked in the questionnaire, or the LO page the visitor came through):
 *      email   -> that LO only (no websiteleads@ copy; HubSpot notifies Sivon)
 *      owner   -> the LO's HubSpot user (`hubspotOwnerId` in loan-officers.ts), else Sivon
 *  - Branch or state page (BRANCH_ROUTES below): email -> that branch's manager(s);
 *      owner -> the first manager's HubSpot user, else Sivon. Wins over the "visited an LO
 *      page" cookie, but not over a form on an LO's own page or an LO picked in the questionnaire.
 *  - Everything else (/contact/, the questionnaire with no LO, loan pages):
 *      email   -> cliffcorpteam@ only
 *      owner   -> Mario Argenzio
 *  - HubSpot submission failed: the same email also goes to websiteleads@, because then there
 *    is no HubSpot record or notification and that email is the only copy of the lead.
 *
 * Giving an LO HubSpot ownership is one line: add `hubspotOwnerId` to their loan-officers.ts record.
 */
import { loAddress as addressOf, type LoAttribution } from './lo-attribution';
import { LOAN_OFFICERS } from '../data/loan-officers';

export const CORPORATE_INBOX = 'cliffcorpteam@cliffcomortgage.com';
export const BACKUP_INBOX = 'websiteleads@cliffcomortgage.com';
/** Sivon Collinge: owner of LO leads whose LO is not a HubSpot user yet. */
export const OWNER_LO_NOT_IN_HUBSPOT = '86693440';
/** Mario Argenzio: owner of every lead that is not tied to an LO. */
export const OWNER_CORPORATE = '86996983';

/**
 * Branch and state pages -> the branch manager(s) who get their leads, by form_source.
 * Several slugs = everyone is emailed; the first is the HubSpot owner. Sivon, 2026-12-11.
 */
export const BRANCH_ROUTES: Record<string, readonly string[]> = {
  'branch-uniondale': ['mario-argenzio'],
  'location-new-york': ['mario-argenzio'],
  'location-long-island': ['mario-argenzio'],
  'branch-bayshore': ['lisa-zambelli'], // Lisa for now: she is a HubSpot user (Sivon, 2026-12-11)
  'branch-branchburg': ['edward-morais', 'gary-johansen'],
  'location-nj': ['edward-morais', 'gary-johansen'],
  'location-ftlauderdale': ['kyle-arabian'],
  'location-florida': ['kyle-arabian'],
  'branch-buckeye': ['mario-argenzio'],
  'location-az': ['mario-argenzio'],
  'branch-excelsior': ['mitchell-patterson'],
  'location-mn': ['mitchell-patterson'],
};

export type LeadRoute = {
  /** Who the notification email goes to. */
  to: string[];
  /** HubSpot owner id sent as hubspot_owner_id. */
  ownerId: string;
  method: 'lo_owner' | 'lo_not_in_hubspot' | 'branch' | 'corporate';
};

export const ROUTE_LABEL: Record<LeadRoute['method'], string> = {
  lo_owner: 'LO lead, owner is the LO',
  lo_not_in_hubspot: 'LO lead, LO not in HubSpot yet (owner Sivon Collinge)',
  branch: 'Branch lead, sent to the branch manager',
  corporate: 'Corporate lead (owner Mario Argenzio)',
};

const OWN_CHOICE = new Set(['lo-page', 'selected']);

/** `loAddress` is the LO's validated @cliffcomortgage.com address, if they have one. */
export function routeLead(attribution: LoAttribution, loAddress: string | undefined, formSource = ''): LeadRoute {
  const managers = (BRANCH_ROUTES[formSource] ?? [])
    .map((slug) => LOAN_OFFICERS.find((l) => l.slug === slug))
    .filter((lo) => lo && addressOf(lo).endsWith('@cliffcomortgage.com'));
  if (managers.length && !(attribution && OWN_CHOICE.has(attribution.via))) {
    return {
      to: managers.map((lo) => addressOf(lo!)),
      ownerId: managers[0]!.hubspotOwnerId ?? OWNER_LO_NOT_IN_HUBSPOT,
      method: 'branch',
    };
  }
  if (attribution && loAddress) {
    const owner = attribution.lo.hubspotOwnerId;
    return owner
      ? { to: [loAddress], ownerId: owner, method: 'lo_owner' }
      : { to: [loAddress], ownerId: OWNER_LO_NOT_IN_HUBSPOT, method: 'lo_not_in_hubspot' };
  }
  return { to: [CORPORATE_INBOX], ownerId: OWNER_CORPORATE, method: 'corporate' };
}

/** Recipients for the notification email: the route, plus the backup inbox if HubSpot failed. */
export function emailRecipients(route: LeadRoute, hubspotOk: boolean): string[] {
  return hubspotOk || route.to.includes(BACKUP_INBOX) ? route.to : [...route.to, BACKUP_INBOX];
}

/** j***@gmail.com - server logs never carry a full email address. */
export function maskEmail(email: string): string {
  const [user, domain] = email.split('@');
  return domain ? `${(user ?? '').slice(0, 1)}***@${domain}` : '***';
}

/** Submit to the HubSpot form. Throws on failure; the message never carries field values. */
export async function submitHubSpotForm(
  url: string,
  payload: { fields: { name: string; value: string }[]; context: unknown },
): Promise<void> {
  const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
  if (!res.ok) throw new Error(`HubSpot submission failed: ${res.status}`);
}

/**
 * Set the HubSpot contact owner, through the CRM API with a HubSpot Service Key
 * (HUBSPOT_SERVICE_KEY on Vercel; scopes crm.objects.contacts.read + write). HubSpot's form
 * editor cannot carry Contact owner, so the form submission can't do it.
 *
 * Runs AFTER the form submission, so the form creates the contact and its original source
 * stays the website (a contact created through the API first would read "Offline sources").
 * The form is processed a few seconds later, so the contact is looked up a few times.
 * A contact that already has an owner keeps it: a past client of one LO isn't moved to
 * another because they filled in a different form.
 * Never throws: an owner failure must not cost the lead. Returns what happened, for the log.
 */
export async function setContactOwner(email: string, ownerId: string, key: string | undefined = import.meta.env.HUBSPOT_SERVICE_KEY): Promise<'set' | 'kept' | 'skipped' | 'not_found' | 'failed'> {
  if (!key || !email || !ownerId) return 'skipped';
  const headers = { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' };
  const base = 'https://api.hubapi.com/crm/v3/objects/contacts';
  const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
  try {
    // 8s in all: inside the shortest Vercel function limit (10s).
    for (const delay of [1500, 2500, 4000]) {
      await wait(delay);
      const got = await fetch(`${base}/${encodeURIComponent(email)}?idProperty=email&properties=hubspot_owner_id`, { headers });
      if (got.status === 404) continue;
      if (!got.ok) throw new Error(`lookup ${got.status}`);
      const contact = await got.json();
      if (contact?.properties?.hubspot_owner_id) return 'kept';
      const upd = await fetch(`${base}/${contact.id}`, {
        method: 'PATCH', headers, body: JSON.stringify({ properties: { hubspot_owner_id: ownerId } }),
      });
      if (!upd.ok) throw new Error(`update ${upd.status}`);
      return 'set';
    }
    return 'not_found';
  } catch (err) {
    console.error('HubSpot owner not set:', String(err));
    return 'failed';
  }
}
