# Cliffco Site & Brand Repository

Single source of truth for Cliffco Mortgage Bankers brand assets and the codebase
for the eventual rebuild of [cliffcomortgage.com](https://cliffcomortgage.com/).

## Repository structure

```
.
├── brand/
│   ├── mission-vision-values.md   ← canonical, plain-text version
│   ├── mission-vision-values.docx ← original Word doc
│   ├── Cliffco_Brand_Guidelines_2026.pdf  ← the brand guide (colour, type, logo, voice)
│   ├── fonts/                     ← Archivo, IBM Plex Mono, Instrument Serif (gitignored)
│   └── logos/                     ← wordmark, plate, three lockups, CMB icon, favicons
│                                     SVG + PNG, each in a Black and a White version.
│                                     _Black = black plate (use on white)
│                                     _White = white plate (use on black)
└── website/                       ← future: code for the rebuilt site
```

## Source of truth

The brand assets in this repo are copies. Originals live in OneDrive:

```
~/Library/CloudStorage/OneDrive-CliffcoMortgageBank/Creative/2. Cliffco New Brand/Assets & Logos/
```

If you update an asset, update both places (or update OneDrive and re-sync into
this repo).

## Brand at a glance

- **Vision:** To be the lender every family wishes they'd called first.
- **Mission:** We get families home. Especially the ones other banks turned away.
  And we grow their net worth and self-worth along the way.
- **Values:** Family · Integrity · Care · Possibility

Full text in [`brand/mission-vision-values.md`](brand/mission-vision-values.md).

## Fonts

Three typefaces, all OFL and all on Google Fonts, so nothing needs licensing:

- **Archivo** — the logo and everything you read: headlines, captions, body, labels, buttons.
- **IBM Plex Mono** — the data voice only: rates, payments, figures, name tags, footers.
- **Instrument Serif** — the display accent, and the brand's only italic.

The `.ttf` files are kept in `brand/fonts/` for design work but that folder is
**gitignored**, so each machine needs its own copy. The website loads all three from
Google Fonts, never from `brand/fonts/`.

Graphik was the pre-2026 primary face and Outfit/Montserrat the 2026-10 pairing. Both are
retired; see `CLAUDE.md` for the full brand rules.

## Current website

The current production site is at <https://cliffcomortgage.com/> and is
slated for a full rebuild. New site code will live in `website/`.

## Website leads: who gets them (monthly LO changes)

Routing lives in `website/src/lib/lead-routing.ts`; which LO a lead belongs to lives in
`website/src/lib/lo-attribution.ts`. Both form endpoints (`/api/lead`, `/api/contact`) use them.

| Lead came from | Email goes to | HubSpot contact owner |
|---|---|---|
| An LO's bio page, or the LO picked in the questionnaire | That LO only | The LO if they are a HubSpot user, otherwise Sivon Collinge |
| A branch or state page (`BRANCH_ROUTES` in `lead-routing.ts`) | That branch's manager(s) | The first manager, same rule |
| An LO's team page or article, or a visitor who came through an LO's page | That LO only | The LO, same rule |
| Anything else (`/contact/`, loan pages, the questionnaire with no LO) | cliffcorpteam@ only | Mario Argenzio |
| Any lead, if the HubSpot submission failed | The above **plus** websiteleads@, flagged as the only record | (none: HubSpot has no record) |

Branch managers (2026-12-11): Uniondale, NY state and Long Island → Mario Argenzio · Bay Shore → Lisa
Zambelli (for now; she is in HubSpot) · Branchburg and NJ → Ed Morais + Gary Johansen · Ft. Lauderdale and FL → Kyle Arabian ·
Buckeye and AZ → Mario Argenzio · Excelsior and MN → Mitch Patterson.

The owner is set through HubSpot's CRM API with a **Service Key** (`HUBSPOT_SERVICE_KEY` on Vercel,
scopes `crm.objects.contacts.read` and `crm.objects.contacts.write`), a few seconds after the form
lands. A contact who already has an owner keeps them. Without the key, leads still arrive with no owner.

The borrower's "We received your message" email (questionnaire only) is sent from
`CONFIRM_FROM` (default noreply@cliffcomortgage.com), not websiteleads@.

**Adding a loan officer** is one record in `website/src/data/loan-officers.ts`. Their page, the
directory and their lead routing all come from it.
**Giving an LO their HubSpot leads** is one line in that record:
`hubspotOwnerId: "12345678"`. Find the ID under HubSpot Settings → Users & Teams, and only use active users.
**Removing a loan officer** means deleting their record. Then point their old vanity URL (`/xlast/`) at
`/loan-officers/` in `website/vercel.json` and `astro.config.mjs`.
