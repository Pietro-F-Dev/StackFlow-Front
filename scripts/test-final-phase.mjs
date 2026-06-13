import { readFileSync } from "fs";
import { resolve } from "path";

let passed = 0;
let failed = 0;
const eq = (label, got, want) => {
  if (JSON.stringify(got) === JSON.stringify(want)) {
    passed++;
    console.log(`PASS ${label}`);
  } else {
    failed++;
    console.log(`FAIL ${label}\n  got:  ${JSON.stringify(got)}\n  want: ${JSON.stringify(want)}`);
  }
};

// --- 1) Greeting logic (inlined from DashboardPage) ---
function greeting(hour) {
  if (hour < 5) return "Boa madrugada";
  if (hour < 12) return "Bom dia";
  if (hour < 18) return "Boa tarde";
  return "Boa noite";
}
function firstName(name) {
  if (!name) return "";
  return name.trim().split(/\s+/)[0];
}

eq("greeting 0h (madrugada)", greeting(0), "Boa madrugada");
eq("greeting 4h (madrugada)", greeting(4), "Boa madrugada");
eq("greeting 5h (manhã)", greeting(5), "Bom dia");
eq("greeting 11h (manhã)", greeting(11), "Bom dia");
eq("greeting 12h (tarde)", greeting(12), "Boa tarde");
eq("greeting 17h (tarde)", greeting(17), "Boa tarde");
eq("greeting 18h (noite)", greeting(18), "Boa noite");
eq("greeting 23h (noite)", greeting(23), "Boa noite");

eq("firstName simple", firstName("Pietro Minto"), "Pietro");
eq("firstName single", firstName("Pietro"), "Pietro");
eq("firstName trimmed", firstName("  Pietro Minto  "), "Pietro");
eq("firstName empty", firstName(""), "");
eq("firstName undefined", firstName(undefined), "");
eq("firstName multi-space", firstName("Pietro    F    Minto"), "Pietro");

// --- 2) Easter egg window logic ---
const CLICK_WINDOW_MS = 1500;
const CLICKS_TO_UNLOCK = 5;

function simulateClicks(timestamps) {
  let buffer = [];
  let unlocked = false;
  for (const t of timestamps) {
    buffer = [...buffer, t].filter((x) => t - x < CLICK_WINDOW_MS);
    if (buffer.length >= CLICKS_TO_UNLOCK) {
      unlocked = true;
      buffer = [];
    }
  }
  return unlocked;
}

eq("easter egg: 5 fast clicks → unlock", simulateClicks([0, 100, 200, 300, 400]), true);
eq("easter egg: 4 clicks → no unlock", simulateClicks([0, 100, 200, 300]), false);
eq("easter egg: 5 slow clicks (2s apart) → no unlock", simulateClicks([0, 2000, 4000, 6000, 8000]), false);
eq("easter egg: 5 clicks at edge (1499ms span) → unlock", simulateClicks([0, 100, 200, 300, 1499]), true);
eq("easter egg: 5 clicks barely over (1501ms span) → no unlock", simulateClicks([0, 100, 200, 300, 1501]), false);
eq(
  "easter egg: 6 clicks where last 5 are fast → unlock",
  simulateClicks([0, 5000, 5100, 5200, 5300, 5400]),
  true,
);

// --- 3) vercel.json validation ---
const repoRoot = resolve(new URL(".", import.meta.url).pathname.replace(/^\//, "").replace(/^([A-Z]):/i, "$1:") + "..");
const vercelPath = resolve(repoRoot.replace(/^.*?C:/, "C:"), "vercel.json");
try {
  const raw = readFileSync("vercel.json", "utf8");
  const parsed = JSON.parse(raw);
  eq("vercel.json is valid JSON", typeof parsed, "object");
  eq("vercel.json has SPA rewrite", parsed.rewrites?.[0]?.destination, "/index.html");
  eq("vercel.json rewrite source", parsed.rewrites?.[0]?.source, "/(.*)");
  eq(
    "vercel.json has asset cache header",
    parsed.headers?.[0]?.headers?.[0]?.value,
    "public, max-age=31536000, immutable",
  );
} catch (err) {
  failed++;
  console.log(`FAIL vercel.json read/parse: ${err.message}`);
}

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
