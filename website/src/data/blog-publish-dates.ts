/**
 * Real publish and update dates for the blog articles. Feeds datePublished / dateModified in the
 * JSON-LD, the dates on the /mortgage-guides/blog/ cards, and the sitemap's <lastmod>.
 *
 * Every article first went public when cliffcomortgage.com launched on 2026-12-04. Before
 * 2026-12-07 this file held invented dates on a "2nd and 15th of each month" schedule running
 * back to 2024, so posts written in May 2026 claimed to be two years old. Search engines and AI
 * engines read those dates, and Google's guidance is explicit that dates must be real.
 *
 * Rules:
 *  - A new article gets the day it actually goes live.
 *  - When an article is meaningfully updated (new figures, new or rewritten sections), add its
 *    slug to BLOG_MODIFIED_DATES with that day. Link fixes and typo fixes don't count.
 *  - Never backdate, and never set a date in the future.
 */
export const SITE_LAUNCH = "2026-12-04";

export const BLOG_PUBLISH_DATES: Record<string, string> = {
  "how-dscr-loans-work": SITE_LAUNCH,
  "house-hacking-fha-loan-multi-family-property": SITE_LAUNCH,
  "cash-reserves-investment-property-loan": SITE_LAUNCH,
  "investment-property-loan-self-employed": SITE_LAUNCH,
  "conventional-loan-vs-dscr-loan-investment-property": SITE_LAUNCH,
  "mortgage-pre-approval-vs-actual-budget-first-time-homebuyer": SITE_LAUNCH,
  "credit-score-mortgage-application-first-time-homebuyer": SITE_LAUNCH,
  "waiting-to-buy-home-first-time-homebuyer": SITE_LAUNCH,
  "how-first-time-homebuyers-compete-sellers-market": SITE_LAUNCH,
  "down-payment-assistance-programs-first-time-homebuyers": SITE_LAUNCH,
  "how-does-a-reverse-mortgage-work": SITE_LAUNCH,
  "reverse-mortgage-what-happens-to-heirs-and-home": SITE_LAUNCH,
  "reverse-mortgage-vs-selling-and-downsizing": SITE_LAUNCH,
  "reverse-mortgage-retirement-planning-strategy": SITE_LAUNCH,
  "reverse-mortgage-costs-and-fees": SITE_LAUNCH,
  "why-small-business-owners-get-denied-mortgages": SITE_LAUNCH,
  "business-bank-statement-loan-mortgage-small-business-owner": SITE_LAUNCH,
  "1099-loan-vs-w2-mortgage-independent-contractor": SITE_LAUNCH,
  "pl-loan-vs-wvoe-loan-small-business-owner-mortgage": SITE_LAUNCH,
  "dscr-loan-vs-bank-statement-loan-business-owner-investment-property": SITE_LAUNCH,
  "how-mortgage-lenders-define-self-employment-independent-contractor": SITE_LAUNCH,
  "contract-gaps-inconsistent-income-mortgage-independent-contractor": SITE_LAUNCH,
  "multiple-clients-1099-income-mortgage-consultant": SITE_LAUNCH,
  "w2-to-independent-contractor-mortgage-qualification": SITE_LAUNCH,
  "mortgage-ready-financial-profile-independent-contractor": SITE_LAUNCH,
  "why-freelancers-struggle-to-buy-home": SITE_LAUNCH,
  "mortgage-qualify-multiple-income-sources-freelancer": SITE_LAUNCH,
  "bank-statement-loan-freelancers": SITE_LAUNCH,
  "credit-score-tips-freelancers-mortgage": SITE_LAUNCH,
  "1099-loan-vs-bank-statement-loan-freelancer": SITE_LAUNCH,
  "what-is-an-itin-loan": SITE_LAUNCH,
  "how-itin-holders-qualify-mortgage": SITE_LAUNCH,
  "building-credit-us-non-citizen-mortgage": SITE_LAUNCH,
  "foreign-national-loan-buy-property-us": SITE_LAUNCH,
  "dscr-loan-foreign-national-investor": SITE_LAUNCH,
  "how-does-a-va-loan-work": SITE_LAUNCH,
  "va-loan-active-duty-pcs-occupancy-requirement": SITE_LAUNCH,
  "surviving-spouse-va-loan-eligibility": SITE_LAUNCH,
  "va-loan-entitlement-explained": SITE_LAUNCH,
  "va-disability-income-mortgage-qualification": SITE_LAUNCH,
  "how-to-buy-home-before-selling-current-one": SITE_LAUNCH,
  "existing-mortgage-qualify-new-home-purchase": SITE_LAUNCH,
  "why-move-up-buyers-overpay-competitive-market": SITE_LAUNCH,
  "how-to-use-home-equity-buying-next-home": SITE_LAUNCH,
  "what-changes-mortgage-process-second-time-buying-home": SITE_LAUNCH,
  "should-i-refinance-my-mortgage": SITE_LAUNCH,
  "cash-out-refinance-vs-heloc": SITE_LAUNCH,
  "what-to-expect-refinance-process-application-to-closing": SITE_LAUNCH,
  "va-fha-streamline-refinance": SITE_LAUNCH,
  "how-to-refinance-after-financial-situation-changed": SITE_LAUNCH,
};

/** Slug → date of the last meaningful update. Empty until an article is revised after launch. */
export const BLOG_MODIFIED_DATES: Record<string, string> = {};
