const assert = require("node:assert/strict");
const fs = require("node:fs");

const app = fs.readFileSync("app.js", "utf8");
const workbench = fs.readFileSync("workbench.js", "utf8");
const html = fs.readFileSync("index.html", "utf8");

assert.ok(html.includes('<script src="app.js"></script>'));
assert.ok(html.includes('<script src="workbench.js"></script>'));
assert.ok(html.indexOf('<script src="app.js"></script>') < html.indexOf('<script src="workbench.js"></script>'));

for (const token of [
  "stracker:results",
  "stracker:sources",
  "stracker:tracker-check",
  "runSavedCriteria",
  "fetchResponseWithTimeout",
  "retrySource: async",
  "Pagination is not implemented"
]) {
  assert.ok(app.includes(token), "Missing app integration: " + token);
}

for (const token of [
  "stracker_workbench",
  "My Library",
  "Literature Reviews",
  "Search History",
  "Source Diagnostics",
  "retry-source",
  "data-extract",
  "application/json",
  "stracker:tracker-check",
  "function citationCount(p)",
  "function sortResults(mode)",
  "Most cited (",
  "option value=\"search\"",
  "select.addEventListener(\"change\"",
  "backup",
  "lib-bib",
  "lib-ris",
  "lib-csv",
  "data-tab=\"favorites\"",
  "toggle-favorite",
  "updateFavoriteButtons",
  "swaSidebar",
  "swa-menu-toggle",
  "data-scroll",
  "document.addEventListener(\"click\"",
  "Publication year distribution",
  "swa-year-chart",
  "swa-year-bar",
  "swa-year-track",
  "With publication year",
  "header.insertAdjacentElement(\"afterbegin\",menu)",
  "position:absolute",
  "Export CSV"
]) {
  assert.ok(workbench.includes(token), "Missing workbench feature: " + token);
}

assert.ok(!workbench.includes("Keyword coverage"), "Misleading keyword coverage text must not appear on result cards.");
assert.ok(!workbench.includes("function relevance("), "Result sorting must not depend on a synthetic relevance score.");
assert.ok(workbench.includes('option.disabled=citationTotal===0'), "Most cited must be unavailable when no citation counts are present.");
assert.ok(workbench.includes('if(aCount===null&&bCount!==null)return 1'), "Records without citation counts must sort after records with counts.");
assert.ok(workbench.includes('return a.sourceIndex-b.sourceIndex'), "Search order must restore the original result order.");
assert.ok(app.includes("relatedTitleGroup"));
assert.ok(app.includes("record:${String(paper.id).toLowerCase()}"), "Source-native identifiers should be preferred over title-only collapse.");
assert.ok(app.includes("related-title-"), "Near-title records should be annotated rather than destructively merged.");
assert.ok(app.includes("return true;") && app.includes("publication date"));
console.log("STracker integration smoke checks passed.");
