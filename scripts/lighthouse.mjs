// Lighthouse (mobile preset, simulated slow 4G) on the built site. Usage: node scripts/lighthouse.mjs [path...]
import * as chromeLauncher from "chrome-launcher";
import lighthouse from "lighthouse";
import { CHROME, startServer } from "./serve.mjs";

const paths = process.argv.slice(2).length ? process.argv.slice(2) : ["/", "/collection", "/s/yp-014"];
const server = await startServer();
const chrome = await chromeLauncher.launch({ chromePath: CHROME, chromeFlags: ["--headless=new", "--no-first-run"] });
let failed = false;
try {
  // One throwaway load per page first: a freshly started local server resizes each photo on its
  // first request, which Vercel's image cache does not do for real visitors.
  for (const p of paths) await lighthouse(server.url + p, { port: chrome.port, onlyCategories: ["performance"], logLevel: "error" });
  console.log("(measured after one warm-up load per page)");
  for (const p of paths) {
    const { lhr } = await lighthouse(server.url + p, { port: chrome.port, output: "json", logLevel: "error" });
    const s = (k) => Math.round(lhr.categories[k].score * 100);
    const a = lhr.audits;
    const lcp = a["largest-contentful-paint"].numericValue / 1000;
    const cls = a["cumulative-layout-shift"].numericValue;
    const ok = s("performance") >= 90 && lcp < 2.5 && cls < 0.1;
    failed ||= !ok;
    console.log(`${ok ? "PASS" : "FAIL"}  ${p.padEnd(12)} perf ${s("performance")}  a11y ${s("accessibility")}  best ${s("best-practices")}  seo ${s("seo")}  LCP ${lcp.toFixed(2)}s  CLS ${cls.toFixed(3)}  TBT ${Math.round(a["total-blocking-time"].numericValue)}ms`);
    const issues = Object.values(a).filter((x) => x.score !== null && x.score < 0.9 && x.scoreDisplayMode !== "informative" && x.scoreDisplayMode !== "notApplicable" && x.scoreDisplayMode !== "manual");
    for (const x of issues.slice(0, 8)) console.log(`      - ${x.id}: ${x.displayValue ?? ""}`);
  }
} finally {
  await chrome.kill();
  server.stop();
}
process.exit(failed ? 1 : 0);
