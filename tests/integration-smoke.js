const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const app = fs.readFileSync("app.js", "utf8");
const workbench = fs.readFileSync("workbench.js", "utf8");
const html = fs.readFileSync("index.html", "utf8");
const css = fs.readFileSync("styles.css", "utf8");

assert.ok(html.includes('<script src="app.js?v='), "The app script must use a cache-busted version.");
assert.ok(html.includes('<link rel="stylesheet" href="styles.css?v=quiet-compact-card-headings-20261221-r2">' ) &&
  !html.includes("<style") && css.includes("--accent: #950606"),
  "The visual stylesheet must load externally without changing the existing theme.");
assert.ok(html.includes('<script src="workbench.js?v='), "The workbench script must use a cache-busted version.");
assert.ok(html.indexOf('<script src="app.js?v=') < html.indexOf('<script src="workbench.js?v='), "The app must load before the workbench.");

assert.ok(html.includes('workbench.js?v=active-view-refresh-restore-20261221-r1') &&
  html.includes('app.js?v=ui-state-sync-20261219-r3'),
  "The modified tracked-card and workspace scripts must have refreshed cache URLs.");


assert.ok(html.includes('<div class="keyword-heading-row">') &&
  html.includes('<details class="keyword-help">') &&
  html.includes('aria-label="How required keywords work"') &&
  html.includes('<strong>How it works</strong>') &&
  html.includes('Keyword groups are combined with AND. Example: (memory OR cognition) AND (inflammation OR neuroinflammation).') &&
  !html.includes('<p class="hint">\n          Keyword groups are combined with AND.'),
  "Required-keyword logic must be available through a compact, accessible click-to-open help mark.");
assert.ok(css.includes('.keyword-heading-row') &&
  css.includes('.keyword-help summary') &&
  css.includes('.keyword-help-panel') &&
  css.includes('position: absolute;') &&
  css.includes('z-index: 30;'),
  "Required-keyword guidance must appear in a compact popover positioned beside the heading.");

assert.ok(html.includes('<div class="card advanced-tracker-card">') &&
  html.includes('<div class="field full-width advanced-required-keywords">') &&
  css.includes('.advanced-tracker-card {') &&
  css.includes('.advanced-tracker-card .card-title-row { margin-bottom: 4px; }') &&
  css.includes('.advanced-tracker-card h2 { margin-bottom: 0; }') &&
  css.includes('.advanced-tracker-card > p {\n  margin: 0 0 10px;\n  font-size: 12px;\n  line-height: 1.4;') &&
  css.includes('.advanced-tracker-card > .advanced-required-keywords { margin-top: 0; }'),
  "The Advanced Research Tracker heading and Required keywords section must use compact, locally scoped vertical spacing.");

assert.ok(html.includes('<div class="card quick-search-card">') &&
  html.includes('<div class="card-title-row">') &&
  html.includes('<h2>Quick Search</h2>') &&
  html.includes('<p class="card-description">Search scientific papers by topic across free research sources.</p>') &&
  html.includes('<div class="card advanced-tracker-card">') &&
  html.includes('<h2>Advanced Research Tracker</h2>') &&
  html.includes('class="card-title-icon"') &&
  !html.includes('<span>Discover</span>') &&
  !html.includes('<span>Configure</span>'),
  "Quick Search and Advanced Research Tracker must keep their icons beside the titles without the Discover/Configure labels.");
assert.ok(css.includes('.quick-search-card {') &&
  css.includes('.quick-search-card .card-description {') &&
  css.includes('font-size: 12px;') &&
  css.includes('.card-title-row {') &&
  css.includes('.advanced-tracker-card .card-title-row { margin-bottom: 4px; }'),
  "Primary card headings and Quick Search description must use subtle, compact spacing.");

const trackedActionsStart = app.indexOf('<div class="tracker-actions">');
const trackedActionsEnd = app.indexOf('</div>', trackedActionsStart);
assert.ok(trackedActionsStart >= 0 && trackedActionsEnd > trackedActionsStart,
  "Could not isolate tracked-card actions.");
const trackedActionsMarkup = app.slice(trackedActionsStart, trackedActionsEnd);
assert.ok(trackedActionsMarkup.includes('class="ghost-button view-tracker-button tracker-action-icon-button"') &&
  trackedActionsMarkup.includes('aria-label="View tracked papers"') &&
  trackedActionsMarkup.includes('${ICONS.eye}') &&
  !trackedActionsMarkup.includes('View results') &&
  trackedActionsMarkup.includes('class="ghost-button check-tracker-button tracker-action-icon-button"') &&
  trackedActionsMarkup.includes('aria-label="Check for new papers"') &&
  trackedActionsMarkup.includes('${ICONS.refresh}') &&
  !trackedActionsMarkup.includes('Check now') &&
  trackedActionsMarkup.includes('class="ghost-button ghost-button-danger delete-tracker-button tracker-delete-icon-button"') &&
  trackedActionsMarkup.includes('aria-label="Delete tracked research profile"') &&
  trackedActionsMarkup.includes('${ICONS.trash}') &&
  !trackedActionsMarkup.includes('ICONS.trash} Delete'),
  "Tracked cards must show View, Check and Delete as accessible icon-only actions.");
assert.ok(css.includes('.tracker-actions .ghost-button.tracker-action-icon-button') &&
  css.includes('.tracker-actions .ghost-button.tracker-delete-icon-button') &&
  css.includes('margin-left: auto') &&
  css.includes('flex-direction: row'),
  "Tracked-card icon actions must remain compact, with Delete aligned right on desktop and mobile.");

const navAuditMarkupStart = workbench.indexOf("sidebar.innerHTML='");
const navAuditMarkupEnd = workbench.indexOf("';\n    document.body.appendChild(sidebar);", navAuditMarkupStart);
assert.ok(navAuditMarkupStart >= 0 && navAuditMarkupEnd > navAuditMarkupStart,
  "Could not isolate sidebar navigation markup.");
const navAuditMarkup = workbench.slice(navAuditMarkupStart, navAuditMarkupEnd);
const navAuditTabKeys = Array.from(navAuditMarkup.matchAll(/data-tab="([^"]+)"/g), match => match[1]);
const navAuditScrollTargets = Array.from(navAuditMarkup.matchAll(/data-scroll="#([^"]+)"/g), match => match[1]);

const navAuditRenderStart = workbench.indexOf("  function render() {");
const navAuditViewsStart = workbench.indexOf("const views={", navAuditRenderStart);
const navAuditViewsEnd = workbench.indexOf("};", navAuditViewsStart);
assert.ok(navAuditRenderStart >= 0 && navAuditViewsStart > navAuditRenderStart && navAuditViewsEnd > navAuditViewsStart,
  "Could not locate the workspace view registry.");
const navAuditViewsMarkup = workbench.slice(navAuditViewsStart, navAuditViewsEnd);
navAuditTabKeys.forEach(tab => {
  assert.ok(navAuditViewsMarkup.includes(tab + ":"),
    "Every sidebar tab must map to a rendered workspace: " + tab);
});
navAuditScrollTargets.forEach(target => {
  assert.ok(html.includes('id="' + target + '"'),
    "Every sidebar scroll link must point to an existing page section: " + target);
});

const navAuditHandlerStart = workbench.indexOf('sidebar.addEventListener("click",ev=>{');
const navAuditHandlerEnd = workbench.indexOf("    const section=document.createElement", navAuditHandlerStart);
assert.ok(navAuditHandlerStart >= 0 && navAuditHandlerEnd > navAuditHandlerStart,
  "Could not isolate the sidebar click handler.");
const navAuditHandler = workbench.slice(navAuditHandlerStart, navAuditHandlerEnd);
const navAuditAllSelector = "$".repeat(2);
assert.ok(navAuditHandler.includes('ev.target.closest(".swa-side-link")') &&
  navAuditHandler.includes("setTab(button.dataset.tab)") &&
  navAuditHandler.includes("button.dataset.scroll") &&
  navAuditHandler.includes("target.scrollIntoView") &&
  navAuditHandler.includes("activeTab=null") &&
  navAuditHandler.includes('activeNavigationKey="scroll:"+button.dataset.scroll') &&
  navAuditHandler.includes("syncSidebarNavigation()") &&
  navAuditHandler.includes("ev.stopPropagation()"),
  "Sidebar links must switch between page and workspace views with one active item.");

assert.ok(workbench.includes("function syncSidebarNavigation()") &&
  workbench.includes('activeNavigationKey = "scroll:#searchInput"') &&
  workbench.includes('button.setAttribute("aria-current","page")') &&
  workbench.includes('button.removeAttribute("aria-current")'),
  "The sidebar must start with one accessible active item and clear aria-current elsewhere.");
const activeViewNormalizerStart=workbench.indexOf("  function normalizeActiveViewState(saved, workspace) {");
const activeViewNormalizerEnd=workbench.indexOf("  function restoreActiveViewState()",activeViewNormalizerStart);
assert.ok(activeViewNormalizerStart>=0&&activeViewNormalizerEnd>activeViewNormalizerStart,
  "Could not isolate active workspace view restoration.");
const normalizeActiveViewState=vm.runInNewContext("(function(){"+workbench.slice(activeViewNormalizerStart,activeViewNormalizerEnd)+";return normalizeActiveViewState;})()",{});
const viewFixture={projects:[{id:"project-1"}],reviews:[{id:"review-1"}]};
const restoredReviewView=normalizeActiveViewState({activeTab:"reviews",activeReview:"review-1",scrollY:420,activeNavigationKey:"tab:reviews"},viewFixture);
assert.equal(restoredReviewView.activeTab,"reviews");
assert.equal(restoredReviewView.activeReview,"review-1");
assert.equal(restoredReviewView.activeNavigationKey,"tab:reviews");
assert.equal(restoredReviewView.scrollY,420);
const restoredProjectView=normalizeActiveViewState({activeTab:"project",activeProject:"project-1",scrollY:180},viewFixture);
assert.equal(restoredProjectView.activeTab,"project");
assert.equal(restoredProjectView.activeProject,"project-1");
const removedProjectView=normalizeActiveViewState({activeTab:"project",activeProject:"deleted-project"},viewFixture);
assert.equal(removedProjectView.activeTab,"projects",
  "A deleted project must safely restore to the Projects overview.");
assert.equal(removedProjectView.activeProject,null);
assert.ok(workbench.includes('const ACTIVE_VIEW_KEY = "stracker_active_view"')&&
  workbench.includes("sessionStorage.getItem(ACTIVE_VIEW_KEY)")&&
  workbench.includes("sessionStorage.setItem(ACTIVE_VIEW_KEY")&&
  workbench.includes('window.addEventListener("pagehide",persistActiveViewState)')&&
  workbench.includes('window.addEventListener("scroll",()=>{')&&
  workbench.includes("history.scrollRestoration=\"manual\"")&&
  workbench.includes("requestAnimationFrame(()=>window.scrollTo(0,restoredScrollY))"),
  "The active workspace and scroll position must persist across reloads and restore after the workspace is mounted.");
assert.ok(workbench.includes("button.dataset.tooltip = label") &&
  workbench.includes('button.dataset.tooltip = "Saved to My Library"') &&
  workbench.includes('button.setAttribute("aria-pressed", "true")'),
  "Favorite changes must update its tooltip and the Save to My Library button state.");

assert.ok(app.includes("efetch.fcgi?"), "PubMed must retrieve full article XML through EFetch.");
assert.ok(app.includes("await fetchText(abstractUrl)"), "PubMed EFetch must use the timeout-protected text fetcher.");
assert.ok(app.includes("abstract_text:\n        abstractText || \"\""), "PubMed records must retain the retrieved abstract.");
assert.ok(app.includes('getElementsByTagName("AbstractText")'), "PubMed abstract parsing must read AbstractText sections.");
assert.ok(app.includes('getAttribute("Label")') && app.includes('getAttribute("NlmCategory")'), "Structured abstract section labels must be preserved.");

const normalizePubMedDateStart = app.indexOf("  function normalizePubMedDate(value) {");
const normalizePubMedDateMarker = app.indexOf("  // NORMALIZE DOCUMENT TYPE", normalizePubMedDateStart);
const normalizePubMedDateEnd = app.lastIndexOf("  // ==========================================", normalizePubMedDateMarker);
assert.ok(normalizePubMedDateStart !== -1 && normalizePubMedDateEnd > normalizePubMedDateStart);
const normalizePubMedDate = vm.runInNewContext("(" + app.slice(normalizePubMedDateStart, normalizePubMedDateEnd).trim() + ")", {});
assert.equal(normalizePubMedDate("2026 Feb 12"), "2026-02-12");
assert.equal(normalizePubMedDate("2026-02-12"), "2026-02-12");
assert.equal(normalizePubMedDate("2026 Feb"), "2026-02");
assert.equal(normalizePubMedDate("2028"), "2028", "A year-only print date must remain a year.");

const pubmedMapperStart = app.indexOf("  function mapPubMedRecord(");
const pubmedMapperMarker = app.indexOf("  // NORMALIZE PUBMED DATE", pubmedMapperStart);
const pubmedMapperEnd = app.lastIndexOf("  // ==========================================", pubmedMapperMarker);
assert.ok(pubmedMapperStart !== -1 && pubmedMapperEnd > pubmedMapperStart);
const mapPubMedRecord = vm.runInNewContext("(" + app.slice(pubmedMapperStart, pubmedMapperEnd).trim() + ")", {normalizePubMedDate});
const pubmedDateRecord = mapPubMedRecord({title:"Example article",epubdate:"2026 Feb 12",pubdate:"2028",authors:[],articleids:[]}, "123456");
assert.equal(pubmedDateRecord.published_online_date, "2026-02-12");
assert.equal(pubmedDateRecord.published_print_date, "2028");
assert.equal(pubmedDateRecord.publication_date, "2026-02-12");

const crossrefDateStart = app.indexOf("  function crossrefDateToIso(datePart) {");
const crossrefDateEnd = app.indexOf("  function mapCrossrefRecord", crossrefDateStart);
assert.ok(crossrefDateStart !== -1 && crossrefDateEnd > crossrefDateStart);
const crossrefDateToIso = vm.runInNewContext("(" + app.slice(crossrefDateStart, crossrefDateEnd).trim() + ")", {});
assert.equal(crossrefDateToIso({"date-parts":[[2028]]}), "2028");
assert.equal(crossrefDateToIso({"date-parts":[[2026,2]]}), "2026-02");
assert.equal(crossrefDateToIso({"date-parts":[[2026,2,12]]}), "2026-02-12");

const crossrefMapperStart = app.indexOf("  function mapCrossrefRecord(record) {");
const crossrefMapperMarker = app.indexOf("  // ARXIV", crossrefMapperStart);
const crossrefMapperEnd = app.lastIndexOf("  // ==========================================", crossrefMapperMarker);
assert.ok(crossrefMapperStart !== -1 && crossrefMapperEnd > crossrefMapperStart);
const mapCrossrefRecord = vm.runInNewContext("(" + app.slice(crossrefMapperStart, crossrefMapperEnd).trim() + ")", {crossrefDateToIso,normalizeDocumentType:()=>"article"});
const crossrefDateRecord = mapCrossrefRecord({
  DOI:"10.1000/example",title:["Example article"],author:[],"container-title":["Example Journal"],
  published:{"date-parts":[[2027]]},"published-online":{"date-parts":[[2026,2,12]]},"published-print":{"date-parts":[[2028]]}
});
assert.equal(crossrefDateRecord.published_online_date, "2026-02-12");
assert.equal(crossrefDateRecord.published_print_date, "2028");
assert.equal(crossrefDateRecord.publication_date, "2026-02-12");

const mergeStart = app.indexOf("  function mergePaperRecords(");
const mergeMarker = app.indexOf("  // KEYWORD TERM MATCH", mergeStart);
const mergeEnd = app.lastIndexOf("  // ==========================================", mergeMarker);
assert.ok(mergeStart !== -1 && mergeEnd > mergeStart);
const mergePaperRecords = vm.runInNewContext("(" + app.slice(mergeStart, mergeEnd).trim() + ")", {getPaperSourceNames:p=>p&&p.source_name?[p.source_name]:[]});
const mergedDateRecord = mergePaperRecords(
  {publication_date:"2028",published_print_date:"2028",source_name:"PubMed"},
  {publication_date:"2026-02-12",published_online_date:"2026-02-12",source_name:"Crossref"}
);
assert.equal(mergedDateRecord.published_online_date, "2026-02-12");
assert.equal(mergedDateRecord.published_print_date, "2028");
assert.equal(mergedDateRecord.publication_date, "2026-02-12");

const formatDateStart = app.indexOf("  function formatPublicationDate(value) {");
const formatDateEnd = app.indexOf("  function isFuturePublicationDate", formatDateStart);
assert.ok(formatDateStart !== -1 && formatDateEnd > formatDateStart);
const formatPublicationDate = vm.runInNewContext("(" + app.slice(formatDateStart, formatDateEnd).trim() + ")", {});
assert.equal(formatPublicationDate("2026-02-12"), "12 February 2026");
assert.equal(formatPublicationDate("2028"), "2028");
assert.equal(formatPublicationDate("2026-02"), "February 2026");

const futureDateStart = app.indexOf("  function isFuturePublicationDate(value, today = new Date()) {");
const entriesStart = app.indexOf("  function getPublicationDateEntries(paper, today = new Date()) {", futureDateStart);
assert.ok(futureDateStart !== -1 && entriesStart > futureDateStart);
const isFuturePublicationDate = vm.runInNewContext(
  "(" + app.slice(futureDateStart, entriesStart).trim() + ")",
  {}
);
const referenceToday = new Date(2026, 11, 14);
assert.equal(isFuturePublicationDate("2028", referenceToday), true, "A 2028 issue is future-dated in December 2026.");
assert.equal(isFuturePublicationDate("2027-01-20", referenceToday), true);
assert.equal(isFuturePublicationDate("2026-12-14", referenceToday), false, "An issue dated today is not future-dated.");
assert.equal(isFuturePublicationDate("2026-06-30", referenceToday), false);
assert.equal(isFuturePublicationDate("2026", referenceToday), false);

const entriesEnd = app.indexOf("  function getPublicationDatesText", entriesStart);
assert.ok(entriesEnd > entriesStart);
const getPublicationDateEntries = vm.runInNewContext(
  "(" + app.slice(entriesStart, entriesEnd).trim() + ")",
  {isFuturePublicationDate}
);
const futuristicEntries = getPublicationDateEntries({
  published_online_date:"2026-02-12",
  published_print_date:"2028",
  publication_date:"2026-02-12"
}, referenceToday);
assert.deepEqual(
  Array.from(futuristicEntries, entry => [entry.label, entry.date]),
  [["Online","2026-02-12"],["Print issue","2028"]],
  "Future print issues must be displayed alongside the online publication date."
);
const nonFutureEntries = getPublicationDateEntries({
  published_online_date:"2026-02-12",
  published_print_date:"2026-06-30",
  publication_date:"2026-02-12"
}, referenceToday);
assert.deepEqual(
  Array.from(nonFutureEntries, entry => entry.label),
  [""],
  "Past and current print issues must be hidden."
);
const noExplicitOnlineEntries = getPublicationDateEntries({
  publication_date:"2028",
  published_print_date:"2028"
}, referenceToday);
assert.deepEqual(
  Array.from(noExplicitOnlineEntries, entry => [entry.label, entry.date]),
  [["Print issue","2028"]],
  "A future print date must not be presented as an online date when the online date is unavailable."
);

const datesTextStart = app.indexOf("  function getPublicationDatesText(paper) {");
const datesTextEnd = app.indexOf("  function getPublicationDateMarkup", datesTextStart);
assert.ok(datesTextStart !== -1 && datesTextEnd > datesTextStart);
const getPublicationDatesText = vm.runInNewContext(
  "(" + app.slice(datesTextStart, datesTextEnd).trim() + ")",
  {getPublicationDateEntries, formatPublicationDate}
);
const textContext = {
  published_online_date:"2026-02-12",
  published_print_date:"2028",
  publication_date:"2026-02-12"
};
assert.equal(
  getPublicationDatesText(textContext),
  "Online: 12 February 2026 · Print issue: 2028"
);
assert.equal(
  getPublicationDatesText({
    published_online_date:"2026-02-12",
    published_print_date:"2026-06-30",
    publication_date:"2026-02-12"
  }),
  "12 February 2026"
);
assert.ok(workbench.includes("getPublicationDatesText"), "Paper Details must use the same future-only print issue rule.");
assert.ok(!app.includes("Published online:"), "Single-date paper cards must not display a redundant Published online label.");
assert.ok(app.includes('paper?.published_online_date ||'),"Recency classification must prefer the online publication date over a future print issue.");
assert.ok(css.includes(".badge-tracker-neutral"),"Older, baseline and undated results must have a neutral status style.");


// Tracker identity must survive alternate source identifiers and refreshes.
const stableIdStart = app.indexOf("  function normalizeTrackerDoi(value) {");
const stableIdEnd = app.indexOf("  // TRACKER PROFILE IDENTITY", stableIdStart);
assert.ok(stableIdStart !== -1 && stableIdEnd > stableIdStart);
const stableIdHelpers = vm.runInNewContext(
  "(function() { " + app.slice(stableIdStart, stableIdEnd) +
  "; return {getStablePaperId, getStablePaperIdAliases}; })()",
  {}
);
const aliasesA = stableIdHelpers.getStablePaperIdAliases({
  id:"pubmed:12345",
  pmid:"12345",
  doi:"https://doi.org/10.1000/EXAMPLE",
  title:"Rumen Fermentation in Growing Cattle"
});
const aliasesB = stableIdHelpers.getStablePaperIdAliases({
  id:"crossref:changed-provider-id",
  doi:"http://dx.doi.org/10.1000/example.",
  title:"Rumen fermentation in growing cattle"
});
assert.ok(aliasesA.includes("pmid:12345"));
assert.ok(aliasesA.includes("doi:10.1000/example"));
assert.ok(aliasesA.includes("title:rumen fermentation in growing cattle"));
assert.ok(aliasesB.includes("doi:10.1000/example"), "DOI URL variants must normalise to the same identifier.");
assert.ok(aliasesB.includes("title:rumen fermentation in growing cattle"), "Title fingerprints must survive provider ID changes.");

// Tracker date helpers are initialized before updateTrackerAfterCheck is exercised.
const trackerDateStart = app.indexOf("  function getTrackerPublicationDateInfo(paper) {");
const trackerDateEnd = app.indexOf("  function getPaperDate(paper) {",trackerDateStart);
assert.ok(trackerDateStart !== -1 && trackerDateEnd > trackerDateStart);
const trackerDateHelpers = vm.runInNewContext(
  "(function() { " + app.slice(trackerDateStart,trackerDateEnd) +
  "; return {getTrackerPublicationDateInfo,getTrackerPublicationStatus}; })()",
  {getToday:()=>"2026-12-14"}
);
const getTrackerPublicationStatus = trackerDateHelpers.getTrackerPublicationStatus;

const updateTrackerStart = app.indexOf("  function updateTrackerAfterCheck(");
const updateTrackerEnd = app.indexOf("  // REMOVE TRACKER STATE FROM PREVIEWS", updateTrackerStart);
assert.ok(updateTrackerStart !== -1 && updateTrackerEnd > updateTrackerStart);
class FakeCustomEvent {
  constructor(type, init) { this.type = type; this.detail = init && init.detail; }
}
const trackerEvents = [];
const updateTrackerAfterCheck = vm.runInNewContext(
  "(" + app.slice(updateTrackerStart, updateTrackerEnd).trim() + ")",
  {
    getStablePaperId:stableIdHelpers.getStablePaperId,
    getStablePaperIdAliases:stableIdHelpers.getStablePaperIdAliases,
    getToday:()=>"2026-12-14",
    getTrackerShortLabel:()=>"Regression test",
    getTrackerPublicationStatus:(paper,checkpointDate)=>getTrackerPublicationStatus(paper,checkpointDate,"2026-12-20"),
    window:{dispatchEvent:event=>trackerEvents.push(event)},
    CustomEvent:FakeCustomEvent
  }
);
const persistedTracker = {
  seenPaperIds:["pmid:12345"],
  seenPaperAliases:aliasesA,
  createdAt:"2026-12-01",
  lastChecked:"2026-12-14",
  totalNewPapers:2
};
const samePaperFromDifferentSource = {
  id:"crossref:changed-provider-id",
  doi:"http://dx.doi.org/10.1000/example.",
  title:"Rumen fermentation in growing cattle"
};
const genuinelyNewPaper = {
  id:"europepmc:PMCID9988",
  title:"A newly indexed study of feed intake",
  publication_date:"2026-12-15"
};
const firstRefreshCheck = updateTrackerAfterCheck(
  persistedTracker,
  [samePaperFromDifferentSource,genuinelyNewPaper]
);
assert.equal(firstRefreshCheck.newPapers.length,1,"A previously seen DOI/title must not be counted as new after provider ID changes.");
assert.equal(firstRefreshCheck.previouslySeenPapers.length,1);
assert.equal(firstRefreshCheck.beforeTrackingPapers.length,0);
assert.equal(persistedTracker.lastCheckNewPapers,1);
assert.equal(persistedTracker.totalNewPapers,3);
const secondProviderVersion = {
  id:"different-index:another-id",
  title:"A newly indexed study of feed intake",
  publication_date:"2026-12-16"
};
const secondRefreshCheck = updateTrackerAfterCheck(persistedTracker,[secondProviderVersion]);
assert.equal(secondRefreshCheck.newPapers.length,0,"A title-only paper must not be counted repeatedly after its first appearance.");
assert.equal(persistedTracker.lastCheckNewPapers,0);
assert.equal(persistedTracker.totalNewPapers,3);

// Publication-date precision and tracker recency rules.

assert.equal(getTrackerPublicationStatus({publication_date:"2026-12-15"},"2026-12-14","2026-12-20"),"new");
assert.equal(getTrackerPublicationStatus({publication_date:"2026-12-14"},"2026-12-14","2026-12-20"),"before","Same-day dates are not assumed to have appeared after the check.");
assert.equal(getTrackerPublicationStatus({publication_date:"2020-05-04"},"2026-12-14","2026-12-20"),"before");
assert.equal(getTrackerPublicationStatus({publication_date:"2026"},"2026-12-14","2026-12-20"),"imprecise","Year-only records must not be assigned a fabricated publication day.");
assert.equal(getTrackerPublicationStatus({publication_date:"2026-12"},"2026-12-14","2026-12-20"),"imprecise","Month-only records within the checkpoint month must remain uncertain.");
assert.equal(getTrackerPublicationStatus({publication_date:"2026-11"},"2026-12-14","2026-12-20"),"before","A fully elapsed month is older than the checkpoint.");
assert.equal(getTrackerPublicationStatus({publication_date:"2027-01-01"},"2026-12-14","2026-12-20"),"future");
assert.equal(getTrackerPublicationStatus({},"2026-12-14","2026-12-20"),"undated");

// A legacy tracker with an empty identity history must use its creation date,
// not classify every returned result as a new publication.
const legacyEmptyTracker = {
  id:"legacy-empty",
  createdAt:"2026-12-01",
  lastChecked:"",
  seenPaperIds:[],
  seenPaperAliases:[],
  totalNewPapers:0
};
const legacyCheck = updateTrackerAfterCheck(legacyEmptyTracker,[
  {id:"old:one",title:"Old indexed record",publication_date:"2018-05-20"},
  {id:"new:two",title:"Actually recent record",publication_date:"2026-12-10"},
  {id:"future:three",title:"Not yet published",publication_date:"2027-01-01"},
  {id:"unknown:four",title:"Publication date absent"}
]);
assert.equal(legacyCheck.newPapers.length,1);
assert.equal(legacyCheck.newPapers[0].title,"Actually recent record");
assert.equal(legacyCheck.beforeTrackingPapers.length,1);
assert.equal(legacyCheck.undatedPapers.length,1);
assert.equal(legacyCheck.imprecisePapers.length,0);
assert.equal(legacyCheck.futurePapers.length,1);
assert.equal(legacyEmptyTracker.lastCheckNewPapers,1);
assert.ok(legacyEmptyTracker.seenPaperAliases.length >= 4,"All returned identities must be stored so old records cannot recur as new.");

// Paper cards must show tracker state only when tracker metadata is present.
const seenMarkupStart = app.indexOf("  function getTrackerSeenMarkup(paper) {");
const seenMarkupEnd = app.indexOf("  function getPaperToplineMarkup(paper) {", seenMarkupStart);
assert.ok(seenMarkupStart !== -1 && seenMarkupEnd > seenMarkupStart);
const getTrackerSeenMarkup = vm.runInNewContext(
  "(" + app.slice(seenMarkupStart, seenMarkupEnd).trim() + ")",
  {}
);
assert.ok(getTrackerSeenMarkup({isNewToTracker:true}).includes("badge-new"));
assert.ok(getTrackerSeenMarkup({isPreviouslySeenByTracker:true}).includes("Seen before"));
assert.ok(getTrackerSeenMarkup({isTrackerBaseline:true}).includes("Baseline"));
assert.ok(getTrackerSeenMarkup({isBeforeTracking:true}).includes("Before tracking"));
assert.ok(getTrackerSeenMarkup({isTrackerDateUnknown:true}).includes("Date unknown"));
assert.ok(getTrackerSeenMarkup({isTrackerDateImprecise:true}).includes("Date imprecise"));
assert.equal(getTrackerSeenMarkup({}), "");

// A new tracker profile must not mark setup results as already seen.
// Its first saved-tracker check will populate this history.
const createTrackerStart = app.indexOf("  function createOrUpdateTracker(");
const createTrackerEnd = app.indexOf("\n\n\n  // ==========================================\n  // NORMALIZE TRACKER", createTrackerStart);
assert.ok(createTrackerStart !== -1 && createTrackerEnd > createTrackerStart);
let savedInitialTrackers = [];
const createOrUpdateTracker = vm.runInNewContext(
  "(" + app.slice(createTrackerStart, createTrackerEnd).trim() + ")",
  {
    getAdvancedTrackers:() => [],
    cloneCriteria:criteria => criteria,
    createTrackerProfileKey:() => "profile-key",
    createStableTrackerId:() => "tracker-test",
    getToday:() => "2026-12-14",
    getStablePaperId:stableIdHelpers.getStablePaperId,
    getStablePaperIdAliases:stableIdHelpers.getStablePaperIdAliases,
    saveAdvancedTrackers:trackers => { savedInitialTrackers = trackers; }
  }
);
const initialSetupPapers = [
  {id:"pubmed:9001",pmid:"9001",title:"First result"},
  {id:"crossref:9002",doi:"10.1000/first-result",title:"Second result"}
];
const newlyCreatedTracker = createOrUpdateTracker({keywords:["test"]},initialSetupPapers);
assert.equal(newlyCreatedTracker.newPapers.length,0,"The initial search is a baseline, not a batch of newly published papers.");
assert.equal(newlyCreatedTracker.baselinePapers.length,2);
assert.equal(newlyCreatedTracker.tracker.seenPaperIds.length,2,"Creating a tracker must store the baseline identities.");
assert.equal(newlyCreatedTracker.tracker.lastChecked,"2026-12-14","The baseline must establish the first checkpoint date.");
assert.ok(newlyCreatedTracker.tracker.lastCheckedAt,"The baseline must retain a checked timestamp.");
assert.ok(savedInitialTrackers[0].seenPaperAliases.length >= 2);

// Only a positive match against the explicit prior-seen set may display "Seen before".
const markTrackerStart = app.indexOf("  function markTrackerPapers(");
const markTrackerEnd = app.indexOf("\n\n\n  // STABLE PAPER ID", markTrackerStart);
assert.ok(markTrackerStart !== -1 && markTrackerEnd > markTrackerStart);
const markTrackerPapers = vm.runInNewContext(
  "(" + app.slice(markTrackerStart, markTrackerEnd).trim() + ")",
  {getStablePaperIdAliases:stableIdHelpers.getStablePaperIdAliases}
);
const markedNewPaper = {id:"pubmed:9003",pmid:"9003",title:"A genuinely new result"};
const markedSeenPaper = {id:"crossref:old-id",doi:"10.1000/seen",title:"Previously checked result"};
const markedWithoutIdentity = {};
const markedBaselinePaper = {id:"pubmed:9004",pmid:"9004",title:"Baseline result"};
const markedBeforeTrackerPaper = {id:"old-index:9005",title:"Older than tracking start"};
const markedImprecisePaper = {id:"partial-date:9006",title:"Only publication year is known"};
const markedTrackerResults = markTrackerPapers(
  [markedNewPaper,markedSeenPaper,markedWithoutIdentity,markedBaselinePaper,markedBeforeTrackerPaper,markedImprecisePaper],
  [markedNewPaper],
  [markedSeenPaper],
  [markedBeforeTrackerPaper],
  [],
  [markedImprecisePaper],
  [markedBaselinePaper],
  []
);
assert.equal(markedTrackerResults[0].isNewToTracker,true);
assert.equal(markedTrackerResults[0].isPreviouslySeenByTracker,false);
assert.equal(markedTrackerResults[1].isNewToTracker,false);
assert.equal(markedTrackerResults[1].isPreviouslySeenByTracker,true);
assert.equal(markedTrackerResults[2].isNewToTracker,false);
assert.equal(markedTrackerResults[2].isPreviouslySeenByTracker,false,"A paper without a usable identity must not be labelled as previously seen.");
assert.equal(markedTrackerResults[3].isTrackerBaseline,true,"Initial search results must be labeled as the captured baseline.");
assert.equal(markedTrackerResults[4].isBeforeTracking,true,"An old paper found after tracking starts must not be marked New.");
assert.equal(markedTrackerResults[5].isTrackerDateImprecise,true,"An incomplete date must be neutral rather than falsely classified as old or new.");

// Preview results must discard any stale tracker-only flags.
const clearStatusStart = app.indexOf("  function clearTrackerPaperStatus(");
const clearStatusEnd = app.indexOf("\n\n\n  // MARK TRACKER PAPERS", clearStatusStart);
assert.ok(clearStatusStart !== -1 && clearStatusEnd > clearStatusStart);
const clearTrackerPaperStatus = vm.runInNewContext(
  "(" + app.slice(clearStatusStart, clearStatusEnd).trim() + ")",
  {}
);
const neutralPreview = clearTrackerPaperStatus([{title:"Preview only",isPreviouslySeenByTracker:true}])[0];
assert.equal(neutralPreview.isPreviouslySeenByTracker,undefined);
assert.equal(neutralPreview.isNewToTracker,undefined);

assert.ok(app.includes('class="paper-status-date"'));
assert.ok(css.includes(".paper-status-date"),"The seen badge and publication date must share one aligned row.");
const trackerBadgeMarginOverride = css.indexOf("    .paper-topline .paper-tracker-status {");
assert.ok(trackerBadgeMarginOverride !== -1,"A more-specific tracker badge rule must override the global badge margins.");
assert.ok(css.slice(trackerBadgeMarginOverride,trackerBadgeMarginOverride+300).includes("margin: 0;"),"The tracker badge must have no bottom or right margin.");
assert.ok(css.includes("flex-wrap: nowrap;"),"The tracker status and publication date must remain on one row.");
assert.ok(css.includes("align-self: center;"),"The tracker badge and date must use the same vertical alignment.");
assert.ok(workbench.includes('data-scroll="#trackedTopics"'),"The sidebar must navigate to tracked topics.");
assert.ok(workbench.includes('data-count="tracked"'),"The sidebar must show the tracked-profile count.");
assert.ok(workbench.includes('stracker:trackers-updated'),"Tracked-profile changes must refresh the sidebar count.");

const openAlexLookupStart = workbench.indexOf("  function openAlexWorkLookupUrl(p) {");
const openAlexGraphUrlStart = workbench.indexOf("  function openAlexGraphUrl(workId, relation, page = {}) {",openAlexLookupStart);
const openAlexMapperStart = workbench.indexOf("  function mapOpenAlexGraphRecords(papers, relation) {",openAlexGraphUrlStart);
const europeLookupStart = workbench.indexOf("  function europePmcLookupUrl(p) {",openAlexMapperStart);
const europeMapperStart = workbench.indexOf("  function mapEuropePmcGraphRecords(records, relation) {",europeLookupStart);
assert.ok(openAlexLookupStart!==-1 && openAlexGraphUrlStart>openAlexLookupStart);
assert.ok(openAlexMapperStart>openAlexGraphUrlStart && europeLookupStart>openAlexMapperStart);
assert.ok(europeMapperStart>europeLookupStart);
const openAlexWorkLookupUrl = vm.runInNewContext("(" + workbench.slice(openAlexLookupStart,openAlexGraphUrlStart).trim() + ")",{
  doiOf:p=>String(p&&p.doi||"").replace(/^https?:\/\/(dx\.)?doi\.org\//i,""),URLSearchParams
});
assert.ok(openAlexWorkLookupUrl({doi:"https://doi.org/10.1000/example"}).includes("doi%3Ahttps%3A%2F%2Fdoi.org%2F10.1000%2Fexample"));
assert.ok(openAlexWorkLookupUrl({pmid:"12345"}).includes("ids.pmid%3A12345"));
assert.equal(openAlexWorkLookupUrl({title:"No identifier"}),"");
const openAlexGraphUrl = vm.runInNewContext("(" + workbench.slice(openAlexGraphUrlStart,openAlexMapperStart).trim() + ")",{URLSearchParams});
assert.ok(openAlexGraphUrl("https://openalex.org/W123","citations",{value:1}).includes("filter=cites%3AW123"));
assert.ok(openAlexGraphUrl("https://openalex.org/W123","citations",{value:1}).includes("corpus=all"));
assert.ok(openAlexGraphUrl("https://openalex.org/W123","citations",{value:1}).includes("include_pulled=true"));

assert.ok(openAlexGraphUrl("https://openalex.org/W123","citations",{value:2}).includes("page=2"));
assert.ok(openAlexGraphUrl("https://openalex.org/W123","references",{value:0,referenceIds:["https://openalex.org/W1","https://openalex.org/W2"]}).includes("filter=openalex%3AW1%7CW2"));
assert.equal(openAlexGraphUrl("W123","invalid",{}),"");
const mapOpenAlexGraphRecords = vm.runInNewContext("(" + workbench.slice(openAlexMapperStart,europeLookupStart).trim() + ")",{});
const mappedOpenAlex = mapOpenAlexGraphRecords([{
  display_name:"OpenAlex citing paper",publication_year:2024,
  authorships:[{author:{display_name:"A. Researcher"}}],
  primary_location:{landing_page_url:"https://example.org/paper",source:{display_name:"Example Journal"}}
}],"citations");
assert.equal(mappedOpenAlex[0].citingPaper.title,"OpenAlex citing paper");
assert.equal(mappedOpenAlex[0].citingPaper.authors[0].name,"A. Researcher");
assert.equal(mappedOpenAlex[0].citingPaper.venue,"Example Journal");
const europePmcLookupUrl = vm.runInNewContext("(" + workbench.slice(europeLookupStart,europeMapperStart).trim() + ")",{
  doiOf:p=>String(p&&p.doi||"").replace(/^https?:\/\/(dx\.)?doi\.org\//i,""),URLSearchParams
});
assert.ok(europePmcLookupUrl({pmid:"12345"}).includes("/MED/12345/"));
assert.ok(europePmcLookupUrl({doi:"10.1000/example"}).includes("EXT_ID%3A10.1000%2Fexample"));
const mapEuropePmcGraphRecords = vm.runInNewContext("(" + workbench.slice(europeMapperStart,workbench.indexOf("  async function fetchCitationJson",europeMapperStart)).trim() + ")",{});
const mappedEuropeGraph = mapEuropePmcGraphRecords([{id:"123456",source:"MED",title:"EPMC cited paper",pubYear:"2025",authorString:"A. Author"}],"citations");

assert.equal(mappedEuropeGraph[0].citingPaper.title,"EPMC cited paper");

const iciteStart = workbench.indexOf("  function iCitePmid(p) {");
const iciteMapStart = workbench.indexOf("  function mapICiteGraphRecords(papers, relation) {",iciteStart);
const iciteFetchStart = workbench.indexOf("  async function fetchICiteGraph(p, relation, page, container) {",iciteMapStart);
const openCitationStart = workbench.indexOf("  function openCitationsIdentifier(p) {",iciteFetchStart);
const openCitationUrlStart = workbench.indexOf("  function openCitationsGraphUrl(p, relation) {",openCitationStart);
const openCitationIdsStart = workbench.indexOf("  function openCitationsIdentifiers(value) {",openCitationUrlStart);
const openCitationMapperStart = workbench.indexOf("  function mapOpenCitationsGraphRecords(edges, metadata, relation) {",openCitationIdsStart);
const openCitationFetchStart = workbench.indexOf("  async function fetchOpenCitationsGraph(p, relation, page, container) {",openCitationMapperStart);
assert.ok(iciteStart!==-1 && iciteMapStart>iciteStart && iciteFetchStart>iciteMapStart);
assert.ok(openCitationStart>iciteFetchStart && openCitationUrlStart>openCitationStart && openCitationIdsStart>openCitationUrlStart);
assert.ok(openCitationMapperStart>openCitationIdsStart && openCitationFetchStart>openCitationMapperStart);
const iCitePmid = vm.runInNewContext("(" + workbench.slice(iciteStart,iciteMapStart).trim() + ")",{});
assert.equal(iCitePmid({pmid:"12345"}),"12345");
const mapICiteGraphRecords = vm.runInNewContext("(" + workbench.slice(iciteMapStart,iciteFetchStart).trim() + ")",{});
const iciteRecords = mapICiteGraphRecords([{pmid:7654321,title:"NIH citing paper",pubYear:2025,authors:["A. Author"],journalNameIso:"Example Journal",doi:"10.1234/example"}],"citations");
assert.equal(iciteRecords[0].citingPaper.title,"NIH citing paper");
assert.equal(iciteRecords[0].citingPaper.year,2025);
assert.equal(iciteRecords[0].citingPaper.url,"https://doi.org/10.1234/example");
const openCitationsIdentifier = vm.runInNewContext("(" + workbench.slice(openCitationStart,openCitationUrlStart).trim() + ")",{doiOf:p=>String(p&&p.doi||"").replace("https://doi.org/","").replace("http://dx.doi.org/",""),iCitePmid});
assert.equal(openCitationsIdentifier({doi:"10.1000/example"}),"doi:10.1000/example");
assert.equal(openCitationsIdentifier({pmid:"12345"}),"pmid:12345");
const openCitationCountStart = workbench.indexOf("  function openCitationsCountUrl(p) {",openCitationUrlStart);
const openCitationsGraphUrl = vm.runInNewContext("(" + workbench.slice(openCitationUrlStart,openCitationCountStart).trim() + ")",{openCitationsIdentifier});
assert.equal(openCitationsGraphUrl({doi:"10.1000/example"},"citations"),"https://api.opencitations.net/index/v2/citations/doi:10.1000/example");
assert.equal(openCitationsGraphUrl({title:"no id"},"citations"),"");

const openCitationCountFetchStart = workbench.indexOf("  function openCitationsIdentifiers(value) {",openCitationCountStart);
assert.ok(openCitationCountStart>0 && openCitationCountFetchStart>openCitationCountStart);
const openCitationsCountUrl = vm.runInNewContext("(" + workbench.slice(openCitationCountStart,openCitationCountFetchStart).trim() + ")",{openCitationsIdentifier});
assert.equal(openCitationsCountUrl({doi:"10.1000/example"}),"https://api.opencitations.net/index/v2/citation-count/doi:10.1000/example");
assert.equal(openCitationsCountUrl({title:"no id"}),"");

const openCitationsIdentifiers = vm.runInNewContext("(" + workbench.slice(openCitationIdsStart,openCitationMapperStart).trim() + ")",{});
assert.deepEqual(Array.from(openCitationsIdentifiers("omid:br/123 doi:10.1000/x pmid:12345 openalex:W2")),["omid:br/123","doi:10.1000/x","pmid:12345","openalex:W2"]);
const mapOpenCitationsGraphRecords = vm.runInNewContext("(" + workbench.slice(openCitationMapperStart,openCitationFetchStart).trim() + ")",{openCitationsIdentifiers});
const cociRecords = mapOpenCitationsGraphRecords(
  [{citing:"omid:br/123 doi:10.2000/citing",creation:"2024-02-01"}],
  [{id:"omid:br/123 doi:10.2000/citing",title:"OpenCitations citing title",author:"Doe, Jane [orcid:123]; Smith, John",pub_date:"2024",venue:"Example Review [issn:1234]"}],
  "citations"
);
assert.equal(cociRecords[0].citingPaper.title,"OpenCitations citing title");
assert.equal(cociRecords[0].citingPaper.authors.length,2);
assert.equal(cociRecords[0].citingPaper.venue,"Example Review");
assert.equal(cociRecords[0].citingPaper.url,"https://doi.org/10.2000/citing");
assert.ok(workbench.includes("NIH iCite"));
assert.ok(workbench.includes("OpenCitations (COCI)"));
assert.ok(workbench.includes("citationCount"));

assert.ok(workbench.includes("fetchOpenAlexGraph"));
assert.ok(workbench.includes("fetchEuropePmcGraph"));
assert.ok(workbench.includes("api.openalex.org/works"));
assert.ok(workbench.includes("Please try again."));
const openAlexHelperStart = workbench.indexOf("  function openAlexWorkLookupUrl(p) {");
const graphMarkupStart = workbench.indexOf("  function citationGraphMarkup(records, relation, nextOffset, provider, citationCount) {");
const graphLoaderStart = workbench.indexOf("  async function loadCitationGraph", graphMarkupStart);
assert.ok(openAlexHelperStart > 0 && graphMarkupStart > openAlexHelperStart && graphLoaderStart > graphMarkupStart);
const graphMarkupEnd = workbench.indexOf("  async function loadCitationGraph", graphMarkupStart);
const citationGraphMarkup = vm.runInNewContext(
  "(" + workbench.slice(graphMarkupStart, graphMarkupEnd).trim() + ")",
  {esc:value=>String(value==null?"":value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
);
const citingMarkup = citationGraphMarkup([{
  citingPaper:{title:"Paper that cites this work",year:2025,authors:[{name:"A. Author"}],url:"https://example.org/citing"},
  contexts:["This study follows the approach described in the target paper."],
  intents:["method"],
  isInfluential:true
}],"citations",20);
assert.ok(citingMarkup.includes("Papers that cite this paper"));
assert.ok(citingMarkup.includes("Paper that cites this work"));
assert.ok(citingMarkup.includes("Citation context: This study follows"));
assert.ok(citingMarkup.includes("Influential citation"));
assert.ok(citingMarkup.includes("Load more"));
const countedMarkup = citationGraphMarkup([], "citations", null, "OpenAlex", 47);
assert.ok(countedMarkup.includes("47 citations reported"));

const referencedMarkup = citationGraphMarkup([{
  citedPaper:{title:"A reference used by this paper",year:2019}
}],"references",null);
assert.ok(referencedMarkup.includes("References cited by this paper"));
assert.ok(referencedMarkup.includes("A reference used by this paper"));
const emptyGraphMarkup = citationGraphMarkup([], "references", null);
assert.ok(emptyGraphMarkup.includes("No matching records"));
assert.ok(workbench.includes('data-action="show-citation-graph"'));
assert.ok(workbench.includes('data-action="load-more-citation-graph"'));
assert.ok(!workbench.includes("Search citation and related-work records"));
assert.ok(!workbench.includes(["semantic","scholar"].join("")), "The workbench must not call the removed provider.");

assert.ok(app.includes("getPublicationDateMarkup(paper)"), "Search result cards must render the publication date labels.");



const europeCountMapperStart = app.indexOf("  function mapEuropePMCRecord(record) {");
const europeCountMapperMarker = app.indexOf("  // PUBMED",europeCountMapperStart);
const europeCountMapperEnd = app.lastIndexOf("  // ==========================================",europeCountMapperMarker);
const mapEpmcCountRecord = vm.runInNewContext("(" + app.slice(europeCountMapperStart,europeCountMapperEnd).trim() + ")", {normalizeDocumentType:()=>"article"});
const mappedEpmcCountRecord = mapEpmcCountRecord({pmid:"12345",doi:"10.1000/example",title:"Example",citedByCount:38});
assert.equal(mappedEpmcCountRecord.cited_by_count,38);
assert.equal(mappedEpmcCountRecord.citation_count_source,"Europe PMC");

const mergedCitationRecord = mergePaperRecords(
  {source_name:"Europe PMC",cited_by_count:undefined},
  {source_name:"Crossref",cited_by_count:83}
);
assert.equal(mergedCitationRecord.cited_by_count,83);
assert.equal(mergedCitationRecord.citation_count_source,"Crossref");
const maxCitationRecord = mergePaperRecords(
  {source_name:"Crossref",cited_by_count:27},
  {source_name:"Europe PMC",cited_by_count:41}
);
assert.equal(maxCitationRecord.cited_by_count,41);

const countStart = app.indexOf("  function getCitationCountMarkup(paper) {");
const toplineStart = app.indexOf("  function getTrackerSeenMarkup(paper) {",countStart);
const getCitationCountMarkup = vm.runInNewContext("(" + app.slice(countStart,toplineStart).trim() + ")", {
  escapeAttribute:value=>String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])),
  escapeHtml:value=>String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))
});
assert.ok(getCitationCountMarkup({cited_by_count:1234,citation_count_source:"Crossref"}).includes("1,234 citations"));
assert.ok(getCitationCountMarkup({cited_by_count:0}).includes("0 citations"));
assert.equal(getCitationCountMarkup({}),"");
const doiNormalizerStart = app.indexOf("  function normalizeCitationDoi(value) {");
const openAlexBatchStart = app.indexOf("  function openAlexCitationBatchUrl(papers) {",doiNormalizerStart);
const iCiteBatchStart = app.indexOf("  function iCiteCitationBatchUrl(papers) {",openAlexBatchStart);
const enrichStart = app.indexOf("  async function enrichVisibleCitationCounts(papers) {",iCiteBatchStart);
assert.ok(doiNormalizerStart!==-1 && openAlexBatchStart>doiNormalizerStart && iCiteBatchStart>openAlexBatchStart && enrichStart>iCiteBatchStart);
const normalizeCitationDoi = vm.runInNewContext("(" + app.slice(doiNormalizerStart,openAlexBatchStart).trim() + ")",{});
assert.equal(normalizeCitationDoi("https://doi.org/10.1000/One"),"10.1000/one");
assert.equal(normalizeCitationDoi("http://dx.doi.org/10.1000/Two"),"10.1000/two");
const openAlexCitationBatchUrl = vm.runInNewContext("(" + app.slice(openAlexBatchStart,iCiteBatchStart).trim() + ")",{URLSearchParams,normalizeCitationDoi});
const iCiteCitationBatchUrl = vm.runInNewContext("(" + app.slice(iCiteBatchStart,enrichStart).trim() + ")",{URLSearchParams});
const openAlexBatchUrl = openAlexCitationBatchUrl([
  {doi:"https://doi.org/10.1000/one"},
  {doi:"10.1000/two"},
  {doi:"10.1000/one"}
]);
assert.ok(openAlexBatchUrl.includes("filter=doi%3Ahttps%3A%2F%2Fdoi.org%2F10.1000%2Fone%7Chttps%3A%2F%2Fdoi.org%2F10.1000%2Ftwo"));
assert.ok(openAlexBatchUrl.includes("select=doi%2Ccited_by_count"));
assert.equal(openAlexCitationBatchUrl([{pmid:"12345"}]),"");
const iciteBatchUrl = iCiteCitationBatchUrl([{pmid:"12345"},{pmid:"67890"},{pmid:"12345"}]);
assert.ok(iciteBatchUrl.includes("pmids=12345%2C67890"));
assert.ok(iciteBatchUrl.includes("legacy=false"));
assert.equal(iCiteCitationBatchUrl([{doi:"10.1000/example"}]),"");
assert.ok(app.includes("enrichVisibleCitationCounts(visible)"));
assert.ok(app.includes("paper.citation_count_source = found.source"));
assert.ok(app.includes("paper[data-paper-index="));

assert.ok(app.includes("getPaperToplineMarkup(paper)"));
assert.ok(app.includes("getTrackerSeenMarkup(paper)"));
assert.ok(app.includes("getStablePaperIdAliases(paper)"));
assert.ok(app.includes("seenPaperAliases"));
assert.ok(css.includes(".paper-tracker-status") && css.includes(".paper-date-chip"));
assert.ok(css.includes("background: var(--danger-tint);") && css.includes("background: var(--success-tint);"));
assert.ok(css.includes(".paper-topline") && css.includes(".paper-citation-count"));
assert.ok(css.includes("margin-left: auto;") && css.includes("background: var(--paper-sunken);"), "Citation count must remain a restrained, right-aligned metric.");

const parserStart = app.indexOf("  function parsePubMedAbstracts(xmlText) {");
const parserEnd = app.indexOf("\n\n  // ==========================================", parserStart);
assert.ok(parserStart !== -1 && parserEnd > parserStart, "Could not isolate the PubMed XML abstract parser.");

const fixtureSections = [
  {
    textContent: "The study objective was to evaluate the intervention.",
    getAttribute: name => name === "Label" ? "BACKGROUND" : null
  },
  {
    textContent: "Participants were followed for twelve weeks.",
    getAttribute: name => name === "Label" ? "METHODS" : null
  },
  {
    textContent: "The primary outcome improved.",
    getAttribute: name => name === "NlmCategory" ? "RESULTS" : null
  }
];
const fixtureArticle = {
  getElementsByTagName: name => {
    if (name === "PMID") return [{textContent:"123456"}];
    if (name === "AbstractText") return fixtureSections;
    return [];
  }
};
class FixtureDOMParser {
  parseFromString() {
    return {
      getElementsByTagName: name => {
        if (name === "parsererror") return [];
        if (name === "PubmedArticle") return [fixtureArticle];
        return [];
      }
    };
  }
}
const parsePubMedAbstracts = vm.runInNewContext(
  "(" + app.slice(parserStart, parserEnd).trim() + ")",
  {DOMParser: FixtureDOMParser}
);
const parsedAbstracts = parsePubMedAbstracts("<PubmedArticleSet />");
assert.equal(
  parsedAbstracts.get("123456"),
  "BACKGROUND: The study objective was to evaluate the intervention.\n\nMETHODS: Participants were followed for twelve weeks.\n\nRESULTS: The primary outcome improved.",
  "Structured PubMed abstract sections must be preserved and joined in order."
);

const cardStart = app.indexOf("  function createPaperCard(paper) {");
const cardEnd = app.indexOf("CREATE OR UPDATE TRACKER", cardStart);
assert.ok(cardStart !== -1 && cardEnd > cardStart, "Could not isolate the search-result card.");
const resultCard = app.slice(cardStart, cardEnd);
for (const token of [
  "<strong>Authors</strong>",
  "<strong>Journal / venue</strong>",
  "View publication",
  "getPaperToplineMarkup(paper)"
]) {
  assert.ok(resultCard.includes(token), "Search-result cards must show " + token + ".");
}
for (const token of ["paper-abstract-preview", "paper-identifiers", "paper-source-meta", "DOI</strong>", "PMID</strong>", "Source</strong>", "paper-citation-source"]) {
  assert.ok(!resultCard.includes(token), "Search-result cards must keep " + token + " inside Paper Details.");
}
assert.ok(!app.includes("paper-citation-source"),
  "Citation-count source names must not be shown on compact search-result cards.");
for (const token of ['paperActionIcon("toggle-favorite"', 'paperActionIcon("details"', 'paperActionIcon("review-paper"']) {
  assert.ok(workbench.includes(token), "Search results must retain the icon action " + token + ".");
}

const displayStart = app.indexOf("  function displayResults(");
const displayEnd = app.indexOf("  function renderCurrentResults()", displayStart);
assert.ok(displayStart !== -1 && displayEnd > displayStart, "Could not isolate the search-results header.");
const displayMarkup = app.slice(displayStart, displayEnd);
assert.ok(displayMarkup.includes('id="resultCounter"') && displayMarkup.includes("results-heading-row"), "Search results must keep the counter in a compact header row.");
assert.ok(!displayMarkup.includes("buildResultsCoverageMarkup"), "Verbose source coverage must not appear in the visible search-results header.");
assert.ok(!app.includes("function buildResultsCoverageMarkup"), "The removed coverage summary must not remain as unused code.");

for (const token of [
  "stracker:results",
  "stracker:sources",
  "stracker:tracker-check",
  "runSavedCriteria",
  "fetchResponseWithTimeout",
  "retrySource: async",
  "sourceLimits",
  'params.set("pageSize", "100")',
  'params.set("retmax", "500")',
  'params.set("rows", "100")',
  'params.set("max_results", "100")',
  "maximumScanned = 300"
]) {
  assert.ok(app.includes(token), "Missing app integration: " + token);
}

for (const token of [
  "stracker_workbench",
  "My Library",
  "Tracked topics",
  'data-scroll="#trackedTopics"',
  'data-count="tracked"',
  "stracker:trackers-updated",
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
  "option value=\"relevance\"",
  "select.addEventListener(\"change\"",
  "backup",
  "lib-bib",
  "lib-ris",
  "lib-csv",
  "id=\"swaLibFavoriteFilter\"",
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
  "header.insertAdjacentElement(\"afterend\",menu)",
  "position:absolute",
  "Export CSV"
]) {
  assert.ok(workbench.includes(token), "Missing workbench feature: " + token);
}

const sidebarMarkupStart = workbench.indexOf("sidebar.innerHTML='");
const sidebarMarkupEnd = workbench.indexOf("';\n    document.body.appendChild(sidebar);", sidebarMarkupStart);
assert.ok(sidebarMarkupStart !== -1 && sidebarMarkupEnd > sidebarMarkupStart, "Could not isolate the mobile navigation markup.");
const sidebarMarkup = workbench.slice(sidebarMarkupStart, sidebarMarkupEnd);
assert.ok(sidebarMarkup.includes('<nav class="swa-side-nav"'), "Scrollable navigation links must be grouped inside their own nav region.");
assert.ok(sidebarMarkup.includes('<div class="swa-side-footer"><button class="swa-side-link" type="button" data-tab="settings">Settings & Backup</button></div>'), "Settings & Backup must be pinned in the sidebar footer.");
assert.ok(sidebarMarkup.indexOf('data-tab="settings"') > sidebarMarkup.indexOf("</nav>"), "Settings & Backup must remain outside the scrollable navigation list.");
assert.ok(!sidebarMarkup.includes("swa-brand-mark") &&
  !sidebarMarkup.includes("swa-side-brand") &&
  !sidebarMarkup.includes("STracker</strong>") &&
  !sidebarMarkup.includes("RESEARCH DESK") &&
  !workbench.includes(".swa-brand-mark{") && !workbench.includes(".swa-side-brand{"),
  "The sidebar must contain navigation only, without a duplicate STracker brand block.");
assert.ok(html.includes("<h1>STracker</h1>") &&
  css.includes("max-width: none;") && css.includes("margin: 0;"),
  "The single STracker wordmark must remain in the left-aligned header.");
assert.ok(workbench.includes("height:100dvh;display:flex;flex-direction:column;overflow:hidden;"), "The sidebar must use a viewport-sized flex layout.");

assert.ok(workbench.includes('darkPalette:"charcoal"') &&
  workbench.includes('appearance.darkPalette=DEFAULT_APPEARANCE.darkPalette') &&
  workbench.includes('root.dataset.darkPalette=appearance.darkPalette') &&
  workbench.includes('makeOptions("darkPalette",visibleDarkPaletteChoices,appearance.darkPalette') &&
  workbench.includes("appearanceDarkPalettesExpanded=false") &&
  workbench.includes("const visibleDarkPaletteChoices=appearanceDarkPalettesExpanded") &&
  workbench.includes('data-dark-palette-toggle') &&
  workbench.includes('aria-controls="swaDarkPaletteGrid"') &&
  workbench.includes('["black","True Black","Pure black · OLED friendly"]') &&
  workbench.includes('["midnight","Midnight","Quiet blue-black"]') &&
  workbench.includes('["espresso","Espresso","Deep roasted brown"]') &&
  workbench.includes('setting==="darkPalette"') &&
  workbench.includes('"darkPalette"'),
  "Dark mode must offer a curated set of independent, persistent finishes including true black and subtle luxury palettes.");
assert.ok(css.includes(':root[data-theme="dark"][data-dark-palette="black"]') &&
  css.includes('--paper:#000000; --paper-raised:#080808;') &&
  css.includes(':root[data-theme="dark"][data-dark-palette="midnight"]') &&
  css.includes(':root[data-theme="dark"][data-dark-palette="espresso"]') &&
  css.includes(':root[data-theme="dark"][data-dark-palette="burgundy"]') &&
  css.includes(':root[data-theme="dark"] .swa-tag-color-0') &&
  css.includes(':root[data-theme="dark"] .swa-status-reading') &&
  css.includes('.swa-dark-palette-grid') &&
  css.includes('.swa-dark-palette-toggle') &&
  css.includes('.swa-dark-palette-picker'),
  "Each dark finish must have a dedicated palette and the interface's fixed-color chips must remain legible.");
const addedDarkPaletteIds = ["raven","titanium","phantom","bloodmoon","stealth","arctic","stormfront","cinder","deep-space","vanta","sapphire","blacktop","obsidian-bronze","glacier","nightshift","abyssal"];
for (const paletteId of addedDarkPaletteIds) {
  assert.ok(workbench.includes('"'+paletteId+'"') &&
    css.includes(':root[data-theme="dark"][data-dark-palette="'+paletteId+'"]') &&
    css.includes('.swa-dark-preview-'+paletteId),
    "The "+paletteId+" dark finish must be selectable, styled and previewed.");
}

assert.ok(workbench.includes('data-action="open-appearance"') &&
  workbench.includes("function renderAppearanceDialog()") &&
  workbench.includes("function openAppearanceDialog()") &&
  workbench.includes('data-appearance-setting="theme"') &&
  workbench.includes('data-appearance-reset') &&
  workbench.includes('data.preferences.appearance=normalizeAppearance') &&
  workbench.includes("watchSystemAppearance()"),
  "Settings must expose a persistent appearance dialog with theme choices, reset and system preference support.");
assert.ok(workbench.includes('theme:"light"') &&
  workbench.includes('accent:"burgundy"') &&
  workbench.includes('textSize:"standard"') &&
  workbench.includes('density:"comfortable"') &&
  workbench.includes('motion:"system"') &&
  workbench.includes('contrast:false') &&
  workbench.includes('localStorage.setItem(KEY, JSON.stringify(data))'),
  "Appearance preferences must default to the current design and persist with the local workspace backup.");
assert.ok(css.includes(':root[data-theme="dark"]') &&
  css.includes(':root[data-theme="sepia"]') &&
  css.includes(':root[data-accent="blue"]') &&
  css.includes(':root[data-accent="green"]') &&
  css.includes(':root[data-accent="violet"]') &&
  css.includes(':root[data-accent="slate"]') &&
  css.includes(':root[data-contrast="high"]') &&
  css.includes(':root[data-density="compact"]') &&
  css.includes(':root[data-motion="reduced"]') &&
  css.includes(".swa-appearance-dialog"),
  "Theme modes, accent palettes and accessibility/display options must have application-wide styles.");
assert.ok(workbench.includes(".swa-side-nav{flex:1 1 auto;min-height:0;overflow-y:auto;"), "Only the navigation list should scroll.");
assert.ok(workbench.includes(".swa-side-footer{flex:0 0 auto;"), "The Settings & Backup footer must remain fixed below the scrolling list.");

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

const citedControl = exerciseSortControl({ cited_by_count: 12, relevance_score: 30 }, "relevance");
assert.equal(citedControl.textWrites, 1, "Repeated observer calls must not rewrite an unchanged citation label.");
assert.equal(citedControl.optionText, "Most cited (1 with data)");
const unavailableControl = exerciseSortControl({}, "citations");
assert.equal(unavailableControl.textWrites, 1, "Unavailable citation labels must also be idempotent.");
assert.equal(unavailableControl.optionText, "Most cited (unavailable)");
assert.equal(unavailableControl.disabled, true);
assert.equal(unavailableControl.selected, "relevance");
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
assert.ok(app.includes("setCurrentResults: (papers)"), "The app must expose a setter so sorting can cover the full result set.");
assert.ok(app.includes("Show next ") && app.includes("remaining"), "Pagination must clearly disclose how many returned records remain to be shown.");
assert.ok(workbench.includes("Abstract</h3>") && workbench.includes("abstractOf(p)"), "Abstracts must remain available inside Paper Details.");
assert.ok(workbench.includes("const papers = (searchOrder.length ? searchOrder : searchResults).slice();"), "Sorting must start from the full original result set.");
assert.ok(!workbench.includes('<label class="swa-muted" for="swaSort">Order</label>'), "The visible Order label must be removed.");
assert.ok(workbench.includes("window.STrackerApp.setCurrentResults(ordered)"), "Sorting must rerender the full ordered result array.");
console.log("STracker integration smoke checks passed.");


// Quick Search field scope, exact phrase matching, and relevance ranking.
const quickHelpersStart = app.indexOf("  function splitQuickSearchGroups(query) {");
const quickHelpersEnd = app.indexOf("  async function quickSearch() {", quickHelpersStart);
assert.ok(quickHelpersStart !== -1 && quickHelpersEnd > quickHelpersStart, "Could not isolate Quick Search query helpers.");
const quickHelperSource = app.slice(quickHelpersStart, quickHelpersEnd);
const quickHelpers = vm.runInNewContext(
  "(function() { " + quickHelperSource + "; return {" +
  "createQuickSearchPlan, quickSearchMatches, quickSearchRelevanceScore," +
  "buildPubMedSearchQuery, buildEuropePmcSearchQuery, buildHalSearchQuery" +
  "}; })()",
  {}
);

const titlePlan = quickHelpers.createQuickSearchPlan("buffalo growth", {field:"title"});
assert.equal(quickHelpers.quickSearchMatches({
  title:"Buffalo growth in feedlot cattle",
  abstract_text:""
}, titlePlan), true);
assert.equal(quickHelpers.quickSearchMatches({
  title:"A study of cattle feeding",
  abstract_text:"Buffalo growth was measured"
}, titlePlan), false, "Title-only search must ignore abstract matches.");

const abstractPlan = quickHelpers.createQuickSearchPlan("rumen fermentation", {field:"abstract"});
assert.equal(quickHelpers.quickSearchMatches({
  title:"Rumen research",
  abstract_text:"We examined rumen fermentation in growing cattle."
}, abstractPlan), true);
assert.equal(quickHelpers.quickSearchMatches({
  title:"Rumen fermentation in cattle",
  abstract_text:""
}, abstractPlan), false, "Abstract-only search must ignore title matches.");

const bothPlan = quickHelpers.createQuickSearchPlan("buffalo growth", {field:"both"});
assert.equal(quickHelpers.quickSearchMatches({
  title:"Buffalo",
  abstract_text:"Growth performance was evaluated."
}, bothPlan), true);

const exactPlan = quickHelpers.createQuickSearchPlan("climate change", {field:"both", exactPhrase:true});
assert.equal(quickHelpers.quickSearchMatches({
  title:"Climate change and livestock production",
  abstract_text:""
}, exactPlan), true);
assert.equal(quickHelpers.quickSearchMatches({
  title:"Climate models",
  abstract_text:"The change in global temperature was evaluated."
}, exactPlan), false, "Exact phrase must be contiguous in one field.");
assert.equal(quickHelpers.quickSearchMatches({
  title:"Climate models",
  abstract_text:"The climate models describe change."
}, exactPlan), false);

const quotedPlan = quickHelpers.createQuickSearchPlan('"precision feeding" cattle', {field:"both"});
assert.equal(quickHelpers.quickSearchMatches({
  title:"Precision feeding strategies for cattle",
  abstract_text:""
}, quotedPlan), true);
assert.equal(quickHelpers.quickSearchMatches({
  title:"Precision strategies",
  abstract_text:"Feeding cattle under controlled conditions"
}, quotedPlan), false, "A quoted phrase typed directly into the search box must remain exact.");

const titleScore = quickHelpers.quickSearchRelevanceScore({
  title:"Buffalo growth and nutrition",
  abstract_text:""
}, bothPlan);
const abstractScore = quickHelpers.quickSearchRelevanceScore({
  title:"Cattle feeding",
  abstract_text:"Buffalo growth and nutrition were assessed."
}, bothPlan);
assert.ok(titleScore > abstractScore, "Title matches must rank above abstract-only matches.");
assert.ok(quickHelpers.buildPubMedSearchQuery(titlePlan).includes("[ti]"));
assert.ok(quickHelpers.buildPubMedSearchQuery(abstractPlan).includes("[ab]"));
assert.ok(quickHelpers.buildPubMedSearchQuery(bothPlan).includes("[tiab]"));
assert.ok(quickHelpers.buildEuropePmcSearchQuery(titlePlan).includes("TITLE:"));
assert.ok(quickHelpers.buildEuropePmcSearchQuery(abstractPlan).includes("ABSTRACT:"));
assert.ok(quickHelpers.buildEuropePmcSearchQuery(bothPlan).includes("TITLE_ABS:"));
assert.ok(quickHelpers.buildHalSearchQuery(titlePlan).includes("title_t:"));
assert.ok(!quickHelpers.buildHalSearchQuery(titlePlan).includes("abstract_t:"));
assert.ok(quickHelpers.buildHalSearchQuery(abstractPlan).includes("abstract_t:"));
assert.ok(quickHelpers.buildHalSearchQuery(bothPlan).includes("title_t:") && quickHelpers.buildHalSearchQuery(bothPlan).includes("abstract_t:"));
assert.ok(app.includes('"2013-01-01"'), "Preprint search should retain the archive start date.");
assert.ok(app.includes("maximumScanned = 300"), "bioRxiv and medRxiv must stop after 300 records scanned.");
assert.ok(!app.includes("collectPubMedSearchIds"), "PubMed must use the configured 500-record cap.");
assert.ok(!app.includes(["semantic","scholar"].join("")), "Quick Search must not call the removed provider.");
assert.ok(!app.includes("nextCursorMark"), "Europe PMC must not page beyond its 100-record request.");
assert.ok(!app.includes('params.set("rows", "1000")'), "Crossref must not exceed 100 records.");
assert.ok(!app.includes('params.set("max_results", "2000")'), "arXiv must not exceed 100 records.");



// HAL and OpenAIRE replace the unavailable AGRIS/CORE integrations.
const registryStart = app.indexOf("const SOURCE_FETCHERS = [");
const registryEnd = app.indexOf("];", registryStart);
const registry = app.slice(registryStart, registryEnd);
assert.ok(registry.includes('{ name: "OpenAIRE", fn: searchOpenAIRE }'));
assert.ok(registry.includes('{ name: "HAL", fn: searchHAL }'));
assert.ok(!registry.includes("CORE") && !registry.includes("AGRIS"));
assert.ok(app.includes('params.set("page_size", "100")'), "OpenAIRE must cap each search at 100.");
assert.ok(app.includes('params.set("rows", "100")'), "HAL must cap each search at 100.");
assert.ok(app.includes("https://api.openaire.eu/graph/v4/research-products?"));
assert.ok(app.includes("https://api.hal.science/search/?"));
assert.ok(app.includes('source_name: "OpenAIRE"'));
assert.ok(app.includes('source_name: "HAL"'));
assert.ok(!app.includes("CORE_API_KEY") && !app.includes("searchCORE") && !app.includes("searchAGRIS"));

// Quick Search waits for all source promises before one final render.
const coordinatorStart = app.indexOf("async function searchFreeSources(query, plan)");
const coordinatorEnd = app.indexOf("// MERGE ONE PAPER INTO THE RESULTS MAP", coordinatorStart);
assert.ok(coordinatorStart >= 0 && coordinatorEnd > coordinatorStart);
const coordinatorSource = app.slice(coordinatorStart, coordinatorEnd);
assert.ok(coordinatorSource.includes("Promise.allSettled"));
assert.ok(coordinatorSource.includes("source.fn(query, searchPlan)"));
assert.ok(!coordinatorSource.includes("onPage"));
const quickStart = app.indexOf("async function quickSearch()");
const quickEnd = app.indexOf("// KEYWORD FIELD OPTIONS", quickStart);
const quickSource = app.slice(quickStart, quickEnd);
assert.ok(quickSource.includes("await searchFreeSources(query, plan)"));
assert.ok(quickSource.includes("displayResults(papers"));
assert.ok(!quickSource.includes("results-stream"));
assert.ok(!app.includes('new CustomEvent("stracker:results-stream"'));
assert.ok(!workbench.includes("stracker:results-stream"));

// Public provider CORS handling: direct requests first, free relay as fallback.
assert.ok(app.includes('const PUBLIC_CORS_PROXY = "https://proxy.cors.dev/"'));
const corsFallbackStart = app.indexOf("async function fetchPublicJsonWithCorsFallback");
const corsFallbackEnd = app.indexOf("async function fetchPublicTextViaCorsProxy", corsFallbackStart);
assert.ok(corsFallbackStart >= 0 && corsFallbackEnd > corsFallbackStart);
const corsFallbackSource = app.slice(corsFallbackStart, corsFallbackEnd);
assert.ok(corsFallbackSource.includes('return await fetchJson(url, { credentials: "omit" }, Math.min(timeoutMs, 8000))'));
assert.ok(corsFallbackSource.includes("return await fetchPublicJsonViaCorsProxy(url, timeoutMs)"));
assert.ok(app.includes("fetchPublicTextViaCorsProxy(url)"));
assert.ok(!app.includes("fetch" + "Semantic" + "Scholar" + "Json"));
assert.ok(app.includes("free CORS fallback failed"));
assert.ok(app.includes("async function fetchPublicJsonWithCorsFallback(url, timeoutMs = 15000)"));




// Quick Search provider retrieval ceilings.
const europeStart = app.indexOf("async function searchEuropePMC");
const europeEnd = app.indexOf("function mapEuropePMCRecord", europeStart);
assert.ok(app.slice(europeStart, europeEnd).includes('params.set("pageSize", "100")'));

const pubmedStart = app.indexOf("async function requestPubMedIdPage");
const pubmedEnd = app.indexOf("async function searchPubMed", pubmedStart);
assert.ok(app.slice(pubmedStart, pubmedEnd).includes('params.set("retmax", "500")'));

const crossrefStart = app.indexOf("async function searchCrossref");
const crossrefEnd = app.indexOf("function crossrefDateToIso", crossrefStart);
assert.ok(app.slice(crossrefStart, crossrefEnd).includes('params.set("rows", "100")'));
assert.ok(!app.slice(crossrefStart, crossrefEnd).includes("next-cursor"));

const arxivStart = app.indexOf("async function searchArxiv");
const arxivEnd = app.indexOf("function buildArxivQuery", arxivStart);
assert.ok(app.slice(arxivStart, arxivEnd).includes('params.set("max_results", "100")'));
assert.ok(app.slice(arxivStart, arxivEnd).includes('params.set("start", "0")'));

const preprintStart = app.indexOf("async function searchBiorxivFamily");
const preprintEnd = app.indexOf("function mapBiorxivFamilyRecord", preprintStart);
assert.ok(app.slice(preprintStart, preprintEnd).includes("maximumScanned = 300"));
assert.ok(app.slice(preprintStart, preprintEnd).includes("api.biorxiv.org"));

const doajStart = app.indexOf("async function searchDOAJ");
const doajEnd = app.indexOf("function mapDoajRecord", doajStart);
assert.ok(app.slice(doajStart, doajEnd).includes('params.set("pageSize", "100")'));
assert.ok(!app.slice(doajStart, doajEnd).includes("pageFrom"));


// Europe PMC has a provider-specific timeout and falls back to lighter metadata.
const europeSearchStart = app.indexOf("async function searchEuropePMC");
const europeSearchEnd = app.indexOf("function mapEuropePMCRecord", europeSearchStart);
assert.ok(europeSearchStart >= 0 && europeSearchEnd > europeSearchStart);
const europeSearchSource = app.slice(europeSearchStart, europeSearchEnd);
assert.ok(europeSearchSource.includes('params.set("pageSize", "100")'));
assert.ok(europeSearchSource.includes('params.set("resultType", "core")'));
assert.ok(europeSearchSource.includes('params.set("resultType", "lite")'));
assert.ok(europeSearchSource.includes("EUROPE_PMC_CORE_TIMEOUT_MS"));
assert.ok(europeSearchSource.includes("EUROPE_PMC_LITE_TIMEOUT_MS"));
assert.ok(europeSearchSource.includes("usedLiteFallback"));

const europeRecordMapperStart = app.indexOf("function mapEuropePMCRecord(record)");
const europeRecordMapperMarker = app.indexOf("  // PUBMED", europeRecordMapperStart);
const europeRecordMapperEnd = app.lastIndexOf("  // ==========================================", europeRecordMapperMarker);
const mapEuropePMCRecord = vm.runInNewContext(
  "(" + app.slice(europeRecordMapperStart, europeRecordMapperEnd).trim() + ")",
  {normalizeDocumentType:()=> "article"}
);
const mappedLiteEuropeRecord = mapEuropePMCRecord({
  id:"PMC12345",
  title:"Lite metadata article",
  authorString:"A. Author, B. Researcher",
  journalTitle:"Example Journal",
  pubYear:"2025",
  pmcid:"PMC12345",
  citedByCount:12
});
assert.equal(mappedLiteEuropeRecord.authorship,"A. Author, B. Researcher");
assert.equal(mappedLiteEuropeRecord.journal_name,"Example Journal");
assert.equal(mappedLiteEuropeRecord.cited_by_count,12);

async function testEuropePmcTimeoutFallback() {
  const helperStart = app.indexOf("async function fetchEuropePMCSearchJson");
  const helperEnd = app.indexOf("async function searchEuropePMC", helperStart);
  const fetchEuropePMCSearchJson = vm.runInNewContext(
    "(" + app.slice(helperStart, helperEnd).trim() + ")",
    {
      fetchJson:async()=> {
        const error = new Error("signal is aborted without reason");
        error.name = "AbortError";
        throw error;
      }
    }
  );
  await assert.rejects(
    fetchEuropePMCSearchJson("https://example.org", 45000),
    error => error.name === "TimeoutError" && error.message.includes("45 seconds")
  );

  const searchEuropePMC = vm.runInNewContext(
    "(" + app.slice(europeSearchStart, europeSearchEnd).trim() + "\n)",
    {
      URL,
      URLSearchParams,
      EUROPE_PMC_CORE_TIMEOUT_MS:45000,
      EUROPE_PMC_LITE_TIMEOUT_MS:20000,
      buildEuropePmcSearchQuery:()=> "TITLE:example",
      fetchEuropePMCSearchJson:async(url, timeoutMs)=> {
        const request = new URL(url);
        const resultType = request.searchParams.get("resultType");
        if (resultType === "core") {
          assert.equal(timeoutMs, 45000);
          const error = new Error("Europe PMC search timed out after 45 seconds.");
          error.name = "TimeoutError";
          throw error;
        }
        assert.equal(resultType, "lite");
        assert.equal(timeoutMs, 20000);
        return {
          hitCount:1,
          resultList:{result:[{
            id:"PMC12345",
            title:"Lite metadata article",
            authorString:"A. Author",
            journalTitle:"Example Journal",
            pubYear:"2025"
          }]}
        };
      },
      mapEuropePMCRecord:record=>({title:record.title,authorship:record.authorString})
    }
  );
  const records = await searchEuropePMC("example",{field:"title"});
  assert.equal(records.length,1);
  assert.equal(records[0].title,"Lite metadata article");
  assert.equal(records.sourceDetail.status,"Partial metadata");
  assert.ok(records.sourceDetail.message.includes("Abstracts"));
}
testEuropePmcTimeoutFallback()
  .then(()=>console.log("Europe PMC timeout fallback checks passed."))
  .catch(error=>{console.error(error);process.exitCode=1;});


// Library tags must be normalized once and shown on both Library and search-result cards.
const libraryTagStart = workbench.indexOf("  function normalizeLibraryTags(tags) {");
const libraryTagEnd = workbench.indexOf("  function getLibraryStatus(entry) {", libraryTagStart);
assert.ok(libraryTagStart >= 0 && libraryTagEnd > libraryTagStart, "Could not isolate Library tag normalization.");
const normalizeLibraryTags = vm.runInNewContext("(" + workbench.slice(libraryTagStart, libraryTagEnd).trim() + ")", {});
assert.deepEqual(
  Array.from(normalizeLibraryTags(["  RCT  ", "rct", "Dose   response", "", null])),
  ["RCT", "Dose response"],
  "Paper tags should be trimmed, whitespace-normalized and deduplicated without changing the first label."
);
const statusStart = workbench.indexOf("  function getLibraryStatus(entry) {");
const statusEnd = workbench.indexOf("  function setPaperReadingStatus(key,status) {", statusStart);
const getLibraryStatus = vm.runInNewContext("(" + workbench.slice(statusStart, statusEnd).trim() + ")", {});
assert.equal(getLibraryStatus({important:true}), "important", "Older Library records with the important flag must retain that status.");
assert.equal(getLibraryStatus({status:"read"}), "read");
const statusSetterStart = workbench.indexOf("  function setPaperReadingStatus(key,status) {");
const statusSetterEnd = workbench.indexOf("  function levenshteinDistance(a,b) {", statusSetterStart);
assert.ok(statusSetterStart >= 0 && statusSetterEnd > statusSetterStart,
  "Could not isolate the shared Library/Review reading-status setter.");
const statusSetterSource = workbench.slice(statusSetterStart, statusSetterEnd).trim();
const reviewOnlyStatusData = {library:[],reviews:[{papers:[{key:"review-only-paper",status:"unread"}]}]};
let reviewOnlyStatusSaves = 0;
const setReviewOnlyStatus = vm.runInNewContext("(" + statusSetterSource + ")", {
  data:reviewOnlyStatusData,
  libraryEntry:key=>reviewOnlyStatusData.library.find(entry=>entry.key===key),
  save:()=>reviewOnlyStatusSaves++
});
assert.equal(setReviewOnlyStatus("review-only-paper","read"),true);
assert.equal(reviewOnlyStatusData.reviews[0].papers[0].status,"read",
  "Reading status must persist on a Review record when the paper is not in My Library.");
assert.equal(reviewOnlyStatusSaves,1);
const sharedStatusData = {library:[{key:"shared-paper",status:"unread"}],reviews:[{papers:[{key:"shared-paper",status:"unread"}]}]};
const setSharedStatus = vm.runInNewContext("(" + statusSetterSource + ")", {
  data:sharedStatusData,
  libraryEntry:key=>sharedStatusData.library.find(entry=>entry.key===key),
  save:()=>{}
});
assert.equal(setSharedStatus("shared-paper","important"),true);
assert.equal(sharedStatusData.library[0].status,"important");
assert.equal(sharedStatusData.reviews[0].papers[0].status,"important",
  "A paper present in Library and Reviews must keep one consistent reading status.");
assert.ok(workbench.includes('status:x.status||"unread",important:x.important'),
  "Review rows must display their stored status when no Library entry exists.");
assert.ok(workbench.includes(".swa-status-control>summary::-webkit-details-marker{display:none}") &&
  workbench.includes(".swa-status-control>summary::marker{content:''}"),
  "The reading-status control must not show the browser's extra disclosure arrow.");
assert.ok(workbench.includes(".swa-status-control{position:relative;display:inline-flex}"),
  "Reading-status menus must be positioned relative to their own control in Projects, Literature Reviews, and My Library.");
assert.ok(workbench.includes("libraryCardTagsMarkup(e.tags, !favoritesOnly)") && workbench.includes("swa-library-card-tags--families"), "My Library cards must show family-colored tags in a separate top row.");
assert.ok(workbench.includes("syncPaperCardTags(card, entry)"), "Search result cards must display the matching saved paper tags.");
assert.ok(workbench.includes('id="swaLibStatusFilter"') && workbench.includes('id="swaLibTagFilter"'), "The Library must filter by reading status and paper tag.");
assert.ok(workbench.includes('option value="published-newest"') && workbench.includes('option value="published-oldest"'), "The Library must sort publication dates in both directions.");
assert.ok(workbench.includes('option value="added-newest"') && workbench.includes('option value="added-oldest"'), "The Library must also sort by when a paper was saved.");
assert.ok(workbench.includes('option value="status-az"') && workbench.includes('option value="status-za"') && workbench.includes('option value="tag"'), "The Library must offer reading-status ordering in both alphabetical directions.");
assert.ok(workbench.includes('e.tags=normalizeLibraryTags($("#swaTags").value.split(","))') && workbench.includes("function notesAndTags(p)") && workbench.includes("data-action=\"save-note\""), "Notes and tags must have a dedicated editor and remain saveable.");


// My Library has separate publication, Details and Notes & Tags entry points.
const myLibraryStart = workbench.indexOf("  function renderLibrary(panel, favoritesOnly) {");
const myLibraryEnd = workbench.indexOf("  function renderReviews(panel) {", myLibraryStart);
assert.ok(myLibraryStart >= 0 && myLibraryEnd > myLibraryStart, "Could not isolate Library rendering.");
const myLibraryMarkup = workbench.slice(myLibraryStart, myLibraryEnd);
assert.ok(myLibraryMarkup.includes("swa-library-publication-link") && myLibraryMarkup.includes("publicationUrlOf(e.paper)"), "My Library cards must expose the publication link.");
assert.ok(myLibraryMarkup.includes('data-tooltip="Details"') && myLibraryMarkup.includes('data-action="detail-key"'), "My Library must use an icon-only Details action.");
assert.ok(myLibraryMarkup.includes("const readingStatusTag") &&
  myLibraryMarkup.includes("const libraryCardHeaderLabels") &&
  myLibraryMarkup.includes("libraryCardHeaderLabels + date"),
  "My Library cards must automatically show the reading-status badge with tags and the publication date at the top right.");
assert.ok(myLibraryMarkup.includes("libraryStatusControlMarkup(e)"), "My Library reading status must use an icon control.");
assert.ok(myLibraryMarkup.includes('data-action="tag"') &&
  myLibraryMarkup.includes('data-tooltip="Notes & Tags"') &&
  myLibraryMarkup.includes('uiIconMarkup("tag")'),
  "The outlined Font Awesome-style tag icon must open the independent Notes & Tags view.");
assert.ok(myLibraryMarkup.indexOf("libraryCardTagsMarkup(e.tags, !favoritesOnly)") < myLibraryMarkup.indexOf("title + citationMeta"), "Tags must render before the title and citation in My Library.");

const detailsStart = workbench.indexOf("  function details(p) {");
const notesStart = workbench.indexOf("  function notesAndTags(p) {", detailsStart);
const findPaperStart = workbench.indexOf("  function findPaper(key) {", notesStart);
assert.ok(detailsStart >= 0 && notesStart > detailsStart && findPaperStart > notesStart, "Details and Notes & Tags must be separate functions.");
const detailsViewSource = workbench.slice(detailsStart, notesStart);
const notesViewSource = workbench.slice(notesStart, findPaperStart);
for (const action of ['data-tooltip="Citations"', 'data-tooltip="References"', 'data-tooltip="Copy citation"']) {
  assert.ok(detailsViewSource.includes(action), "Details must contain the three icon actions: " + action);
}
assert.ok(!detailsViewSource.includes("swaNote") && !detailsViewSource.includes("swaTags") && !detailsViewSource.includes("save-detail") && !detailsViewSource.includes("Open publication"), "The Details view must not contain notes, tags, Save to Library or Open publication.");
assert.ok(notesViewSource.includes('id="swaNote"') && notesViewSource.includes('id="swaTags"') && notesViewSource.includes('data-action="save-note"'), "Notes & Tags must own the personal note and tag editor.");
assert.ok(!notesViewSource.includes("swaCitationGraph") && !notesViewSource.includes("show-citation-graph"), "Notes & Tags must not contain scientific citation controls.");
assert.ok(workbench.includes('else if(a==="tag"||a==="search-notes")') && workbench.includes('notesAndTags(paper)'), "The tag icon must route to Notes & Tags from saved papers and search results.");
assert.ok(workbench.includes('else if(a==="detail-key")details(findPaper(key))'), "The Details icon must route to scientific details.");
assert.ok(app.includes("View publication"), "Search-result cards must retain their existing View publication link.");

const familyInfoStart = workbench.indexOf("  function tagFamilyInfo(tag){");
const familyColorStart = workbench.indexOf("  function tagFamilyColorIndex(family){", familyInfoStart);
const familyInfoEnd = workbench.indexOf("  function libraryCardTagsMarkup(tags,familyColors){", familyColorStart);
assert.ok(familyInfoStart >= 0 && familyColorStart > familyInfoStart && familyInfoEnd > familyColorStart, "Could not isolate tag-family helpers.");
const tagFamilyInfo = vm.runInNewContext("(" + workbench.slice(familyInfoStart, familyColorStart).trim() + ")", {});
const tagFamilyColorIndex = vm.runInNewContext("(" + workbench.slice(familyColorStart, familyInfoEnd).trim() + ")", {});
assert.equal(tagFamilyInfo("Topic: dairy").family, "topic");
assert.equal(tagFamilyInfo("Topic: nutrition").family, "topic");
assert.equal(tagFamilyInfo("dairy"), null, "Tags without an explicit family must remain unclassified.");
assert.equal(tagFamilyColorIndex(tagFamilyInfo("Topic: dairy").family), tagFamilyColorIndex(tagFamilyInfo("Topic: nutrition").family), "Tags sharing a family prefix must share the same color.");

assert.ok(workbench.includes('const options=["unread","reading","read","important"]'), "The icon status menu must preserve all four reading-status options.");
const statusIconStart=workbench.indexOf("  function statusIconMarkup(status){");
const statusIconEnd=workbench.indexOf("  function uiIconMarkup(name){",statusIconStart);
const statusIconSource=workbench.slice(statusIconStart,statusIconEnd);
assert.ok(statusIconSource.includes('reading:\'<circle cx="6.3"') &&
  statusIconSource.includes('important:\'<path d="M12 21s7-4.4'),
  "Reading must use the glasses icon and Important must use the pin icon.");
const sharedIconStart=workbench.indexOf("  function uiIconMarkup(name){");
const sharedIconEnd=workbench.indexOf("  function paperActionIcon",sharedIconStart);
const sharedIconSource=workbench.slice(sharedIconStart,sharedIconEnd);
assert.ok(sharedIconSource.includes('tag:\'<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/>'),
  "The Notes & Tags icon must match the official Lucide tag SVG geometry.");
assert.ok(workbench.includes('paperActionIcon("tag","Notes & Tags","tag"') &&
  workbench.includes('paperActionIcon("search-notes","Notes & Tags","tag"'),
  "All Notes & Tags entry points must use the outlined price-tag icon.");
assert.ok(workbench.includes('data-action="set-status"') &&
  workbench.includes("if(setPaperReadingStatus(key,nextStatus))") &&
  workbench.includes('entry.important=status==="important"'),
  "Selecting a status icon-menu item must persist the correct reading status.");
const directStatusClickBinding = workbench.indexOf('root.addEventListener("click",ev=>{');
const directStatusClickEnd = workbench.indexOf('document.addEventListener("click",ev=>{', directStatusClickBinding);
assert.ok(directStatusClickBinding >= 0 && directStatusClickEnd > directStatusClickBinding &&
  workbench.slice(directStatusClickBinding,directStatusClickEnd).includes(".swa-status-option[data-action='set-status']") &&
  workbench.slice(directStatusClickBinding,directStatusClickEnd).includes("ev.stopPropagation()") &&
  workbench.slice(directStatusClickBinding,directStatusClickEnd).includes("setPaperReadingStatus(statusKey,nextStatus)"),
  "Reading-status menu choices must be handled directly by the workspace before the generic document click delegate.");

// Exercise Library sorting with date, status and tag fixtures.
const librarySortStart = workbench.indexOf("  function publicationTimestamp(p) {");
const librarySortEnd = workbench.indexOf("  function sortResults(mode)", librarySortStart);
assert.ok(librarySortStart >= 0 && librarySortEnd > librarySortStart, "Could not isolate Library sorting helpers.");
const sortLibraryItems = vm.runInNewContext(
  "(function(){" + workbench.slice(librarySortStart, librarySortEnd) + ";return sortLibraryItems;})()",
  {
    dateOf: paper => paper && paper.publication_date || "",
    normalizeLibraryTags,
    getLibraryStatus
  }
);
const libraryFixtures = [
  {paper:{title:"Older paper",publication_date:"2020-02-01"},status:"read",tags:["B"],savedAt:"2026-01-01T00:00:00Z"},
  {paper:{title:"Newer paper",publication_date:"2025-02-01"},status:"unread",tags:["A"],savedAt:"2026-02-01T00:00:00Z"},
  {paper:{title:"Undated paper"},status:"reading",tags:[],savedAt:"2026-03-01T00:00:00Z"}
];
assert.deepEqual(
  Array.from(sortLibraryItems(libraryFixtures.slice(),"published-newest"), entry => entry.paper.title),
  ["Newer paper","Older paper","Undated paper"],
  "Newest publication dates must come first and undated records must remain visible at the end."
);
assert.deepEqual(
  Array.from(sortLibraryItems(libraryFixtures.slice(),"published-oldest"), entry => entry.paper.title),
  ["Older paper","Newer paper","Undated paper"],
  "Oldest publication dates must come first without dropping undated records."
);
assert.deepEqual(
  Array.from(sortLibraryItems(libraryFixtures.slice(),"status"), entry => entry.status),
  ["unread","reading","read"],
  "Status ordering must group unread, reading and read papers consistently."
);
assert.deepEqual(
  Array.from(sortLibraryItems(libraryFixtures.slice(),"status-az"), entry => entry.status),
  ["read","reading","unread"],
  "Reading statuses must sort alphabetically from A to Z."
);
assert.deepEqual(
  Array.from(sortLibraryItems(libraryFixtures.slice(),"status-za"), entry => entry.status),
  ["unread","reading","read"],
  "Reading statuses must sort alphabetically from Z to A."
);
assert.deepEqual(
  Array.from(sortLibraryItems(libraryFixtures.slice(),"tag"), entry => entry.paper.title),
  ["Newer paper","Older paper","Undated paper"],
  "Tag ordering must sort labels alphabetically and keep untagged papers last."
);


// Stable tag colors and suggestions should be consistent for the same tag.
const tagColorStart = workbench.indexOf("  function tagColorIndex(tag){");
const tagColorEnd = workbench.indexOf("  function paperTagChips(tags){", tagColorStart);
assert.ok(tagColorStart >= 0 && tagColorEnd > tagColorStart, "Could not isolate stable tag color helper.");
const tagColorIndex = vm.runInNewContext("(" + workbench.slice(tagColorStart, tagColorEnd).trim() + ")", {tagFamilyInfo,tagFamilyColorIndex});
assert.equal(tagColorIndex("Sepsis"), tagColorIndex("sepsis"), "Tag color must not depend on letter case.");
const suggestionStart = workbench.indexOf("  function levenshteinDistance(a,b) {");
const suggestionEnd = workbench.indexOf("  function knownTagNames()", suggestionStart);
assert.ok(suggestionStart >= 0 && suggestionEnd > suggestionStart, "Could not isolate tag suggestion helpers.");
const tagHelpers = vm.runInNewContext(
  "(function(){" + workbench.slice(suggestionStart, suggestionEnd) + ";return rankTagSuggestions;})()",
  {}
);
assert.equal(tagHelpers(["sepsis", "septic arthritis", "serum"], "sep")[0], "sepsis",
  "Typing a tag prefix such as sep should suggest the existing sepsis tag first.");
assert.ok(!workbench.includes('data-action="toggle-library-filters"') && workbench.includes('id="swaLibFavoriteFilter"'),
  "The four Library filters should be directly visible without an extra Filter & sort button.");
assert.ok(!workbench.includes("libraryFiltersOpen") && workbench.includes('if(el.id==="swaLibFavoriteFilter")'),
  "Library filters should always be visible and the favorite-state selector must update the view.");
assert.ok(!workbench.includes('data-tab="favorites"'),
  "Favorites should no longer occupy a separate sidebar tab.");
assert.ok(workbench.includes("minmax(230px,1.4fr)") && workbench.includes("swa-library-filter-scroll"),
  "All four Library filters should remain on one horizontal row, with scrolling on narrow screens.");
assert.ok(workbench.includes('for="swaLibSort">Order by</label>'),
  "The sorting control should use the more appropriate Order by label.");
const projectSidebarStart = workbench.indexOf("sidebar.innerHTML='");
const projectSidebarEnd = workbench.indexOf("';\n    document.body.appendChild(sidebar);", projectSidebarStart);
const projectSidebarMarkup = workbench.slice(projectSidebarStart, projectSidebarEnd);
assert.ok(projectSidebarMarkup.includes('data-tab="projects"') &&
  !projectSidebarMarkup.includes("swaProjectLinks") &&
  !projectSidebarMarkup.includes('data-action="new-project"') &&
  workbench.includes("function createProject(paper)") &&
  workbench.includes("function renderProjects(panel)") &&
  workbench.includes("function renderProject(panel,project)") &&
  workbench.includes('data-action="new-project">New project</button>'),
  "The sidebar should show only the Projects entry; project names, contents and creation controls should live inside the Projects workspace.");

const sidebarSyncStart = workbench.indexOf("  function syncSidebarNavigation() {");
const sidebarSyncEnd = workbench.indexOf("  function updateSidebarCounts() {", sidebarSyncStart);
assert.ok(sidebarSyncStart >= 0 && sidebarSyncEnd > sidebarSyncStart,
  "Could not isolate the shared active-navigation synchronizer.");
const sidebarSyncSource = workbench.slice(sidebarSyncStart, sidebarSyncEnd).trim();
const sidebarButtons = [
  {dataset:{tab:"projects"},active:false,attrs:{},classList:{toggle(_name,value){this.owner.active=value;}},setAttribute(name,value){this.attrs[name]=value;},removeAttribute(name){delete this.attrs[name];}},
  {dataset:{tab:"library"},active:false,attrs:{},classList:{toggle(_name,value){this.owner.active=value;}},setAttribute(name,value){this.attrs[name]=value;},removeAttribute(name){delete this.attrs[name];}}
];
sidebarButtons.forEach(button => { button.classList.owner = button; });
const sidebarTestContext = {
  activeNavigationKey:"tab:projects",
  $:selector => selector==="#swaSidebar" ? {} : null
};
sidebarTestContext["$"+"$"] = () => sidebarButtons;
const syncSidebarNavigation = vm.runInNewContext("(" + sidebarSyncSource + ")", sidebarTestContext);
assert.doesNotThrow(() => syncSidebarNavigation(),
  "Opening Projects must not throw while synchronizing active navigation.");
assert.equal(sidebarButtons[0].active,true,
  "The Projects sidebar entry must become active when the Projects workspace opens.");
assert.equal(sidebarButtons[0].attrs["aria-current"],"page",
  "The active Projects item must expose aria-current=page.");
assert.equal(sidebarButtons[1].active,false,
  "Opening Projects must not activate the Library entry.");
assert.equal(sidebarButtons[1].attrs["aria-current"],undefined,
  "Inactive sidebar entries must not retain aria-current.");
assert.ok(workbench.includes('paperActionIcon("add-to-project"') &&
  workbench.includes('savedPaperActionsMarkup(entry,"remove-project-paper",project.id)'),
  "Project paper rows must expose Add to Project and scoped Remove icon actions.");

const projectViewStart = workbench.indexOf("  function renderProject(panel,project){");
const projectViewEnd = workbench.indexOf("  function addCurrentResultsToProject", projectViewStart);
assert.ok(projectViewStart >= 0 && projectViewEnd > projectViewStart,
  "Could not isolate the individual project view.");
const projectViewSource = workbench.slice(projectViewStart, projectViewEnd);
assert.ok(projectViewSource.includes('data-action="back-to-projects">← Back to Projects</button>'),
  "An opened project must provide a visible way back to the Projects overview.");

const projectBackAction = workbench.indexOf('else if(a==="back-to-projects")');
const projectBackActionEnd = workbench.indexOf("else if(a===", projectBackAction + 1);
assert.ok(projectBackAction >= 0 && projectBackActionEnd > projectBackAction,
  "The Back to Projects action must be handled by the workbench click delegate.");
const projectBackHandler = workbench.slice(projectBackAction, projectBackActionEnd);
assert.ok(projectBackHandler.includes('activeProject=null') &&
  projectBackHandler.includes('activeTab="projects"') &&
  projectBackHandler.includes("render()") &&
  projectBackHandler.includes('$("#researchWorkbench")'),
  "Back to Projects must clear the selected project and restore the Projects overview in the same workspace.");

assert.ok(workbench.includes('data.projects=merge(data.projects,incoming.projects||[],"id")') &&
  workbench.includes('["library","collections","projects","reviews","history"]'),
  "Project data should survive backup merge and restore.");


// My Library cards must place family-colored tags above the title and use compact icon actions.
const libraryCardRedesignStart = workbench.indexOf("  function renderLibrary(panel, favoritesOnly) {");
const libraryCardRedesignEnd = workbench.indexOf("  function renderReviews(panel)", libraryCardRedesignStart);
assert.ok(libraryCardRedesignStart >= 0 && libraryCardRedesignEnd > libraryCardRedesignStart,
  "Could not isolate the redesigned Library renderer.");
const libraryCardRedesignSource = workbench.slice(libraryCardRedesignStart, libraryCardRedesignEnd);
const libraryCardAssemblyStart = libraryCardRedesignSource.indexOf("return '<article class=\"swa-item swa-library-entry swa-my-library-entry\">'");
const libraryTagMarkupPosition = libraryCardRedesignSource.indexOf("tags +", libraryCardAssemblyStart);
const libraryTitleMarkupPosition = libraryCardRedesignSource.indexOf("title + citationMeta", libraryCardAssemblyStart);
const libraryPublicationMarkupPosition = libraryCardRedesignSource.indexOf("publicationLink +", libraryCardAssemblyStart);
const libraryActionMarkupPosition = libraryCardRedesignSource.indexOf("class=\"swa-actions swa-library-actions\"", libraryCardAssemblyStart);
assert.ok(libraryCardAssemblyStart >= 0 && libraryTagMarkupPosition < libraryTitleMarkupPosition &&
  libraryTitleMarkupPosition < libraryPublicationMarkupPosition &&
  libraryPublicationMarkupPosition < libraryActionMarkupPosition,
  "My Library cards must show tags first, followed by title, citation, publication link and actions.");
assert.ok(libraryCardRedesignSource.includes('aria-label="Notes and tags"') &&
  libraryCardRedesignSource.includes("aria-pressed=") &&
  libraryCardRedesignSource.includes('data-tooltip="Details"') &&
  libraryCardRedesignSource.includes("libraryStatusControlMarkup(e)"),
  "My Library icon controls must retain their accessible labels and route through the status helper.");
const statusControlStart = workbench.indexOf("  function libraryStatusControlMarkup(entry){");
const statusControlEnd = workbench.indexOf("  function syncPaperCardTags", statusControlStart);
assert.ok(statusControlStart >= 0 && statusControlEnd > statusControlStart, "Could not isolate the reading-status control.");
const statusControlSource = workbench.slice(statusControlStart, statusControlEnd);
assert.ok(statusControlSource.includes('aria-label="Reading status: ') &&
  statusControlSource.includes('data-tooltip="') &&
  statusControlSource.includes('data-action="set-status"'),
  "The reading-status icon and its menu options must be accessible and labelled.");

const libraryCardTagHelperStart = workbench.indexOf("  function libraryCardTagsMarkup(tags,familyColors){");
const libraryCardTagHelperEnd = workbench.indexOf("  function syncPaperCardTags", libraryCardTagHelperStart);
assert.ok(libraryCardTagHelperStart >= 0 && libraryCardTagHelperEnd > libraryCardTagHelperStart,
  "Could not isolate the family-aware Library tag helper.");
const libraryCardTagHelper = workbench.slice(libraryCardTagHelperStart, libraryCardTagHelperEnd);
const libraryCardTagMarkupTest = vm.runInNewContext(
  "(function(){" + libraryCardTagHelper.trim() + ";return libraryCardTagsMarkup;})()",
  {
    normalizeLibraryTags: tags => Array.from(new Set((tags || []).map(tag => String(tag).trim()).filter(Boolean))),
    tagFamilyInfo,
    tagFamilyColorIndex,
    tagColorIndex,
    esc: value => String(value).replace(/[&<>"']/g, character => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[character]))
  }
);
const compactLibraryTags = libraryCardTagMarkupTest(["Topic: Dairy","Topic: Beef","Forage","Protein","Sepsis","Diabetes"],true);
assert.equal((compactLibraryTags.match(/class="swa-tag-pill/g) || []).length,5,
  "Library cards should display the first five tags in user-entered order.");
const familyColors = Array.from(compactLibraryTags.matchAll(/swa-tag-color-(\d+)/g),match=>match[1]);
assert.equal(familyColors.length,5);
assert.equal(familyColors[0],familyColors[1],
  "Tags sharing a family must render in the same color.");
assert.ok(compactLibraryTags.includes("+1 more") &&
  compactLibraryTags.includes('title="Diabetes"'),
  "Tags after the first five should appear under a compact Show more summary.");
assert.equal(tagColorIndex("Sepsis"),0,"Sepsis tags must consistently use blue.");
assert.equal(tagColorIndex("Condition: septic shock"),0,"Sepsis-family tags must remain blue.");
assert.equal(tagColorIndex("Diabetes"),1,"Diabetes tags must consistently use red.");
assert.equal(tagColorIndex("Diabetes: type 2"),1,"Diabetes-family tags must remain red.");
assert.ok(!libraryCardTagMarkupTest(["Dairy"],true).includes("swa-tag-color-neutral"),
  "Tags without a semantic family must still receive a stable visible color.");

assert.ok(workbench.includes("height:32px;min-height:32px") &&
  workbench.includes("min-width:112px;max-width:132px") &&
  workbench.includes(".swa-action-icon{flex-basis:34px;width:34px;min-width:34px;height:34px;min-height:34px}") &&
  workbench.includes(".swa-action-icon svg{width:17px;height:17px}") &&
  workbench.includes(".swa-library-entry .swa-library-icon-btn,.swa-my-library-entry .swa-library-icon-btn{flex-basis:34px;width:34px;min-width:34px;height:34px;min-height:34px}") &&
  workbench.includes("@media(max-width:650px){.swa-library-entry"),
  "Paper action icons should be slightly larger and remain responsive.");
assert.ok(workbench.includes("swa-tag-color-0{background:#e5efff") &&
  workbench.includes("swa-tag-color-1{background:#ffebeb") &&
  workbench.includes("tagColorIndex(tag)"),
  "Tag chips must use visible semantic color classes rather than a neutral fallback.");
const favoriteUpdateStart = workbench.indexOf("  function updateFavoriteButtons(key, favorite) {");
const favoriteUpdateEnd = workbench.indexOf("  function createReview()", favoriteUpdateStart);
assert.ok(favoriteUpdateStart >= 0 && favoriteUpdateEnd > favoriteUpdateStart,
  "Could not isolate favorite button updates.");
const favoriteUpdateSource = workbench.slice(favoriteUpdateStart, favoriteUpdateEnd);
assert.ok(favoriteUpdateSource.includes('button.setAttribute("aria-label", label)') &&
  favoriteUpdateSource.includes('button.title = label') &&
  !favoriteUpdateSource.includes("button.textContent"),
  "Favorite state changes must preserve the icon and update its accessible label.");

// Paper deletion must honor the scope chosen in the three workspace contexts.
assert.ok(workbench.includes('Remove from this project only') &&
  workbench.includes('Remove from My Library and all Projects') &&
  workbench.includes('Remove from this Literature Review only') &&
  workbench.includes('Delete everywhere') &&
  workbench.includes('Literature Review records were kept') &&
  workbench.includes('Choose how broadly to remove this paper'),
  "Paper deletion choices must state clear scopes and exactly which records are retained.");
assert.ok(workbench.includes('data-action="delete-paper-choice"') &&
  workbench.includes("function applyPaperDeletion(kind,id,key,scope)"),
  "Paper deletion must be handled by one scope-aware operation.");

const deletionHelperStart=workbench.indexOf("  function removePaperFromLibraryAndProjects(key) {");
const deletionHelperEnd=workbench.indexOf("  function normalizeLibraryTags(tags)",deletionHelperStart);
assert.ok(deletionHelperStart>=0 && deletionHelperEnd>deletionHelperStart,
  "Could not isolate deletion-scope helpers.");
const deletionData=()=>{
  const library=[{key:"p1",paper:{title:"Paper one"}},{key:"p2",paper:{title:"Paper two"}}];
  const projects=[{id:"pr1",paperKeys:["p1","p2"]},{id:"pr2",paperKeys:["p1"]}];
  const reviews=[{id:"r1",papers:[{key:"p1"},{key:"p2"}]},{id:"r2",papers:[{key:"p1"}]}];
  return {library,projects,reviews};
};
function executeDeletion(kind,id,key,scope,data){
  let saves=0,renders=0,updates=0,toastMessage="";
  const modal={hidden:false};
  const source=workbench.slice(deletionHelperStart,deletionHelperEnd);
  const helpers=vm.runInNewContext(
    "(function(){" + source + ";return applyPaperDeletion;})()",
    {
      data,
      libraryEntry:value=>data.library.find(entry=>entry.key===value),
      save:()=>saves++,
      updateSidebarCounts:()=>updates++,
      render:()=>renders++,
      toast:value=>{toastMessage=value;},
      $:selector=>selector==="#swaModal"?modal:null
    }
  );
  const result=helpers(kind,id,key,scope);
  return {result,saves,renders,updates,toastMessage,modal};
}

const projectOnlyData=deletionData();
executeDeletion("project","pr1","p1","project-only",projectOnlyData);
assert.deepEqual(Array.from(projectOnlyData.projects[0].paperKeys),["p2"]);
assert.deepEqual(Array.from(projectOnlyData.projects[1].paperKeys),["p1"]);
assert.deepEqual(Array.from(projectOnlyData.library,entry=>entry.key),["p1","p2"]);
assert.deepEqual(Array.from(projectOnlyData.reviews[0].papers,entry=>entry.key),["p1","p2"],
  "Project-only removal must preserve Library records and all review screening data.");

const projectLibraryData=deletionData();
executeDeletion("project","pr1","p1","library-projects",projectLibraryData);
assert.deepEqual(Array.from(projectLibraryData.library,entry=>entry.key),["p2"]);
assert.deepEqual(Array.from(projectLibraryData.projects[0].paperKeys),["p2"]);
assert.deepEqual(Array.from(projectLibraryData.projects[1].paperKeys),[]);
assert.equal(projectLibraryData.reviews[0].papers.length,2,
  "Removing from Library and Projects must keep literature-screening records intact.");

const projectEverywhereData=deletionData();
executeDeletion("project","pr1","p1","everywhere",projectEverywhereData);
assert.deepEqual(Array.from(projectEverywhereData.library,entry=>entry.key),["p2"]);
assert.ok(projectEverywhereData.projects.every(project=>!project.paperKeys.includes("p1")));
assert.ok(projectEverywhereData.reviews.every(review=>review.papers.every(record=>record.key!=="p1")),
  "Delete everywhere from a Project must remove the paper from Library, every Project and every Review.");

const reviewOnlyData=deletionData();
executeDeletion("review","r1","p1","review-only",reviewOnlyData);
assert.deepEqual(Array.from(reviewOnlyData.reviews[0].papers,entry=>entry.key),["p2"]);
assert.deepEqual(Array.from(reviewOnlyData.reviews[1].papers,entry=>entry.key),["p1"]);
assert.deepEqual(Array.from(reviewOnlyData.library,entry=>entry.key),["p1","p2"],
  "Removing a paper from one review must not erase it from the Library or other reviews.");

const everywhereData=deletionData();
executeDeletion("review","r1","p1","everywhere",everywhereData);
assert.deepEqual(Array.from(everywhereData.library,entry=>entry.key),["p2"]);
assert.deepEqual(Array.from(everywhereData.projects[0].paperKeys),["p2"]);
assert.deepEqual(Array.from(everywhereData.projects[1].paperKeys),[]);
assert.ok(everywhereData.reviews.every(review=>review.papers.every(record=>record.key!=="p1")),
  "Everywhere removal must remove the paper from all review records too.");

const libraryScopeData=deletionData();
executeDeletion("library","","p1","library-projects",libraryScopeData);
assert.deepEqual(Array.from(libraryScopeData.library,entry=>entry.key),["p2"]);
assert.ok(libraryScopeData.projects.every(project=>!project.paperKeys.includes("p1")));
assert.equal(libraryScopeData.reviews[0].papers.length,2,
  "Removing from Library and Projects must preserve review-screening records.");

const detailStart=workbench.indexOf("  function details(p) {");
const detailEnd=workbench.indexOf("  function notesAndTags",detailStart);
const detailSource=workbench.slice(detailStart,detailEnd);
const abstractAssemblyIndex=detailSource.indexOf("'<h3>Abstract</h3>");
const citationAssemblyIndex=detailSource.indexOf("graphActions +",abstractAssemblyIndex);
assert.ok(abstractAssemblyIndex>=0 && citationAssemblyIndex>abstractAssemblyIndex,
  "Citations, references and copy citation must appear below the abstract in the rendered modal.");
assert.ok(workbench.includes('swa-modal-close-top') &&
  !workbench.includes('swa-modal-close-bottom') &&
  !workbench.includes('swa-modal-footer') &&
  workbench.includes('aria-label="Close dialog"') &&
  workbench.includes('color:#B42318!important'),
  "Paper Details must expose only the accessible top-right close control.");
assert.ok(detailSource.includes("https://doi.org/") &&
  detailSource.includes("https://pubmed.ncbi.nlm.nih.gov/") &&
  detailSource.includes("View publication") &&
  detailSource.includes("swa-modal-source") &&
  detailSource.includes('data-tooltip="Citations"') &&
  detailSource.includes('data-tooltip="References"') &&
  detailSource.includes('data-tooltip="Copy citation"'),
  "Paper Details must link DOI, PMID and publication while retaining icon-only citation actions.");
assert.ok(workbench.includes('data-tooltip="Close workspace"') &&
  workbench.includes('uiIconMarkup("close")'),
  "The workspace close control must also use a red X icon.");

const searchStart=workbench.indexOf("  function decorate() {");
const searchEnd=workbench.indexOf("  function onResults(ev)",searchStart);
const searchSource=workbench.slice(searchStart,searchEnd);
["details","search-notes","toggle-favorite","save-paper","add-to-project","review-paper"].forEach(action=>{
  assert.ok(searchSource.includes('paperActionIcon("'+action+'"'),
    "Search results must use an icon for "+action+".");
});
const searchActionOrder = ["details","search-notes","toggle-favorite","save-paper","add-to-project","review-paper"]
  .map(action => searchSource.indexOf('paperActionIcon("'+action+'"'));
assert.ok(searchActionOrder.every((position,index)=>position>=0&&(index===0||position>searchActionOrder[index-1])),
  "Search-result icons must follow Library order, with Project and Review actions after the Library actions.");
assert.ok(searchSource.includes('paperActionIcon("save-paper",isSaved?"Saved to My Library":"Save to My Library"') &&
  searchSource.includes('isSaved?"is-saved":""') &&
  searchSource.includes('saveButton.classList.toggle("is-saved",isSaved)') &&
  workbench.includes(".swa-action-icon.is-saved{background:#e5f5eb"),
  "The Save to My Library icon must visibly change to green after saving.");
const reviewListStart=workbench.indexOf("  function renderReviews(panel) {");
const reviewListEnd=workbench.indexOf("  function renderReview(panel,r) {",reviewListStart);
assert.ok(reviewListStart>=0&&reviewListEnd>reviewListStart,"Could not isolate the Literature Reviews list renderer.");
const reviewListSource=workbench.slice(reviewListStart,reviewListEnd);
assert.ok(reviewListSource.includes("swa-review-projects-grid")&&
  reviewListSource.includes("swa-review-card-metrics")&&
  reviewListSource.includes("swa-review-card-actions")&&
  !reviewListSource.includes('class="swa-grid"'),
  "Literature Review project cards must use compact metric strips instead of large statistic tiles.");
assert.ok(workbench.includes(".swa-review-projects-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))")&&
  workbench.includes(".swa-review-project-card:hover{transform:translateY(-2px)")&&
  workbench.includes("@media(max-width:720px){.swa-review-projects-grid{grid-template-columns:1fr}}")&&
  workbench.includes("@media(prefers-reduced-motion:reduce){.swa-review-project-card{transition:none}"),
  "Literature Review cards must be compact, softly interactive, responsive and respect reduced-motion preferences.");
const reviewPickerStart = workbench.indexOf("  function openReviewPicker(paper){");
const reviewPickerEnd = workbench.indexOf("  function renderReviews(panel)", reviewPickerStart);
assert.ok(reviewPickerStart >= 0 && reviewPickerEnd > reviewPickerStart,
  "Could not isolate the Literature Review picker.");
const reviewPickerSource = workbench.slice(reviewPickerStart, reviewPickerEnd);
assert.ok(reviewPickerSource.includes('data-action="add-paper-to-review"') &&
  reviewPickerSource.includes('data-action="create-review-from-paper"') &&
  reviewPickerSource.includes('class="swa-project-picker-option swa-picker-create-option"') &&
  reviewPickerSource.includes("No Literature Reviews yet") &&
  !reviewPickerSource.includes("createReview()") &&
  !reviewPickerSource.includes('class="swa-btn"'),
  "The Review picker must show a consistent choice for existing and new reviews, including when none exist.");
assert.ok(workbench.includes('const review=paper?createReview():null;') &&
  workbench.includes('if(review){') &&
  workbench.includes('$("#swaModal").hidden=true;'),
  "Cancelling new Review creation must leave its picker open.");

const projectStart=workbench.indexOf("  function renderProject(panel,project){");
const projectEnd=workbench.indexOf("  function addCurrentResultsToProject",projectStart);
const projectSource=workbench.slice(projectStart,projectEnd);
assert.ok(projectSource.includes('savedPaperActionsMarkup(entry,"remove-project-paper",project.id)') &&
  !projectSource.includes("Details & notes") &&
  !projectSource.includes("Remove from project</button>"),
  "Project paper rows must use compact icon actions.");
const reviewStart=workbench.indexOf("  function renderReview(panel,r) {");
const reviewEnd=workbench.indexOf("  function exportReview(r)",reviewStart);
const reviewSource=workbench.slice(reviewStart,reviewEnd);
assert.ok(reviewSource.includes('savedPaperActionsMarkup(libraryEntry(x.key)') &&
  !reviewSource.includes("Paper details</button>"),
  "Literature Review paper rows must use compact icon actions.");
assert.ok(workbench.includes('paperActionIcon("search-notes"') &&
  workbench.includes('notesAndTags(paper)'),
  "Notes & Tags must be available from Search as well as saved paper views.");

const libraryCardSource=workbench.slice(
  workbench.indexOf("  function renderLibrary(panel, favoritesOnly) {"),
  workbench.indexOf("  function renderReviews(panel)")
);
assert.ok(libraryCardSource.includes("libraryStatusControlMarkup(e)") &&
  libraryCardSource.includes('data-tooltip="Notes & Tags"') &&
  libraryCardSource.includes('data-action="add-to-project"') &&
  libraryCardSource.includes('data-action="review-paper"'),
  "Favorites and My Library must expose compact Add to Project and Add to Review icon actions.");
const libraryActionsOrder = "detailAction + tagAction + favoriteAction + libraryStatusControlMarkup(e) + addProjectAction + addReviewAction + removeAction";
assert.equal(libraryCardSource.split(libraryActionsOrder).length - 1, 2,
  "Both My Library and Favorites must keep the same Details, Tags, Favorite, Status, Project, Review, Delete action order.");

// Regression checks for the navigation, search-feedback, empty-state and accessibility fixes.
assert.ok(app.includes('role="status" aria-live="polite" aria-atomic="true"') &&
  app.includes("search-spinner") && app.includes("cancelQuickSearchButton") &&
  app.includes('results.scrollIntoView({behavior:"smooth",block:"start"})'),
  "Quick Search must announce progress, show a spinner, allow cancellation and scroll into results.");
assert.ok(workbench.includes("const duplicateIndex = data.history.findIndex") &&
  workbench.includes("JSON.stringify(entry.searchOptions || null)"),
  "Repeated identical searches must update the existing Search History entry.");
assert.ok(workbench.includes("data.library.length ? '' : ' disabled'") &&
  workbench.includes("data.history.length ? '' : ' disabled'"),
  "Library export and Search History clear must be disabled when empty.");
assert.ok(app.includes("updateKeywordGroupRemoveButtons()") &&
  app.includes("button.disabled = cannotRemove"),
  "The final required keyword group must not be removable.");
assert.ok(!html.includes("welcome-card") && html.includes("Quick Search") &&
  html.includes('aria-label="Search scientific papers"') &&
  html.includes('for="authorInput"') && html.includes('for="journalInput"') &&
  html.includes('aria-label="Research field"') && html.includes('aria-label="Publication period"') &&
  html.includes('aria-label="Document type"') && html.includes('aria-label="Excluded keyword"') &&
  app.includes('aria-label="Required keyword"'),
  "The landing page must omit the welcome card while retaining accessible search and tracker controls.");
assert.ok(css.includes("white-space: nowrap;") &&
  css.includes(".filter-disclosure:not(.expanded) .filter-disclosure-panel-inner") &&
  !css.includes(".paper-abstract-preview") && css.includes("color: var(--ink-muted);"),
  "Quick Search, collapsed filters and footer contrast must be styled without adding card previews.");
assert.ok(workbench.includes("activeNavigationKey") &&
  workbench.includes('button.setAttribute("aria-current","page")') &&
  workbench.includes("#swaSidebar") && workbench.includes("background:var(--paper-raised)") &&
  workbench.includes(".swa-side-footer .swa-side-link:not(.active)") &&
  workbench.includes("color:var(--accent-dark)!important"),
  "Navigation must enforce one current item and use a white, neutral sidebar with burgundy active states.");
assert.ok(html.includes('class="header-brand"') &&
  html.includes('<h1>STracker</h1>') &&
  html.includes('class="header-message"') &&
  html.includes('<span>Search scientific literature</span>') &&
  html.includes('<span>Track new publications</span>') &&
  html.includes('class="header-message-separator"') &&
  !html.includes("Scientific literature platform") &&
  !html.includes("Discover, search, and monitor scientific research as it publishes.") &&
  !html.includes("header-science-mark") &&
  !html.includes('<ellipse cx="132" cy="23"') &&
  css.includes("@media (max-width: 800px)") &&
  css.includes("background: var(--paper-raised);") &&
  css.includes("padding: 9px 28px;") && css.includes("font-size: 24px;") &&
  !css.includes(".header-science-mark") &&
  css.includes(".header-message") && css.includes(".header-message-separator") &&
  css.includes("flex: 1 1 100%;") &&
  !css.includes(".header-kicker") && !css.includes("header::before"),
  "The compact light masthead must show the two-part message without decorative header shapes and adapt cleanly to mobile.");
assert.ok(workbench.includes(".swa-menu-toggle") &&
  workbench.includes("background:var(--paper-sunken)!important") &&
  workbench.includes("color:var(--ink-soft)!important") &&
  workbench.includes(".swa-menu-toggle{display:flex;position:static") &&
  workbench.includes("width:max-content;margin:8px 14px 0") &&
  workbench.includes('header.insertAdjacentElement("afterend",menu)') &&
  !workbench.includes('header.insertAdjacentElement("afterbegin",menu)') &&
  workbench.includes("header{padding:8px 14px!important}"),
  "The mobile Menu button must sit below the header without displacing or covering the STracker wordmark.");
assert.ok(workbench.includes(".swa-result-actions .swa-action-icon[data-tooltip]::after{top:calc(100% + 6px)") &&
  workbench.includes(".swa-toast{position:fixed;z-index:11000;top:18px;bottom:auto"),
  "Result tooltips must not cover publication links and toasts must stay clear of lower cards.");
assert.ok(workbench.includes(".swa-action-icon.is-favorite{background:var(--accent-tint)!important;color:var(--accent-dark)!important}"),
  "Active Favorite buttons must retain their red styling.");
assert.ok(workbench.includes('paperActionIcon("details"') &&
  workbench.includes('paperActionIcon("search-notes"') &&
  workbench.includes('paperActionIcon("toggle-favorite"') &&
  workbench.includes('paperActionIcon("save-paper"') &&
  workbench.includes('paperActionIcon("add-to-project"') &&
  workbench.includes('paperActionIcon("review-paper"'),
  "Paper actions must remain icon-only.");
