/**
 * Which loan officer a website lead belongs to, and why. Shared by /api/lead and /api/contact
 * so both endpoints attribute and route the same way.
 *
 * Why this exists (2026-12-09): the site kept two LO attributions that never met.
 *  - The `cliffco_lo` cookie (set by an LO bio or team page, shown as the "Browsing with" bar)
 *    fed Google Analytics and Meta, but no form sent it. A visitor who came in through an LO's
 *    page and then used /contact/, /get-started/ or a loan page form reached HubSpot as a
 *    corporate lead with no `loan_officer`, while GA4 counted the same lead for that LO.
 *  - Team, branch and article pages routed the email to an LO through `form_to`, but
 *    `loan_officer` was only filled for form_source "lo-{slug}", so those leads also reached
 *    HubSpot unattributed.
 *
 * Order, strongest first. The first that names a valid, originating LO wins:
 *   1. lo-page   form on the LO's own bio page (form_source "lo-{slug}")
 *   2. selected  borrower picked their LO in the qualifier (lo_slug)
 *   3. page      the page routes its form to an LO (team / branch / article pages, via form_to)
 *   4. visited   the cliffco_lo cookie: the visitor came through an LO's page in the last 30 days
 * None of those: a corporate lead.
 */
import { LOAN_OFFICERS, type LoanOfficer } from '../data/loan-officers';

export type LoVia = 'lo-page' | 'selected' | 'page' | 'visited';
export type LoAttribution = { lo: LoanOfficer; via: LoVia; address: string } | null;

export const LO_VIA_LABEL: Record<LoVia, string> = {
  'lo-page': "Submitted on the loan officer's own page",
  selected: 'Borrower chose this loan officer in the questionnaire',
  page: "Submitted on this loan officer's team or landing page",
  visited: "Visitor came through this loan officer's page (30-day cookie)",
};

const CATCH_ALL = new Set(['websiteleads@cliffcomortgage.com', 'cliffcorpteam@cliffcomortgage.com']);

/** The address an LO's leads go to: leadTo wins over the public email, as on the bio pages. */
export function loAddress(lo: LoanOfficer): string {
  return (lo.links?.leadTo ?? lo.links?.email ?? '').trim().toLowerCase();
}

/** An LO who can receive leads: on the roster and not an informational-only page. */
function originating(slug: string): LoanOfficer | undefined {
  if (!slug) return undefined;
  const lo = LOAN_OFFICERS.find((l) => l.slug === slug);
  return lo && !lo.informationalOnly ? lo : undefined;
}

export function resolveLoanOfficer(input: {
  formSource: string;
  selectedSlug?: string;
  cookieSlug?: string;
  recipients: string[];
}): LoAttribution {
  const make = (lo: LoanOfficer | undefined, via: LoVia): LoAttribution =>
    lo ? { lo, via, address: loAddress(lo) } : null;

  const pageSlug = input.formSource.match(/^lo-(.+)$/)?.[1] ?? '';
  const byPage = make(originating(pageSlug), 'lo-page');
  if (byPage) return byPage;

  const bySelection = make(originating(input.selectedSlug ?? ''), 'selected');
  if (bySelection) return bySelection;

  const routed = input.recipients.find((r) => !CATCH_ALL.has(r.toLowerCase()));
  if (routed) {
    const lo = LOAN_OFFICERS.find((l) => !l.informationalOnly && loAddress(l) === routed.toLowerCase());
    if (lo) return make(lo, 'page');
  }

  return make(originating(input.cookieSlug ?? ''), 'visited');
}
