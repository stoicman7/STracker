const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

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
assert.ok(workbench.includes("const disabled=citationTotal===0") && workbench.includes("if(option.disabled!==disabled)option.disabled=disabled"), "Most cited must be unavailable when no citation counts are present.");
assert.ok(workbench.includes("if (aCount === null && bCount !== null) return 1;"), "Records without citation counts must sort after records with counts.");
assert.ok(workbench.includes("return a.sourceIndex - b.sourceIndex;"), "Search order must restore the original result order.");

assert.ok(workbench.includes("if(option.textContent!==label)option.textContent=label"), "Sort option text updates must be idempotent inside the results MutationObserver.");
assert.ok(workbench.includes("if(option.disabled!==disabled)option.disabled=disabled"), "Sort option state should only be changed when necessary.");

function exerciseSortControl(paper, initialValue) {
  let textWrites = 0;
  let sortCalls = 0;
  const option = { disabled: false };
  let optionText = "Most cited";
  Object.defineProperty(option, "textContent", {
    get() { return optionText; },
    set(value) { textWrites += 1; optionText = value; }
  });
  const select = { value: initialValue };
  const list = {};
  const start = workbench.indexOf("  function updateSortControl() {");
  const end = workbench.indexOf("  function decorate()", start);
  assert.ok(start !== -1 && end > start, "Could not isolate updateSortControl for its regression test.");
  const sandbox = {
    $: selector => selector === "#swaSort" ? select : selector === "#paperList" ? list : selector === 'option[value="citations"]' ? option : null,
    window: { STrackerApp: { getCurrentResults: () => [paper] } },
    searchResults: [paper],
    citationCount: p => p && typeof p.cited_by_count === "number" && Number.isFinite(p.cited_by_count) && p.cited_by_count >= 0 ? p.cited_by_count : null,
    sortResults: () => { sortCalls += 1; }
  };
  sandbox["$$"] = () => [{ dataset: { paperIndex: "0" } }];
  const updateSortControl = vm.runInNewContext("(" + workbench.slice(start, end).trim() + ")", sandbox);

  updateSortControl();
  updateSortControl();
  return { textWrites, sortCalls, optionText, disabled: option.disabled, selected: select.value };
}

const citedControl = exerciseSortControl({ cited_by_count: 12 }, "search");
assert.equal(citedControl.textWrites, 1, "Repeated observer calls must not rewrite an unchanged citation label.");
assert.equal(citedControl.optionText, "Most cited (1 with data)");
const unavailableControl = exerciseSortControl({}, "citations");
assert.equal(unavailableControl.textWrites, 1, "Unavailable citation labels must also be idempotent.");
assert.equal(unavailableControl.optionText, "Most cited (unavailable)");
assert.equal(unavailableControl.disabled, true);
assert.equal(unavailableControl.selected, "search");
assert.equal(unavailableControl.sortCalls, 1, "Unavailable Most cited selection should reset only once.");

const sortStart = workbench.indexOf("  function publicationTimestamp(p) {");
const sortEnd = workbench.indexOf("  function updateSortControl()", sortStart);
assert.ok(sortStart !== -1 && sortEnd > sortStart, "Could not isolate full-result sorting logic.");
let sortedResults = [];
const sortContext = {
  dateOf: paper => paper.publication_date || "",
  citationCount: paper => paper && typeof paper.cited_by_count === "number" && Number.isFinite(paper.cited_by_count) && paper.cited_by_count >= 0 ? paper.cited_by_count : null,
  searchOrder: [
    { title: "No citation count", publication_date: "2024-01-01" },
    { title: "Eight citations", cited_by_count: 8, publication_date: "2022-01-01" },
    { title: "Seventy citations", cited_by_count: 70, publication_date: "2020-01-01" },
    { title: "Zero citations", cited_by_count: 0, publication_date: "2023-01-01" }
  ],
  searchResults: [],
  window: { STrackerApp: { setCurrentResults: papers => { sortedResults = papers; } } }
};
vm.runInNewContext(workbench.slice(sortStart, sortEnd), sortContext);
vm.runInNewContext('sortResults("citations")', sortContext);
assert.deepEqual(Array.from(sortedResults, paper => paper.title), ["Seventy citations", "Eight citations", "Zero citations", "No citation count"], "Citation sorting must cover every result and place records without counts last.");
assert.equal(sortedResults.length, 4, "Sorting must not drop results that are not currently rendered.");
vm.runInNewContext('sortResults("newest")', sortContext);
assert.deepEqual(Array.from(sortedResults, paper => paper.title), ["No citation count", "Zero citations", "Eight citations", "Seventy citations"], "Date sorting must cover the complete result set.");
assert.ok(app.includes("relatedTitleGroup"));
assert.ok(app.includes("record:${String(paper.id).toLowerCase()}"), "Source-native identifiers should be preferred over title-only collapse.");
assert.ok(app.includes("related-title-"), "Near-title records should be annotated rather than destructively merged.");
assert.ok(!app.includes(".filter(isValidDate)"), "Results must not be silently excluded because of their publication date.");
assert.ok(!app.includes("isValidDate"), "No result path may silently discard records by publication date.");
assert.ok(app.includes("function getPaperSourceNames(paper)"), "Every result should retain the names of the sources that supplied it.");
assert.ok(app.includes("merged.source_names"), "Merged records must preserve provenance from every matching source.");
assert.ok(app.includes("buildResultsCoverageMarkup"), "The results view must disclose source coverage and provider limitations.");
assert.ok(app.includes("All records returned by the connected sources are retained below."), "The results view must state that all returned records are retained.");
assert.ok(app.includes("setCurrentResults: (papers)"), "The app must expose a setter so sorting can cover the full result set.");
assert.ok(app.includes("Show next ") && app.includes("remaining"), "Pagination must clearly disclose how many returned records remain to be shown.");
assert.ok(app.includes("paper-abstract") && app.includes("Indexed in"), "Result cards must show abstracts and source provenance.");
assert.ok(workbench.includes("const papers = (searchOrder.length ? searchOrder : searchResults).slice();"), "Sorting must start from the full original result set.");
assert.ok(!workbench.includes('<label class="swa-muted" for="swaSort">Order</label>'), "The visible Order label must be removed.");
assert.ok(workbench.includes("window.STrackerApp.setCurrentResults(ordered)"), "Sorting must rerender the full ordered result array.");
console.log("STracker integration smoke checks passed.");
