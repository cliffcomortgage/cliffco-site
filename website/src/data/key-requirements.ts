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
 * Rules these tables follow:
 *  - Where Cliffco sells a product through more than one program, a line gives the best case
 *    across them and the conditions that go with it, or the table splits into columns.
 *  - When a matrix tiers a number by loan size or credit score, the tiers are published.
 *  - Non-QM, DSCR and HELOC leverage is stated as maximum LTV/CLTV, never "X% down". A
 *    down-payment percentage is a trigger term (see data/trigger-disclaimers.ts); the agency
 *    tables keep the down-payment wording their pages already carried and add none.
 *  - A line is a phrase (set in Outfit) or { fig, text }, where fig is a real figure and is
 *    set in IBM Plex Mono. Mono never sets a sentence.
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

/** One line in a cell: a phrase, or a figure followed by the words that qualify it. */
export type KeyLine = string | { fig: string; text?: string };

/** One row. `value` for a single-column table; `cells` (one per column) otherwise. */
export type KeyRow = { label: string; value?: KeyLine[]; cells?: KeyLine[][] };

/* ── Shared Non-QM rows (bank statement, 1099, P&L, full doc) ─────────────────────────────
 * Two programs: Cliffco 1-6 (C16 ALT, 90% on a purchase, $150,000 minimum) and Cliffco 7
 * (C7 MTX, 89.99% cap, $100,000 minimum, a 620 grid on p2).                               */

const NONQM_CREDIT: KeyRow = {
  label: "Minimum credit score",
  value: [
    { fig: "620", text: "on loans up to $2.0M, with a maximum LTV of 75% on a primary home" }, // C7 MTX p2
    { fig: "660", text: "on our standard programs. The highest LTVs need 700 to 720" }, // C16 ALT p1; C7 MTX p1
  ],
};

const NONQM_LTV: KeyRow = {
  label: "Maximum LTV",
  value: [
    { fig: "90%", text: "on a primary-home purchase, with 700+ credit on loans up to $1.0M, or 720+ up to $1.5M" }, // C16 ALT p1
    { fig: "85%", text: "on a second home or investment property, with 720+ credit on loans up to $1.5M" }, // C7 MTX p1
    { fig: "80%", text: "on a cash-out refinance of your primary home, with 680+ credit on loans up to $1.5M" }, // C7 MTX p1
  ],
};

const NONQM_LOAN: KeyRow = {
  label: "Loan amount",
  value: [
    { fig: "$100,000–$3.5M", text: "Above $3.0M, only a primary-home purchase or rate/term refinance, at up to 75% LTV with 700+ credit" }, // C7 MTX p1; C16 ALT p1
  ],
};

const NONQM_DTI: KeyRow = {
  label: "Debt-to-income",
  value: [
    { fig: "50%", text: "standard" }, // C16 AGL p12; C7 MTX p2
    { fig: "55%", text: "on a primary home with 700+ credit and an LTV of 80% or less. Not available to first-time buyers" }, // C7 MTX p1; C16 AGL p12
  ],
};

const NONQM_RESERVES: KeyRow = {
  label: "Reserves",
  value: [
    { fig: "3 months", text: "of payments (PITIA) on loans up to $500,000 at 80% LTV or less, rising with the loan amount to 12 months above $2.5M" }, // C16 AGL p13
  ],
};

const NONQM_PROPERTY: KeyRow = {
  label: "Property types",
  value: [
    "Single-family homes, PUDs, townhomes, condos and 2–4 units. Non-warrantable condos and 2–4 units go up to 80% LTV, and rural homes are purchase-only at up to 75%.", // C7 MTX p1
  ],
};

/* ── DSCR ─────────────────────────────────────────────────────────────────────────────────
 * Two programs: Cliffco 1-6 (C16 DSCR, 85% max, to $3.0M) and Cliffco 7 (C7 MTX p3, 640
 * floor, 80% cash-out, to $2.5M), plus Cliffco 7's 5–9 unit program (C7 59).              */

export const DSCR_KEY_REQUIREMENTS: KeyRow[] = [
  {
    label: "Minimum credit score",
    value: [
      { fig: "640", text: "with a DSCR of 1.00 or higher, on loans up to $1.5M (max 70% LTV)" }, // C7 MTX p3
      { fig: "680", text: "for a DSCR below 1.00, or a short-term rental" }, // C16 DSCR p1; C16 DGL p20
      { fig: "700", text: "for first-time investors" }, // C16 DGL p6; C7 MTX p3
    ],
  },
  {
    label: "Minimum DSCR",
    value: [
      { fig: "0.75", text: "on a long-term rental. Below 1.00 the maximum LTV is lower" }, // C16 DGL p19; C7 MTX p3
      { fig: "1.00", text: "on a short-term rental, and for first-time investors" }, // C16 DGL p20, p6
      { fig: "1.15", text: "on a 5–9 unit property" }, // C7 59 p1
    ],
  },
  {
    label: "Maximum LTV",
    value: [
      { fig: "85%", text: "on a purchase with a DSCR of 1.00 or higher, 720+ credit and a loan up to $1.5M (a rate/term refinance needs 740+ for the same)" }, // C16 DSCR p1
      { fig: "80%", text: "on a cash-out refinance with a DSCR of 1.00 or higher, 720+ credit and a loan up to $1.5M" }, // C7 MTX p3
      { fig: "75%", text: "with a DSCR below 1.00 and 700+ credit, on a purchase or rate/term refinance" }, // C16 DSCR p1; C7 MTX p3
      { fig: "70%", text: "on a purchase or rate/term refinance above $2.0M, up to $3.0M (700+ credit)" }, // C16 DSCR p1
    ],
  },
  {
    label: "Loan amount",
    value: [
      { fig: "$100,000–$3.0M", text: "on 1–4 unit properties. Loans above $2.5M need 700+ credit" }, // C16 DSCR p1
      { fig: "$350,000–$2.5M", text: "on 5–9 unit properties" }, // C7 59 p1
    ],
  },
  {
    label: "Reserves",
    value: [
      { fig: "3 months", text: "of payments (PITIA) on smaller loans, rising to 9 months on loans above $2.0M" }, // C16 DSCR p1; C7 MTX p3
      { fig: "6 months", text: "on a 5–9 unit property" }, // C7 59 p1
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
      { fig: "0%", text: "when your client confirms you have no job-related expenses" }, // C16 AGL p26–27
      { fig: "10%", text: "taken off your gross 1099 income when they can't" }, // C16 AGL p26–27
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
      { fig: "15%–85%", text: "expense factor on business statements, set by your business type and staff size. Some programs use a flat 50%" }, // C16 AGL p30–31; C7 GL p86
      "A profit and loss or expense statement prepared by a tax professional can replace the factor, with a 15% floor. Never a P&L you prepare yourself.", // C16 AGL p31–32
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
      { fig: "80%", text: "maximum LTV on a purchase and 70% on a refinance, with two months of bank statements" }, // C7 MTX p1–2; C16 AGL p32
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
      { fig: "84 months", text: "Your eligible assets are divided by 84 to give a monthly income" }, // C16 AGL p34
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
    value: [{ fig: "660", text: "The highest LTVs need 700 to 720" }], // C16 ALT p1; C7 MTX p1
  },
  {
    label: "Maximum LTV",
    value: [
      { fig: "90%", text: "on a primary-home purchase, with 700+ credit on loans up to $1.0M, or 720+ up to $1.5M" }, // C16 ALT p1
      { fig: "85%", text: "on a second home, with 680+ credit on loans up to $1.0M" }, // C16 ALT p1
      { fig: "80%", text: "on an investment property, with 660+ credit on loans up to $1.5M" }, // C16 ALT p1
      "One of our two programs caps asset utilization at 80% LTV, on a purchase or rate/term refinance only.", // C7 MTX p1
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
      { fig: "680", text: "on a primary home, with a U.S. credit report and established tradelines" }, // C7 MTX p4
      { fig: "700", text: "on a second home or investment property" }, // C7 MTX p4
    ],
  },
  {
    label: "Maximum LTV",
    value: [
      { fig: "80%", text: "on a primary-home purchase or rate/term refinance, with 700+ credit" }, // C7 MTX p4
      { fig: "75%", text: "on a primary home with credit in the 680s" }, // C7 MTX p4
      { fig: "70%", text: "on a second home or investment property, with 700+ credit" }, // C7 MTX p4
      { fig: "65%", text: "on a cash-out refinance, with 720+ credit" }, // C7 MTX p4
    ],
  },
  {
    label: "Loan amount",
    value: [
      { fig: "$100,000–$1.5M", text: "Cash out up to $500,000" }, // C7 MTX p4
    ],
  },
  {
    label: "Debt-to-income",
    value: [{ fig: "50%", text: "maximum" }], // C7 MTX p4
  },
  {
    label: "Reserves",
    value: [
      { fig: "3 months", text: "of payments (PITIA), from your own funds" }, // C7 MTX p4
      { fig: "6 months", text: "on a cash-out refinance, a second home or an investment property" }, // C7 MTX p4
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
 * foreign-income path (OBX p73 §16.5).                                                    */

export const FOREIGN_NATIONAL_COLUMNS = ["Investment property", "Second home, or qualifying on foreign income"];

export const FOREIGN_NATIONAL_KEY_REQUIREMENTS: KeyRow[] = [
  {
    label: "Qualifying basis",
    cells: [
      ["The property's rental income (DSCR). Below 1.00 is allowed at a lower LTV."], // VERUS p17
      [{ fig: "45%", text: "maximum debt-to-income, on documented foreign income" }], // OBX p73
    ],
  },
  {
    label: "Maximum LTV, purchase",
    cells: [
      [
        { fig: "75%", text: "on loans up to $1.5M" }, // VERUS p17
        { fig: "70%", text: "up to $2.0M" }, // VERUS p17
        { fig: "65%", text: "up to $2.5M" }, // VERUS p17
      ],
      [{ fig: "65%", text: "on loans up to $1.0M" }], // OBX p73
    ],
  },
  {
    label: "Maximum LTV, cash-out",
    cells: [
      [{ fig: "70%", text: "on loans up to $1.0M, stepping down above that" }], // VERUS p17
      [{ fig: "60%", text: "Cash out up to $250,000" }], // OBX p73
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
      ["Single-family homes. 2–4 units, condos and condotels go up to 70% LTV."], // VERUS p17
      ["Single-family homes. Warrantable condos, and 2–4 units on an investment property, go up to 60% LTV. No non-warrantable condos or co-ops."], // OBX p73
    ],
  },
];

/* ── HELOC ────────────────────────────────────────────────────────────────────────────────
 * Column 1 = Cliffco 4 HELOC, first or second lien (C4 HELOC). Column 2 = Cliffco 7 Equity
 * Advantage HELOC, standalone second only (C7 HMTX, C7 HGL). All leverage is CLTV.        */

export const HELOC_COLUMNS = ["First or second lien", "Second lien, higher CLTV"];

export const HELOC_KEY_REQUIREMENTS: KeyRow[] = [
  {
    label: "Line amount",
    cells: [
      [{ fig: "$20,000–$500,000" }], // C4 HELOC p6, p14
      [{ fig: "$50,000–$750,000" }], // C7 HMTX p1
    ],
  },
  {
    label: "Maximum CLTV",
    cells: [
      [
        { fig: "85%", text: "on a primary home, 740+ credit" }, // C4 HELOC p14
        { fig: "80%", text: "on a second home, 740+" }, // C4 HELOC p14
        { fig: "75%", text: "on an investment property, 740+" }, // C4 HELOC p14
      ],
      [
        { fig: "90%", text: "on a primary home, with 700+ credit on lines up to $350,000, or 720+ up to $500,000" }, // C7 HMTX p1
        { fig: "85%", text: "on a second home, 700+ credit, lines up to $350,000" }, // C7 HMTX p1
        { fig: "80%", text: "on an investment property, 700+ credit, lines up to $500,000" }, // C7 HMTX p1; C7 HGL p29
      ],
    ],
  },
  {
    label: "Minimum credit score",
    cells: [
      [
        { fig: "680", text: "on a primary home (lines up to $250,000) or a second home" }, // C4 HELOC p14
        { fig: "700", text: "on an investment property" }, // C4 HELOC p14
      ],
      [
        { fig: "660", text: "on a primary or second home" }, // C7 HGL p29; C7 HMTX p1
        { fig: "700", text: "on an investment property" }, // C7 HGL p29 (the matrix prices 660; the guideline floor is used)
      ],
    ],
  },
  {
    label: "Draw at closing",
    cells: [
      [{ fig: "75%", text: "of the line, or all of it on a line under $50,000" }], // C4 HELOC p6
      [{ fig: "80%", text: "of the line, and at least $50,000" }], // C7 HGL p62
    ],
  },
  {
    label: "Rate and draw period",
    cells: [
      ["Variable, tied to the WSJ Prime Rate. Draw period of 3, 5 or 10 years."], // C4 HELOC p5–6, p14
      ["Variable, tied to the WSJ Prime Rate. Interest-only draw period of 3 or 5 years."], // C7 HGL p62
    ],
  },
  {
    label: "Debt-to-income",
    cells: [
      [{ fig: "50%", text: "maximum" }], // C4 HELOC p14
      [{ fig: "50%", text: "maximum, or 43% on a line above $500,000" }], // C7 HGL p62
    ],
  },
  {
    label: "Property types",
    cells: [
      ["Single-family homes. Warrantable condos go up to 80% CLTV and 2–4 units up to 65%. No non-warrantable condos or co-ops."], // C4 HELOC p15
      ["Single-family homes, PUDs, townhomes, 2–4 units and condos. Non-warrantable condos go up to 75% CLTV. No rural homes or condotels."], // C7 HMTX p1
    ],
  },
  {
    label: "Reserves",
    cells: [["None required."], ["None required."]], // C4 HELOC p9 §3.22; C7 HMTX p1
  },
];

/* ── Condos, co-ops and condotels ─────────────────────────────────────────────────────── */

export const CONDO_KEY_REQUIREMENTS: KeyRow[] = [
  {
    label: "Non-warrantable condo LTV",
    value: [
      { fig: "80%", text: "maximum on a bank statement, 1099, P&L or asset utilization loan" }, // C7 MTX p1
      { fig: "75%", text: "maximum on a DSCR investor loan" }, // C7 MTX p3
      { fig: "75%", text: "maximum CLTV on a home equity line" }, // C7 HMTX p1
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
    value: [
      "Considered case by case through an exception review on our Non-QM programs.", // C16 AGL p49; C16 DGL p27
      { fig: "70%", text: "maximum LTV when a foreign national buys one as an investment" }, // VERUS p17
    ],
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
      [{ fig: "96.5%" }], // RENO p2
      [{ fig: "$5,000", text: "minimum, no maximum" }], // RENO p3
      [{ fig: "$40,000", text: "up to the FHA limit for your county" }], // RENO p1
      ["Primary home, 1–4 units"], // RENO p1
    ],
  },
  {
    label: "FHA 203(k) Limited",
    cells: [
      [{ fig: "96.5%" }], // RENO p2
      [{ fig: "$75,000", text: "maximum, including fees" }], // RENO p3
      [{ fig: "$40,000", text: "up to the FHA limit for your county" }], // RENO p1
      ["Primary home, 1–4 units"], // RENO p1
    ],
  },
  {
    label: "Fannie Mae HomeStyle",
    cells: [
      [
        { fig: "97%", text: "for first-time buyers" }, // RENO p2
        { fig: "95%", text: "on a 1–4 unit primary home" }, // RENO p2
        { fig: "90%", text: "second home; 85% investment" }, // RENO p2
      ],
      [{ fig: "75%", text: "of the as-completed value, at most" }], // RENO p3
      [{ fig: "$40,000", text: "up to the conforming limit" }], // RENO p1
      ["Primary home (1–4 units), second home or investment property (1 unit)"], // RENO p1
    ],
  },
  {
    label: "Freddie Mac CHOICERenovation",
    cells: [
      [
        { fig: "97%", text: "for first-time buyers" }, // RENO p2
        { fig: "95%", text: "on a 1–4 unit primary home" }, // RENO p2
        { fig: "90%", text: "second home; 85% investment" }, // RENO p2
      ],
      [{ fig: "75%", text: "of the as-completed value, at most" }], // RENO p3
      [{ fig: "$40,000", text: "up to the conforming limit" }], // RENO p1
      ["Primary home (1–4 units), second home or investment property (1 unit)"], // RENO p1
    ],
  },
  {
    label: "VA Renovation",
    cells: [
      [{ fig: "100%" }], // RENO p2
      [{ fig: "$75,000", text: "of repairs, at most" }], // RENO p3
      [{ fig: "$40,000–$1.5M" }], // RENO p1, p3
      ["Primary home, 1–4 units"], // RENO p1
    ],
  },
];

/* ── Refinancing (one row per program) ────────────────────────────────────────────────── */

export const REFINANCE_COLUMNS = ["Rate/term refinance", "Cash-out refinance"];

export const REFINANCE_KEY_REQUIREMENTS: KeyRow[] = [
  {
    label: "Conventional",
    cells: [
      [{ fig: "95%", text: "on a 1–4 unit primary home, or 97% on a 1-unit home when Fannie Mae owns your current loan" }], // CSG p95, p99
      [
        { fig: "80%", text: "on a 1-unit primary home" }, // CSG p95
        { fig: "75%", text: "on 2–4 units, a second home or a 1-unit investment property" }, // CSG p95–96
      ],
    ],
  },
  {
    label: "FHA",
    cells: [
      [{ fig: "97.75%", text: "or 85% if you've lived there less than 12 months" }], // CSG p354
      [{ fig: "80%" }], // CSG p354
    ],
  },
  {
    label: "VA",
    cells: [
      [{ fig: "125%", text: "on a VA streamline (IRRRL) of an existing VA loan, with 600+ credit and a conforming loan amount" }], // CSG p484
      [
        { fig: "100%", text: "with 600+ credit and a conforming loan amount" }, // CSG p444
        { fig: "90%", text: "with 580+ credit" }, // CSG p444
      ],
    ],
  },
  {
    label: "Non-QM (bank statement, 1099, P&L)",
    cells: [
      [{ fig: "89.99%", text: "on a primary home, with 720+ credit on loans up to $1.5M" }], // C7 MTX p1
      [{ fig: "80%", text: "on a primary home with 680+ credit, or a second home or investment property with 720+, on loans up to $1.5M" }], // C7 MTX p1
    ],
  },
  {
    label: "DSCR (investment)",
    cells: [
      [{ fig: "85%", text: "with a DSCR of 1.00 or higher, 740+ credit, loans up to $1.5M" }], // C16 DSCR p1
      [{ fig: "80%", text: "with a DSCR of 1.00 or higher, 720+ credit, loans up to $1.5M" }], // C7 MTX p3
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
      { fig: "97%", text: "on a fixed-rate, 1-unit primary home, with at least one first-time buyer" }, // CSG p95, p99
      { fig: "95%", text: "on a 2–4 unit primary home, or with an adjustable rate" }, // CSG p95
      { fig: "90%", text: "on a second home" }, // CSG p96
      { fig: "85%", text: "on a 1-unit investment property, 75% on 2–4 units" }, // CSG p96
    ],
  },
  {
    label: "Cash-out refinance",
    value: [
      { fig: "80%", text: "on a 1-unit primary home, 75% on 2–4 units" }, // CSG p95
      { fig: "75%", text: "on a second home or 1-unit investment property, 70% on 2–4 investment units" }, // CSG p96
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
    value: ["3.5% (580+ FICO); 10% (500–579 FICO)"], // CSG p354 (unchanged wording from the page)
  },
  {
    label: "Maximum LTV",
    value: [
      { fig: "96.5%", text: "on a purchase with 580+ credit, 90% with a score of 500–579" }, // CSG p354
      { fig: "97.75%", text: "on a rate/term refinance" }, // CSG p354
      { fig: "80%", text: "on a cash-out refinance" }, // CSG p354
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
      { fig: "1.75%", text: "upfront, plus an annual premium of 0.50% to 0.75% on terms over 15 years" }, // CSG p355
      "The annual premium runs 11 years at 90% LTV or less, and for the life of the loan above that.", // CSG p355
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
      { fig: "100%", text: "on a purchase" }, // CSG p444
      { fig: "100%", text: "on a cash-out refinance with 600+ credit and a conforming loan amount, or 90% from 580" }, // CSG p444
    ],
  },
  {
    label: "Min credit score",
    value: [
      { fig: "580" }, // CSG p444
      { fig: "600", text: "on a cash-out refinance above 90% LTV" }, // CSG p444
      { fig: "640", text: "on a manufactured home" }, // CSG p444
    ],
  },
  {
    label: "Loan amount",
    value: [
      { fig: "$40,000–$1.5M", text: "With full entitlement, VA county limits don't apply" }, // CSG p444, p449
    ],
  },
  {
    label: "Mortgage insurance",
    value: ["None (VA funding fee applies instead)"], // CSG p444 (unchanged wording from the page)
  },
  {
    label: "Funding fee",
    value: [
      { fig: "2.15%", text: "on first use with no down payment, 3.3% on later use" }, // CSG p459
      "Waived for active-duty Purple Heart recipients. Your Certificate of Eligibility shows whether you're exempt.", // CSG p459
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
    value: [{ fig: "100%", text: "of the appraised value, plus the guarantee fee if you finance it" }], // CSG p493, p514
  },
  {
    label: "Min credit score",
    value: ["No fixed minimum; set by USDA's automated underwriting system (GUS)"], // CSG p493 ("Per GUS")
  },
  {
    label: "Debt-to-income",
    value: [
      "Set by GUS on an automated approval.", // CSG p506
      { fig: "29% / 41%", text: "housing and total on a manual approval, up to 32% / 44% when every borrower has 680+ credit" }, // CSG p507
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
      [{ fig: "97%", text: "1-unit primary home, first-time buyer, fixed rate" }], // CSG p95, p99
      [{ fig: "96.5%", text: "with 580+ credit, 90% at 500–579" }], // CSG p354
      [{ fig: "100%" }], // CSG p444
      [{ fig: "100%", text: "plus the financed guarantee fee" }], // CSG p493, p514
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
      [{ fig: "$832,750", text: "1 unit, most counties; $1,249,125 in high-cost areas" }], // CSG p98
      ["Set by HUD, county by county"], // CSG p354
      [{ fig: "$40,000–$1.5M" }], // CSG p444
      ["Up to 100% of the appraised value"], // CSG p514
    ],
  },
  {
    label: "Cash-out refinance",
    cells: [
      [{ fig: "80%", text: "1-unit primary home" }], // CSG p95
      [{ fig: "80%" }], // CSG p354
      [{ fig: "100%", text: "with 600+ credit on a conforming loan, 90% from 580" }], // CSG p444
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
