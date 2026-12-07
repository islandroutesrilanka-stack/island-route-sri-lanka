#!/usr/bin/env node
/**
 * GetYourGuide product-form helper. It types product copy into the Supplier
 * Portal (supplier.getyourguide.com) and stops. You review every step and click
 * Save / Submit yourself.
 *
 *   node scripts/gyg-fill.mjs --scan
 *       Opens a browser. You log in and open a step of the product form, then press
 *       Enter. It lists every visible field (label, type, selector) and
 *       writes the list to .gyg-scan.json. Read-only.
 *
 *   node scripts/gyg-fill.mjs --config=gyg-product.json --section=p1-basics
 *       Fills the fields listed under sections["p1-basics"] in the config, then asks
 *       which section to do next. Add --dry-run to outline the fields it would
 *       fill without typing anything.
 *
 *       List rows (highlights, inclusions, itinerary stops) are picked with "nth".
 *       The script never clicks, so press "Add" yourself until the rows exist.
 *
 * Options
 *   --cdp=http://127.0.0.1:9222   attach to your own Chrome, started with
 *                                 --remote-debugging-port=9222 (local only)
 *   --profile=DIR                 browser profile dir (default .gyg-profile/)
 *   --url=URL                     start page (default https://supplier.getyourguide.com/)
 *   --allow-host=a,b              extra hosts it may fill on (testing only)
 *   --headless                    no window (testing only)
 *
 * What it will never do
 *   • log in, or read, type or store a password. You log in by hand and the
 *     session stays in the profile dir (gitignored)
 *   • click a button, press Enter, or submit, save or publish anything
 *   • fill password, bank, card, tax-ID, passport or token fields, even if the
 *     config asks it to
 *   • act on any site other than supplier.getyourguide.com (plus any --allow-host you pass)
 *   • read existing field values, except to confirm the ones it just typed
 *
 * Config shape (see scripts/gyg-product.example.json)
 *   { "sections": { "general": [ { "label": "Title", "value": "…" }, … ] } }
 *   A field may also have: "selector" (CSS, instead of label), "exact": true,
 *   "nth": 0 (pick one of several matches), "iframe": "<css>" (for rich-text
 *   editors in an iframe), and "type": "date" | "select" | "check" | "richtext".
 */
import fs from "node:fs";
import path from "node:path";
import readline from "node:readline/promises";
import { chromium } from "playwright";

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, ...v] = a.replace(/^--/, "").split("=");
    return [k, v.length ? v.join("=") : true];
  }),
);
const str = (v) => (typeof v === "string" ? v : null);
const START = str(args.url) ?? "https://supplier.getyourguide.com/";
const ALLOWED = ["supplier.getyourguide.com", ...(str(args["allow-host"])?.split(",").map((s) => s.trim()).filter(Boolean) ?? [])];
const PROFILE = path.resolve(str(args.profile) ?? ".gyg-profile");
const DRY = !!args["dry-run"];
const MODE = args.scan ? "scan" : "fill";

/* Field names, ids, labels and autocomplete hints the script refuses to touch. */
const SENSITIVE =
  /pass(word|wort)?|iban|\bbic\b|swift|credit|card|cvc|cvv|kredit|bank|konto|account.?(no|num)|routing|tax|vat|\bust\b|steuer|ssn|social.?sec|passport|ausweis|token|secret|api.?key|otp|one.?time|verification|2fa|\bcc-/i;
const CONTACT = /@\S+\.|https?:\/\/|www\.|wa\.me|\+\d[\d\s()-]{7,}/i;

const die = (m) => { console.error(m); process.exit(1); };
const hostAllowed = (url) => {
  try {
    const h = new URL(url).hostname;
    return ALLOWED.some((a) => h === a || h.endsWith(`.${a}`));
  } catch { return false; }
};

/* ── config ───────────────────────────────────────────────────────────── */
let sections = {};
if (MODE === "fill") {
  const file = str(args.config) ?? die("Pass --config=gyg-product.json (copy scripts/gyg-product.example.json), or use --scan.");
  try { sections = JSON.parse(fs.readFileSync(file, "utf8")).sections ?? {}; }
  catch (e) { die(`Could not read ${file}: ${e.message}`); }
  if (!Object.keys(sections).length) die(`${file} has no "sections".`);
}

/* ── browser ──────────────────────────────────────────────────────────── */
let context, attached = false;
if (str(args.cdp)) {
  const u = new URL(args.cdp);
  if (!["127.0.0.1", "localhost", "[::1]"].includes(u.hostname)) die("--cdp must point at a browser on this machine (127.0.0.1 / localhost).");
  const browser = await chromium.connectOverCDP(args.cdp);
  attached = true;
  context = browser.contexts()[0] ?? die("That Chrome has no open window.");
  if (!context.pages().some((p) => hostAllowed(p.url()))) await (await context.newPage()).goto(START);
} else {
  const opts = { headless: !!args.headless, viewport: null };
  try { context = await chromium.launchPersistentContext(PROFILE, { ...opts, channel: "chrome" }); }
  catch { context = await chromium.launchPersistentContext(PROFILE, opts); }
  const page = context.pages()[0] ?? (await context.newPage());
  await page.goto(START);
  context.on("close", () => { console.log("\nBrowser closed."); process.exit(0); });
}
/** The most recently opened tab that is on an allowed host. */
const current = () => context.pages().filter((p) => hostAllowed(p.url())).at(-1);

/* ── scan ─────────────────────────────────────────────────────────────── */
async function scan(page) {
  const found = await page.evaluate(() => {
    const vis = (el) => { const r = el.getBoundingClientRect(), s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none"; };
    const t = (s) => (s || "").replace(/\s+/g, " ").trim().slice(0, 80);
    const labelOf = (el) => {
      if (el.labels?.length) return t(el.labels[0].innerText);
      if (el.getAttribute("aria-label")) return t(el.getAttribute("aria-label"));
      const by = el.getAttribute("aria-labelledby");
      if (by) return t(by.split(/\s+/).map((id) => document.getElementById(id)?.innerText ?? "").join(" "));
      for (let p = el.parentElement, i = 0; p && i < 3; p = p.parentElement, i++) {
        const l = p.querySelector("label, legend, h2, h3, h4, [class*='label' i]");
        if (l && !l.contains(el) && t(l.innerText)) return `${t(l.innerText)} (nearby text, use selector)`;
      }
      return "";
    };
    const sel = (el) => el.id ? `#${CSS.escape(el.id)}` : el.getAttribute("name") ? `${el.tagName.toLowerCase()}[name="${el.getAttribute("name")}"]` : "";
    const fields = [...document.querySelectorAll("input, textarea, select, [contenteditable=''], [contenteditable='true'], [role='textbox'], [role='combobox']")]
      .filter(vis)
      .map((el) => {
        const type = el.isContentEditable && el.tagName !== "INPUT" && el.tagName !== "TEXTAREA" ? "richtext" : (el.getAttribute("type") || el.tagName).toLowerCase();
        return {
          label: labelOf(el), type, selector: sel(el),
          placeholder: el.getAttribute("placeholder") || undefined,
          options: el.tagName === "SELECT" ? [...el.options].slice(0, 40).map((o) => t(o.label)) : undefined,
        };
      })
      .filter((f) => !["hidden", "submit", "button", "reset", "image"].includes(f.type));
    const iframes = [...document.querySelectorAll("iframe")].filter(vis).map((f) => (f.id ? `#${CSS.escape(f.id)}` : f.title ? `iframe[title="${f.title}"]` : "iframe"));
    return { fields, iframes };
  });
  const where = new URL(page.url()).pathname; // never the query string
  for (const f of found.fields) {
    const flag = f.type === "password" || SENSITIVE.test(`${f.label} ${f.selector}`) ? "  [sensitive: will be skipped]" : "";
    console.log(`  ${(f.label || "(no label)").padEnd(46)} ${f.type.padEnd(10)} ${f.selector || "-"}${flag}`);
    if (f.options) console.log(`      options: ${f.options.join(" | ")}`);
  }
  if (found.iframes.length) console.log(`  iframes (rich-text editors?): ${found.iframes.join(", ")}`);
  const out = path.resolve(".gyg-scan.json");
  const prev = fs.existsSync(out) ? JSON.parse(fs.readFileSync(out, "utf8")) : {};
  prev[where] = found;
  fs.writeFileSync(out, JSON.stringify(prev, null, 2));
  console.log(`\n${found.fields.length} field(s) on ${where}. Saved to .gyg-scan.json`);
}

/* ── fill ─────────────────────────────────────────────────────────────── */
async function locate(page, f) {
  const root = f.iframe ? page.frameLocator(f.iframe) : page;
  // Exact label text first ("Title" must not grab "Subtitle"), then a looser match unless "exact": true.
  const byLabel = (exact) => [root.getByLabel(f.label, { exact }), root.getByPlaceholder(f.label, { exact }), root.getByRole("textbox", { name: f.label, exact }), root.getByRole("combobox", { name: f.label, exact })];
  const cands = f.selector ? [root.locator(f.selector)]
    : f.label ? [...byLabel(true), ...(f.exact ? [] : byLabel(false))]
    : f.iframe ? [root.locator("body[contenteditable], [contenteditable='true']")]
    : [];
  for (const c of cands) {
    const loc = c.filter({ visible: true });
    const n = await loc.count();
    if (!n) continue;
    if (n > 1 && f.nth == null) return { err: `${n} matches. Add "nth" or use a "selector"` };
    return { loc: loc.nth(f.nth ?? 0) };
  }
  return { err: "not found on this page" };
}

async function fill(page, name) {
  const fields = sections[name];
  if (!Array.isArray(fields)) return console.log(`No section "${name}" in the config. Have: ${Object.keys(sections).join(", ")}`);
  let done = 0, skipped = 0;
  console.log(`\n${DRY ? "Dry run: " : ""}filling "${name}" on ${new URL(page.url()).pathname}`);
  for (const f of fields) {
    const tag = f.label ?? f.selector ?? f.iframe;
    const show = typeof f.value === "string" ? `"${f.value.replace(/\s+/g, " ").slice(0, 50)}${f.value.length > 50 ? "…" : ""}"` : JSON.stringify(f.value);
    const skip = (why) => { skipped++; console.log(`  ✗ ${tag}: ${why}`); };
    try {
      const { loc, err } = await locate(page, f);
      if (err) { skip(err); continue; }
      const el = await loc.evaluate((e) => ({
        tag: e.tagName.toLowerCase(), type: (e.getAttribute("type") || "").toLowerCase(),
        hint: [e.getAttribute("name"), e.id, e.getAttribute("autocomplete"), e.getAttribute("aria-label"), e.labels?.[0]?.innerText].filter(Boolean).join(" "),
        rich: e.isContentEditable,
      }));
      if (el.tag === "button" || (el.tag === "input" && ["submit", "button", "image", "reset", "file", "password", "hidden"].includes(el.type)))
        { skip(`refusing to touch a ${el.type || el.tag} control`); continue; }
      if (SENSITIVE.test(`${el.hint} ${f.label ?? ""}`)) { skip("looks like a credential / payment / ID field. Fill it yourself"); continue; }
      if (typeof f.value === "string" && f.type !== "date" && CONTACT.test(f.value)) console.log(`  ! ${tag}: value contains contact details or a link. GetYourGuide rejects contact details in listings, so remove it`);

      if (DRY) { await loc.evaluate((e) => { e.style.outline = "2px dashed #d97706"; e.style.outlineOffset = "2px"; }); done++; console.log(`  · ${tag} ← ${show}`); continue; }

      const kind = f.type ?? (el.type === "checkbox" || el.type === "radio" ? "check" : el.tag === "select" ? "select" : el.rich && el.tag !== "input" && el.tag !== "textarea" ? "richtext" : "text");
      if (kind === "check") {
        f.value === false ? await loc.uncheck() : await loc.check();
      } else if (kind === "select") {
        await loc.selectOption({ label: String(f.value) }).catch(() => loc.selectOption(String(f.value)));
      } else if (kind === "richtext") {
        await loc.click();
        await loc.press("ControlOrMeta+a");
        await page.keyboard.insertText(String(f.value));
      } else {
        await loc.fill(String(f.value)); // fill() never presses Enter
      }
      await loc.evaluate((e) => { e.style.outline = "2px solid #16a34a"; e.style.outlineOffset = "2px"; e.blur?.(); });

      // Confirm it stuck (controlled inputs sometimes reject programmatic values).
      let ok = true;
      if (kind === "text" || kind === "date") ok = (await loc.inputValue()) === String(f.value);
      else if (kind === "check") ok = (await loc.isChecked()) === (f.value !== false);
      done++;
      console.log(`  ${ok ? "✓" : "!"} ${tag} ← ${show}${ok ? "" : "  (value didn't stick. Check it)"}`);
    } catch (e) {
      skip(e.message.split("\n")[0]);
    }
  }
  console.log(`\n${done} filled, ${skipped} skipped. Nothing was saved or submitted: review the section in the browser and click Save yourself.`);
}

/* ── loop ─────────────────────────────────────────────────────────────── */
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
console.log(`\nLog in yourself in the browser window (this script never touches the login).`);
let section = str(args.section);
for (;;) {
  const q = MODE === "scan"
    ? "\nOpen the step of the product form to scan, then press Enter (q = quit): "
    : `\nOpen the section in the browser, then press Enter to fill "${section ?? "?"}", or type a section name [${Object.keys(sections).join(", ")}] (q = quit): `;
  const ans = (await rl.question(q)).trim();
  if (ans === "q" || ans === "quit") break;
  if (MODE === "fill" && ans) section = ans;
  const page = current();
  if (!page) { console.log(`No tab open on ${ALLOWED.join(" / ")}. Nothing done.`); continue; }
  if (MODE === "scan") await scan(page);
  else if (!section) console.log("Which section? Type its name.");
  else await fill(page, section);
}

if (attached) { console.log("Detached. Your Chrome stays open."); process.exit(0); }
const confirm = (await rl.question('Quitting closes this browser window, and anything you haven\'t saved in GetYourGuide is lost. Type "yes" to close: ')).trim();
if (confirm !== "yes") { console.log("Leaving it open. Close the browser window when you're done."); rl.close(); await new Promise(() => {}); }
await context.close();
process.exit(0);
