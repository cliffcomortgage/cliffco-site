/**
 * Who gets a website lead's email, and who owns it in HubSpot. Shared by /api/lead and
 * /api/contact. Decided by Sivon 2026-12-11:
 *
 *  - LO lead (lib/lo-attribution.ts found an LO: their bio page, a team page, their article,
 *    the LO picked in the questionnaire, or the LO page the visitor came through):
 *      email   -> that LO only (no websiteleads@ copy; HubSpot notifies Sivon)
 *      owner   -> the LO's HubSpot user (`hubspotOwnerId` in loan-officers.ts), else Sivon
 *  - Everything else (branch and state pages, /contact/, the questionnaire with no LO):
 *      email   -> cliffcorpteam@ only
 *      owner   -> Mario Argenzio
 *  - HubSpot submission failed: the same email also goes to websiteleads@, because then there
 *    is no HubSpot record or notification and that email is the only copy of the lead.
 *
 * Giving an LO HubSpot ownership is one line: add `hubspotOwnerId` to their loan-officers.ts record.
 */
import type { LoAttribution } from './lo-attribution';

export const CORPORATE_INBOX = 'cliffcorpteam@cliffcomortgage.com';
export const BACKUP_INBOX = 'websiteleads@cliffcomortgage.com';
/** Sivon Collinge: owner of LO leads whose LO is not a HubSpot user yet. */
export const OWNER_LO_NOT_IN_HUBSPOT = '86693440';
/** Mario Argenzio: owner of every lead that is not tied to an LO. */
export const OWNER_CORPORATE = '86996983';

export type LeadRoute = {
  /** Who the notification email goes to. */
  to: string[];
  /** HubSpot owner id sent as hubspot_owner_id. */
  ownerId: string;
  method: 'lo_owner' | 'lo_not_in_hubspot' | 'corporate';
};

export const ROUTE_LABEL: Record<LeadRoute['method'], string> = {
  lo_owner: 'LO lead, owner is the LO',
  lo_not_in_hubspot: 'LO lead, LO not in HubSpot yet (owner Sivon Collinge)',
  corporate: 'Corporate lead (owner Mario Argenzio)',
};

/** `loAddress` is the LO's validated @cliffcomortgage.com address, if they have one. */
export function routeLead(attribution: LoAttribution, loAddress: string | undefined): LeadRoute {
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

/**
 * Submit to the HubSpot form. The owner goes in as hubspot_owner_id, which only sticks once
 * "Contact owner" is a hidden field on the form. If HubSpot rejects the submission over that
 * field, it is sent again without it, so a form setting can never cost us the lead.
 */
export async function submitHubSpotForm(
  url: string,
  payload: { fields: { name: string; value: string }[]; context: unknown },
): Promise<void> {
  const post = (body: unknown) =>
    fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

  let res = await post(payload);
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    if (!/hubspot_owner_id/i.test(text)) throw new Error(`HubSpot submission failed: ${res.status}`);
    console.error('HubSpot refused hubspot_owner_id; resending without it. Add "Contact owner" as a hidden field on the form.');
    res = await post({ ...payload, fields: payload.fields.filter((f) => f.name !== 'hubspot_owner_id') });
    if (!res.ok) throw new Error(`HubSpot submission failed: ${res.status}`);
  }
}
