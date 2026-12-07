/**
 * Shared HubSpot Forms API helpers for the site's lead routes (/api/lead, /api/contact).
 *
 * Why this exists (fixed 2026-12-07, after a lead from /get-started/buy/ arrived in HubSpot with
 * no phone, a blank State/Region and two warnings on the submission):
 *
 *  - Phone went out as `phone`, but "Website 2.0 Lead Intake" collects it as `mobilephone`
 *    ("Mobile Phone Number"). HubSpot silently drops fields that aren't on the form, so the
 *    number never reached the contact. Send both.
 *  - The submission `context` carried only `pageUri`. Without `hutk` HubSpot can't link the
 *    visitor's cookie, so source and campaign attribution were lost ("Direct traffic"); without
 *    `ipAddress` it falls back to the server's IP, so every lead was located in Ashburn, VA
 *    (Vercel). Those are the two warnings HubSpot shows on each submission.
 *  - Structured answers only went into the free-text `message`. They now also go to their own
 *    contact properties where one exists and the answer maps cleanly onto its options.
 *
 * Only send enumeration values that are on the property's option list (checked against the
 * portal on 2026-12-07); an answer that doesn't map cleanly is left in `message` only.
 * A field that isn't on the HubSpot form is ignored by HubSpot, so a property only fills
 * once it's also added to the form (as a hidden field).
 */

export type HubSpotField = { name: string; value: string };

/** The visitor's IP from Vercel's forwarding headers, or undefined if absent or malformed. */
export function clientIp(request: Request): string | undefined {
  const raw = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || request.headers.get('x-real-ip')?.trim() || '';
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(raw) || /^[0-9a-f:]+$/i.test(raw) && raw.includes(':')) return raw;
  return undefined;
}

/** The submission context HubSpot needs to attribute and locate the lead. */
export function hubspotContext(request: Request, c: { hutk?: string; pageUri?: string; pageName?: string }) {
  return {
    ...(c.hutk ? { hutk: c.hutk } : {}),
    ...(clientIp(request) ? { ipAddress: clientIp(request) } : {}),
    ...(c.pageUri ? { pageUri: c.pageUri } : {}),
    ...(c.pageName ? { pageName: c.pageName.slice(0, 200) } : {}),
  };
}

/** Loan Purpose (`loan_purpose`) options: purchase, rate_term_refinance, cash_out_refinance, heloc, reverse, investor_dscr. */
export function loanPurpose(flowOrPurpose: string, refiGoal = ''): string {
  const v = flowOrPurpose.toLowerCase();
  if (v === 'buy' || v === 'purchase') return 'purchase';
  if (v === 'cash-out' || v === 'cash-out refinance' || /cash out/i.test(refiGoal)) return 'cash_out_refinance';
  if (v === 'refinance') return 'rate_term_refinance';
  return '';
}

/** Property Type (`property_type`) options: Single-Family, 2-4 Unit, Short-Term Rental, Other. */
export function propertyType(v: string): string {
  return ({ 'Single-family': 'Single-Family', 'Multi-family': '2-4 Unit', 'Condo/Co-op': 'Other', 'Townhouse': 'Other' } as Record<string, string>)[v] ?? '';
}

/** "What would you use the funds for?" (`what_would_you_use_the_funds_for`) options. */
export function fundsUse(v: string): string {
  return ({ 'Home improvement': 'Home Improvement', 'Debt consolidation': 'Debt Consolidation', 'Major expense': 'Major Purchase', 'Investment': 'Other', 'Other': 'Other' } as Record<string, string>)[v] ?? '';
}

/** Phone and state, which both lead routes collect. */
export function contactFields(phone: string, state: string): HubSpotField[] {
  return [
    { name: 'phone', value: phone },
    { name: 'mobilephone', value: phone },
    ...(state ? [{ name: 'state', value: state }, { name: 'property_state', value: state }] : []),
  ];
}

/** Drop empty values so a blank answer never overwrites what's already on the contact. */
export function nonEmpty(fields: HubSpotField[]): HubSpotField[] {
  return fields.filter((f) => f.value !== '' && f.value != null);
}
