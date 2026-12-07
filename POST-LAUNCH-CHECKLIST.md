# Post-launch checklist: cliffcomortgage.com + cliffcoinc.com

Both sites launched 2026-12-04. This is everything still open, in order. Tick items off here so
the next session (and the other collaborator) can see what's done. `PRE-LAUNCH-CHECKLIST.md`
keeps the full history and audit detail.

---

## 🔴 1. Do first (this week)

- [ ] **cliffcoinc.com: flip the redirect in Vercel** (2 min). It's backwards, like the main site was:
      the plain domain forwards to `www`, but the site is built for `cliffcoinc.com` (its canonicals
      and sitemap all use it). Vercel → the **cliffcoinc** project → Settings → Domains:
      `cliffcoinc.com` → Edit → Production, no redirect. `www.cliffcoinc.com` → Edit → Redirect to
      `cliffcoinc.com` (308).
- [ ] **Test leads, one per form type** (20 min). Use your own email/phone, message "TEST - please
      ignore", tick all three consent boxes. For each, confirm: the HubSpot contact appears (with SMS consent =
      true), the notification lands in the websiteleads@ **inbox** (not junk / Barracuda quarantine),
      and GA4 → Reports → Realtime shows **generate_lead**. Google Ads conversions can take 3–24 h.
      - [ ] cliffcomortgage.com/contact/ (standard form, 110 pages)
      - [ ] cliffcomortgage.com/get-started/buy/ (questionnaire)
      - [ ] cliffcomortgage.com/nj-grant-program/ (HubSpot embed)
      - [ ] cliffcoinc.com/contact/
      - [ ] cliffcomn.com/ (HubSpot embed)
      - [ ] Delete the test contacts in HubSpot afterwards.
- [ ] **HubSpot forms: switch to the same three consent boxes as the website** (20 min). Four forms
      are HubSpot embeds, so their wording lives in HubSpot, not in this repo. All four have one
      combined box: "By checking this box I confirm that I have read and agree to the Terms and
      Conditions and agree to receive text messages from Cliffco Mortgage Bankers." That mixes Terms
      with texts, and **on the NJ form the box is required (\*)**, which carriers don't allow.
      Every website form now has three separate boxes, all unchecked on load (changed 2026-12-07):
      1. **Calls and email (required):** "By submitting this form I consent to be contacted by
         Cliffco, Inc. (NMLS #65328) regarding my inquiry via calls and emails, including via
         automated technology. Consent is not required to obtain credit."
      2. **Terms and Privacy (required):** "I have read and agree to the Terms and Conditions
         (https://cliffcomortgage.com/terms-and-conditions/) and Privacy Policy
         (https://cliffcomortgage.com/legal/privacy/)."
      3. **SMS Consent (optional):** the wording below.

      HubSpot → Marketing → Forms → open the form → set up the three boxes in that order → box 3
      **Required off** → Update. If a label can't hold links, add a rich-text block under it.

      | Form | HubSpot form ID | Box required now? |
      |---|---|---|
      | NJ grant (cliffcomortgage.com/nj-grant-program/) | `d614cef1-1fd7-4a16-bce3-a3832c5be61c` | **Yes, turn off** |
      | MN homepage (cliffcomn.com) | `e42a309d-1520-473c-8bd2-777240aacfbc` | No |
      | MN DSCR (cliffcomn.com/dscr-loans-minnesota/) | `addd8c42-9e6a-40c0-a3bf-cbbe90331e8b` | No |
      | MN HELOC (cliffcomn.com/heloc-minnesota/) | `92ae9b61-8e3f-4dba-9675-cd276ea8f20a` | No |

      SMS wording to paste for box 3 (the same as every form on the website):

      > **SMS Consent (optional):** By checking this box, I agree to receive text messages from
      > CLIFFCO, INC. (dba Cliffco Mortgage Bankers, NMLS #65328) about my loan inquiry,
      > application, rates, and appointments at the mobile number I provided. Message frequency
      > varies. Message and data rates may apply. Reply HELP for help or STOP to opt out. For
      > customer support, call (516) 408-7300 or visit cliffcomortgage.com/contact. Consent is not
      > a condition of any loan.
- [ ] **Ask compliance: does the text-message registration cover cliffcomn.com and cliffcoinc.com?**
      The carrier guide says opt-in happens "on a cliffcomortgage.com form". Both other sites also
      collect SMS consent. **Until compliance confirms, don't text leads that came from those two
      sites.**
- [ ] **Compliance read-through** of the new wording: `/terms-and-conditions/`, the SMS box, and the
      contact-consent line (now "calls and emails"). Also their call: that contact box is required to
      submit, yet it says "Consent is not required to obtain credit."

## 🟡 2. Launch SEO (finish within the first week)

**cliffcomortgage.com**
- [ ] Search Console → Sitemaps: submit `sitemap-index.xml`; remove the old `sitemap_index.xml`.
- [ ] Request indexing, 10 a day, days 1–5. Day 1 list and how to pick the rest: `PRE-LAUNCH-CHECKLIST.md` → "Request indexing plan".
- [ ] Bing Webmaster Tools → **Import from Google Search Console**.
- [ ] Rich Results Test (search.google.com/test/rich-results): `/`, `/loan-officers/matthew-garland/`,
      `/the-garland-group/`, `/dscr-loans-for-investors/`. Only red errors matter.
- [x] IndexNow (done 2026-12-04).

**cliffcoinc.com**
- [ ] Search Console: add **cliffcoinc.com** as a property if it isn't one (Domain property, verified
      with a DNS TXT record where cliffcoinc.com's DNS lives), then submit
      `https://cliffcoinc.com/sitemap-index.xml` (4 pages). Request indexing for all 4 (`/`, `/about/`,
      `/loan-programs/`, `/contact/`).
- [ ] Bing → import it the same way.

## 🟡 3. Ads, analytics, listings (this week)

- [ ] Google Ads → Goals → Settings → **Enhanced conversions: On** (Google tag method).
- [ ] Decide on the old Tag Manager container (GTM-T9P3MP96). It isn't on the new site; keep only if it held something still needed.
- [ ] **cliffcoinc.com has no Google Analytics or Google Ads tag** (only HubSpot's). Fine for now. Add
      them before running any ads to it, or its leads won't count as conversions.
- [ ] Google Business Profiles: set each website link to its branch page. Five of these moved on
      2026-12-07; the old addresses forward, but the link should point at the new one directly:
      Uniondale `/locations/new-york/uniondale/` · Bay Shore `/locations/new-york/bay-shore/` · Branchburg `/locations/new-jersey/branchburg/` ·
      Fort Lauderdale `/locations/florida/fort-lauderdale/` · Buckeye `/locations/arizona/buckeye/` · Excelsior `/locations/minnesota/excelsior/`
- [ ] Elfsight reviews widget: Accent and Read More colors → black; delete its Custom CSS.

## 🟡 4. IT

- [ ] After 7 clean days (2026-12-11): DNS TTL back to 3600 for `cliffcomortgage.com` and `www`.
- [ ] Keep the old WordPress server until **2027-01-03** (30 days), then retire it.
- [ ] Optional, before retiring it: keep old `/wp-content/` image and PDF links working via
      `old.cliffcomortgage.com` (`launch/IT-HANDOFF.md` §10). Skip if nothing outside the site links to them.

## 🟡 5. Watch for two weeks (5 min a week)

- [ ] Search Console → Pages: "Indexed" climbing toward ~198 (main site) and 4 (cliffcoinc).
- [ ] Search Console → Pages → **Not found (404)**: send any URLs over and they get redirects.
- [ ] HubSpot: new leads carry `form_source`, and `sms_consent` is true only when the box was ticked.

## 🟢 6. When you're ready (not urgent)

**Compliance records outside this repo** (the SharePoint *Compliance Disclaimers* and *LO List* sheets). Everything changed on the site since November:
- [ ] Company: **Wisconsin** licence (WI Licensed Mortgage Lender 65328BA), plus the state disclosure row.
- [ ] Licences added: Chris Clifford IA, WI · Shahraj Khan NJ, PA · Logan Levy AK, IA, ID, NH, OK, WI · Mario Argenzio AL · Mitchell Patterson WI.
- [ ] Added: Matthew Garland (58700), Jessenya Delaney (2663285), Argyro (Roula) Fillas (2825650).
- [ ] Offboarded: James Chen, Queeny Duong, David Illouz, Justin Hu, Chandroutie Persaud.
- [ ] OneDrive `Mission, Vision, Values.docx` still has the old vision, mission and values.

**Homebuyer Advantage** (not launched; all noindex):
- [ ] Final consent language; then add the three consent boxes to both forms (they collect phone
      numbers): the calls-and-email box, `TermsConsent` and `SmsConsent`, in that order.
- [ ] Generic lender-credit disclaimer · Equal Housing wording · program phone · webinar dates.
- [ ] Copy review (list in `PRE-LAUNCH-CHECKLIST.md`) · remove the second Sky box on `/employees/`.

**Accessibility**
- [ ] One screen-reader pass (NVDA on Windows, VoiceOver on iPhone): Get Started, a contact form, one calculator, the phone menu.
- [ ] Ask Elfsight and HubSpot for their accessibility reports (VPAT/ACR).
- [ ] Confirm accessibility@cliffcomortgage.com exists and someone reads it.

**Nice to have**
- [ ] Forward `cliffco-site.vercel.app` to the live domain (avoids a duplicate copy in Google).
- [ ] Self-host the 12 Pexels blog images.
- [ ] Renovation ad campaigns for `/fha-203k-loan/`, `/homestyle-choicerenovation-loan/`, `/va-renovation-loan/`.
- [ ] Sanity-check the HECM calculator's default expected rate (7.0%).
- [ ] Trust-signal and technical SEO research checklists (`seo-aeo-dtc-research/`).
