#!/usr/bin/env node
/**
 * HubSpot embed forms: check access and back them up.
 *
 * The NJ grant page and the three cliffcomn.com pages embed HubSpot forms, so their consent
 * wording lives in HubSpot rather than this repo. This script reads them through the HubSpot API
 * with the private-app token in google-ads/.env (HUBSPOT_TOKEN). It never prints the token.
 *
 *   node scripts/hubspot-forms.cjs check    which scopes the token has (needs "forms" to edit)
 *   node scripts/hubspot-forms.cjs backup   save each form's full definition to
 *                                           google-ads/hubspot-form-backups/<date>/<id>.json
 *
 * There is deliberately no write command yet. One gets added only after the backups have been
 * read and the change has been agreed, so a restore is always possible.
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const ENV = path.join(ROOT, "google-ads", ".env");

const FORMS = {
  "d614cef1-1fd7-4a16-bce3-a3832c5be61c": "NJ grant (cliffcomortgage.com/nj-grant-program/)",
  "e42a309d-1520-473c-8bd2-777240aacfbc": "MN homepage (cliffcomn.com)",
  "addd8c42-9e6a-40c0-a3bf-cbbe90331e8b": "MN DSCR (cliffcomn.com/dscr-loans-minnesota/)",
  "92ae9b61-8e3f-4dba-9675-cd276ea8f20a": "MN HELOC (cliffcomn.com/heloc-minnesota/)",
};

function token() {
  if (!fs.existsSync(ENV)) throw new Error("google-ads/.env not found");
  const m = fs.readFileSync(ENV, "utf8").match(/^HUBSPOT_TOKEN\s*=\s*["']?([^"'\r\n]+)/m);
  if (!m) throw new Error("HUBSPOT_TOKEN is not set in google-ads/.env");
  return m[1].trim();
}

async function check() {
  const res = await fetch("https://api.hubapi.com/oauth/v2/private-apps/get/access-token-info", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ tokenKey: token() }),
  });
  const j = await res.json();
  if (!res.ok) return console.log(`Token check failed (${res.status}): ${j.message ?? "no message"}`);
  const scopes = j.scopes ?? [];
  console.log(`Private app ID: ${j.appId ?? "?"} · portal ${j.hubId ?? "?"}`);
  console.log(`Scopes (${scopes.length}): ${scopes.join(", ")}`);
  console.log(scopes.includes("forms") ? "✓ Can read and edit forms." : "✗ No \"forms\" scope: add it to the private app in HubSpot first.");
}

async function backup() {
  const dir = path.join(ROOT, "google-ads", "hubspot-form-backups", new Date().toISOString().slice(0, 10));
  fs.mkdirSync(dir, { recursive: true });
  for (const [id, name] of Object.entries(FORMS)) {
    const res = await fetch(`https://api.hubapi.com/marketing/v3/forms/${id}`, {
      headers: { Authorization: `Bearer ${token()}` },
    });
    if (!res.ok) { console.log(`✗ ${name}: ${res.status}`); continue; }
    const form = await res.json();
    fs.writeFileSync(path.join(dir, `${id}.json`), JSON.stringify(form, null, 2));
    const fields = (form.fieldGroups ?? []).flatMap((g) => g.fields ?? []);
    console.log(`✓ ${name}: ${fields.length} fields, saved`);
    for (const f of fields) {
      if (f.fieldType === "single_checkbox" || f.fieldType === "multiple_checkboxes" || /consent|sms|terms/i.test(f.name)) {
        console.log(`    checkbox ${f.name}${f.required ? " (required)" : ""}: ${String(f.label ?? "").replace(/<[^>]+>/g, "").slice(0, 140)}`);
      }
    }
    const lc = form.legalConsentOptions;
    if (lc && lc.type && lc.type !== "none") console.log(`    legal consent block: ${lc.type}`);
  }
  console.log(`Backups in ${path.relative(ROOT, dir)}`);
}

const cmd = process.argv[2];
({ check, backup }[cmd] ?? (() => console.log("Usage: node scripts/hubspot-forms.cjs check|backup")))().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
