/**
 * "Key requirements" tables for the loan program pages, rendered by
 * components/asym/KeyRequirements.astro.
 *
 * Every figure here comes from a file in Guidelines/. The comment beside each line names the
 * file and the PDF page (the page number in the PDF viewer, which is not always the number
 * printed on the page: in the Correspondent Seller Guide the printed number is 52 lower).
 * The citations live in these comments, not in the page, so investor file names never ship
 * in public HTML. Never add a figure that isn't in Guidelines/, and never carry one over from
 * memory or from the old WordPress site.
 *
 * These are SLIM tables (chosen 2026-12-07). GUIDELINE-AUDIT.md, Round 2 (2026-10-08),
 * decided "FICO/LTV grid cells on the site: Don't publish them", and "Rates: don't advertise".
 *  - Headline figures only, never paired with each other. A line gives a floor (minimum
 *    credit score), a ceiling (maximum LTV/CLTV, DTI) or a range (loan amount) on its own,
 *    with a plain qualifier in words saying what moves it.
 *      Allowed:   "Up to 90% on a primary-home purchase, set by your credit score, loan
 *                 amount and property"
 *      Not here:  "90% at 700+ on loans up to $1.0M", "75% at 620", "580 / 600 / 640", any
 *                 figure tied to a credit-score, loan-size or DSCR tier.
 *  - Where Cliffco sells a product through more than one program, a line gives the headline
 *    across them ("depending on the program"), or the table splits into one column per
 *    program with one headline figure per cell (foreign national, renovation, refinancing).
 *  - Non-QM, DSCR and HELOC leverage is stated as maximum LTV/CLTV, never "X% down". A
 *    down-payment percentage is a trigger term (see data/trigger-disclaimers.ts); the agency
 *    tables add no down-payment percentage their pages didn't already carry.
 *  - A line is a phrase (set in Outfit) or { pre, fig, text }: `fig` is a real figure and is
 *    set in IBM Plex Mono; `pre` and `text` are the words around it, in Outfit. Mono never
 *    sets a sentence.
 *
 * Shorthand used in the comments:
 *   C16 ALT  = Cliffco 1-6 - Alt-Full Doc Matrix (1).pdf
 *   C16 AGL  = Cliffco 1 - 6 First Lien - Full Doc - Alt Doc Guidelines (2).pdf
 *   C16 DSCR = Cliffco 1-6 - DSCR MATRIX.pdf
 *   C16 DGL  = Cliffco 1 - 6 First Lien - DSCR Guidelines.pdf
 *   C7 MTX   = Cliffco 7 - 1 to 4 Unit Matrix (2).pdf
 *   C7 GL    = Cliffco 7 - 1 to 4 Unit Guidelines (1).pdf
 *   C7 59    = Cliffco 7 DSCR - 5-9 Matrix.pdf
 *   C7 HMTX  = Cliffco 7- heloc matrix (1).pdf
 *   C7 HGL   = Cliffco 7 Heloc Guidelines (2).pdf
 *   C4 HELOC = Cliffco 4 - HELOC Guides and Matrix (1).pdf
 *   VERUS    = VMC Correspondent Non-Agency Loan LTV Matrix 10.19.2026 Final.pdf
 *   OBX      = Onslow Bay Guidelines V9.0.pdf
 *   CSG      = Correspondent-Seller-Guide-10-01-26 (1).pdf
 *   RENO     = Renovation-Program-Comparison-Matrix-02-05-26 (1).pdf
 */

/** One line in a cell: a phrase, or a figure with the words before and after it. */
export type KeyLine = string | { pre?: string; fig: string; text?: string };

/** One row. `value` for a single-column table; `cells` (one per column) otherwise. */
export type KeyRow = { label: string; value?: KeyLine[]; cells?: KeyLine[][] };

/* ── Shared Non-QM rows (bank statement, 1099, P&L, full doc) ─────────────────────────────
 * Two programs: Cliffco 1-6 (C16 ALT, 90% top LTV on a purchase) and Cliffco 7 (C7 MTX,
 * $100,000 minimum, a 620 grid on p2). Each row is the headline across the two.           */

const NONQM_CREDIT: KeyRow = {
  label: "Minimum credit score",
  value: [
    { fig: "620", text: "and a higher score opens a higher LTV and larger loan amounts" }, // C7 MTX p2
  ],
};

const NONQM_LTV: KeyRow = {
  label: "Maximum LTV",
  value: [
    { pre: "Up to", fig: "90%", text: "on a primary-home purchase, set by your credit score, loan amount and property" }, // C16 ALT p1
  ],
};

const NONQM_LOAN: KeyRow = {
  label: "Loan amount",
  value: [{ fig: "$100,000–$3.5M" }], // C7 MTX p1; C16 ALT p1
};

const NONQM_DTI: KeyRow = {
  label: "Debt-to-income",
  value: [
    { pre: "Up to", fig: "50%", text: "of your monthly income, and a little higher on some primary-home loans" }, // C16 AGL p12; C7 MTX p1–2
  ],
};

const NONQM_RESERVES: KeyRow = {
  label: "Reserves",
  value: [
    { pre: "From", fig: "3 months", text: "of payments (PITIA), more on larger loans" }, // C16 AGL p13
  ],
};

const NONQM_PROPERTY: KeyRow = {
  label: "Property types",
  value: [
    "Single-family homes, PUDs, townhomes, condos (non-warrantable included) and 2–4 units. Rural homes are purchase-only.", // C7 MTX p1
  ],
};

/* ── DSCR ─────────────────────────────────────────────────────────────────────────────────
 * Two programs: Cliffco 1-6 (C16 DSCR, 85% max, to $3.0M) and Cliffco 7 (C7 MTX p3, 640
 * floor), plus Cliffco 7's 5–9 unit program (C7 59).                                      */

export const DSCR_KEY_REQUIREMENTS: KeyRow[] = [
  {
    label: "Minimum credit score",
    value: [
      { fig: "640", text: "on a long-term rental. Short-term rentals and first-time investors need a higher score." }, // C7 MTX p3; C16 DSCR p1; C16 DGL p6, p20
    ],
  },
  {
    label: "Minimum DSCR",
    value: [
      { fig: "0.75", text: "on a long-term rental. A lower ratio means a lower maximum LTV, and short-term rentals and 5–9 unit buildings need a higher ratio." }, // C16 DGL p19; C7 MTX p3; C16 DGL p20; C7 59 p1
    ],
  },
  {
    label: "Maximum LTV",
    value: [
      { pre: "Up to", fig: "85%", text: "on a purchase, set by your credit score, loan amount, DSCR and property" }, // C16 DSCR p1
    ],
  },
  {
    label: "Loan amount",
    value: [{ fig: "$100,000–$3.0M", text: "on 1–4 unit properties" }], // C16 DSCR p1
  },
  {
    label: "Reserves",
    value: [
      { pre: "From", fig: "3 months", text: "of payments (PITIA), more on larger loans and 5–9 unit buildings" }, // C16 DSCR p1; C7 MTX p3; C7 59 p1
    ],
  },
  {
    label: "Property types",
    value: [
      "Single-family homes (with up to two ADUs), 2–4 units, townhomes, PUDs and condos. Non-warrantable condos are reviewed by our condo desk.", // C16 DGL p25–26
      "5–9 unit residential buildings, on a separate program. No mixed-use.", // C7 59 p1
    ],
  },
  {
    label: "Occupancy",
    value: ["Investment property only. A 2–4 unit building where you live in one of the units doesn't qualify."], // C16 DGL p10, p16; C7 59 p1
  },
];

/* ── 1099 ─────────────────────────────────────────────────────────────────────────────── */

export const KEY_REQUIREMENTS_1099: KeyRow[] = [
  {
    label: "1099 history",
    value: [
      "12 or 24 months of 1099s, plus proof of your year-to-date income.", // C7 GL p78, p107; C16 AGL p26–27
      "Usually two years with the same payer. A recent switch from W-2 to 1099 in the same line of work can need less.", // C7 GL p107; C16 AGL p37
    ],
  },
  {
    label: "Expense factor",
    value: [
      { fig: "10%", text: "is taken off your gross 1099 income, unless your client confirms you have no job-related expenses" }, // C16 AGL p26–27
    ],
  },
  NONQM_CREDIT,
  NONQM_LTV,
  NONQM_LOAN,
  NONQM_DTI,
  NONQM_RESERVES,
  NONQM_PROPERTY,
];

/* ── Business bank statement ──────────────────────────────────────────────────────────── */

export const BANK_STATEMENT_KEY_REQUIREMENTS: KeyRow[] = [
  {
    label: "Statement period",
    value: ["12 or 24 months of business or personal bank statements, in a row."], // C16 AGL p28; C7 GL p78
  },
  {
    label: "Qualifying income",
    value: [
      { fig: "15%–85%", text: "expense factor on business statements, set by your type of business and staff size" }, // C16 AGL p30–31; C7 GL p86
      "A profit and loss or expense statement prepared by a tax professional can replace the factor. Never a P&L you prepare yourself.", // C16 AGL p31–32
    ],
  },
  {
    label: "Your business",
    value: [
      { fig: "2 years", text: "in business, at least" }, // C16 AGL p29–30
      { fig: "25%", text: "ownership, at least. Income is counted in proportion to what you own" }, // C16 AGL p30
    ],
  },
  NONQM_CREDIT,
  NONQM_LTV,
  NONQM_LOAN,
  NONQM_RESERVES,
  NONQM_PROPERTY,
];

/* ── Non-QM overview (bank statement, 1099, P&L, asset utilization) ───────────────────── */

export const NONQM_KEY_REQUIREMENTS: KeyRow[] = [
  {
    label: "Income documents",
    value: ["12 or 24 months of bank statements or 1099s, a 12-month profit and loss statement prepared by a tax professional, or verified assets."], // C16 AGL p26–34; C7 GL p78
  },
  {
    label: "Self-employment",
    value: [
      { fig: "2 years", text: "self-employed, in a business at least two years old. Less can work if you have two years in the same line of work" }, // C7 GL p78, p105; C16 AGL p28
    ],
  },
  NONQM_CREDIT,
  NONQM_LTV,
  {
    label: "P&L-only loans",
    value: [
      { pre: "Up to", fig: "80%", text: "LTV, with two months of bank statements alongside the P&L" }, // C7 MTX p1–2; C16 AGL p32
    ],
  },
  NONQM_LOAN,
  NONQM_DTI,
  NONQM_RESERVES,
];

/* ── Asset utilization ────────────────────────────────────────────────────────────────── */

export const ASSET_UTILIZATION_KEY_REQUIREMENTS: KeyRow[] = [
  {
    label: "Minimum assets",
    value: [
      { fig: "$1M", text: "or 125% of the loan amount. Waived when your assets only top up other income" }, // C16 AGL p33
    ],
  },
  {
    label: "How income is figured",
    value: [
      { pre: "Your eligible assets, divided by", fig: "84", text: "to give a monthly income" }, // C16 AGL p34
    ],
  },
  {
    label: "How much counts",
    value: [
      { fig: "100%", text: "of checking, savings, money market and life-insurance cash value" }, // C16 AGL p34
      { fig: "80%", text: "of publicly traded stocks, bonds and mutual funds" }, // C16 AGL p34
      { fig: "70%", text: "of vested retirement accounts" }, // C16 AGL p34
    ],
  },
  {
    label: "Seasoning",
    value: [{ fig: "90 days", text: "in your accounts before they can count" }], // C16 AGL p33
  },
  {
    label: "Minimum credit score",
    value: [{ fig: "660", text: "and a higher score opens a higher LTV" }], // C16 ALT p1; C7 MTX p1
  },
  {
    label: "Maximum LTV",
    value: [
      { pre: "Up to", fig: "90%", text: "on a primary-home purchase, set by your credit score, loan amount and property" }, // C16 ALT p1
    ],
  },
  NONQM_LOAN,
  {
    label: "Property types",
    value: ["Single-family homes, PUDs, townhomes, condos and 2–4 units. Co-ops are reviewed by our co-op desk."], // C7 MTX p1; C16 AGL p49
  },
];

/* ── ITIN (Cliffco 7 ITIN grid, C7 MTX p4) ────────────────────────────────────────────── */

export const ITIN_KEY_REQUIREMENTS: KeyRow[] = [
  {
    label: "Minimum credit score",
    value: [
      { fig: "680", text: "with a U.S. credit report and established tradelines. Second homes and investment properties need a higher score." }, // C7 MTX p4
    ],
  },
  {
    label: "Maximum LTV",
    value: [
      { pre: "Up to", fig: "80%", text: "on a primary-home purchase or rate/term refinance, set by your credit score and property" }, // C7 MTX p4
    ],
  },
  {
    label: "Loan amount",
    value: [{ fig: "$100,000–$1.5M" }], // C7 MTX p4
  },
  {
    label: "Debt-to-income",
    value: [{ pre: "Up to", fig: "50%", text: "of your monthly income" }], // C7 MTX p4
  },
  {
    label: "Reserves",
    value: [
      { pre: "From", fig: "3 months", text: "of payments (PITIA), from your own funds. More on a cash-out refinance, second home or investment property" }, // C7 MTX p4
    ],
  },
  {
    label: "Income documents",
    value: ["12 months of personal or business bank statements, 1099s, or a profit and loss statement with two months of bank statements. Or one year of W-2s or a tax return."], // C7 MTX p4
  },
  {
    label: "Property types",
    value: ["Single-family homes, PUDs, townhomes, condos (non-warrantable included) and 2–4 units. A 2–4 unit can't be a second home. No co-ops, condotels, rural or manufactured homes."], // C7 MTX p4
  },
  {
    label: "Housing history",
    value: ["No late mortgage or rent payments of 30 days or more in the last 12 months."], // C7 MTX p4 (0x30x12)
  },
];

/* ── Foreign national ─────────────────────────────────────────────────────────────────────
 * No Cliffco matrix; the investor matrices govern (CLAUDE.md, confirmed 2026-11-02).
 * Column 1 = Verus Foreign National DSCR, investment only (VERUS pp17–18).
 * Column 2 = Onslow Bay Foreign National Plus, second home or investment, the only
 * foreign-income path (OBX p73 §16.5). Two lanes, one headline figure per cell.
 * Verus prices LTV by loan size. CLAUDE.md requires the tiers to be published when a matrix
 * tiers a figure, so the purchase cell lists all three: an exception to the slim-table rule.
 * Never pair the top LTV with the top loan amount ("true in isolation").                  */

export const FOREIGN_NATIONAL_COLUMNS = ["Investment property", "Second home, or qualifying on foreign income"];

export const FOREIGN_NATIONAL_KEY_REQUIREMENTS: KeyRow[] = [
  {
    label: "Qualifying basis",
    cells: [
      ["The property's rental income (DSCR)."], // VERUS p17
      [{ pre: "Up to", fig: "45%", text: "debt-to-income, on documented foreign income" }], // OBX p73
    ],
  },
  {
    label: "Maximum LTV, purchase",
    cells: [
      [
        { pre: "Up to", fig: "75%", text: "on loans to $1.5M" },
        { fig: "70%", text: "on loans to $2M" },
        { fig: "65%", text: "on loans to $2.5M" },
      ], // VERUS p17: LTV is priced by loan size, so the tiers are published (CLAUDE.md)
      [{ pre: "Up to", fig: "65%" }], // OBX p73
    ],
  },
  {
    label: "Maximum LTV, cash-out",
    cells: [
      [{ pre: "Up to", fig: "70%", text: "on smaller loans, lower on larger ones" }], // VERUS p17
      [{ pre: "Up to", fig: "60%" }], // OBX p73
    ],
  },
  {
    label: "Loan amount",
    cells: [
      [{ fig: "$150,000–$2.5M" }], // VERUS p17
      [{ fig: "$150,000–$1.0M" }], // OBX p73
    ],
  },
  {
    label: "Credit",
    cells: [
      ["No U.S. credit score needed."], // VERUS p17–18
      [{ fig: "680", text: "U.S. credit score, or credit from your home country" }], // OBX p73
    ],
  },
  {
    label: "Reserves",
    cells: [
      [{ fig: "6 months", text: "of payments (PITIA)" }], // VERUS p18
      [{ fig: "12 months", text: "of payments (PITIA)" }], // OBX p73
    ],
  },
  {
    label: "Property types",
    cells: [
      ["Single-family homes, 2–4 units, condos and condotels."], // VERUS p17
      ["Single-family homes, warrantable condos, and 2–4 units on an investment property. No non-warrantable condos or co-ops."], // OBX p73
    ],
  },
];

/* ── HELOC ────────────────────────────────────────────────────────────────────────────────
 * Two programs, one table: Cliffco 4 HELOC, first or second lien (C4 HELOC), and Cliffco 7
 * Equity Advantage HELOC, standalone second only (C7 HMTX, C7 HGL). Each row is the
 * headline across both; no program's floor is presented as the only one. All leverage is
 * CLTV.                                                                                   */

export const HELOC_KEY_REQUIREMENTS: KeyRow[] = [
  {
    label: "Line amount",
    value: [{ pre: "From", fig: "$20,000 to $750,000", text: "depending on the program" }], // C4 HELOC p6, p14 ($20,000–$500,000); C7 HMTX p1 ($50,000–$750,000)
  },
  {
    label: "Maximum CLTV",
    value: [
      { pre: "Up to", fig: "90%", text: "on a primary home, set by your credit score, line amount and property" }, // C7 HMTX p1
    ],
  },
  {
    label: "Minimum credit score",
    value: [
      { fig: "660", text: "depending on the program. Investment properties need a higher score." }, // C7 HGL p29; C7 HMTX p1; C4 HELOC p14
    ],
  },
  {
    label: "Draw at closing",
    value: [
      { pre: "At least", fig: "75%", text: "of the line, depending on the program" }, // C4 HELOC p6 (75%); C7 HGL p62 (80%)
    ],
  },
  {
    label: "Rate and draw period",
    value: [
      "Variable, tied to the WSJ Prime Rate.", // C4 HELOC p5–6; C7 HGL p62
      "A draw period of 3, 5 or 10 years, depending on the program.", // C4 HELOC p14; C7 HGL p62
    ],
  },
  {
    label: "Debt-to-income",
    value: [{ pre: "Up to", fig: "50%", text: "of your monthly income" }], // C4 HELOC p14; C7 HGL p62
  },
  {
    label: "Property types",
    value: ["Single-family homes, PUDs, townhomes, 2–4 units and condos. Which ones qualify depends on the program."], // C4 HELOC p15; C7 HMTX p1
  },
  {
    label: "Reserves",
    value: ["None required."], // C4 HELOC p9 §3.22; C7 HMTX p1
  },
];

/* ── Condos, co-ops and condotels ─────────────────────────────────────────────────────── */

export const CONDO_KEY_REQUIREMENTS: KeyRow[] = [
  {
    label: "Non-warrantable condo LTV",
    value: [
      { pre: "Up to", fig: "80%", text: "on our Non-QM programs, and lower on DSCR loans and home equity lines" }, // C7 MTX p1; C7 MTX p3; C7 HMTX p1
    ],
  },
  {
    label: "Condo desk review",
    value: ["Every non-warrantable condo is reviewed by our condo desk before closing."], // C16 AGL p48; C16 DGL p26
  },
  {
    label: "What a building can have",
    value: [
      "Up to two of these, on our Non-QM programs:",
      { fig: "50%", text: "commercial space, at most" }, // C16 AGL p48
      { fig: "70%", text: "of units owned by investors, at most" }, // C16 AGL p48
      { fig: "30%", text: "of units owned by one entity, at most" }, // C16 AGL p48
      { fig: "25%", text: "of owners behind on HOA dues, at most" }, // C16 AGL p48
      "Litigation that isn't structural and doesn't affect what the units are worth.", // C16 AGL p48
    ],
  },
  {
    label: "Co-ops",
    value: ["Established co-op buildings, after review by our co-op desk. Not available on ITIN loans."], // C16 AGL p49; C16 DGL p27; C7 MTX p4
  },
  {
    label: "Condotels",
    value: ["Considered case by case through an exception review on our Non-QM programs, and on some foreign national investment loans."], // C16 AGL p49; C16 DGL p27; VERUS p17
  },
  {
    label: "Florida condos",
    value: ["Buildings covered by Florida's SB-4D structural safety law need a structural integrity reserve study and milestone inspection, and go through exception review."], // C16 AGL p48
  },
];

/* ── Renovation (RENO pp1–3; one row per program) ─────────────────────────────────────── */

export const RENOVATION_COLUMNS = ["Max LTV, purchase", "Renovation budget", "Loan amount", "Occupancy"];

export const RENOVATION_KEY_REQUIREMENTS: KeyRow[] = [
  {
    label: "FHA 203(k) Standard",
    cells: [
      [{ pre: "Up to", fig: "96.5%" }], // RENO p2
      [{ fig: "$5,000", text: "minimum, no maximum" }], // RENO p3
      [{ fig: "$40,000", text: "up to the FHA limit for your county" }], // RENO p1
      ["Primary home, 1–4 units"], // RENO p1
    ],
  },
  {
    label: "FHA 203(k) Limited",
    cells: [
      [{ pre: "Up to", fig: "96.5%" }], // RENO p2
      [{ fig: "$75,000", text: "maximum, including fees" }], // RENO p3
      [{ fig: "$40,000", text: "up to the FHA limit for your county" }], // RENO p1
      ["Primary home, 1–4 units"], // RENO p1
    ],
  },
  {
    label: "Fannie Mae HomeStyle",
    cells: [
      [{ pre: "Up to", fig: "97%", text: "for first-time buyers, lower for other buyers and homes" }], // RENO p2
      [{ fig: "75%", text: "of the as-completed value, at most" }], // RENO p3
      [{ fig: "$40,000", text: "up to the conforming limit" }], // RENO p1
      ["Primary home (1–4 units), second home or investment property (1 unit)"], // RENO p1
    ],
  },
  {
    label: "Freddie Mac CHOICERenovation",
    cells: [
      [{ pre: "Up to", fig: "97%", text: "for first-time buyers, lower for other buyers and homes" }], // RENO p2
      [{ fig: "75%", text: "of the as-completed value, at most" }], // RENO p3
      [{ fig: "$40,000", text: "up to the conforming limit" }], // RENO p1
      ["Primary home (1–4 units), second home or investment property (1 unit)"], // RENO p1
    ],
  },
  {
    label: "VA Renovation",
    cells: [
      [{ pre: "Up to", fig: "100%" }], // RENO p2
      [{ fig: "$75,000", text: "of repairs, at most" }], // RENO p3
      [{ fig: "$40,000–$1.5M" }], // RENO p1, p3
      ["Primary home, 1–4 units"], // RENO p1
    ],
  },
];

/* ── Refinancing (one row per program; the page intro says what sets each limit) ─────── */

export const REFINANCE_COLUMNS = ["Rate/term refinance", "Cash-out refinance"];

export const REFINANCE_KEY_REQUIREMENTS: KeyRow[] = [
  {
    label: "Conventional",
    cells: [
      [{ pre: "Up to", fig: "97%", text: "depending on the property and who owns your current loan" }], // CSG p95, p99
      [{ pre: "Up to", fig: "80%", text: "depending on the property and how you use it" }], // CSG p95–96
    ],
  },
  {
    label: "FHA",
    cells: [
      [{ pre: "Up to", fig: "97.75%", text: "if you've lived there at least a year, and lower if not" }], // CSG p354
      [{ pre: "Up to", fig: "80%" }], // CSG p354
    ],
  },
  {
    label: "VA",
    cells: [
      [{ pre: "Up to", fig: "125%", text: "on a VA streamline (IRRRL) of an existing VA loan" }], // CSG p484
      [{ pre: "Up to", fig: "100%", text: "depending on your credit score and loan amount" }], // CSG p444
    ],
  },
  {
    label: "Non-QM (bank statement, 1099, P&L)",
    cells: [
      [{ pre: "Up to", fig: "89.99%", text: "on a primary home" }], // C7 MTX p1
      [{ pre: "Up to", fig: "80%", text: "on a primary home" }], // C7 MTX p1
    ],
  },
  {
    label: "DSCR (investment)",
    cells: [
      [{ pre: "Up to", fig: "85%" }], // C16 DSCR p1
      [{ pre: "Up to", fig: "80%" }], // C7 MTX p3
    ],
  },
];

/* ── Conventional (CSG Chapter 5: FNMA Conforming) ────────────────────────────────────── */

export const CONVENTIONAL_KEY_REQUIREMENTS: KeyRow[] = [
  {
    label: "Min down payment",
    value: ["3% (first-time buyers), 5% (non-first-time homebuyers)"], // CSG p95, p99 (unchanged wording from the page)
  },
  {
    label: "Maximum LTV, purchase",
    value: [
      { pre: "Up to", fig: "97%", text: "for first-time buyers. The property and how you'll use it set the limit for your loan" }, // CSG p95, p99
    ],
  },
  {
    label: "Cash-out refinance",
    value: [
      { pre: "Up to", fig: "80%", text: "LTV, set by the property and how you'll use it" }, // CSG p95–96
    ],
  },
  {
    label: "Min credit score",
    value: ["No fixed minimum; set by the automated underwriting decision"], // CSG p95 ("Per DU"), p114
  },
  {
    label: "2026 conforming limit",
    value: [
      { fig: "$832,750", text: "for a 1-unit home in most counties" }, // CSG p98
      { fig: "$1,249,125", text: "in high-cost areas" }, // CSG p98
    ],
  },
  {
    label: "Mortgage insurance",
    value: ["Under 20% down; removable at 80% LTV under certain circumstances*"], // CSG p97 note 1, p129 (unchanged wording from the page)
  },
  {
    label: "Terms",
    value: ["10, 15, 20, 25 and 30-year fixed; 5, 7 and 10-year ARMs"], // CSG p131
  },
  {
    label: "Occupancy",
    value: ["Primary home (1–4 units), second home (1 unit) or investment property (1–4 units)"], // CSG p95–96
  },
];

/* ── FHA (CSG Chapter 5: FHA Conforming and High Balance) ─────────────────────────────── */

export const FHA_KEY_REQUIREMENTS: KeyRow[] = [
  {
    label: "Min down payment",
    value: [{ fig: "3.5%", text: "with a qualifying credit score. A lower score needs a larger down payment." }], // CSG p354 note 3
  },
  {
    label: "Maximum LTV",
    value: [
      { pre: "Up to", fig: "96.5%", text: "on a purchase, set by your credit score" }, // CSG p354
    ],
  },
  {
    label: "Min credit score",
    value: ["No fixed minimum; set by the automated underwriting decision"], // CSG p354 ("Per AUS")
  },
  {
    label: "2026 loan limit",
    value: ["Set by HUD, county by county"], // CSG p354 note 2
  },
  {
    label: "Mortgage insurance",
    value: [
      { fig: "1.75%", text: "upfront, plus an annual premium. How long the annual premium lasts depends on your down payment" }, // CSG p355
    ],
  },
  {
    label: "Gifts and seller credits",
    value: [
      "Gift funds can cover the full down payment.", // CSG p362
      { fig: "6%", text: "of the price is the most a seller can put toward your costs" }, // CSG p399
    ],
  },
  {
    label: "Property types",
    value: ["Primary residence, 1–4 units. A 3–4 unit home needs 3 months of payments in reserve."], // CSG p354, p362
  },
  {
    label: "Max DTI",
    value: ["Set by automated underwriting, with room for compensating factors"], // CSG p364
  },
];

/* ── VA (CSG Chapter 5: VA Conforming and High Balance) ───────────────────────────────── */

export const VA_KEY_REQUIREMENTS: KeyRow[] = [
  {
    label: "Down payment",
    value: ["0% for eligible borrowers with full entitlement"], // CSG p444 (unchanged wording from the page)
  },
  {
    label: "Maximum LTV",
    value: [
      { pre: "Up to", fig: "100%", text: "on a purchase, and on a cash-out refinance with qualifying credit" }, // CSG p444
    ],
  },
  {
    label: "Min credit score",
    value: [
      { fig: "580", text: "and some loans, such as a larger cash-out refinance or a manufactured home, need a higher score" }, // CSG p444
    ],
  },
  {
    label: "Loan amount",
    value: [
      { fig: "$40,000–$1.5M", text: "and with full entitlement, VA county limits don't apply" }, // CSG p444, p449
    ],
  },
  {
    label: "Mortgage insurance",
    value: ["None (VA funding fee applies instead)"], // CSG p444 (unchanged wording from the page)
  },
  {
    label: "Funding fee",
    value: [
      { fig: "2.15%", text: "on first use with no down payment, and more on later use" }, // CSG p459
      "Some borrowers are exempt. Your Certificate of Eligibility shows whether you are.", // CSG p459
    ],
  },
  {
    label: "Reserves",
    value: [
      { fig: "6 months", text: "of payments on a 2–4 unit home when rental income helps you qualify. None on a single-family home" }, // CSG p448
    ],
  },
  {
    label: "Property types",
    value: ["Primary residence, 1–4 units"], // CSG p444
  },
];

/* ── USDA (CSG Chapter 5: USDA Purchase and Non-Streamlined Refinance) ────────────────── */

export const USDA_KEY_REQUIREMENTS: KeyRow[] = [
  {
    label: "Down payment",
    value: ["0%"], // CSG p493 (unchanged wording from the page)
  },
  {
    label: "Maximum loan",
    value: [{ pre: "Up to", fig: "100%", text: "of the appraised value, plus the guarantee fee if you finance it" }], // CSG p493, p514
  },
  {
    label: "Min credit score",
    value: ["No fixed minimum; set by USDA's automated underwriting system (GUS)"], // CSG p493 ("Per GUS")
  },
  {
    label: "Debt-to-income",
    value: [
      "Set by GUS on an automated approval.", // CSG p506
      { pre: "Up to", fig: "41%", text: "of your monthly income on a manual approval, and a little more with strong credit" }, // CSG p507
    ],
  },
  {
    label: "Household income",
    value: ["Can't exceed the limit USDA sets for your county and household size."], // CSG p511
  },
  {
    label: "Fees",
    value: [
      { fig: "1%", text: "upfront guarantee fee, which can be financed" }, // CSG p523
      { fig: "0.35%", text: "annual fee, for the life of the loan" }, // CSG p523
    ],
  },
  {
    label: "Property",
    value: ["A home in a USDA-eligible rural area: single-family homes, PUDs, approved condos, and double-wide manufactured homes built within the last 20 years."], // CSG p516
  },
  {
    label: "Occupancy and term",
    value: ["Primary residence only, on a 30-year fixed rate."], // CSG p493, p516
  },
];

/* ── Conventional, FHA, VA and USDA side by side ──────────────────────────────────────── */

export const AGENCY_COLUMNS = ["Conventional", "FHA", "VA", "USDA"];

export const AGENCY_KEY_REQUIREMENTS: KeyRow[] = [
  {
    label: "Max LTV, purchase",
    cells: [
      [{ pre: "Up to", fig: "97%", text: "for first-time buyers" }], // CSG p95, p99
      [{ pre: "Up to", fig: "96.5%" }], // CSG p354
      [{ pre: "Up to", fig: "100%" }], // CSG p444
      [{ pre: "Up to", fig: "100%", text: "plus the financed guarantee fee" }], // CSG p493, p514
    ],
  },
  {
    label: "Min credit score",
    cells: [
      ["Set by automated underwriting"], // CSG p95, p114
      ["Set by automated underwriting"], // CSG p354
      [{ fig: "580" }], // CSG p444
      ["Set by automated underwriting"], // CSG p493
    ],
  },
  {
    label: "Loan amount",
    cells: [
      [{ pre: "Up to", fig: "$832,750", text: "in most counties, more in high-cost areas" }], // CSG p98
      ["Set by HUD, county by county"], // CSG p354
      [{ fig: "$40,000–$1.5M" }], // CSG p444
      ["Up to 100% of the appraised value"], // CSG p514
    ],
  },
  {
    label: "Cash-out refinance",
    cells: [
      [{ pre: "Up to", fig: "80%" }], // CSG p95
      [{ pre: "Up to", fig: "80%" }], // CSG p354
      [{ pre: "Up to", fig: "100%", text: "with qualifying credit" }], // CSG p444
      ["None. Refinances of existing USDA loans only"], // CSG p493 note 2, p514
    ],
  },
  {
    label: "Insurance or fees",
    cells: [
      ["Mortgage insurance above 80% LTV"], // CSG p97 note 1
      [{ fig: "1.75%", text: "upfront, plus an annual premium" }], // CSG p355
      [{ fig: "2.15%", text: "funding fee on first use with no down payment" }], // CSG p459
      [{ fig: "1%", text: "upfront, plus 0.35% a year" }], // CSG p523
    ],
  },
  {
    label: "Occupancy",
    cells: [
      ["Primary (1–4 units), second home (1 unit), investment (1–4 units)"], // CSG p95–96
      ["Primary home, 1–4 units"], // CSG p354
      ["Primary home, 1–4 units"], // CSG p444
      ["Primary home in a USDA-eligible area"], // CSG p493, p516
    ],
  },
];

/* ── Legal & Medical Professionals Program ────────────────────────────────────────────────
 * One program: Cliffco 3 - Professional Program (C3 PRO), guidelines dated 2026-11-09.
 *   C3 PRO = Cliffco 3 - Medical & Legal Professionals/CLIFFCO 3 - Professional Program-
 *            guidelines and matrix (1).pdf (PDF page numbers; the printed number is 1 lower)
 * Headline figures only: the matrix tiers LTV and reserves by credit score and loan size,
 * and the grid cells stay off the page.                                                   */

export const PROFESSIONAL_KEY_REQUIREMENTS: KeyRow[] = [
  {
    label: "Who qualifies",
    value: [
      "At least one borrower whose income is used to qualify holds an eligible medical or legal degree or license.", // C3 PRO p3 §1.3
      "Lawyers show they passed the state bar. Chiropractors are not eligible.", // C3 PRO p3 §1.3
    ],
  },
  {
    label: "Maximum LTV",
    value: [
      { pre: "Up to", fig: "100%", text: "on a primary-home purchase, set by your credit score and loan amount" }, // C3 PRO p2 §1.1
      { pre: "Up to", fig: "90%", text: "on a second-home purchase" }, // C3 PRO p2 §1.1
    ],
  },
  {
    label: "Mortgage insurance",
    value: ["None required, at any loan-to-value."], // C3 PRO p2 intro
  },
  {
    label: "Minimum credit score",
    value: [{ fig: "680" }], // C3 PRO p2 §1.1
  },
  {
    label: "Loan amount",
    value: [{ fig: "$100,000–$2.5M" }], // C3 PRO p2 §1.1, §1.2
  },
  {
    label: "Debt-to-income",
    value: [
      { pre: "Up to", fig: "50%", text: "of your monthly income, lower on the highest-LTV, ARM and interest-only loans" }, // C3 PRO p2 §1.1 note 2; p8 §1.14.4
    ],
  },
  {
    label: "Reserves",
    value: [
      { pre: "From", fig: "2 months", text: "of payments (PITIA), more on larger loans" }, // C3 PRO p2 §1.1
    ],
  },
  {
    label: "Loan purpose",
    value: ["Purchase or rate-and-term refinance. No cash-out refinance."], // C3 PRO p4 §1.6
  },
  {
    label: "Loan options",
    value: ["15 and 30-year fixed; 5/6, 7/6 and 10/6 ARMs; interest-only on a primary home"], // C3 PRO p2 §1.2
  },
  {
    label: "Property types",
    value: [
      "One-unit homes: single-family (detached or attached), condos and modular homes, as a primary residence or second home.", // C3 PRO p2 §1.1; p10 §1.15.2
      "Not 2–4 units, co-ops, condotels, manufactured or rural homes.", // C3 PRO p2 note 1; p10 §1.15.3
    ],
  },
];
