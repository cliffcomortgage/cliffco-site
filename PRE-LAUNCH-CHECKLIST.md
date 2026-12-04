# Pre-launch checklist: cliffcomortgage.com rebuild

> **Launched 2026-12-04.** DNS moved to Vercel. The plain-domain certificate failed its first
> http-01 attempt (DNS still propagating) and issued after a Vercel refresh. Vercel had the redirect
> backwards (apex → www); it's flipped, so `cliffcomortgage.com` serves the site and `www` 301s to it.
> IT deleted the leftover `www` A record; public resolvers cached it for up to an hour, and the old
> server bridged that window. Live checks right after the flip: valid certificates on both hosts,
> **183/183** WordPress URLs land on a 200 in one hop, sitemap, robots, IndexNow key, Terms page,
> 404 status, dashboard password, canonical, GA4/Ads tags and security headers all correct.
> Remaining launch-day steps are below (IndexNow, Search Console, Bing, Rich Results, test lead).

Open items to clear before the new site replaces the live cliffcomortgage.com. Check items off here as they're done. Started 2026-10-07.

## Confirm product facts and credit minimums

- [x] **Reverse mortgage calculator rebuilt on HUD's real table.** (Raised and closed 2026-11-03.) The old principal limit factor — "40% at 62, +1% a year, capped at 75%" — was invented and had no source. At a 7% expected rate it ran about a third high (age 68: 46% invented against HUD's 35.7%). Replaced with HUD's published PLF table, downloaded from [hud.gov](https://www.hud.gov/sites/dfiles/SFH/documents/FY%202018%20PLF%20Tables-Rvsd%20Introduction.xls) and stored in `website/src/data/hecm-plf.ts` (ages 62–99 × 128 expected rates, verified complete and monotonic). The $1,249,125 max claim amount was already correct for 2026 per ML 2025-22; only its code comment was wrong. The page now also deducts upfront costs and states the first-year draw limit.
- [x] **Reverse calculator simplified to a range.** (Closed 2026-11-03. Rafe: "This should be a rough estimate, not an exact calculation.") Itemising the MIP and origination fee to the dollar made an estimator read like a quote. It now prints a band — the principal limit half a point either side of the entered rate, less FHA's 2% initial MIP, with HUD's $6,000 origination cap on the low end only and none on the high end — rounded outward to the nearest $5,000. The HUD factor table is unchanged and still exact; only the presentation is rough. Nothing else on this page needed confirming: the 2% MIP and the origination formula and cap are set by HUD, not by us, so there is no Cliffco-specific answer to get.
- [ ] **Sanity-check the HECM default expected rate.** (Opened 2026-11-03, not launch-blocking.) `hecmExpected` in `website/src/data/rate-assumptions.ts` is 7.0%, chosen from a 10-year CMT near 5% plus a typical 1.5–2.75 point margin. It is a visible, editable input with a disclosure, so a wrong default is self-correcting for any visitor who knows their quote — but if our actual margin is known, set it. A point of expected rate moves an age-68 borrower's factor by roughly four points.
- [x] **DSCR verdict thresholds.** (Closed 2026-11-03 against `Cliffco 1-6 - DSCR MATRIX.pdf`, dated 1-1-2026.) The 1.10 threshold was wrong and appeared nowhere in the matrix. The grid splits at **1.00** and carries three side-by-side LTV tiers — `DSCR ≥ 1.00`, `DSCR < 1.00` and `No Ratio` — so a ratio under 1.00 is a priced tier at a lower LTV, not the near-decline the site described. 1.25 appears once, as the minimum on loans from $100,000 to $150,000 (with a 720 score). Fixed in the calculator and in four blog posts, three of which embed their own copy of the DSCR calculator with the same bands. The 5–9 unit programme has its own matrix and is out of scope for this calculator, which the assumptions panel now says.
- [x] **FHA credit minimum.** (Answered in commit `e4dfc58`; this entry was stale and should have been ticked then.) **Yes — Cliffco originates 500–579, at 10% down from the borrower's own funds**, documented with two months of bank statements. The score sets the down payment rather than gating approval: 3.5% from 580, 10% from 500 to 579. There is no numeric FHA floor on a purchase at all — the FHA Conforming and High Balance Program Grid reads "Per AUS" in the FICO column, the same as conventional. The bare "Minimum credit score 500" people quote is FHA 203(h), the disaster-relief programme. The 580 minimum that does exist applies only to credit-qualifying FHA Streamline refinances. Source: the FHA grid in `Guidelines/Correspondent-Seller-Guide-10-01-26 (1).pdf`; `Overlays.xlsx` carries no FHA credit overlay, since it covers only Cliffco 2–6. `/loans/fha/` already states all of this correctly.
- [x] **Conventional and FHA page figures.** (Closed 2026-10-09 — see GUIDELINE-AUDIT.md rounds 1-3.) These are standard agency rules, not yet checked against Cliffco's guidelines. Pages: `loans/conventional/`, `loans/fha/`, and the shared comparison table in `website/src/components/asym/LoanCompare.astro`.
  - PMI estimate (Freddie Mac's $30–$70 a month per $100K borrowed) and the $400K / 3% down example
  - FHA annual MIP of 0.50–0.55%, and the $350K / 3.5% down example ($5,911 upfront, about $155 a month)
  - Seller credits: conventional 3–9%, FHA up to 6%
  - Debt-to-income: conventional up to 50% with automated approval, FHA up to about 57%
  - Down payments: second home 10%, investment property 15–25%; best conventional pricing at 780+
  - 2026 loan limits: $832,750 conforming, $1,249,125 high-cost ceiling, $541,287 FHA floor
- [x] **Renovation page figures** (Closed 2026-10-08 against the Plaza guidelines.) (`/loans/renovation/`, added 2026-10-08):
  - FHA 203(k) Standard: $5,000 minimum repairs, HUD consultant required
  - FHA 203(k) Limited: up to $75,000, no consultant, no structural work
  - HomeStyle and CHOICERenovation: renovation costs up to 75% of the after-renovation value; 3% down for eligible first-time buyers; second homes and 1-unit investment properties eligible
  - Do-it-yourself work: generally not allowed on FHA 203(k); limited, with lender approval, on HomeStyle
  - VA Renovation: 0% down, no monthly mortgage insurance (funding fee applies), loan based on the VA after-renovation appraisal, primary residence only, no luxury items. Confirm Cliffco's cap on VA renovation costs if the page should state one.
- [x] **Mortgage Rates page ranges:** (Closed — every rate figure removed site-wide.) Non-QM 0.5–2% over conventional, bank statement 0.75–1.5%, VA "at or below conventional." (`/mortgage-rates/`)
- [x] **Non-QM rate table** (Closed — table removed.) on `/loans/non-qm-self-employed/` is labeled "as of mid-2026." Refresh or remove it so it isn't stale at launch.
- [x] **Glossary ARM entry** (Closed 2026-10-09 — now 5/6, matching our matrices.) describes a 5/1 ARM that adjusts annually. Current conventional ARMs adjust every six months (5/6).
- [x] **Leadership titles** (Confirmed by the leadership team.) on the About and team pages confirmed with Rafe (standing rule in `CLAUDE.md`).

## Accessibility (WCAG 2.2 AA)

Audit on 2026-10-07: axe-core on all 197 pages, plus keyboard, phone-menu, and 320px-width checks. Every page passes, including the get-started qualifier and the new-site NJ grant lander (both fixed 2026-10-07). What automated checks can't cover:

- [ ] **Manual screen-reader pass** with NVDA on Windows and VoiceOver on iPhone: the get-started qualifier, contact form submit and error, one calculator, and the phone menu.
- [ ] **Third-party widgets.** Get accessibility reports (VPAT/ACR) for the Elfsight reviews widget and HubSpot. The Encompass report is already requested, per the accessibility statement.
- [ ] **Accessibility inbox.** Confirm accessibility@cliffcomortgage.com exists and someone monitors it. It's the contact listed on `/legal/accessibility/`.
- [x] **Custom cursor decision.** (Closed 2026-11-03 — it was already resolved and the item had gone stale.) The 2026 brand rollout on 2026-10-26 removed the custom arrow cursor: `images/cursor.png` and `cursor@2x.png` were deleted and the cursor block came out of `global.css`. The site uses the system pointer, so enlarged-pointer settings are respected.

## Launch steps

- [ ] **Analytics and conversion tracking.** Done in code on 2026-10-07: `website/src/components/Analytics.astro` loads GA4 (G-WV6SFC5W7P) and Google Ads (AW-17848823591) on the production domain only, and fires the same events as the WordPress tracker: leads from the contact form, qualifier, and Team STR form; phone clicks; and Apply Now clicks. Meta events fire through the pixel HubSpot loads. Still to do at launch: (1) decide whether the Tag Manager container (GTM-T9P3MP96) has anything else worth keeping, since it isn't on the new site; (2) after launch, use Google Tag Assistant to submit a test lead and click a phone number, then confirm GA4 and Google Ads record them; (3) confirm "enhanced conversions" is turned on in Google Ads, or the hashed email and phone the site now sends are ignored.
- [ ] **NJ grant lander.** The new site serves it at `/nj-grant-program/`, the same URL the Google Ads campaign and sitelinks use, so nothing needs re-pointing. It is indexed and in the sitemap, like the WordPress version (decided in `e4dfc58`). After launch, submit a test lead and click a phone number, then confirm both register as conversions in Google Ads.
- [x] **IndexNow.** Set in Vercel and redeployed by Sivon, 2026-12-04. Set `INDEXNOW_SUBMIT=true` (Production only) in Vercel once the site is live on cliffcomortgage.com, then **redeploy**: the submission runs at the end of a production build (see `website/astro.config.mjs`; key file `public/b8e4d1a9c7f2436e8a05d3c9f1e6072b.txt`). One deploy pings Bing and the other IndexNow engines with every URL, with no daily cap. Bing feeds ChatGPT search and Copilot, so this is the fastest route into AI answers.
- [ ] **Request indexing plan (Google caps it at roughly 10 URLs a day per property).** The sitemap covers all 198 pages at once, so the button is only for jumping the queue:
  - Day 1: `/`, `/loans/`, `/first-time-homebuyer/`, `/purchasing-refinancing/`, `/loans/conventional/`, `/loans/fha/`, `/loans/va/`, `/down-payment-assistance/`, `/loan-officers/`, `/locations/`.
  - Days 2–5: Search Console → Performance → Pages, last 3 months. Take the old WordPress pages with the most clicks and request the **new** pages they now redirect to, since those carry existing traffic. Then the location pages, team pages and newest posts.
  - Don't request pages Search Console already shows as indexed. Don't use the Change of Address tool (same domain), the Indexing API (job postings and livestreams only), or third-party "instant indexing" services.
- [ ] **Google Search Console, launch day.** (1) Submit `https://cliffcomortgage.com/sitemap-index.xml` under Sitemaps. (2) Remove the old Yoast entry (`sitemap_index.xml`). It now 301s to the new one, so it won't error in the meantime, but one submitted sitemap is cleaner. (3) URL Inspection → Request indexing for the homepage, `/loan-officers/`, `/loans/` and the top loan pages. (4) Watch Pages → "Not found (404)" daily for two weeks. Every URL in the WordPress sitemap is covered, so a 404 there means a link from outside the sitemap. Add a redirect for any that matter.
- [ ] **Bing Webmaster Tools.** Submit the same sitemap, or import the site from Search Console.
- [ ] **Rich Results Test** on the homepage, one LO page (Person), one FAQ page and one blog post (Article) on the live domain. The schema validates locally (2026-11-30 audit), so this confirms Google reads it the same way.
- [ ] **Redirects, live.** Re-run the audit's WordPress coverage check against the live domain right after the DNS switch: every URL from the old `sitemap_index.xml` should answer 200 or 301 to a 200. Coverage was 183/183 in the build on 2026-11-30.
- [ ] **Elfsight widget.** Set the widget's Accent and Read More colors to black, and delete its Custom CSS. That CSS targets old class names, so it does nothing.
- [ ] **Research checklists.** Work through the trust-signal checklist (`seo-aeo-dtc-research/03-ymyl-eeat-trust.md`, section 12) and the technical SEO final pass (`seo-aeo-dtc-research/01-technical-seo.md`, Days 61–90).

## Homebuyer Advantage Program pages (built 2026-11-09, split into three 2026-11-10)

Built from `Homebuyer_Advantage_Landing_Page_Spec (1).md`, then restructured at Sivon's request
into a splash and two audience pages, each with its form at the top:

| URL | Who | Form |
|---|---|---|
| `/homebuyer-advantage/` | Anyone on the main URL: "I'm an employee" or "I'm a company" | none |
| `/homebuyer-advantage/employees/` | Employees and union members | Financial Discovery Call, in the hero |
| `/homebuyer-advantage/companies/` | HR and union leaders | Partnership inquiry, in the hero |

**Flyers, QR codes and employee emails should link to `/employees/` directly**, with the partner
in the UTMs (e.g. `/homebuyer-advantage/employees/?utm_campaign=homebuyer-advantage&utm_content=acme`),
so employees skip the splash. Pitch emails to HR go to `/companies/`. UTMs on a splash link are
carried onto whichever page the visitor picks.

Every item below is marked `COMPLIANCE REVIEW` in the source (`website/src/pages/homebuyer-advantage/`,
`website/src/components/advantage/`, `website/src/components/forms/AdvantageForm.astro`,
`website/src/data/homebuyer-advantage.ts`); remove each marker once its copy is approved.

**Compliance review, all launch-blocking. Employee page (spec copy):**

- [ ] Page title and meta description.
- [ ] Hero: eyebrow, H1, subhead, CTA labels.
- [ ] "How the credit works" copy beside the $10,000.
- [ ] "Two ways to use it" cards and the licensed-states line.
- [ ] "What's included" cards.
- [ ] "Your path" six steps.
- [ ] Homebuyer Certified headline and body, including the claim **"helps your offers get accepted faster"** (flagged in the spec).
- [ ] Annual Mortgage Review items.
- [ ] Homebuyer education headline, body and the "no dates yet" line.
- [ ] FAQ, especially **"Who is eligible?"** (eligibility details flagged in the spec). One edit from the spec: "fill out the form below" now reads "on this page", since the form moved above the FAQ.
- [ ] About Cliffco copy and stats row (shared with the company page).

**Company page (hero is spec 3.11; everything else is new, restating spec facts only):**

- [ ] Title, meta description, hero, three points.
- [ ] "What your employees receive" — the six spec benefits, rewritten for an employer reader.
- [ ] Employer FAQ, especially **"Does our organization receive anything for offering the program?"** It says the organization pays and receives nothing and that offering the program isn't an endorsement of Cliffco (spec 1 and 6.3).

**Splash and shared (all new):**

- [ ] Splash title, meta, headline, intro and both choice cards.
- [ ] Cross-links between the two audience pages.
- [ ] Form headings, intro lines and success messages. These were **added during the build** and are not in the spec draft.
- [ ] **Consent language**: both forms show the placeholder `[CONSENT LANGUAGE — needs compliance review]`. The page must not go live with it.
- [ ] **Generic lender credit disclaimer** (spec 6.1 variant). The approved text was written for a named partner.
- [ ] Equal Housing wording: the page uses the site's standard "Equal Housing Lender" logo and text; the spec says "Equal Housing Opportunity". Confirm which is required.

**Open questions from the spec (section 9), built on these assumptions:**

- [ ] URLs: `/homebuyer-advantage/` (splash), `/employees/` and `/companies/` beneath it (assumed).
- [ ] `noindex` on all three, and all three kept out of the sitemap (assumed).
- [ ] HubSpot: both forms post through `/api/contact` to the existing "Website 2.0 Lead Intake" form, separated by `form_source` (`homebuyer-advantage` / `homebuyer-advantage-employer`). Employer, timeline, location and the UTMs reach HubSpot as lines in the **message** field. To report by partner company in HubSpot, add `utm_source`, `utm_medium`, `utm_campaign`, `utm_content` (the properties already exist) as hidden fields on that HubSpot form, then map them in `src/pages/api/contact/index.ts`. Until they're on the form, sending them could make HubSpot reject the whole lead.
- [ ] Program phone: not assigned, so every call button uses the main toll-free (800) 834-4040. Set `PROGRAM_PHONE` in `src/data/homebuyer-advantage.ts` when the line exists.
- [ ] Employer inquiries route server-side to Ryan Riddle (`SERVER_ROUTES` in the contact API). His contact details are **not** shown on the page.
- [ ] Webinar dates come from `ADVANTAGE_WEBINARS` in `src/data/homebuyer-advantage.ts` (empty for now).
- [ ] Response time: nothing on the page promises one.

## Text-message program (A2P 10DLC), from the SMS guide, 2026-12-04

Done on the new site: `/terms-and-conditions/` (the URL registered with carriers), the Privacy
Policy's mobile-information paragraph, and a separate optional SMS Consent box on 112 of the 114
form pages. HubSpot `sms_consent` now reflects that box only, and notification emails say
"Text messages: Opted in" or "Not opted in: do not text".

- [ ] **Carriers may check the URLs before launch.** Until the DNS switch, `cliffcomortgage.com/terms-and-conditions` is the WordPress site, where that page doesn't exist (the guide calls it "going live soon"). If the 10DLC campaign is still under carrier review, publish the same terms on WordPress now.
- [ ] **NJ grant page form** is a HubSpot embed. Its SMS consent wording is set inside HubSpot (form editor), not in this repo. Match it to `SmsConsent.astro`.
- [ ] **Homebuyer Advantage forms** (employees, companies) still carry the consent placeholder and no SMS box. Add `SmsConsent` when that program's consent language is final.
- [ ] **Compliance read-through** of the new wording: the terms page, the SMS box, and the contact-consent line (which now says "calls and emails", no longer texts). Separately, that contact box is required to submit yet says "Consent is not required to obtain credit." That contradiction predates this change and is compliance's call.

## Not launch-blocking

- [x] **Christopher Clifford's NH license.** Licensed 2026-11-04, and the NH filter is gone. The opposite risk remains: his state list copies the company's, so a new company state shows on his bio before his own licence exists (CLAUDE.md, Personnel corrections).
- [x] **Wisconsin.** Done 2026-11-17: the company licence is in the footer and on `/licensing/`, the site reads 39 states, and Logan Levy and Chris Clifford both show WI. Cliffco is licensed in WI (Sivon, 2026-11-16), and the steps were these. When it arrives: add WI to `website/src/data/state-licenses.ts` and `compliance/state-licenses.md`, add WI to Logan Levy's `states`, ask whether Christopher Clifford holds WI (`PRESIDENT_STATES` adds it to his bio automatically), update the count in CLAUDE.md, and grep the microsites' typed counts (`grep -rnE "licensed in [0-9]+ states|Licensed states" microsites/*/src`).
- [ ] **Same licences, outside this repo.** The WordPress LO posts (tags and the Elementor "Licensed In" list) and the two SharePoint sheets (Compliance Disclaimers, LO List) still need Chris's IA and Shahraj's NJ and PA. The `lo-state-license-update` workflow covers all four.
- [ ] **Stale roster files.** `compliance/loan-officer-disclosures.csv` still lists Shahraj Khan as NY only. The branch lists in `compliance/loan-officers.md` still show the closed Jamaica, Wantagh and Orlando branches. The site's own data (`website/src/data/loan-officers.ts`) is current. Refresh both at the next NMLS audit.
- [ ] **Renovation ad campaigns, after launch.** The three renovation landers (`/fha-203k-loan/`, `/homestyle-choicerenovation-loan/`, `/va-renovation-loan/`) were built 2026-10-14 so Google Ads campaigns can point at them once the site is live. They are noindex and unlinked on purpose.
- [ ] **Fix the `launch-ad-landing-page` skill.** It still teaches the HubSpot `onFormSubmitted` / `postMessage` listener, which recorded zero conversions all year (CLAUDE.md, "HubSpot form embeds"). A campaign built from it today would repeat the bug. The skill lives in the user's `~/.claude/skills/`, not this repo. Offered 2026-11-06, not yet approved.
- [ ] **OneDrive values doc.** `Mission, Vision, Values.docx` in OneDrive still has the old vision, mission, and values.

---

## Launch audit — 2026-11-30

Fresh production build: 203 pages, 196 in the sitemap. Script kept in the session
scratchpad (`launch-audit.cjs`). It reads the built HTML, `astro.config.mjs`, `vercel.json`,
the built Vercel config and the live WordPress sitemap.

| Check | Result |
|---|---|
| Sitemap | 196 URLs, all on `https://cliffcomortgage.com`, every one a real page. No noindex page or redirect source is listed, and no indexable page is missing. robots.txt points at `sitemap-index.xml` |
| noindex pages (7, correctly kept out of the sitemap) | `/thank-you/`, the three Homebuyer Advantage pages, the three renovation ad landers |
| Canonical tags | correct on all 196 indexable pages |
| Titles / descriptions | 0 missing, 0 duplicates. 5 titles over 65 characters (was 122 on 2026-10-09), 0 descriptions over 170 (was 79) |
| Schema | 869 JSON-LD blocks, 0 invalid, `validate-schema.mjs` passes. Every indexable page has schema. Organization `areaServed` lists all 39 states; every LO Person has an NMLS identifier; no offboarded LO appears |
| Live WordPress coverage | **183 of 183** URLs in the live `sitemap_index.xml` either exist on the new site (22) or 301 to a real page (161). Before this audit, 64 would have 404'd |
| Redirects | 229 in `astro.config.mjs`, all in the built Vercel config. `vercel.json` mirrors every one in both slash forms. 0 dead destinations, 0 chains, 0 sources shadowing a real page |
| Internal links and images | 10,730 checked: 0 broken, 0 through a redirect |
| Trigger-term disclaimers | match the build |
| Content guards | Ace Watanasuparp 0, offboarded LOs 0, wrong state counts 0 (the one "40 states" is a HousingWire article's "expand from 18 to 40 states" on `/press/`), closed branches 0, staging hosts 0 |
| Corners | no element renders rounded. The 9999px is the Qualifier's circular indicator (the allowed exception). The compiled `.rounded` rule is dead CSS: Tailwind picks up the word from prose and comments, and no element carries the class |

### Fixed in this pass

- **64 WordPress URLs had no redirect:** 3 author, 8 category and 44 tag archives, plus 9
  pages. All now 301:
  - state tags (`/tag/ny/` etc.) → `/loan-officers/?state=NY`, which the directory pre-filters;
  - author and category archives → the matching LO page, blog, careers or locations;
  - `/public-service/` → `/first-time-homebuyer/`, since there is no new-site equivalent;
  - `/dscr-loans-for-investors/` (Gary Johansen, 2026-07-14, the only post not ported) → `/loans/dscr/`;
  - Elementor menu fragments and a draft landing page → home.
- **Old Yoast sitemap addresses now 301 to `/sitemap-index.xml`:** `sitemap_index.xml`, `sitemap.xml`, `wp-sitemap.xml` and the seven child sitemaps. Search Console's existing submission keeps resolving after launch.
- **4 breadcrumb schemas pointed at missing pages:** five legal pages had a "Legal" crumb to `/legal/` (no such page; crumb dropped); the glossary pointed to `/mortgage-guides/` (now `/mortgage-guides/blog/`, like its siblings); and two guides pointed at old slugs of themselves.
- **`vercel.json` was missing 143 slash variants** and three redirects (`/froman`, `/mmontano/`, `/nj-22k-grant/`). They were already live through `astro.config.mjs`, so this is consistency, not a fix users would see.

### Second pass, same day: browser, compliance, security

Every one of the 205 built pages loaded in Chrome (`browser-audit.cjs`, scratchpad) at 1440px, 390px and 320px, plus a static pass (`static-audit.cjs`) and live checks against the preview.

| Check | Result |
|---|---|
| axe-core WCAG 2.2 AA | **0 violations** on 205 pages (after the contrast fix below) |
| JS errors, console errors, failed requests, broken images | 0, 0, 0, 0 |
| Horizontal scroll at 390px and 320px | 0 pages |
| Brand as rendered | only Outfit, IBM Plex Mono and Instrument Serif; 0 uppercase Outfit; nothing above 700; Sky never used as text; italic only in Instrument Serif |
| Compliance on every page | FL DBA, NMLS #65328, Equal Housing, the 39-state licence list (WI included), AZ `BK-1045708`, "not a commitment to lend": 205/205. `/licensing/` 39 rows. Buckeye branch licence and the Timothy Alan King II note present. All 5 AZ-licensed LO bios show their `LO-` number |
| Lead forms | 114 pages carry a form; all 114 call `cliffcoTrack.lead()`. The one HubSpot embed (`/nj-grant-program/`) listens for `hs-form-event` |
| Analytics | GA4 and Ads fire only on `cliffcomortgage.com` (hostname check), so preview traffic never pollutes the data |
| Secrets in client output | 0 (Google, OpenAI/Anthropic, HubSpot, OAuth, SMTP2GO, bearer patterns) |
| Live preview | HSTS, nosniff, X-Frame-Options DENY, Referrer-Policy, Permissions-Policy and COOP all present. A missing page answers 404. `/dashboard/` asks for the password. `/api/contact/` answers a same-origin POST (spam-trap probe, nothing sent) and rejects cross-site POSTs (Astro origin check) |
| External links | 112 of 123 resolve. The other 11 are Facebook, BBB, Yelp, ftc.gov and NMLS Consumer Access, which all block automated clients and work in a browser |
| Calculators | 61 calculators, 1,370 combinations, 0 defects |

Fixed in this pass:
- **Footer "Toll Free" / "Main" labels failed contrast on 198 pages** (white at 45% on black is 4.4:1, under AA's 4.5:1). Now 60% (7.4:1). The team-poster stat captions had the same problem; same fix.
- **"Browsing with" (the LO attribution bar) was uppercase Outfit;** now IBM Plex Mono. The NJ page's "Worth knowing up front" label had the mono class overridden by an inline `font-family: var(--font-sans)`; removed.
- **Outfit italic in 7 places** (five "illustrative example" notes, two single words). Notes lost the `<em>`, and the single words are now `<strong>`.
- **No skip link on the 7 landing-layout pages;** added, with `id="main"`.
- **Six content photos were 355–645KB** (one 640×800 photo at 645KB, one 6192×4128). Recompressed (mozjpeg q74, max 2400px wide) to 62–247KB, 2.4MB saved, no visible loss.

Still open from this pass:
- [x] **Texas complaint notice on landing-layout pages.** Added 2026-11-30 (approved by Sivon). `LandingLayout`'s footer now carries the same verbatim `FOOTER_TEXAS_DISCLOSURE` as the main footer, so all 205 pages show it.
- [ ] **Old WordPress files (`/wp-content/uploads/…`) 404 after cutover.** Anything outside the site that links straight to WordPress images or PDFs (old emails, PDFs, other sites) breaks. Optional fix in `launch/IT-HANDOFF.md` §10: IT serves the old server at `old.cliffcomortgage.com`, and the app redirects `/wp-content/*` there.
- [ ] **Staging copy stays public after launch.** `cliffco-site.vercel.app` sends no `X-Robots-Tag`. Every page's canonical points at `cliffcomortgage.com`, so Google should consolidate, but a host redirect from the `.vercel.app` domain to the real one is the clean finish. Post-launch, once the domain is live.
- [ ] **12 blog posts use Pexels-hosted images** (`images.pexels.com`) as their hero and social image. They load (200), but they depend on Pexels' URLs staying put. Self-hosting them would remove that dependency. Not launch-blocking.
- [ ] **Google Business Profiles:** after launch, point each profile's website link at its new branch page. The old URLs redirect, but a direct link is cleaner.
- [ ] **Second Sky box** on `/homebuyer-advantage/employees/`. CLAUDE.md says the site carries exactly one, on the homepage. Left alone because that program is still changing.

### Status of the 2026-10-09 open items

1. Dashboard access: **closed.** `middleware.ts` puts `/dashboard/` behind `DASHBOARD_PASSWORD` (confirmed working 2026-10-09).
2. Title/description length: **mostly closed** (5 long titles left, see above).
3. NJ lander linking `/privacy-policy/`: **closed** (0 internal links go through a redirect).
4–8 unchanged. Item 8 (the `/locations/florida` route warning) still prints at build and is still harmless.

### Still open

- [x] **Argyro (Roula) Fillas.** Current LO (Sivon, 2026-11-30). Added at `/loan-officers/argyro-fillas/`, and `/afillas/` now redirects there.
- [x] **Gary Johansen's DSCR post.** Ported 2026-11-30 at the same URL, `/dscr-loans-for-investors/` (the temporary redirect to `/loans/dscr/` is gone), and listed on his LO page. The interest-only claim is backed by the DSCR guidelines.
- [x] **Homebuyer Advantage consent placeholder: not a launch blocker** (Sivon, 2026-11-30). The program isn't launching with the site, and its pages will keep changing after go-live. The placeholder still has to be replaced before the program itself is promoted.

## Full launch audit — 2026-10-09

Ran against a fresh production build (199 pages). Tooling kept in the session scratchpad:
a static crawler (`crawl.cjs`), a visible-text pass (`text.cjs`), a runtime console check
(`console.cjs`), and the existing axe-core harness (`a11y/audit.cjs`).

### Clean

| Check | Result |
|---|---|
| Broken internal links | **0** of ~4,800 `<a href="/...">` |
| Broken images | **0** |
| Invalid JSON-LD | **0** (872 blocks across 199 pages; `validate-schema.mjs` passes) |
| Structured data coverage | every page has schema — Organization/FinancialService + WebSite on all 198 indexable, 255 BreadcrumbList, 86 Article, 53 Person, 52 FAQPage, 16 MortgageLoan, 14 MortgageContractor |
| Redirects | 142 legacy WordPress 301s; every target resolves, no source shadows a real page, present in the built Vercel config, plus 308 trailing-slash normalization |
| Sitemap | 196 URLs, correct host and protocol throughout; the 3 omissions (`/404`, `/thank-you/`, `/nj-grant-program/`) match exactly the 3 `noindex` pages |
| axe-core WCAG 2.2 AA | **0 violations** across 49 pages × desktop + phone, plus the mobile menu and LO attribution bar (100 checks) |
| Reflow at 320px | no horizontal scroll on any page |
| `lang`, single `<h1>`, skip-link with visible focus | present everywhere |
| Duplicate titles / meta descriptions | **0** |
| Mixed content, `target=_blank` without `rel=noopener`, insecure links | **0** |
| Encoding artifacts, `undefined`/`NaN`/`[object Object]`, TODO, Lorem ipsum, unresolved `${}` | **0** |
| Misspellings (70-word mortgage watchlist) | **0** |
| Leaked secrets, API keys, `localhost`/staging URLs in client output | **0** |
| Hard exclusions | Ace Watanasuparp **0**, Cynthia Cardona **0**, "Head of Capital Markets" **0**. Closed branches: Jamaica **0**, Wantagh **0**; Orlando appears only as a lending market (Disney-area STR, Central Florida), never as an office |
| Compliance consistency | FL DBA "Clout Mortgage, Inc." on all 199 pages and 4× on each FL page; NMLS #65328 company-wide; all 6 branch addresses present; company age (37 years) and state count both computed, never hardcoded |
| Contact details | one toll-free, one main line, all `tel:` hrefs well-formed E.164 |
| External links | 127 distinct, all resolve (BBB/Yelp/Facebook/ftc.gov return 403/400/404 to non-browser clients — bot protection, fine in a browser) |
| Runtime console errors | none on 23 representative pages |
| Analytics | GA4 + Google Ads tags on all 199 pages; 107 pages carry a form and all 107 call `cliffcoTrack.lead()` |

### Fixed in this pass

- **Qualifier form had two controls with no accessible name.** The state `<select>` and the
  loan-officer search input relied on a preceding `<h2>` and a placeholder, neither of which
  gives a programmatic name (WCAG 4.1.2). Both now take `aria-label={s.title}`. Affected
  `/get-started/buy/`, `/refinance/`, `/cash-out/`.
- **`astro check` had 6 type errors, which fail CI.** Four branch pages passed
  `branch.street` (typed `string | null` in `branches.ts`) into a `BranchPage` prop typed
  `string`; the component now accepts the nullable type and omits the line rather than
  rendering `null`. Two were in the dashboard's inline script (`Element` has no `.dataset`;
  a `setTimeout` closure re-read a variable outside its null guard). Now **0 errors**.
- **24MB of unreferenced full-resolution staff headshots were being published.**
  `website/public/images/headshots/` (83 committed files) is the *source* material that
  `scripts/import-headshots.mjs` turns into the `/team/{slug}.{avif,webp,jpg}` files pages
  actually use. Everything under `public/` ships verbatim, so every deploy pushed the
  originals to the public internet. Added to `.vercelignore` — still in git for the team,
  no longer in the deploy.
- **Doubled word** on `/loans/dscr/` ("and and accept ratios"), from the DSCR guideline edit.
- **Glossary described a 5/1 ARM adjusting annually.** Our matrices list `5/6 ARM` and
  `5/6 ARM-IO`; corrected to five years fixed, then adjusting every six months.

### Open, needs a decision

1. **`/dashboard/` has no access control.** It's `noindex, nofollow`, disallowed in
   `robots.txt` and excluded from the sitemap, but those only deter crawlers. The page is
   server-rendered and fetches live Google Ads data with the account's OAuth refresh token,
   so anyone with the URL can read Cliffco's campaign spend and performance. Obscurity is
   not access control. Vercel password protection or an allowlist would close it.
2. **Title and meta-description lengths.** No duplicates, but 122 titles exceed 65
   characters (median 70, longest 148) and 79 descriptions exceed 170 (longest 608). Google
   truncates both. The single biggest lever is the blog suffix — `" | 500:1 Blog | Cliffco
   Mortgage Bankers"` is 38 characters of overhead on every post. The long descriptions come
   from product pages reusing `directAnswer`, which is deliberately long-form for AEO; worth
   deciding whether SERP display or answer-engine extraction wins there. Not launch-blocking.
3. **The NJ lander links to `/privacy-policy/`**, the old WordPress path, which 301s
   correctly but costs a hop. One-line fix. (The font half of this item is done: the landers,
   the dashboard and the login gate all run Archivo as of 2026-10-26.)
4. **Image weight.** 110MB in `public/images`, of which ~85MB is the gitignored Adobe Stock
   originals — those never reach production because they aren't in git, but it does mean a
   local build and a Vercel build produce different output. Among images pages *do* serve,
   `/team/atrion-faiola.jpg` is 873KB, roughly ten times its peers, and six content JPEGs run
   470–645KB. Worth a compression pass.
5. **No Lighthouse performance budget.** CI asserts accessibility ≥0.95 and SEO ≥0.95 on 11
   pages but nothing on performance, so image-weight regressions pass silently. Adding
   `categories:performance` would catch the next one.
6. **160 `<img>` without `width`/`height`.** Layout-shift risk (CLS). Many are inside
   aspect-ratio containers and fine; the rest would benefit from explicit dimensions.
7. **Sitemap has no `lastmod`.** Deliberately left alone: a build-time timestamp on every
   page trains Google to ignore the signal. Worth adding only if wired to the real
   `dateModified` already in the Article schema.
8. **Route conflict warning at build:** `/locations/florida` is generated by both a dedicated
   page and the `[state]` dynamic route. The dedicated page wins, which looks intended, but
   the warning will persist until the state list excludes Florida.

### Verified as false positives

- `closing-costs` radio inputs and the `team-str` honeypot field flagged by the static
  crawler are correct as written — the radios use implicit `<label>` wrapping and the
  honeypot is `aria-hidden` and off-screen. axe-core passes both pages.
- 249 "doubled word" hits are eyebrow-label + heading pairs (`Reverse` / `Reverse Mortgages`)
  that only collide once tags are stripped; 13 "space before punctuation" hits are inline
  elements followed by a period. One real defect among them, fixed above.
- axe's 63 "needs review" contrast nodes are decorative glyphs (✓, →, ★) it cannot measure,
  most already `aria-hidden`, plus the glossary's inactive alphabet letters, which WCAG 1.4.3
  exempts as inactive UI components.
