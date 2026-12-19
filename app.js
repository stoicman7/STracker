document.addEventListener("DOMContentLoaded", () => {

  // ==========================================
  // ELEMENTS
  // ==========================================

  const searchInput =
    document.getElementById("searchInput");

  const quickSearchFieldInput =
    document.getElementById("quickSearchField");

  const quickSearchExactInput =
    document.getElementById("quickSearchExact");

  const searchButton =
    document.getElementById("searchButton");

  const results =
    document.getElementById("results");

  const trackedTopics =
    document.getElementById("trackedTopics");

  const keywordGroupsContainer =
    document.getElementById("keywordGroupsContainer");

  const excludeContainer =
    document.getElementById("excludeContainer");

  const addKeywordGroupButton =
    document.getElementById("addKeywordGroupButton");

  const addExcludeButton =
    document.getElementById("addExcludeButton");

  const selectAllKeywordFields =
    document.getElementById("selectAllKeywordFields");

  const authorInput =
    document.getElementById("authorInput");

  const journalInput =
    document.getElementById("journalInput");

  const fieldInput =
    document.getElementById("fieldInput");

  const dateRangeInput =
    document.getElementById("dateRangeInput");

  const documentTypeInput =
    document.getElementById("documentTypeInput");

  const accuracyInput =
    document.getElementById("accuracyInput");

  const accuracyValue =
    document.getElementById("accuracyValue");

  const previewButton =
    document.getElementById("previewButton");

  const advancedTrackButton =
    document.getElementById("advancedTrackButton");

  const advancedFiltersCard =
    document.getElementById("advancedFiltersCard");

  const advancedFiltersToggle =
    document.getElementById("advancedFiltersToggle");

  const advancedFiltersSummary =
    document.getElementById("advancedFiltersSummary");


  // ==========================================
  // ICONOGRAPHY
  // ------------------------------------------
  // A small set of single-stroke line icons used
  // in place of emoji throughout the interface.
  // Each returns an inline <svg>; sizing/color are
  // controlled entirely through CSS (.icon).
  // ==========================================

  const ICONS = {

    bell: '<svg class="icon" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M5 8a5 5 0 0 1 10 0c0 3.2 1 4.2 1.5 5H3.5C4 12.2 5 11.2 5 8Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M8.3 15.5a1.8 1.8 0 0 0 3.4 0" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',

    layers: '<svg class="icon" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M10 3.5 17 7l-7 3.5L3 7l7-3.5Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M3 11l7 3.5L17 11" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M3 14.5 10 18l7-3.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',

    check: '<svg class="icon" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M4.5 10.5 8 14l7.5-8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',

    clock: '<svg class="icon" viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="10" cy="10" r="6.5" stroke="currentColor" stroke-width="1.5"/><path d="M10 6.5V10l2.6 1.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',

    alert: '<svg class="icon" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M10 3.5 17.5 16h-15L10 3.5Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M10 8.3v3.2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><circle cx="10" cy="13.7" r="0.9" fill="currentColor"/></svg>',

    help: '<svg class="icon" viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="10" cy="10" r="6.5" stroke="currentColor" stroke-width="1.5"/><path d="M8 8a2 2 0 1 1 2.9 1.8c-.7.4-.9.8-.9 1.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><circle cx="10" cy="13.6" r="0.85" fill="currentColor"/></svg>',

    trash: '<svg class="icon" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M4 6h12M8 6V4.6c0-.4.3-.6.6-.6h2.8c.3 0 .6.2.6.6V6M6.2 6l.6 9.4c0 .3.3.6.6.6h5.2c.3 0 .6-.3.6-.6L13.8 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',

    eye: '<svg class="icon" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M2 10s2.8-5 8-5 8 5 8 5-2.8 5-8 5-8-5-8-5Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><circle cx="10" cy="10" r="2.2" stroke="currentColor" stroke-width="1.5"/></svg>',

    refresh: '<svg class="icon" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M15.5 6.5A6 6 0 1 0 16.8 11" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M15.5 3v4h-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',

    external: '<svg class="icon" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M8.5 5H5a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h9a1 1 0 0 0 1-1v-3.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M11.5 3.5H16.5V8.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M16 4 9.5 10.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',

    search: '<svg class="icon" viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="8.8" cy="8.8" r="5.3" stroke="currentColor" stroke-width="1.5"/><path d="M16.2 16.2 12.8 12.8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',

    calendar: '<svg class="icon" viewBox="0 0 20 20" fill="none" aria-hidden="true"><rect x="3.2" y="4.2" width="13.6" height="12" rx="1.6" stroke="currentColor" stroke-width="1.5"/><path d="M3.2 8.2h13.6M7 3v2.6M13 3v2.6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',

    flask: '<svg class="icon" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M8 3h4M8.6 3v4.9L4.7 14a1.6 1.6 0 0 0 1.4 2.4h7.8a1.6 1.6 0 0 0 1.4-2.4L11.4 7.9V3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M6.5 12h7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',

    stack: '<svg class="icon" viewBox="0 0 20 20" fill="none" aria-hidden="true"><rect x="3.5" y="3.5" width="13" height="13" rx="2" stroke="currentColor" stroke-width="1.5"/><path d="M3.5 8.2h13" stroke="currentColor" stroke-width="1.5"/></svg>',

    sliders: '<svg class="icon" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M4 6h12M4 10h12M4 14h12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><circle cx="8" cy="6" r="1.4" fill="var(--paper)" stroke="currentColor" stroke-width="1.4"/><circle cx="14" cy="10" r="1.4" fill="var(--paper)" stroke="currentColor" stroke-width="1.4"/><circle cx="7" cy="14" r="1.4" fill="var(--paper)" stroke="currentColor" stroke-width="1.4"/></svg>'

  };


  // ==========================================
  // SEARCH STATE
  // ==========================================

  let currentResults = [];

  let currentVisible = 10;


  // ==========================================
  // TRACKER UI STATE
  // ==========================================

  let trackerActionInProgress = false;


  // ==========================================
  // KEYWORD GROUP UI STATE
  // ==========================================

  let keywordGroupCounter = 0;


  // ==========================================
  // QUICK SEARCH
  // ==========================================

  if (searchButton) {

    searchButton.addEventListener(
      "click",
      quickSearch
    );

  }


  if (searchInput) {

    searchInput.addEventListener(
      "keydown",
      event => {

        if (event.key === "Enter") {

          event.preventDefault();

          quickSearch();

        }

      }
    );

  }


  // ==========================================
  // QUICK SEARCH QUERY MODEL
  // ==========================================

  function splitQuickSearchGroups(query) {
    const input = String(query || "").trim();
    const groups = [];
    let current = "";
    let quoted = false;

    for (let index = 0; index < input.length; index++) {
      const character = input[index];
      if (character === '"') {
        quoted = !quoted;
        current += character;
        continue;
      }
      if (!quoted && input.slice(index, index + 4).toUpperCase() === " OR ") {
        if (current.trim()) groups.push(current.trim());
        current = "";
        index += 3;
        continue;
      }
      current += character;
    }

    if (current.trim()) groups.push(current.trim());
    return groups;
  }


  function createQuickSearchPlan(query, options = {}) {
    const originalQuery = String(query || "").trim();
    const field = ["title", "abstract", "both"].includes(options.field)
      ? options.field
      : "both";
    const exactPhrase = options.exactPhrase === true;

    const groups = splitQuickSearchGroups(originalQuery).map(group => {
      if (exactPhrase) {
        return {
          phrases: [group.replace(/^"|"$/g, "").trim()].filter(Boolean),
          terms: []
        };
      }

      const phrases = [];
      const terms = [];
      const tokenPattern = /"([^"]+)"|(\S+)/g;
      let match;

      while ((match = tokenPattern.exec(group))) {
        if (match[1]) {
          phrases.push(match[1].trim());
          continue;
        }
        const token = String(match[2] || "").replace(/^[()]+|[()]+$/g, "");
        if (token && !/^(AND|OR|NOT)$/i.test(token)) terms.push(token);
      }

      return { phrases, terms };
    }).filter(group => group.phrases.length || group.terms.length);

    return { originalQuery, field, exactPhrase, groups };
  }


  function normalizeQuickSearchText(value) {
    return String(value || "")
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, " ")
      .replace(/\s+/g, " ")
      .trim();
  }


  function quickSearchFieldTexts(paper, field) {
    const title = normalizeQuickSearchText(paper && paper.title);
    const abstract = normalizeQuickSearchText(paper && paper.abstract_text);
    if (field === "title") return [{ name: "title", value: title }];
    if (field === "abstract") return [{ name: "abstract", value: abstract }];
    return [{ name: "title", value: title }, { name: "abstract", value: abstract }];
  }


  function quickSearchContains(text, value) {
    const normalized = normalizeQuickSearchText(value);
    if (!normalized || !text) return false;
    return (" " + text + " ").includes(" " + normalized + " ");
  }


  function quickSearchGroupMatch(group, fields) {
    const matchesPart = value => fields.some(field => quickSearchContains(field.value, value));
    return group.phrases.every(matchesPart) && group.terms.every(matchesPart);
  }


  function quickSearchMatches(paper, plan) {
    if (!plan || !Array.isArray(plan.groups) || !plan.groups.length) return true;
    return plan.groups.some(group =>
      quickSearchGroupMatch(group, quickSearchFieldTexts(paper, plan.field))
    );
  }


  function quickSearchRelevanceScore(paper, plan) {
    if (!plan || !Array.isArray(plan.groups)) return 0;
    const title = normalizeQuickSearchText(paper && paper.title);
    const abstract = normalizeQuickSearchText(paper && paper.abstract_text);
    let bestScore = 0;

    plan.groups.forEach(group => {
      const fields = plan.field === "title"
        ? [{ name: "title", value: title }]
        : plan.field === "abstract"
          ? [{ name: "abstract", value: abstract }]
          : [{ name: "title", value: title }, { name: "abstract", value: abstract }];
      if (!quickSearchGroupMatch(group, fields)) return;

      let score = 0;
      let allInTitle = true;

      group.phrases.forEach(phrase => {
        const inTitle = quickSearchContains(title, phrase);
        const inAbstract = quickSearchContains(abstract, phrase);
        if (inTitle) score += 50;
        else if (inAbstract) score += 18;
        if (!inTitle) allInTitle = false;
      });

      group.terms.forEach(term => {
        const inTitle = quickSearchContains(title, term);
        const inAbstract = quickSearchContains(abstract, term);
        if (inTitle) score += 12;
        else if (inAbstract) score += 3;
        if (!inTitle) allInTitle = false;
      });

      if (allInTitle && (group.phrases.length || group.terms.length)) score += 20;
      bestScore = Math.max(bestScore, score);
    });

    return bestScore;
  }


  function escapeHalQueryTerm(value) {
    return String(value || "").replace(/([+\-!(){}\[\]^"~*?:\\/])/g, "\\$1");
  }


  function buildHalSearchQuery(plan) {
    const fields = plan.field === "title" ? ["title_t"] :
      plan.field === "abstract" ? ["abstract_t"] :
        ["title_t", "abstract_t"];

    const groups = (plan.groups || []).map(group => {
      const clauses = [
        ...(group.phrases || []).map(phrase => '"' + escapeHalQueryTerm(phrase) + '"'),
        ...(group.terms || []).map(term => escapeHalQueryTerm(term))
      ].filter(Boolean);
      if (!clauses.length) return "";
      return "(" + fields.map(field => field + ":(" + clauses.join(" AND ") + ")").join(" OR ") + ")";
    }).filter(Boolean);

    return groups.join(" OR ") || escapeHalQueryTerm(plan.originalQuery);
  }


  function buildPubMedSearchQuery(plan) {
    const tag = plan.field === "title" ? "ti" :
      plan.field === "abstract" ? "ab" : "tiab";
    return plan.groups.map(group => {
      const parts = [];
      group.phrases.forEach(phrase => parts.push('"' + phrase.replace(/"/g, "") + '"[' + tag + ']'));
      group.terms.forEach(term => parts.push(term + "[" + tag + "]"));
      return "(" + parts.join(" AND ") + ")";
    }).join(" OR ");
  }


  function buildEuropePmcSearchQuery(plan) {
    const field = plan.field === "title" ? "TITLE" :
      plan.field === "abstract" ? "ABSTRACT" : "TITLE_ABS";
    return plan.groups.map(group => {
      const parts = [];
      group.phrases.forEach(phrase => parts.push(field + ':"' + phrase.replace(/"/g, "") + '"'));
      group.terms.forEach(term => parts.push(field + ":" + term));
      return "(" + parts.join(" AND ") + ")";
    }).join(" OR ");
  }


  let quickSearchRunId = 0;


  async function quickSearch() {
    const query = searchInput ? searchInput.value.trim() : "";
    const searchOptions = {
      field: quickSearchFieldInput ? quickSearchFieldInput.value : "both",
      exactPhrase: !!(quickSearchExactInput && quickSearchExactInput.checked)
    };
    const plan = createQuickSearchPlan(query, searchOptions);
    const runId = ++quickSearchRunId;

    window.STrackerCurrentSearch = {
      query,
      criteria: null,
      type: "quick",
      searchOptions
    };

    if (!query) {
      showMessage(`
        <h2>Please enter a search term.</h2>
        <p>Type a scientific topic and search again.</p>
      `);
      return;
    }

    const fieldLabel = searchOptions.field === "title" ? "titles" :
      searchOptions.field === "abstract" ? "abstracts" : "titles and abstracts";
    const phraseLabel = searchOptions.exactPhrase ? " · exact phrase" : "";

    showSearchingMessage(
      "Searching…",
      `Searching free research sources in <strong>${fieldLabel}${phraseLabel}</strong> for <strong>${escapeHtml(query)}</strong>`,
      true
    );
    if (results) results.scrollIntoView({behavior:"smooth",block:"start"});

    try {
      // searchFreeSources waits for every provider (fulfilled or failed).
      // Only after all sources finish do we publish a single result set.
      const papers = await searchFreeSources(query, plan);
      if (runId !== quickSearchRunId) return;

      if (!papers.length) {
        showMessage(`
          <h2>No papers found</h2>
          <p>No papers were found for <strong>${escapeHtml(query)}</strong> in the selected field.</p>
          <p>Try searching both title and abstract, or use a broader phrase.</p>
        `);
        return;
      }

      displayResults(papers, `Search results for "${query}"`);
    } catch (error) {
      if (runId !== quickSearchRunId) return;
      console.error("Free research search error:", error);
      showMessage(`
        <h2>Search failed</h2>
        <p>${escapeHtml(error?.message || "Could not search the free research sources.")}</p>
        <p>Please check your connection and try again.</p>
      `);
    }
  }


  // ==========================================

  // KEYWORD FIELD OPTIONS (shared markup)
  // ==========================================

  const KEYWORD_FIELD_LABELS = {

    title: "Title",
    abstract: "Abstract",
    authors: "Authors",
    journal: "Journal",
    concepts: "Concepts"

  };


  function buildKeywordFieldOptionsHtml() {

    return `

      <label>
        <input type="checkbox" class="keyword-field" value="title">
        Title
      </label>

      <label>
        <input type="checkbox" class="keyword-field" value="abstract">
        Abstract
      </label>

      <label>
        <input type="checkbox" class="keyword-field" value="authors">
        Authors
      </label>

      <label>
        <input type="checkbox" class="keyword-field" value="journal">
        Journal
      </label>

      <label>
        <input type="checkbox" class="keyword-field" value="concepts">
        Concepts
      </label>

    `;

  }


  // ==========================================
  // COLLAPSIBLE FIELD SELECTOR — SUMMARY CHIPS
  // ==========================================

  function updateKeywordFieldsSummary(row) {

    if (!row) {

      return;

    }


    const summaryEl =
      row.querySelector(
        ".keyword-fields-summary"
      );


    if (!summaryEl) {

      return;

    }


    const checkedValues =
      Array.from(
        row.querySelectorAll(
          ".keyword-field:checked"
        )
      )
        .map(
          checkbox =>
            KEYWORD_FIELD_LABELS[
              checkbox.value
            ] || checkbox.value
        );


    if (!checkedValues.length) {

      summaryEl.innerHTML =
        `<span class="keyword-fields-chip keyword-fields-chip-muted">All fields</span>`;

      return;

    }


    summaryEl.innerHTML =
      checkedValues
        .map(
          label =>
            `<span class="keyword-fields-chip">${escapeHtml(label)}</span>`
        )
        .join("");

  }


  // ==========================================
  // COLLAPSIBLE FIELD SELECTOR — OUTSIDE CLICK
  // ==========================================
  //
  // Each field-selector card tracks its own
  // expanded/collapsed state via its own class list
  // (no shared/global state), so opening one keyword's
  // selector never affects any other keyword's.

  let keywordFieldsOutsideClickBound = false;


  function ensureKeywordFieldsOutsideClickHandler() {

    if (keywordFieldsOutsideClickBound) {

      return;

    }


    keywordFieldsOutsideClickBound = true;


    document.addEventListener(
      "click",
      event => {

        document
          .querySelectorAll(
            ".keyword-fields-card.expanded"
          )
          .forEach(
            card => {

              if (card.contains(event.target)) {

                return;

              }


              card.classList.remove(
                "expanded"
              );


              const toggle =
                card.querySelector(
                  ".keyword-fields-toggle"
                );


              if (toggle) {

                toggle.setAttribute(
                  "aria-expanded",
                  "false"
                );

              }

            }
          );

      }
    );

  }


  // ==========================================
  // MATCH-WITHIN (OR/AND) HELP POPOVER
  // ------------------------------------------
  // Same delegated-click / outside-click pattern as
  // ensureKeywordFieldsOutsideClickHandler() above, but for
  // the small "?" control next to each keyword group's
  // OR/AND toggle. One listener handles every group, present
  // or future, so nothing needs re-binding when groups are
  // added or removed.
  // ==========================================

  let matchModeHelpBound = false;


  function ensureMatchModeHelpHandler() {

    if (matchModeHelpBound) {

      return;

    }


    matchModeHelpBound = true;


    document.addEventListener(
      "click",
      event => {

        const infoButton =
          event.target.closest(
            ".match-mode-info-button"
          );


        if (infoButton) {

          const wrapper =
            infoButton.closest(
              ".match-mode-help"
            );


          const popover =
            wrapper?.querySelector(
              ".match-mode-popover"
            );


          const willOpen =
            !!wrapper &&
            !wrapper.classList.contains(
              "open"
            );


          // Close every other open popover first
          // so only one is ever visible.

          document
            .querySelectorAll(
              ".match-mode-help.open"
            )
            .forEach(
              openWrapper => {

                if (openWrapper === wrapper) {

                  return;

                }


                closeMatchModeHelp(
                  openWrapper
                );

              }
            );


          if (wrapper && popover) {

            wrapper.classList.toggle(
              "open",
              willOpen
            );


            infoButton.setAttribute(
              "aria-expanded",
              String(willOpen)
            );


            popover.hidden =
              !willOpen;


            if (willOpen) {

              positionMatchModePopover(
                popover
              );

            }

          }


          return;

        }


        // Click landed outside any open popover — close them.

        document
          .querySelectorAll(
            ".match-mode-help.open"
          )
          .forEach(
            wrapper => {

              if (wrapper.contains(event.target)) {

                return;

              }


              closeMatchModeHelp(
                wrapper
              );

            }
          );

      }
    );

  }


  function closeMatchModeHelp(wrapper) {

    if (!wrapper) {

      return;

    }


    wrapper.classList.remove(
      "open"
    );


    wrapper
      .querySelector(
        ".match-mode-info-button"
      )
      ?.setAttribute(
        "aria-expanded",
        "false"
      );


    const popover =
      wrapper.querySelector(
        ".match-mode-popover"
      );


    if (popover) {

      popover.hidden = true;


      // Clear any viewport-clamp correction so the
      // next open starts from the default centered
      // position again (see positionMatchModePopover).

      popover.style.transform =
        "";

    }

  }


  // ==========================================
  // KEEP THE POPOVER ON-SCREEN (MOBILE FIX)
  // ------------------------------------------
  // The popover is centered on its "?" button by
  // default (CSS: left: 50%; transform: translateX(-50%)).
  // On narrow screens the button often sits close to
  // one edge of the card, so that centered box can run
  // past the edge of the viewport — the user only sees
  // whichever half stayed on-screen. This measures the
  // popover after it's shown and nudges it sideways by
  // exactly the overflow amount, so it always stays
  // fully visible without needing a hard-coded position
  // per breakpoint.
  // ==========================================

  function positionMatchModePopover(popover) {

    if (!popover) {

      return;

    }


    const viewportMargin = 12;


    // Reset to the default centered position before
    // measuring, so re-opening after a previous
    // correction doesn't compound the offset.

    popover.style.transform =
      "translateX(-50%)";


    const rect =
      popover.getBoundingClientRect();


    const overflowRight =
      rect.right -
      (window.innerWidth - viewportMargin);


    const overflowLeft =
      viewportMargin - rect.left;


    if (overflowRight > 0) {

      popover.style.transform =
        `translateX(calc(-50% - ${overflowRight}px))`;

    } else if (overflowLeft > 0) {

      popover.style.transform =
        `translateX(calc(-50% + ${overflowLeft}px))`;

    }

  }


  // Keep an open popover on-screen if the viewport is
  // resized or the phone is rotated while it's open.

  window.addEventListener(
    "resize",
    () => {

      document
        .querySelectorAll(
          ".match-mode-help.open .match-mode-popover"
        )
        .forEach(
          popover => {

            positionMatchModePopover(
              popover
            );

          }
        );

    }
  );


  // ==========================================
  // ADD A KEYWORD ROW INSIDE A GROUP
  // ==========================================

  function createKeywordGroupRow(rowsContainer) {

    if (!rowsContainer) {

      return;

    }


    ensureKeywordFieldsOutsideClickHandler();


    const row =
      document.createElement("div");


    row.className =
      "keyword-row";


    row.innerHTML = `

      <div class="keyword-row-main">

        <input
          type="text"
          class="required-keyword"
          aria-label="Required keyword"
          placeholder="Example: memory formation"
        >

        <button
          type="button"
          class="keyword-remove-button"
          title="Remove keyword"
          aria-label="Remove keyword"
        >
          ×
        </button>

      </div>

      <div class="keyword-fields-card expanded">

        <button
          type="button"
          class="keyword-fields-toggle"
          aria-expanded="true"
        >

          <span class="keyword-fields-toggle-text">
            Search keywords in
          </span>

          <span class="keyword-fields-summary"></span>

          <svg
            class="keyword-fields-chevron"
            viewBox="0 0 20 20"
            width="14"
            height="14"
            aria-hidden="true"
          >
            <path
              d="M5 7l5 5 5-5"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>

        </button>

        <div class="keyword-fields-panel">
          <div class="keyword-fields-panel-inner">
            <div class="checkbox-group">
              ${buildKeywordFieldOptionsHtml()}
            </div>
          </div>
        </div>

      </div>

    `;


    rowsContainer.appendChild(
      row
    );


    // ------------------------------------------
    // REMOVE KEYWORD
    // ------------------------------------------

    const removeButton =
      row.querySelector(
        ".keyword-remove-button"
      );


    if (removeButton) {

      removeButton.addEventListener(
        "click",
        () => {

          row.remove();

        }
      );

    }


    // ------------------------------------------
    // COLLAPSE / EXPAND TOGGLE (independent per row)
    // ------------------------------------------

    const fieldsCard =
      row.querySelector(
        ".keyword-fields-card"
      );


    const toggleButton =
      row.querySelector(
        ".keyword-fields-toggle"
      );


    if (toggleButton && fieldsCard) {

      toggleButton.addEventListener(
        "click",
        event => {

          event.stopPropagation();


          const expanded =
            fieldsCard.classList.toggle(
              "expanded"
            );


          toggleButton.setAttribute(
            "aria-expanded",
            String(expanded)
          );

        }
      );

    }


    // ------------------------------------------
    // KEEP SUMMARY CHIPS IN SYNC
    // ------------------------------------------

    row
      .querySelectorAll(
        ".keyword-field"
      )
      .forEach(
        checkbox => {

          checkbox.addEventListener(
            "change",
            () => {

              updateKeywordFieldsSummary(
                row
              );

            }
          );

        }
      );


    updateKeywordFieldsSummary(
      row
    );

  }


  // ==========================================
  // CREATE A KEYWORD GROUP
  // ==========================================

  function updateKeywordGroupRemoveButtons() {
    if (!keywordGroupsContainer) return;
    const groups = Array.from(keywordGroupsContainer.querySelectorAll(".keyword-group"));
    const cannotRemove = groups.length <= 1;
    groups.forEach(group => {
      const button = group.querySelector(".remove-keyword-group-button");
      if (!button) return;
      button.disabled = cannotRemove;
      button.setAttribute("aria-disabled", cannotRemove ? "true" : "false");
      button.title = cannotRemove ? "At least one keyword group is required" : "Remove keyword group";
    });
  }

  function createKeywordGroup() {

    if (!keywordGroupsContainer) {

      return;

    }


    keywordGroupCounter += 1;


    const groupId =
      `kwgroup-${keywordGroupCounter}-${Date.now()}`;


    // Visual "AND" divider between this group and
    // whichever group already precedes it, with its own
    // "?" explainer covering how groups combine (separate
    // from the OR/AND-within-a-group explainer on each
    // group's own match-mode control).

    if (keywordGroupsContainer.children.length > 0) {

      const divider =
        document.createElement("div");


      divider.className =
        "keyword-group-divider";


      divider.innerHTML = `

        <span class="keyword-group-divider-label">
          AND
        </span>

        <div class="match-mode-help">

          <button
            type="button"
            class="match-mode-info-button"
            aria-expanded="false"
            aria-label="How AND between keyword groups works"
          >
            ?
          </button>

          <div class="match-mode-popover" role="tooltip" hidden>

            <p>
              <strong>AND</strong> connects keyword groups —
              a paper must match <em>every</em> group to be
              included.
            </p>

            <p class="match-mode-popover-example">
              Example: Group 1 = <code>memory</code>,
              Group 2 = <code>inflammation</code>.<br>
              Only papers matching both groups are shown.
            </p>

          </div>

        </div>

      `;


      keywordGroupsContainer.appendChild(
        divider
      );

    }


    const group =
      document.createElement("div");


    group.className =
      "keyword-group";


    group.dataset.groupId =
      groupId;


    group.innerHTML = `

      <div class="keyword-group-header">

        <span class="keyword-group-title">
          Keyword Group
        </span>

      </div>

      <div class="keyword-group-rows"></div>

      <div class="keyword-group-controls">

        <button
          type="button"
          class="secondary add-keyword-to-group-button"
        >
          + Add keyword
        </button>

        <div class="keyword-mode">

          <label>
            Match within:
          </label>

          <label>
            <input
              type="radio"
              name="keywordGroupMode-${groupId}"
              value="any"
              checked
            >
            OR
          </label>

          <label>
            <input
              type="radio"
              name="keywordGroupMode-${groupId}"
              value="all"
            >
            AND
          </label>

          <div class="match-mode-help">

            <button
              type="button"
              class="match-mode-info-button"
              aria-expanded="false"
              aria-label="How OR and AND work"
            >
              ?
            </button>

            <div class="match-mode-popover" role="tooltip" hidden>

              <p>
                <strong>OR</strong> — matches a paper if it
                contains <em>any</em> keyword in this group.
                Broader results.
              </p>

              <p>
                <strong>AND</strong> — matches a paper only if
                it contains <em>every</em> keyword in this
                group. Narrower results.
              </p>

              <p class="match-mode-popover-example">
                Example with <code>memory</code> and
                <code>cognition</code>:<br>
                OR finds papers with either word.<br>
                AND finds only papers with both.
              </p>

            </div>

          </div>

        </div>

        <button
          type="button"
          class="danger remove-keyword-group-button"
        >
          Remove group
        </button>

      </div>

    `;


    keywordGroupsContainer.appendChild(
      group
    );

    updateKeywordGroupRemoveButtons();


    ensureMatchModeHelpHandler();


    const rowsContainer =
      group.querySelector(
        ".keyword-group-rows"
      );


    // Every group starts with one keyword row.

    createKeywordGroupRow(
      rowsContainer
    );


    const addRowButton =
      group.querySelector(
        ".add-keyword-to-group-button"
      );


    if (addRowButton) {

      addRowButton.addEventListener(
        "click",
        () => {

          createKeywordGroupRow(
            rowsContainer
          );

        }
      );

    }


    const removeGroupButton =
      group.querySelector(
        ".remove-keyword-group-button"
      );


    if (removeGroupButton) {

      removeGroupButton.addEventListener(
        "click",
        () => {

          // Remove exactly one adjacent "AND"
          // divider so the chain stays valid.

          const previousSibling =
            group.previousElementSibling;


          const nextSibling =
            group.nextElementSibling;


          if (
            previousSibling &&
            previousSibling.classList.contains(
              "keyword-group-divider"
            )
          ) {

            previousSibling.remove();

          } else if (
            nextSibling &&
            nextSibling.classList.contains(
              "keyword-group-divider"
            )
          ) {

            nextSibling.remove();

          }


          group.remove();
          updateKeywordGroupRemoveButtons();

        }
      );

    }

  }


  // ==========================================
  // ADD KEYWORD GROUP BUTTON
  // ==========================================

  if (addKeywordGroupButton) {

    addKeywordGroupButton.addEventListener(
      "click",
      () => {

        createKeywordGroup();

      }
    );

  }


  // ==========================================
  // ADD EXCLUDED KEYWORD
  // ==========================================

  if (addExcludeButton) {

    addExcludeButton.addEventListener(
      "click",
      () => {

        createInputRow(
          excludeContainer,
          "excluded-keyword",
          "Example: animal studies"
        );

      }
    );

  }


  // ==========================================
  // SELECT ALL KEYWORD FIELDS
  // ==========================================

  if (selectAllKeywordFields) {

    selectAllKeywordFields.addEventListener(
      "click",
      () => {

        const checkboxes =
          document.querySelectorAll(
            ".keyword-field"
          );


        if (!checkboxes.length) {

          return;

        }


        const allChecked =
          Array.from(checkboxes)
            .every(
              checkbox =>
                checkbox.checked
            );


        checkboxes.forEach(
          checkbox => {

            checkbox.checked =
              !allChecked;

          }
        );


        document
          .querySelectorAll(
            ".keyword-row"
          )
          .forEach(
            row => {

              updateKeywordFieldsSummary(
                row
              );

            }
          );


        selectAllKeywordFields.textContent =
          allChecked
            ? "Select all"
            : "Deselect all";

      }
    );

  }


  // ==========================================
  // CREATE GENERIC INPUT ROW (excluded keywords)
  // ==========================================

  function createInputRow(
    container,
    className,
    placeholder
  ) {

    if (!container) {

      return;

    }


    const row =
      document.createElement("div");


    row.className =
      "keyword-row keyword-row-simple";


    const input =
      document.createElement("input");


    input.type =
      "text";


    input.className =
      className;


    input.placeholder =
      placeholder;


    row.appendChild(
      input
    );


    // ========================================
    // REMOVE BUTTON
    // ========================================

    const removeButton =
      document.createElement("button");


    removeButton.type =
      "button";


    removeButton.textContent =
      "×";


    removeButton.className =
      "danger";


    removeButton.addEventListener(
      "click",
      () => {

        row.remove();

        updateAdvancedFiltersSummary();

      }
    );


    row.appendChild(
      removeButton
    );


    input.addEventListener(
      "input",
      updateAdvancedFiltersSummary
    );


    container.appendChild(
      row
    );

  }


  // ==========================================
  // "REFINE FURTHER" PROGRESSIVE DISCLOSURE
  // ------------------------------------------
  // Collapsed by default so a new user can create
  // a basic tracker from keywords alone. When
  // collapsed, a chip summary communicates exactly
  // which of the secondary filters are currently
  // configured, without requiring the panel to be
  // reopened.
  // ==========================================

  if (advancedFiltersToggle && advancedFiltersCard) {

    advancedFiltersToggle.addEventListener(
      "click",
      () => {

        const expanded =
          advancedFiltersCard.classList.toggle(
            "expanded"
          );

        advancedFiltersToggle.setAttribute(
          "aria-expanded",
          String(expanded)
        );

      }
    );

  }


  function updateAdvancedFiltersSummary() {

    if (!advancedFiltersSummary) {

      return;

    }

    const chips = [];

    const author =
      authorInput ? authorInput.value.trim() : "";

    const journal =
      journalInput ? journalInput.value.trim() : "";

    const field =
      fieldInput ? fieldInput.value : "";

    const dateRange =
      dateRangeInput ? dateRangeInput.value : "all";

    const documentType =
      documentTypeInput ? documentTypeInput.value : "";

    const excludedCount =
      Array.from(
        document.querySelectorAll(".excluded-keyword")
      )
        .map(input => input.value.trim())
        .filter(Boolean).length;

    if (author) {
      chips.push(`Author: ${author}`);
    }

    if (journal) {
      chips.push(`Journal: ${journal}`);
    }

    if (field) {
      chips.push(field);
    }

    if (dateRange && dateRange !== "all") {

      const dateLabel =
        dateRangeInput &&
        dateRangeInput.selectedOptions.length
          ? dateRangeInput.selectedOptions[0].textContent.trim()
          : dateRange;

      chips.push(dateLabel);

    }

    if (documentType) {

      const typeLabel =
        documentTypeInput &&
        documentTypeInput.selectedOptions.length
          ? documentTypeInput.selectedOptions[0].textContent.trim()
          : documentType;

      chips.push(typeLabel);

    }

    if (excludedCount > 0) {

      chips.push(
        `${excludedCount} exclusion${excludedCount === 1 ? "" : "s"}`
      );

    }

    advancedFiltersSummary.innerHTML =
      chips.length
        ? chips
            .map(
              text =>
                `<span class="keyword-fields-chip">${escapeHtml(text)}</span>`
            )
            .join("")
        : `<span class="keyword-fields-chip keyword-fields-chip-muted">No extra filters</span>`;

  }


  [
    authorInput,
    journalInput,
    fieldInput,
    dateRangeInput,
    documentTypeInput
  ].forEach(
    field => {

      if (!field) {

        return;

      }

      field.addEventListener(
        "input",
        updateAdvancedFiltersSummary
      );

      field.addEventListener(
        "change",
        updateAdvancedFiltersSummary
      );

    }
  );


 
// ==========================================
// GET ADVANCED CRITERIA
// ==========================================

function getCriteria() {

  // ========================================
  // KEYWORD GROUPS
  // ========================================

  const groupElements =
    Array.from(
      document.querySelectorAll(
        "#keywordGroupsContainer .keyword-group"
      )
    );


  const keywordGroups = [];


  groupElements.forEach(
    groupElement => {

      const rows =
        Array.from(
          groupElement.querySelectorAll(
            ".keyword-group-rows .keyword-row"
          )
        );


      const groupKeywords = [];


      rows.forEach(
        row => {

          const input =
            row.querySelector(
              ".required-keyword"
            );


          if (!input) {
            return;
          }


          const keyword =
            input.value.trim();


          if (!keyword) {
            return;
          }


          const fields =
            Array.from(
              row.querySelectorAll(
                ".keyword-field:checked"
              )
            )
              .map(
                checkbox =>
                  checkbox.value
              );


          groupKeywords.push({

            keyword,

            fields

          });

        }
      );


      // Skip groups where every keyword field
      // was left empty.

      if (!groupKeywords.length) {

        return;

      }


      const modeInput =
        groupElement.querySelector(
          'input[type="radio"]:checked'
        );


      const mode =
        modeInput &&
        modeInput.value === "all"
          ? "all"
          : "any";


      keywordGroups.push({

        keywords:
          groupKeywords,

        mode

      });

    }
  );


  // Flattened keyword list. Used only to build the
  // free-text search query sent to the paper sources
  // (PubMed / Europe PMC) and for quick "is anything
  // filled in" checks. Grouping/AND/OR is NOT derived
  // from this — that logic lives in keywordGroups and
  // is applied afterwards by matchesAdvancedCriteria().

  const keywords = [];


  keywordGroups.forEach(
    group => {

      group.keywords.forEach(
        item => {

          keywords.push(
            item.keyword
          );

        }
      );

    }
  );


  // ========================================
  // EXCLUDED KEYWORDS
  // ========================================

  const excluded =
    Array.from(
      document.querySelectorAll(
        ".excluded-keyword"
      )
    )
      .map(
        input =>
          input.value.trim()
      )
      .filter(Boolean);


  // ========================================
  // RETURN CRITERIA
  // ========================================

  return {

    keywordGroups,

    keywords,


    excluded,


    author:
      authorInput
        ? authorInput.value.trim()
        : "",


    journal:
      journalInput
        ? journalInput.value.trim()
        : "",


    field:
      fieldInput
        ? fieldInput.value
        : "",


    dateRange:
      dateRangeInput
        ? dateRangeInput.value
        : "all",


    documentType:
      documentTypeInput
        ? documentTypeInput.value
        : ""

  };

}
  // ==========================================
  // PREVIEW
  // ==========================================

  if (previewButton) {

    previewButton.addEventListener(
      "click",
      () => {

        runAdvancedSearch(false);

      }
    );

  }


  // ==========================================
  // TRACK
  // ==========================================

  if (advancedTrackButton) {

    advancedTrackButton.addEventListener(
      "click",
      () => {

        runAdvancedSearch(true);

      }
    );

  }


  // ==========================================
  // ADVANCED SEARCH
  // ==========================================

  async function runAdvancedSearch(
    shouldTrack
  ) {

    const criteria =
      getCriteria();

    window.STrackerCurrentSearch = {
      query: buildSourceQuery(criteria.keywords),
      criteria: criteria,
      type: "advanced"
    };


    const hasSearchCriteria =
      criteria.keywords.length > 0 ||
      criteria.author ||
      criteria.journal ||
      criteria.field;


    if (!hasSearchCriteria) {

      showMessage(`
        <h2>Add some criteria first</h2>

        <p>
          Add at least one keyword, author,
          journal, or research field.
        </p>
      `);

      return;

    }


    showSearchingMessage(
      "Searching…",
      "Searching free research sources for papers matching your research profile."
    );


    try {

      const papers =
        await searchWithCriteria(criteria);


      // ======================================
      // REAL TRACKING
      // ======================================

      if (shouldTrack) {

        const trackingResult =
          createOrUpdateTracker(
            criteria,
            papers
          );


        displayTrackedTopics();


        const markedPapers =
          markTrackerPapers(
            papers,
            trackingResult.newPapers,
            trackingResult.previouslySeenPapers,
            trackingResult.beforeTrackingPapers,
            trackingResult.undatedPapers,
            trackingResult.imprecisePapers,
            trackingResult.baselinePapers,
            trackingResult.futurePapers
          );


        if (!papers.length) {

          showMessage(`

            <h2>
              Research tracking saved
            </h2>

            <p>
              Your tracking profile was saved
              successfully.
            </p>

            <p>
              There are currently no papers
              matching your criteria.
            </p>

            <p>
              <strong>
                Papers tracked:
              </strong>
              ${getSeenCount(trackingResult.tracker)}
            </p>

            <p>
              <strong>
                Last checked:
              </strong>
              ${escapeHtml(
                trackingResult.tracker.lastChecked ||
                "Never"
              )}
            </p>

          `);

          return;

        }


        displayResults(
          markedPapers,
          trackingResult.isNewTracker
            ? `Research tracking started — baseline captured (${trackingResult.baselinePaperCount} papers)`
            : `Tracker updated — ${trackingResult.newPapers.length} new publications`
        );


        updateTrackerCounter(
          trackingResult.newPapers.length,
          markedPapers.length
        );


        return;

      }


      // ======================================
      // PREVIEW ONLY
      // ======================================

            if (papers.length === 0) {

        showMessage(`

          <h2>
            No matching papers
          </h2>

          <p>
            No papers currently match your
            selected research criteria.
          </p>

          <p>
            Try adding or removing keywords,
            changing the search fields, or
            broadening your other filters.
          </p>

        `);

        return;

      }


      displayResults(
        clearTrackerPaperStatus(papers),
        "Matching research"
      );


    } catch (error) {

      console.error(
        "Advanced search error:",
        error
      );


      showMessage(`

        <h2>
          Search failed
        </h2>

        <p>
          ${escapeHtml(
            error?.message ||
            "Could not search the free research sources."
          )}
        </p>

        <p>
          Please try again.
        </p>

      `);

    }

  }


    // ==========================================
  // SEARCH WITH CRITERIA
  // ==========================================

  // ==========================================
  // BUILD A BROAD SOURCE QUERY FROM KEYWORDS
  // ==========================================
  //
  // The exact AND/OR/field logic is enforced
  // afterwards by matchesAdvancedCriteria(), so this
  // query only needs to be broad enough that every
  // paper which COULD match isn't excluded before
  // that filtering ever runs. Joining terms with a
  // plain space causes most sources (PubMed
  // included) to treat them as an implicit AND,
  // which silently drops papers that should have
  // matched under OR logic or a different field.
  // Joining with OR instead casts the widest net.

  function buildSourceQuery(keywords) {

    const uniqueTerms =
      Array.from(
        new Set(
          (Array.isArray(keywords) ? keywords : [])
            .map(
              term =>
                String(term || "").trim()
            )
            .filter(Boolean)
        )
      );


    if (!uniqueTerms.length) {

      return "";

    }


    const parts =
      uniqueTerms.map(
        term =>
          term.includes(" ")
            ? `"${term.replace(/"/g, "")}"`
            : term
      );


    return parts.length > 1
      ? parts.join(" OR ")
      : parts[0];

  }


  async function searchWithCriteria(
    criteria
  ) {

    let query =
      buildSourceQuery(
        criteria.keywords
      );


    if (!query) {

      if (criteria.author) {

        query =
          criteria.author;

      } else if (criteria.journal) {

        query =
          criteria.journal;

      } else if (criteria.field) {

        query =
          criteria.field;

      }

    }


    if (!query) {

      throw new Error(
        "No searchable criteria were provided."
      );

    }


    // Use the exact same research sources
    // as Quick Search.

    let papers =
      await searchFreeSources(
        query
      );


    // Apply ONLY the criteria explicitly
    // selected by the user.

    papers =
      papers.filter(
        paper =>
          matchesAdvancedCriteria(
            paper,
            criteria
          )
      );


    // Newest papers first.
    // No artificial relevance score.

    sortPapersNewestFirst(
      papers
    );


    return papers;

  }

  // ==========================================
  // PAPER DATE
  // ==========================================

  function getTrackerPublicationDateInfo(paper) {
    const rawDate = String(
      paper?.published_online_date ||
      paper?.publication_date ||
      paper?.published ||
      paper?.publicationDate ||
      paper?.date ||
      ""
    ).trim();

    if (!rawDate) return null;

    const match = rawDate.match(
      /^(\d{4})(?:[-/.](\d{1,2})(?:[-/.](\d{1,2}))?)?(?:[T\s].*)?$/
    );
    if (!match) return null;

    const year = Number(match[1]);
    const month = match[2] ? Number(match[2]) : null;
    const day = match[3] ? Number(match[3]) : null;

    if (!Number.isInteger(year) || year < 1000 || year > 9999) return null;
    if (month !== null && (!Number.isInteger(month) || month < 1 || month > 12)) return null;
    if (day !== null && (!Number.isInteger(day) || day < 1 || day > 31)) return null;

    const checkMonth = month || 1;
    const checkDay = day || 1;
    const check = new Date(Date.UTC(year, checkMonth - 1, checkDay));

    if (
      check.getUTCFullYear() !== year ||
      check.getUTCMonth() + 1 !== checkMonth ||
      check.getUTCDate() !== checkDay
    ) {
      return null;
    }

    const endMonth = month || 12;
    const endDay = day !== null
      ? day
      : month !== null
        ? new Date(Date.UTC(year, month, 0)).getUTCDate()
        : 31;

    const startDate =
      String(year).padStart(4, "0") + "-" +
      String(checkMonth).padStart(2, "0") + "-" +
      String(checkDay).padStart(2, "0");
    const endDate =
      String(year).padStart(4, "0") + "-" +
      String(endMonth).padStart(2, "0") + "-" +
      String(endDay).padStart(2, "0");

    return {
      year,
      month,
      day,
      precision: day !== null ? "day" : month !== null ? "month" : "year",
      startDate,
      endDate
    };
  }


  function getTrackerPublicationStatus(paper, checkpointDate, today = getToday()) {
    const info = getTrackerPublicationDateInfo(paper);
    if (!info) return "undated";

    const checkpoint = String(checkpointDate || "").slice(0, 10);
    const currentDate = String(today || getToday()).slice(0, 10);

    if (!/^\d{4}-\d{2}-\d{2}$/.test(checkpoint)) return "before";
    if (info.startDate > currentDate) return "future";
    if (info.endDate <= checkpoint) return "before";
    if (info.startDate > checkpoint && info.endDate <= currentDate) return "new";
    return "imprecise";
  }

  function getPaperDate(paper) {
    const rawDate =
      paper.published_online_date ||
      paper.publication_date ||
      paper.published ||
      paper.publicationDate ||
      paper.date ||
      "";

    const time = new Date(rawDate).getTime();
    return Number.isFinite(time) ? time : 0;
  }


  function sortPapersNewestFirst(papers) {

    return papers.sort(
      (a, b) =>
        getPaperDate(b) -
        getPaperDate(a)
    );

  }


  // ==========================================
  // FREE RESEARCH SOURCES
  // ------------------------------------------
  // Every source below returns the SAME normalized
  // paper shape (see mapEuropePMCRecord / mapPubMedRecord
  // for the canonical example). All ten sources are
  // queried concurrently; a slow or failing source never
  // blocks or breaks the others (Promise.allSettled +
  // a per-request timeout). Results are merged with the
  // existing pmid/doi/title dedup key, then passed through
  // a second, fuzzy title-similarity pass so near-duplicate
  // records from different sources (e.g. a preprint and its
  // published version) collapse into one entry instead of
  // appearing twice.
  // ==========================================

  const SOURCE_FETCHERS = [

    { name: "Europe PMC", fn: searchEuropePMC },
    { name: "PubMed", fn: searchPubMed },
    { name: "Crossref", fn: searchCrossref },
    { name: "arXiv", fn: searchArxiv },
    { name: "bioRxiv", fn: searchBioRxiv },
    { name: "medRxiv", fn: searchMedRxiv },
    { name: "OpenAIRE", fn: searchOpenAIRE },
    { name: "DOAJ", fn: searchDOAJ },
    { name: "HAL", fn: searchHAL }

  ];


  async function searchFreeSources(query, plan) {
    const searchPlan = plan || createQuickSearchPlan(query);
    const settled = await Promise.allSettled(
      SOURCE_FETCHERS.map(source => source.fn(query, searchPlan))
    );

    const sourceDiagnostics = settled.map((outcome, index) => {
      const name = SOURCE_FETCHERS[index].name;
      const sourceRecords = outcome.status === "fulfilled" && Array.isArray(outcome.value)
        ? outcome.value
        : [];
      const count = outcome.status === "fulfilled" ? sourceRecords.length : null;
      let status = outcome.status === "fulfilled"
        ? (count > 0 ? "Success" : "No results")
        : "Failed";
      let detail = outcome.status === "rejected"
        ? String(outcome.reason && outcome.reason.message || outcome.reason || "Request failed")
        : (outcome.status === "fulfilled" && outcome.value?.sourceDetail
          ? outcome.value.sourceDetail.message || ""
          : "");

      const sourceLimits = {
        "Europe PMC": 100,
        "PubMed": 500,
        "Crossref": 100,
        "arXiv": 100,
        "bioRxiv": 300,
        "medRxiv": 300,
        "DOAJ": 100,
        "OpenAIRE": 100,
        "HAL": 100
      };
      const maxRecords = sourceLimits[name] || null;

      if (outcome.status === "fulfilled" && outcome.value?.sourceDetail?.status) {
        status = outcome.value.sourceDetail.status;
      } else if (outcome.status === "fulfilled" && maxRecords && count >= maxRecords) {
        status = "Limit reached";
        detail = "This search stops at the configured maximum of " + maxRecords +
          ((name === "bioRxiv" || name === "medRxiv") ? " records scanned." : " records.") +
          " Additional matches may exist.";
      }
      return { name, status, count, maxRecords: maxRecords, detail };
    });

    window.STrackerDiagnostics = sourceDiagnostics;
    window.dispatchEvent(new CustomEvent("stracker:sources", {
      detail: { sources: sourceDiagnostics, query: query }
    }));

    const resultsById = new Map();
    settled.forEach((outcome, index) => {
      const sourceName = SOURCE_FETCHERS[index].name;
      if (outcome.status !== "fulfilled") {
        console.warn(`${sourceName} search failed:`, outcome.reason);
        return;
      }
      const papers = Array.isArray(outcome.value) ? outcome.value : [];
      papers.forEach(paper => mergeIntoResultsMap(resultsById, paper));
    });

    let papers = mergeSimilarTitles(Array.from(resultsById.values()));
    papers = papers.filter(paper => quickSearchMatches(paper, searchPlan));
    papers.forEach(paper => {
      paper.relevance_score = quickSearchRelevanceScore(paper, searchPlan);
    });
    papers.sort((a, b) => (b.relevance_score || 0) - (a.relevance_score || 0));

    return papers;
  }


  // ==========================================

  // MERGE ONE PAPER INTO THE RESULTS MAP
  // (exact match on pmid / doi / normalized title)
  // ==========================================

  function mergeIntoResultsMap(
    resultsById,
    paper
  ) {

    const key =
      getPaperDeduplicationKey(paper);


    if (!resultsById.has(key)) {

      resultsById.set(key, {
        ...paper,
        source_names: getPaperSourceNames(paper)
      });

      return;

    }


    const existing =
      resultsById.get(key);


    resultsById.set(
      key,
      mergePaperRecords(
        existing,
        paper
      )
    );

  }


  // ==========================================
  // FUZZY TITLE-SIMILARITY DEDUPLICATION
  // ------------------------------------------
  // Catches duplicates that getPaperDeduplicationKey()
  // misses — e.g. the same paper from two sources where
  // neither record carries a DOI or PMID, or where minor
  // punctuation/wording differences (subtitle, trailing
  // period, "&" vs "and") make the normalized titles not
  // match exactly. Papers are bucketed by their three
  // longest significant title words so comparisons stay
  // cheap even on a large candidate pool, then compared
  // pairwise within each bucket using Jaccard similarity
  // over title word sets.
  // ==========================================

  const TITLE_SIMILARITY_THRESHOLD = 0.86;


  function normalizeTitleForSimilarity(title) {

    return String(title || "")
      .toLowerCase()
      .replace(/[^a-z0-9 ]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();

  }


  function titleSimilarity(a, b) {

    const wordsA =
      new Set(
        normalizeTitleForSimilarity(a)
          .split(" ")
          .filter(word => word.length > 2)
      );

    const wordsB =
      new Set(
        normalizeTitleForSimilarity(b)
          .split(" ")
          .filter(word => word.length > 2)
      );


    if (!wordsA.size || !wordsB.size) {

      return 0;

    }


    let intersection = 0;

    wordsA.forEach(
      word => {

        if (wordsB.has(word)) {

          intersection++;

        }

      }
    );


    const union =
      new Set([
        ...wordsA,
        ...wordsB
      ]).size;


    return union === 0
      ? 0
      : intersection / union;

  }


  function titleSimilarityBucketKey(title) {

    const words =
      normalizeTitleForSimilarity(title)
        .split(" ")
        .filter(word => word.length > 3)
        .sort();


    return (
      words.slice(0, 3).join("|") ||
      normalizeTitleForSimilarity(title).slice(0, 12)
    );

  }


  function mergeSimilarTitles(papers) {

    // Keep near-identical records separate. A preprint and its
    // peer-reviewed version are distinct publications and should
    // never be silently collapsed. We only annotate likely title
    // relationships so the interface can make them discoverable.

    const buckets = new Map();
    const kept = [];
    let groupCounter = 0;

    papers.forEach(paper => {
      const bucketKey = titleSimilarityBucketKey(paper.title);
      const candidates = buckets.get(bucketKey) || [];
      let relatedGroup = paper.relatedTitleGroup || "";

      for (const index of candidates) {
        const existing = kept[index];
        if (!existing) continue;

        if (titleSimilarity(existing.title, paper.title) >= TITLE_SIMILARITY_THRESHOLD) {
          relatedGroup = existing.relatedTitleGroup ||
            relatedGroup ||
            ("related-title-" + (++groupCounter));
          existing.relatedTitleGroup = relatedGroup;
          paper.relatedTitleGroup = relatedGroup;
          break;
        }
      }

      kept.push(paper);
      candidates.push(kept.length - 1);
      buckets.set(bucketKey, candidates);
    });

    return kept;

  }

  // ==========================================
  // NETWORK HELPERS FOR NEW SOURCES
  // ------------------------------------------
  // PubMed and Europe PMC keep their original plain
  // fetch() calls untouched. Every newly added source
  // uses these shared helpers instead, so a slow or
  // hanging request from any one of them can never
  // stall Promise.allSettled in searchFreeSources().
  // ==========================================

  const SOURCE_REQUEST_TIMEOUT_MS = 15000;


  async function fetchJson(
    url,
    options = {},
    timeoutMs = SOURCE_REQUEST_TIMEOUT_MS
  ) {

    const controller =
      new AbortController();

    const timer =
      setTimeout(
        () => controller.abort(),
        timeoutMs
      );


    try {

      const response =
        await fetch(url, {
          ...options,
          signal: controller.signal
        });


      if (!response.ok) {

        throw new Error(
          `Request failed (${response.status}): ${url}`
        );

      }


      return await response.json();

    } finally {

      clearTimeout(timer);

    }

  }


  // Public metadata APIs without reliable browser CORS support are
  // read through cors.dev. These are unauthenticated GET requests only;
  // never send user credentials or private data through this relay.
  const PUBLIC_CORS_PROXY = "https://proxy.cors.dev/";


  async function fetchPublicJsonViaCorsProxy(url, timeoutMs = 30000) {
    const proxyUrl = PUBLIC_CORS_PROXY + url;
    const response = await fetchResponseWithTimeout(
      proxyUrl,
      { credentials: "omit" },
      timeoutMs
    );

    if (!response.ok) {
      const proxyCode = response.headers?.get("X-Cors-Error") || "";
      const proxySource = response.headers?.get("X-Cors-Source") || "relay";
      throw new Error(
        proxySource + " returned HTTP " + response.status +
        (proxyCode ? " (" + proxyCode + ")" : "") + "."
      );
    }

    return response.json();
  }


  async function fetchPublicJsonWithCorsFallback(url, timeoutMs = 15000) {
    try {
      return await fetchJson(url, { credentials: "omit" }, Math.min(timeoutMs, 8000));
    } catch (directError) {
      try {
        return await fetchPublicJsonViaCorsProxy(url, timeoutMs);
      } catch (relayError) {
        throw new Error(
          "Direct API request failed (" + (directError?.message || directError) +
          "); free CORS fallback failed (" + (relayError?.message || relayError) + ")."
        );
      }
    }
  }


  async function fetchPublicTextViaCorsProxy(url) {
    const proxyUrl = PUBLIC_CORS_PROXY + url;
    const response = await fetchResponseWithTimeout(
      proxyUrl,
      { credentials: "omit" },
      30000
    );

    if (!response.ok) {
      const proxyCode = response.headers?.get("X-Cors-Error") || "";
      throw new Error(
        "CORS relay request failed (" + (proxyCode || response.status) + ")."
      );
    }

    return response.text();
  }


  async function fetchText(
    url,
    options = {},
    timeoutMs = SOURCE_REQUEST_TIMEOUT_MS
  ) {

    const controller =
      new AbortController();

    const timer =
      setTimeout(
        () => controller.abort(),
        timeoutMs
      );


    try {

      const response =
        await fetch(url, {
          ...options,
          signal: controller.signal
        });


      if (!response.ok) {

        throw new Error(
          `Request failed (${response.status}): ${url}`
        );

      }


      return await response.text();

    } finally {

      clearTimeout(timer);

    }

  }


  async function fetchResponseWithTimeout(
    url,
    options = {},
    timeoutMs = SOURCE_REQUEST_TIMEOUT_MS
  ) {

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      return await fetch(url, {
        ...options,
        signal: controller.signal
      });
    } finally {
      clearTimeout(timer);
    }

  }


  // ==========================================
  // SHARED QUERY TRANSLATION
  // ------------------------------------------
  // buildSourceQuery() (above) already produces a broad
  // "term1 OR "multi word" OR term2" string for sources
  // with JSON-native OR support. Sources whose query
  // syntax can't consume that string directly (arXiv's
  // field-prefixed grammar, or sources with no search
  // endpoint at all that need individual terms for
  // client-side filtering) use this to recover the
  // original term list.
  // ==========================================

  function splitOrQuery(query) {

    const safe =
      String(query || "");


    return safe
      .split(/\s+OR\s+/i)
      .map(
        part =>
          part
            .trim()
            .replace(/^"+|"+$/g, "")
      )
      .filter(Boolean);

  }


  // ==========================================
  // EUROPE PMC
  // ==========================================

  const EUROPE_PMC_CORE_TIMEOUT_MS = 45000;
  const EUROPE_PMC_LITE_TIMEOUT_MS = 20000;


  async function fetchEuropePMCSearchJson(url, timeoutMs) {
    try {
      return await fetchJson(url, { credentials: "omit" }, timeoutMs);
    } catch (error) {
      const message = String(error && error.message || error || "");
      if (error?.name === "AbortError" || /abort/i.test(message)) {
        const timeoutError = new Error(
          "Europe PMC search timed out after " + Math.round(timeoutMs / 1000) + " seconds."
        );
        timeoutError.name = "TimeoutError";
        throw timeoutError;
      }
      throw error;
    }
  }


  async function searchEuropePMC(query, plan, onPage) {
    const searchPlan = plan || createQuickSearchPlan(query);
    const params = new URLSearchParams();
    params.set("query", buildEuropePmcSearchQuery(searchPlan));
    params.set("format", "json");
    params.set("resultType", "core");
    params.set("pageSize", "100");

    const endpoint = "https://www.ebi.ac.uk/europepmc/webservices/rest/search?";
    let data;
    let usedLiteFallback = false;

    try {
      data = await fetchEuropePMCSearchJson(
        endpoint + params.toString(),
        EUROPE_PMC_CORE_TIMEOUT_MS
      );
    } catch (coreError) {
      if (coreError?.name !== "TimeoutError") throw coreError;

      // A full 100-record core response can be slow. Retry with lighter
      // metadata rather than marking Europe PMC as failed after one timeout.
      params.set("resultType", "lite");
      try {
        data = await fetchEuropePMCSearchJson(
          endpoint + params.toString(),
          EUROPE_PMC_LITE_TIMEOUT_MS
        );
        usedLiteFallback = true;
      } catch (liteError) {
        throw new Error(
          "Europe PMC full metadata timed out; the lighter metadata retry also failed: " +
          String(liteError && liteError.message || liteError || "Unknown request error")
        );
      }
    }

    const page = Array.isArray(data?.resultList?.result) ? data.resultList.result : [];
    const records = page.map(mapEuropePMCRecord);

    if (typeof onPage === "function" && records.length) {
      onPage("Europe PMC", records);
    }

    const total = Number(data?.hitCount);
    const hitLimit = records.length >= 100 || (Number.isFinite(total) && total > records.length);
    const detailMessages = [];

    if (usedLiteFallback) {
      detailMessages.push(
        "Full metadata timed out; lighter metadata was returned. Abstracts and some detailed fields may be unavailable for these records."
      );
    }
    if (hitLimit) {
      detailMessages.push(
        "Europe PMC returned up to 100 records for this search. Additional matching records may exist."
      );
    }
    if (detailMessages.length) {
      records.sourceDetail = {
        status: usedLiteFallback ? "Partial metadata" : "Limit reached",
        message: detailMessages.join(" ")
      };
    }

    return records;
  }

  // MAP EUROPE PMC RECORD
  // ==========================================

  function mapEuropePMCRecord(record) {

    const pmid =
      record.pmid || "";


    const doi =
      record.doi || "";


    const id =
      pmid
        ? `pubmed:${pmid}`
        : doi
          ? `doi:${doi}`
          : `europepmc:${record.id || Date.now()}`;


    const authors =
      Array.isArray(
        record.authorList?.author
      )
        ? record.authorList.author
            .map(
              author =>
                author.fullName ||
                [
                  author.firstName,
                  author.lastName
                ]
                  .filter(Boolean)
                  .join(" ")
            )
            .filter(Boolean)
            .join(", ")
        : (record.authorString || "");


    let abstract =
      record.abstractText || "";


    if (
      typeof abstract !== "string"
    ) {

      abstract =
        String(abstract || "");

    }


    const journal =
      record.journalTitle ||
      record.journalInfo?.journal?.title ||
      "";


    const publishedOnlineDate =
      record.electronicPublicationDate || "";

    const publishedPrintDate =
      record.journalInfo?.printPublicationDate || "";

    const publicationDate =
      publishedOnlineDate ||
      record.firstPublicationDate ||
      publishedPrintDate ||
      (record.pubYear ? String(record.pubYear) : "");


    const landingPage =
      pmid
        ? `https://pubmed.ncbi.nlm.nih.gov/${encodeURIComponent(pmid)}/`
        : doi
          ? `https://doi.org/${encodeURIComponent(doi)}`
          : record.fullTextUrlList
              ?.fullTextUrl
              ?.[0]?.url ||
            "#";


    return {

      id,

      title:
        record.title ||
        "Untitled",

      publication_date:
        publicationDate,

      published_online_date:
        publishedOnlineDate,

      published_print_date:
        publishedPrintDate,

      authorship:
        authors,

      journal_name:
        journal,

      abstract_text:
        abstract,

      source_name:
        "Europe PMC",

      primary_location: {

        landing_page_url:
          landingPage,

        source: {

          display_name:
            journal

        }

      },

      authorships:
        authors
          ? authors
              .split(",")
              .map(
                name => ({

                  author: {

                    display_name:
                      name.trim()

                  }

                })
              )
          : [],

      concepts: [],

      type:
        normalizeDocumentType(
          record.pubTypeList?.pubType
        ),

      doi:
        doi
          ? `https://doi.org/${doi}`
          : "",

      cited_by_count:
        record.citedByCount !== null && record.citedByCount !== undefined && record.citedByCount !== ""
          ? Number(record.citedByCount)
          : undefined,

      citation_count_source:
        record.citedByCount !== null && record.citedByCount !== undefined && record.citedByCount !== ""
          ? "Europe PMC"
          : "",

      pmid

    };

  }


  // ==========================================
  // PUBMED
  // ==========================================

  async function requestPubMedIdPage(term) {
    const params = new URLSearchParams();
    params.set("db", "pubmed");
    params.set("term", term);
    params.set("retmode", "json");
    params.set("retmax", "500");

    const url = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?" + params.toString();
    const response = await fetchResponseWithTimeout(url);
    if (!response.ok) throw new Error(`PubMed search failed (${response.status}).`);

    const data = await response.json();
    const result = data?.esearchresult || {};
    return {
      count: Number(result.count || 0),
      ids: Array.isArray(result.idlist) ? result.idlist : []
    };
  }


  async function searchPubMed(query, plan, onPage) {
    const searchPlan = plan || createQuickSearchPlan(query);
    const providerQuery = buildPubMedSearchQuery(searchPlan);
    const search = await requestPubMedIdPage(providerQuery);
    const ids = search.ids;

    if (!ids.length) return [];

    // The search returns at most 500 PMIDs. Metadata and abstracts
    // are fetched in smaller transport batches, without expanding
    // the overall set of candidate records.
    const CHUNK_SIZE = 150;
    const records = [];

    for (let index = 0; index < ids.length; index += CHUNK_SIZE) {
      const chunk = ids.slice(index, index + CHUNK_SIZE);
      const summaryParams = new URLSearchParams();
      summaryParams.set("db", "pubmed");
      summaryParams.set("id", chunk.join(","));
      summaryParams.set("retmode", "json");

      const summaryUrl = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?" + summaryParams.toString();
      const summaryResponse = await fetchResponseWithTimeout(summaryUrl);
      if (!summaryResponse.ok) throw new Error(`PubMed metadata request failed (${summaryResponse.status}).`);
      const summaryData = await summaryResponse.json();

      const abstractParams = new URLSearchParams();
      abstractParams.set("db", "pubmed");
      abstractParams.set("id", chunk.join(","));
      abstractParams.set("retmode", "xml");

      const abstractUrl = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?" + abstractParams.toString();
      let abstracts = new Map();
      let abstractFetchSucceeded = false;

      try {
        const abstractXml = await fetchText(abstractUrl);
        abstracts = parsePubMedAbstracts(abstractXml);
        abstractFetchSucceeded = true;
      } catch (error) {
        console.warn("PubMed abstract retrieval failed for this batch:", error);
      }

      const batchRecords = [];
      chunk.forEach(pmid => {
        const record = summaryData?.result?.[pmid];
        if (!record) return;
        batchRecords.push(mapPubMedRecord(
          record,
          pmid,
          abstracts.get(String(pmid)) || "",
          abstractFetchSucceeded
        ));
      });
      records.push(...batchRecords);
      if (typeof onPage === "function" && batchRecords.length) {
        onPage("PubMed", batchRecords);
      }
    }

    if (search.count > ids.length || ids.length >= 500) {
      records.sourceDetail = {
        status: "Limit reached",
        message: "PubMed search is capped at 500 PMIDs. Additional matching records may exist."
      };
    }

    return records;
  }

  // PARSE PUBMED ABSTRACTS
  // ==========================================

  function parsePubMedAbstracts(xmlText) {

    const xml =
      new DOMParser().parseFromString(
        String(xmlText || ""),
        "application/xml"
      );

    if (xml.getElementsByTagName("parsererror").length) {

      throw new Error(
        "PubMed returned invalid XML while fetching abstracts."
      );

    }

    const abstracts = new Map();

    Array.from(
      xml.getElementsByTagName("PubmedArticle")
    ).forEach(
      article => {

        const pmidNode =
          article.getElementsByTagName("PMID")[0];

        if (!pmidNode) {
          return;
        }

        const pmid =
          String(pmidNode.textContent || "").trim();

        if (!pmid) {
          return;
        }

        const sections =
          Array.from(
            article.getElementsByTagName("AbstractText")
          )
            .map(
              node => {

                const text =
                  String(node.textContent || "")
                    .replace(/\s+/g, " ")
                    .trim();

                if (!text) {
                  return "";
                }

                const label =
                  node.getAttribute("Label") ||
                  node.getAttribute("NlmCategory") ||
                  "";

                return label
                  ? String(label).replace(/_/g, " ").trim() + ": " + text
                  : text;

              }
            )
            .filter(Boolean);

        abstracts.set(
          pmid,
          sections.join("\n\n")
        );

      }
    );

    return abstracts;

  }


  // ==========================================
  // MAP PUBMED RECORD
  // ==========================================

  function mapPubMedRecord(
    record,
    pmid,
    abstractText = "",
    abstractFetchSucceeded = false
  ) {

    const authors =
      Array.isArray(record.authors)
        ? record.authors
            .map(
              author =>
                author.name || ""
            )
            .filter(Boolean)
            .join(", ")
        : "";


    let doi = "";


    if (
      Array.isArray(record.articleids)
    ) {

      const doiObject =
        record.articleids.find(
          item =>
            item.idtype === "doi"
        );


      if (doiObject) {

        doi =
          doiObject.value || "";

      }

    }


    const journal =
      record.fulljournalname ||
      record.source ||
      "";


    const publishedOnlineDate =
      normalizePubMedDate(record.epubdate || "");

    const publishedPrintDate =
      normalizePubMedDate(record.pubdate || "");

    const publicationDate =
      publishedOnlineDate ||
      publishedPrintDate ||
      "";


    return {

      id:
        `pubmed:${pmid}`,

      title:
        record.title ||
        "Untitled",

      publication_date:
        publicationDate,

      published_online_date:
        publishedOnlineDate,

      published_print_date:
        publishedPrintDate,

      authorship:
        authors,

      authorships:
        authors
          ? authors
              .split(",")
              .map(
                name => ({

                  author: {

                    display_name:
                      name.trim()

                  }

                })
              )
          : [],

      journal_name:
        journal,

      abstract_text:
        abstractText || "",

      abstract_status:
        abstractText
          ? "retrieved"
          : abstractFetchSucceeded
            ? "not-indexed"
            : "retrieval-failed",

      source_name:
        "PubMed",

      primary_location: {

        landing_page_url:
          `https://pubmed.ncbi.nlm.nih.gov/${encodeURIComponent(pmid)}/`,

        source: {

          display_name:
            journal

        }

      },

      concepts: [],

      type:
        "article",

      doi:
        doi
          ? `https://doi.org/${doi}`
          : "",

      pmid

    };

  }


  // ==========================================
  // NORMALIZE PUBMED DATE
  // ==========================================

  function normalizePubMedDate(value) {
    if (!value) return "";

    const raw = String(value).trim();
    const isoMatch = raw.match(/^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?$/);
    if (isoMatch) {
      if (isoMatch[3]) return `${isoMatch[1]}-${isoMatch[2]}-${isoMatch[3]}`;
      if (isoMatch[2]) return `${isoMatch[1]}-${isoMatch[2]}`;
      return isoMatch[1];
    }

    const match = raw.match(/(\d{4})(?:\s+([A-Za-z]{3}))?(?:\s+(\d{1,2}))?/);
    if (!match) return "";

    const year = match[1];
    const monthNames = {
      jan: "01", feb: "02", mar: "03", apr: "04",
      may: "05", jun: "06", jul: "07", aug: "08",
      sep: "09", oct: "10", nov: "11", dec: "12"
    };
    const month = match[2] ? monthNames[match[2].toLowerCase()] : "";
    if (!month) return year;
    if (!match[3]) return `${year}-${month}`;

    const day = String(Number(match[3])).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }


  // ==========================================
  // NORMALIZE DOCUMENT TYPE
  // ==========================================

  function normalizeDocumentType(types) {

    if (!Array.isArray(types)) {

      return "article";

    }


    const text =
      types
        .join(" ")
        .toLowerCase();


    if (text.includes("review")) {

      return "review";

    }


    if (text.includes("dataset")) {

      return "dataset";

    }


    if (text.includes("preprint")) {

      return "preprint";

    }


    return "article";

  }


  // ==========================================
  // CROSSREF
  // ==========================================

  async function searchCrossref(query, plan, onPage) {
    const searchPlan = plan || createQuickSearchPlan(query);
    const params = new URLSearchParams();
    params.set(
      searchPlan.field === "title" ? "query.title" : "query.bibliographic",
      searchPlan.originalQuery
    );
    params.set("rows", "100");

    const url = "https://api.crossref.org/works?" + params.toString();
    const data = await fetchJson(url);
    const message = data?.message || {};
    const items = Array.isArray(message.items) ? message.items : [];
    const records = items.map(mapCrossrefRecord);

    if (typeof onPage === "function" && records.length) {
      onPage("Crossref", records);
    }

    const total = Number(message["total-results"]);
    if (records.length >= 100 || (Number.isFinite(total) && total > records.length)) {
      records.sourceDetail = {
        status: "Limit reached",
        message: "Crossref returned up to 100 records for this search. Additional matching records may exist."
      };
    }

    return records;
  }

  function crossrefDateToIso(datePart) {
    const parts = datePart?.["date-parts"]?.[0];
    if (!Array.isArray(parts) || !parts.length || !parts[0]) return "";

    const [year, month, day] = parts;
    if (!month) return String(year);
    const mm = String(month).padStart(2, "0");
    if (!day) return `${year}-${mm}`;
    const dd = String(day).padStart(2, "0");
    return `${year}-${mm}-${dd}`;
  }


  function mapCrossrefRecord(record) {

    const doi =
      record.DOI || "";


    const authors =
      Array.isArray(record.author)
        ? record.author
            .map(
              author =>
                [author.given, author.family]
                  .filter(Boolean)
                  .join(" ")
            )
            .filter(Boolean)
            .join(", ")
        : "";


    const journal =
      Array.isArray(record["container-title"])
        ? record["container-title"][0] || ""
        : "";


    const publishedOnlineDate =
      crossrefDateToIso(record["published-online"]);

    const publishedPrintDate =
      crossrefDateToIso(record["published-print"]);

    const genericPublicationDate =
      crossrefDateToIso(record.published);

    const publicationDate =
      publishedOnlineDate ||
      publishedPrintDate ||
      genericPublicationDate ||
      "";


    const title =
      Array.isArray(record.title)
        ? record.title[0] || "Untitled"
        : (record.title || "Untitled");


    const rawAbstract =
      typeof record.abstract === "string"
        ? record.abstract
        : "";

    const abstract =
      rawAbstract
        .replace(/<\/?[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .trim();


    return {

      id:
        doi
          ? `doi:${doi}`
          : `crossref:${record.URL || Date.now()}`,

      title,

      publication_date:
        publicationDate,

      published_online_date:
        publishedOnlineDate,

      published_print_date:
        publishedPrintDate,

      authorship:
        authors,

      authorships:
        authors
          ? authors
              .split(", ")
              .map(
                name => ({
                  author: { display_name: name.trim() }
                })
              )
          : [],

      journal_name:
        journal,

      abstract_text:
        abstract,

      source_name:
        "Crossref",

      primary_location: {

        landing_page_url:
          record.URL ||
          (doi ? `https://doi.org/${doi}` : "#"),

        source: {
          display_name: journal
        }

      },

      concepts: [],

      type:
        normalizeDocumentType([record.type]),

      doi:
        doi ? `https://doi.org/${doi}` : "",

      pmid: "",

      cited_by_count:
        Number.isFinite(Number(record["is-referenced-by-count"])) && record["is-referenced-by-count"] !== null && record["is-referenced-by-count"] !== ""
          ? Number(record["is-referenced-by-count"])
          : undefined,

      citation_count_source:
        record["is-referenced-by-count"] !== null && record["is-referenced-by-count"] !== undefined && record["is-referenced-by-count"] !== ""
          ? "Crossref"
          : ""

    };

  }


  // ==========================================
  // ARXIV
  // ------------------------------------------
  // arXiv has a real search endpoint, but its query
  // grammar is field-prefixed (all:term) rather than
  // the plain-OR syntax buildSourceQuery() produces for
  // JSON APIs, and it returns Atom XML rather than JSON.
  // ==========================================

  async function searchArxiv(query, plan, onPage) {
    const searchPlan = plan || createQuickSearchPlan(query);
    const params = new URLSearchParams();
    params.set("search_query", buildArxivQuery(searchPlan.originalQuery, searchPlan));
    params.set("start", "0");
    params.set("max_results", "100");
    params.set("sortBy", "relevance");

    const url = "https://export.arxiv.org/api/query?" + params.toString();
    const xmlText = await fetchPublicTextViaCorsProxy(url);
    const doc = new DOMParser().parseFromString(xmlText, "text/xml");
    const entries = Array.from(doc.getElementsByTagName("entry"));
    const records = entries.map(mapArxivEntry).filter(Boolean);

    if (typeof onPage === "function" && records.length) {
      onPage("arXiv", records);
    }

    const totalNode = doc.getElementsByTagName("opensearch:totalResults")[0];
    const total = totalNode ? Number(totalNode.textContent) : null;
    if (records.length >= 100 || (Number.isFinite(total) && total > records.length)) {
      records.sourceDetail = {
        status: "Limit reached",
        message: "arXiv returned up to 100 records for this search. Additional matching records may exist."
      };
    }

    return records;
  }

  function buildArxivQuery(query, plan) {
    const searchPlan = plan || createQuickSearchPlan(query);
    const fields = searchPlan.field === "title" ? ["ti"] :
      searchPlan.field === "abstract" ? ["abs"] : ["ti", "abs"];

    return searchPlan.groups.map(group => {
      const parts = [];
      group.phrases.forEach(phrase => parts.push(phrase));
      group.terms.forEach(term => parts.push(term));
      return "(" + parts.map(part => {
        const value = /\s/.test(part)
          ? '"' + part.replace(/"/g, '\\"') + '"'
          : part;
        if (fields.length === 1) return fields[0] + ":" + value;
        return "(" + fields.map(field => field + ":" + value).join(" OR ") + ")";
      }).join(" AND ") + ")";
    }).join(" OR ");
  }




  function mapArxivEntry(entry) {

    const getText =
      tag =>
        entry.getElementsByTagName(tag)[0]
          ?.textContent
          ?.trim() || "";


    const idUrl =
      getText("id");

    const arxivId =
      idUrl.split("/abs/")[1] || "";


    const title =
      getText("title").replace(/\s+/g, " ");

    const summary =
      getText("summary").replace(/\s+/g, " ");

    const published =
      getText("published");


    const authors =
      Array.from(
        entry.getElementsByTagName("author")
      )
        .map(
          node =>
            node.getElementsByTagName("name")[0]
              ?.textContent
              ?.trim() || ""
        )
        .filter(Boolean)
        .join(", ");


    const arxivNs =
      "http://arxiv.org/schemas/atom";

    const doiNode =
      entry.getElementsByTagNameNS(arxivNs, "doi")[0];

    const doi =
      doiNode
        ? doiNode.textContent.trim()
        : "";


    const journalRefNode =
      entry.getElementsByTagNameNS(
        arxivNs,
        "journal_ref"
      )[0];

    const journalRef =
      journalRefNode
        ? journalRefNode.textContent.trim()
        : "";


    const categoryNode =
      entry.getElementsByTagName("category")[0];

    const primaryCategory =
      categoryNode
        ? categoryNode.getAttribute("term") || ""
        : "";


    if (!title && !arxivId) {

      return null;

    }


    return {

      id:
        arxivId
          ? `arxiv:${arxivId}`
          : doi
            ? `doi:${doi}`
            : `arxiv:${title}`,

      title:
        title || "Untitled",

      publication_date:
        published
          ? published.slice(0, 10)
          : "",

      authorship:
        authors,

      authorships:
        authors
          ? authors
              .split(", ")
              .map(
                name => ({
                  author: { display_name: name.trim() }
                })
              )
          : [],

      journal_name:
        journalRef || "arXiv preprint",

      abstract_text:
        summary,

      source_name:
        "arXiv",

      primary_location: {

        landing_page_url:
          idUrl ||
          (arxivId ? `https://arxiv.org/abs/${arxivId}` : "#"),

        source: {
          display_name: journalRef || "arXiv"
        }

      },

      concepts:
        primaryCategory ? [primaryCategory] : [],

      type: "preprint",

      doi:
        doi ? `https://doi.org/${doi}` : "",

      pmid: ""

    };

  }


  // ==========================================
  // BIORXIV / MEDRXIV
  // ------------------------------------------
  // Neither service exposes a keyword-search endpoint —
  // only a date-range "details" feed (api.biorxiv.org /
  // api.medrxiv.org, same schema). A rolling recent window
  // is fetched (capped at a few pages to bound cost) and
  // filtered client-side against the query terms, so this
  // source still behaves like a search from the app's
  // point of view.
  // ==========================================

  async function searchBiorxivFamily(server, query, plan, onPage) {
    const fromStr = "2013-01-01";
    const toStr = new Date().toISOString().slice(0, 10);
    const records = [];
    const maximumScanned = 300;
    let cursor = 0;
    let totalAvailable = null;

    // The API has no text-search endpoint. Scan at most three
    // 100-record pages, then match title/abstract locally.
    while (cursor < maximumScanned) {
      const url = `https://api.biorxiv.org/details/${server}/${fromStr}/${toStr}/${cursor}/json`;
      const data = await fetchJson(url);
      const collection = Array.isArray(data?.collection) ? data.collection : [];
      if (!collection.length) break;

      const remaining = maximumScanned - cursor;
      const batchRecords = collection.slice(0, remaining)
        .map(record => mapBiorxivFamilyRecord(record, server));
      records.push(...batchRecords);

      if (typeof onPage === "function" && batchRecords.length) {
        onPage(server === "medrxiv" ? "medRxiv" : "bioRxiv", batchRecords);
      }

      cursor += batchRecords.length;
      const countValue = Number(data?.messages?.[0]?.count);
      if (Number.isFinite(countValue) && countValue >= 0) totalAvailable = countValue;

      if (collection.length < 100) break;
    }

    if (cursor >= maximumScanned && (totalAvailable === null || totalAvailable > cursor)) {
      records.sourceDetail = {
        status: "Limit reached",
        message: (server === "medrxiv" ? "medRxiv" : "bioRxiv") +
          " scanned the maximum of 300 records (three pages). More records may exist."
      };
    }

    return records;
  }

  function mapBiorxivFamilyRecord(record, server) {

    const doi =
      record.doi || "";

    const sourceName =
      server === "medrxiv"
        ? "medRxiv"
        : "bioRxiv";

    const authors =
      record.authors || "";


    return {

      id:
        doi
          ? `doi:${doi}`
          : `${server}:${record.doi || Date.now()}`,

      title:
        record.title || "Untitled",

      publication_date:
        record.date || "",

      authorship:
        authors,

      authorships:
        authors
          ? authors
              .split("; ")
              .map(
                name => ({
                  author: { display_name: name.trim() }
                })
              )
          : [],

      journal_name:
        sourceName,

      abstract_text:
        record.abstract || "",

      source_name:
        sourceName,

      primary_location: {

        landing_page_url:
          doi ? `https://doi.org/${doi}` : "#",

        source: {
          display_name: sourceName
        }

      },

      concepts:
        record.category ? [record.category] : [],

      type: "preprint",

      doi:
        doi ? `https://doi.org/${doi}` : "",

      pmid: ""

    };

  }


  async function searchBioRxiv(query, plan, onPage) {
    return searchBiorxivFamily("biorxiv", query, plan, onPage);
  }


  async function searchMedRxiv(query, plan, onPage) {
    return searchBiorxivFamily("medrxiv", query, plan, onPage);
  }


  // ==========================================
  // OPENAIRE GRAPH
  // ------------------------------------------
  // Public Graph API v4: no API key required.
  // Only publication records are requested, capped at 100.
  // ==========================================

  async function searchOpenAIRE(query, plan) {
    const searchPlan = plan || createQuickSearchPlan(query);
    const params = new URLSearchParams();
    params.set("search", searchPlan.originalQuery);
    params.set("filter", "type:publication");
    params.set("page", "1");
    params.set("page_size", "100");
    params.set(
      "select",
      "id,type,mainTitle,publicationDate,authors.fullName,descriptions,pids,publisher,container.name,subjects"
    );

    const url = "https://api.openaire.eu/graph/v4/research-products?" + params.toString();
    const data = await fetchPublicJsonWithCorsFallback(url, 12000);
    const items = Array.isArray(data?.results) ? data.results : [];
    const records = items.map(mapOpenAIRERecord);
    const total = Number(data?.header?.numFound);

    if (records.length >= 100 || (Number.isFinite(total) && total > records.length)) {
      records.sourceDetail = {
        status: "Limit reached",
        message: "OpenAIRE returned up to 100 records for this search. Additional matching records may exist."
      };
    }

    return records;
  }


  function mapOpenAIRERecord(record) {
    const pids = Array.isArray(record.pids) ? record.pids : [];
    const doiEntry = pids.find(item => String(item?.scheme || "").toLowerCase() === "doi");
    const pmidEntry = pids.find(item => ["pmid", "pubmed"].includes(String(item?.scheme || "").toLowerCase()));
    const doi = String(doiEntry?.value || "").replace(/^https?:\/\/(dx\.)?doi\.org\//i, "").trim();
    const pmid = String(pmidEntry?.value || "").trim();
    const authors = Array.isArray(record.authors)
      ? record.authors.map(author => author?.fullName || "").filter(Boolean).join(", ")
      : "";
    const abstract = Array.isArray(record.descriptions)
      ? record.descriptions.find(value => typeof value === "string" && value.trim()) || ""
      : "";
    const journal = record.container?.name || record.publisher || "";
    const title = record.mainTitle || "Untitled";
    const landingPage = doi
      ? "https://doi.org/" + doi
      : record.id
        ? "https://explore.openaire.eu/search/publication?pid=" + encodeURIComponent(record.id)
        : "#";

    return {
      id: pmid ? "pubmed:" + pmid : doi ? "doi:" + doi : "openaire:" + (record.id || Date.now()),
      title,
      publication_date: record.publicationDate || "",
      authorship: authors,
      authorships: authors
        ? authors.split(", ").map(name => ({ author: { display_name: name.trim() } }))
        : [],
      journal_name: journal,
      abstract_text: abstract,
      source_name: "OpenAIRE",
      primary_location: {
        landing_page_url: landingPage,
        source: { display_name: journal }
      },
      concepts: Array.isArray(record.subjects) ? record.subjects : [],
      type: "article",
      doi: doi ? "https://doi.org/" + doi : "",
      pmid
    };
  }


  // ==========================================
  // DOAJ
  // ==========================================

  async function searchDOAJ(query, plan, onPage) {
    const searchPlan = plan || createQuickSearchPlan(query);
    const params = new URLSearchParams();
    params.set("pageSize", "100");

    const url = `https://doaj.org/api/search/articles/${encodeURIComponent(searchPlan.originalQuery)}?` +
      params.toString();
    const data = await fetchJson(url);
    const items = Array.isArray(data?.results) ? data.results : [];
    const records = items.map(mapDoajRecord);

    if (typeof onPage === "function" && records.length) {
      onPage("DOAJ", records);
    }

    const total = Number(data?.total);
    if (records.length >= 100 || (Number.isFinite(total) && total > records.length)) {
      records.sourceDetail = {
        status: "Limit reached",
        message: "DOAJ returned up to 100 records for this search. Additional matching records may exist."
      };
    }

    return records;
  }

  function mapDoajRecord(record) {

    const bibjson =
      record.bibjson || {};


    const doiEntry =
      Array.isArray(bibjson.identifier)
        ? bibjson.identifier.find(
            item => item.type === "doi"
          )
        : null;

    const doi =
      doiEntry?.id || "";


    const authors =
      Array.isArray(bibjson.author)
        ? bibjson.author
            .map(author => author.name || "")
            .filter(Boolean)
            .join(", ")
        : "";


    const journal =
      bibjson.journal?.title || "";


    const year =
      bibjson.year || "";

    const month =
      bibjson.month
        ? String(bibjson.month).padStart(2, "0")
        : "01";

    const publicationDate =
      year
        ? (bibjson.month ? `${year}-${month}` : String(year))
        : "";


    const links =
      Array.isArray(bibjson.link)
        ? bibjson.link
        : [];

    const fulltextLink =
      links.find(link => link.type === "fulltext") ||
      links[0] ||
      null;


    return {

      id:
        doi
          ? `doi:${doi}`
          : `doaj:${record.id || Date.now()}`,

      title:
        bibjson.title || "Untitled",

      publication_date:
        publicationDate,

      authorship:
        authors,

      authorships:
        authors
          ? authors
              .split(", ")
              .map(
                name => ({
                  author: { display_name: name.trim() }
                })
              )
          : [],

      journal_name:
        journal,

      abstract_text:
        bibjson.abstract || "",

      source_name:
        "DOAJ",

      primary_location: {

        landing_page_url:
          fulltextLink?.url ||
          (doi ? `https://doi.org/${doi}` : "#"),

        source: {
          display_name: journal
        }

      },

      concepts:
        Array.isArray(bibjson.keywords)
          ? bibjson.keywords
          : [],

      type: "article",

      doi:
        doi ? `https://doi.org/${doi}` : "",

      pmid: ""

    };

  }


  // ==========================================
  // HAL OPEN SCIENCE ARCHIVE
  // ------------------------------------------
  // Public Solr-style search API. Uses title/abstract scope
  // from the Quick Search field selector and returns up to 100.
  // ==========================================

  async function searchHAL(query, plan) {
    const searchPlan = plan || createQuickSearchPlan(query);
    const params = new URLSearchParams();
    params.set("q", buildHalSearchQuery(searchPlan));
    params.set("wt", "json");
    params.set("rows", "100");
    params.set("start", "0");
    params.set(
      "fl",
      "docid,halId_s,label_s,title_s,abstract_s,authFullName_s,doiId_s,pubmedId_s,ePublicationDate_s,producedDate_s,publicationDate_s,journalTitle_s,docType_s,uri_s"
    );

    const url = "https://api.hal.science/search/?" + params.toString();
    const data = await fetchPublicJsonWithCorsFallback(url, 12000);
    const response = data?.response || {};
    const items = Array.isArray(response.docs) ? response.docs : [];
    const records = items.map(mapHALRecord);
    const total = Number(response.numFound);

    if (records.length >= 100 || (Number.isFinite(total) && total > records.length)) {
      records.sourceDetail = {
        status: "Limit reached",
        message: "HAL returned up to 100 records for this search. Additional matching records may exist."
      };
    }

    return records;
  }


  function halFieldText(value) {
    if (Array.isArray(value)) return value.map(item => String(item || "").trim()).filter(Boolean).join(", ");
    return value === null || value === undefined ? "" : String(value).trim();
  }


  function mapHALRecord(record) {
    const doi = halFieldText(record.doiId_s).replace(/^https?:\/\/(dx\.)?doi\.org\//i, "").trim();
    const pmid = halFieldText(record.pubmedId_s);
    const halId = halFieldText(record.halId_s);
    const docId = halFieldText(record.docid);
    const authors = halFieldText(record.authFullName_s);
    const title = halFieldText(record.title_s) || halFieldText(record.label_s) || "Untitled";
    const journal = halFieldText(record.journalTitle_s);
    const abstract = halFieldText(record.abstract_s);
    const publicationDate = halFieldText(record.ePublicationDate_s) ||
      halFieldText(record.producedDate_s) ||
      halFieldText(record.publicationDate_s);
    const uri = halFieldText(record.uri_s);
    const landingPage = uri || (halId
      ? "https://hal.science/" + encodeURIComponent(halId)
      : "https://hal.science/search/index/?q=" + encodeURIComponent(title));

    return {
      id: pmid ? "pubmed:" + pmid : doi ? "doi:" + doi : "hal:" + (halId || docId || Date.now()),
      title,
      publication_date: publicationDate,
      authorship: authors,
      authorships: authors
        ? authors.split(", ").map(name => ({ author: { display_name: name.trim() } }))
        : [],
      journal_name: journal,
      abstract_text: abstract,
      source_name: "HAL",
      primary_location: {
        landing_page_url: landingPage,
        source: { display_name: journal }
      },
      concepts: [],
      type: normalizeDocumentType([halFieldText(record.docType_s)]),
      doi: doi ? "https://doi.org/" + doi : "",
      pmid
    };
  }


  // ==========================================
  // PAPER DEDUPLICATION
  // ==========================================

  function getPaperDeduplicationKey(paper) {

    if (paper.pmid) {

      return (
        `pmid:${String(
          paper.pmid
        ).toLowerCase()}`
      );

    }


    if (paper.doi) {

      return (
        `doi:${String(paper.doi)
          .replace(
            /^https?:\/\/doi\.org\//i,
            ""
          )
          .toLowerCase()}`
      );

    }


    // Prefer source-native record identifiers when DOI / PMID are absent.
    // A title-only key can incorrectly collapse a preprint and a published
    // article with identical titles, so the final fallback is deliberately
    // conservative and source-aware.
    if (paper.id) {
      return `record:${String(paper.id).toLowerCase()}`;
    }

    const normalizedTitle = String(paper.title || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .trim();

    const year = String(
      paper.publication_date ||
      paper.published ||
      paper.publicationDate ||
      ""
    ).slice(0, 4);

    const source = String(paper.source_name || "unknown").toLowerCase();

    return `title:${normalizedTitle}|year:${year}|source:${source}`;

  }


  function getPaperSourceNames(paper) {
    if (!paper) return [];
    const supplied = Array.isArray(paper.source_names)
      ? paper.source_names
      : (typeof paper.source_names === "string" ? [paper.source_names] : []);
    const names = supplied.concat(paper.source_name || [])
      .map(value => String(value || "").trim())
      .filter(Boolean);
    return Array.from(new Map(names.map(name => [name.toLowerCase(), name])).values());
  }


  // ==========================================
  // MERGE PAPER RECORDS
  // ==========================================

  function mergePaperRecords(
    first,
    second
  ) {

    const merged = {
      ...second,
      ...first
    };

    merged.source_names = Array.from(new Map(
      getPaperSourceNames(first)
        .concat(getPaperSourceNames(second))
        .map(name => [name.toLowerCase(), name])
    ).values());

    const citationCandidates = [first, second].filter(paper =>
      paper &&
      paper.cited_by_count !== null &&
      paper.cited_by_count !== undefined &&
      paper.cited_by_count !== "" &&
      Number.isFinite(Number(paper.cited_by_count)) &&
      Number(paper.cited_by_count) >= 0
    );
    if (citationCandidates.length) {
      const bestCitationRecord = citationCandidates.reduce((best, current) =>
        Number(current.cited_by_count) > Number(best.cited_by_count) ? current : best
      );
      merged.cited_by_count = Math.floor(Number(bestCitationRecord.cited_by_count));
      merged.citation_count_source =
        bestCitationRecord.citation_count_source ||
        bestCitationRecord.source_name ||
        "Source index";
    } else {
      delete merged.cited_by_count;
      delete merged.citation_count_source;
    }


    if (
      !first.abstract_text &&
      second.abstract_text
    ) {

      merged.abstract_text =
        second.abstract_text;

      merged.abstract_status =
        second.abstract_status || "retrieved";

    }


    if (
      !first.pmid &&
      second.pmid
    ) {

      merged.pmid =
        second.pmid;

    }


    if (
      !first.doi &&
      second.doi
    ) {

      merged.doi =
        second.doi;

    }

    merged.published_online_date =
      first.published_online_date ||
      second.published_online_date ||
      "";

    merged.published_print_date =
      first.published_print_date ||
      second.published_print_date ||
      "";

    merged.publication_date =
      merged.published_online_date ||
      first.publication_date ||
      second.publication_date ||
      merged.published_print_date ||
      "";


    if (
      !first.journal_name &&
      second.journal_name
    ) {

      merged.journal_name =
        second.journal_name;

    }


    if (
      !first.authorship &&
      second.authorship
    ) {

      merged.authorship =
        second.authorship;

    }


    if (
      !first.primary_location ||
      !first.primary_location.landing_page_url
    ) {

      merged.primary_location =
        second.primary_location;

    }


    return merged;

  }


  // ==========================================
  // KEYWORD TERM MATCH (single keyword vs its
  // own selected fields)
  // ==========================================

  // ==========================================
  // WHOLE-WORD / WHOLE-PHRASE KEYWORD MATCH
  // ==========================================
  //
  // Prevents substring false-positives such as a
  // keyword "old" matching inside "holds", "bold",
  // "fold", or "older". Multi-word keywords (e.g.
  // "oxidative stress") are matched as a phrase —
  // boundaries are enforced only at the start and
  // end of the whole phrase, so internal whitespace
  // still matches normally.

  function keywordMatchesText(
    text,
    keyword
  ) {

    const term =
      String(keyword || "")
        .trim();


    if (!term) {

      return false;

    }


    const haystack =
      String(text || "");


    const escapedTerm =
      term.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );


    // Collapse any run of whitespace in the term so
    // "oxidative   stress" still matches normally-
    // spaced text.

    const pattern =
      escapedTerm.replace(
        /\s+/g,
        "\\s+"
      );


    let regex;

    try {

      regex =
        new RegExp(
          "\\b" + pattern + "\\b",
          "i"
        );

    } catch (error) {

      // Fall back to substring matching if the term
      // somehow produces an invalid pattern.

      return haystack
        .toLowerCase()
        .includes(
          term.toLowerCase()
        );

    }


    return regex.test(haystack);

  }


  function keywordTermMatches(
    item,
    fieldTextsMap,
    allText
  ) {

    const fields =
      Array.isArray(item?.fields)
        ? item.fields
        : [];


    const fieldTexts = [];


    if (fields.includes("title")) {

      fieldTexts.push(
        fieldTextsMap.title
      );

    }


    if (fields.includes("abstract")) {

      fieldTexts.push(
        fieldTextsMap.abstract
      );

    }


    if (fields.includes("authors")) {

      fieldTexts.push(
        fieldTextsMap.authors
      );

    }


    if (fields.includes("journal")) {

      fieldTexts.push(
        fieldTextsMap.journal
      );

    }


    if (fields.includes("concepts")) {

      fieldTexts.push(
        fieldTextsMap.concepts
      );

    }


    /*
     * If this particular keyword has no fields
     * selected, search across every field (same
     * fallback behavior as before groups existed).
     */

    const searchableText =
      fieldTexts.length > 0
        ? fieldTexts
            .join(" ")
            .toLowerCase()
        : allText;


    return keywordMatchesText(
      searchableText,
      item?.keyword
    );

  }


  // ==========================================
  // KEYWORD GROUP MATCH
  // (ANY = OR between its keywords,
  //  ALL = AND between its keywords)
  // ==========================================

  function keywordGroupMatches(
    group,
    fieldTextsMap,
    allText
  ) {

    const items =
      Array.isArray(group?.keywords)
        ? group.keywords
        : [];


    if (!items.length) {

      // An empty group imposes no constraint.

      return true;

    }


    const itemMatches =
      items.map(
        item =>
          keywordTermMatches(
            item,
            fieldTextsMap,
            allText
          )
      );


    return group?.mode === "all"
      ? itemMatches.every(Boolean)
      : itemMatches.some(Boolean);

  }


  // ==========================================
// ADVANCED FILTERS
// ==========================================

function matchesAdvancedCriteria(
  paper,
  criteria
) {

  const safeCriteria =
    criteria || {};


  const title =
    String(
      paper.title || ""
    );


  const abstract =
    getAbstract(paper);


  const authors =
    getAuthors(paper);


  const journal =
    getJournal(paper);


  const concepts =
    getConcepts(paper);


  const allText = [

    title,
    abstract,
    authors,
    journal,
    concepts

  ]
    .join(" ")
    .toLowerCase();


  const fieldTextsMap = {

    title:
      title.toLowerCase(),

    abstract:
      abstract.toLowerCase(),

    authors:
      authors.toLowerCase(),

    journal:
      journal.toLowerCase(),

    concepts:
      concepts.toLowerCase()

  };


  // ========================================
  // EXCLUDED KEYWORDS
  // ========================================

  const excluded =
    Array.isArray(
      safeCriteria.excluded
    )
      ? safeCriteria.excluded
      : [];


  for (const keyword of excluded) {

    const term =
      String(keyword || "")
        .trim()
        .toLowerCase();


    if (!term) {

      continue;

    }


    if (keywordMatchesText(allText, term)) {

      return false;

    }

  }


  // ========================================
  // REQUIRED KEYWORDS — GROUPS (AND / OR)
  // ========================================

  /*
   * keywordGroups is the current data model:
   *
   *   [
   *     { keywords: [{keyword, fields}, ...], mode: "any" | "all" },
   *     { keywords: [{keyword, fields}, ...], mode: "any" | "all" },
   *     ...
   *   ]
   *
   * Groups are always combined with AND. Inside a
   * group, "any" means OR between its keywords and
   * "all" means AND between its keywords. Each
   * keyword keeps its own field selection.
   */

  const keywordGroups =
    Array.isArray(
      safeCriteria.keywordGroups
    )
      ? safeCriteria.keywordGroups
      : [];


  if (keywordGroups.length > 0) {

    const allGroupsMatch =
      keywordGroups.every(
        group =>
          keywordGroupMatches(
            group,
            fieldTextsMap,
            allText
          )
      );


    if (!allGroupsMatch) {

      return false;

    }

  }


  // ========================================
  // REQUIRED KEYWORDS — LEGACY FORMATS
  // ========================================

  /*
   * Kept so tracking profiles saved before the
   * keyword-group feature existed keep matching
   * exactly the way they used to.
   */

  else if (
    Array.isArray(safeCriteria.keywordData) &&
    safeCriteria.keywordData.length > 0
  ) {

    const keywordData =
      safeCriteria.keywordData
        .filter(
          item =>
            item &&
            String(
              item.keyword || ""
            ).trim()
        )
        .map(
          item => ({

            keyword:
              String(
                item.keyword
              )
                .trim()
                .toLowerCase(),

            fields:
              Array.isArray(item.fields)
                ? item.fields
                : []

          })
        );


    const keywordMode =
      safeCriteria.keywordMode === "any"
        ? "any"
        : "all";


    const keywordMatches =
      keywordData.map(
        item =>
          keywordTermMatches(
            item,
            fieldTextsMap,
            allText
          )
      );


    if (keywordMode === "any") {

      if (
        !keywordMatches.some(Boolean)
      ) {

        return false;

      }

    } else {

      if (
        !keywordMatches.every(Boolean)
      ) {

        return false;

      }

    }

  }


  // ========================================
  // REQUIRED KEYWORDS — FLAT LEGACY FALLBACK
  // ========================================

  else {

    const keywords =
      Array.isArray(
        safeCriteria.keywords
      )
        ? safeCriteria.keywords
            .map(
              keyword =>
                String(keyword || "")
                  .trim()
                  .toLowerCase()
            )
            .filter(Boolean)
        : [];


    const selectedFields =
      Array.isArray(
        safeCriteria.keywordFields
      )
        ? safeCriteria.keywordFields
        : [];


    let searchableText =
      allText;


    if (selectedFields.length > 0) {

      const fieldTexts = [];


      if (
        selectedFields.includes("title")
      ) {

        fieldTexts.push(title);

      }


      if (
        selectedFields.includes("abstract")
      ) {

        fieldTexts.push(abstract);

      }


      if (
        selectedFields.includes("authors")
      ) {

        fieldTexts.push(authors);

      }


      if (
        selectedFields.includes("journal")
      ) {

        fieldTexts.push(journal);

      }


      if (
        selectedFields.includes("concepts")
      ) {

        fieldTexts.push(concepts);

      }


      searchableText =
        fieldTexts
          .join(" ")
          .toLowerCase();

    }


    if (keywords.length > 0) {

      const keywordMode =
        safeCriteria.keywordMode === "any"
          ? "any"
          : "all";


      if (keywordMode === "any") {

        const anyMatch =
          keywords.some(
            keyword =>
              keywordMatchesText(
                searchableText,
                keyword
              )
          );


        if (!anyMatch) {

          return false;

        }

      }

      else {

        const allMatch =
          keywords.every(
            keyword =>
              keywordMatchesText(
                searchableText,
                keyword
              )
          );


        if (!allMatch) {

          return false;

        }

      }

    }

  }


  // ========================================
  // AUTHOR
  // ========================================

  const authorFilter =
    String(
      safeCriteria.author || ""
    )
      .trim()
      .toLowerCase();


  if (
    authorFilter &&
    !authors
      .toLowerCase()
      .includes(authorFilter)
  ) {

    return false;

  }


  // ========================================
  // JOURNAL
  // ========================================

  const journalFilter =
    String(
      safeCriteria.journal || ""
    )
      .trim()
      .toLowerCase();


  if (
    journalFilter &&
    !journal
      .toLowerCase()
      .includes(journalFilter)
  ) {

    return false;

  }


  // ========================================
  // RESEARCH FIELD
  // ========================================

  const fieldFilter =
    String(
      safeCriteria.field || ""
    )
      .trim()
      .toLowerCase();


  if (
    fieldFilter &&
    !allText.includes(fieldFilter)
  ) {

    return false;

  }


  // ========================================
  // DATE RANGE
  // ========================================

  const dateRange =
    String(
      safeCriteria.dateRange || "all"
    );


  if (dateRange !== "all") {

    const days =
      Number(dateRange);


    if (
      Number.isFinite(days) &&
      days > 0
    ) {

      const publicationDate =
        new Date(
          paper.published_online_date ||
          paper.publication_date ||
          paper.published ||
          paper.publicationDate ||
          paper.date ||
          ""
        );


      if (
        !Number.isNaN(
          publicationDate.getTime()
        )
      ) {

        const cutoff =
          new Date();


        cutoff.setDate(
          cutoff.getDate() - days
        );


        if (
          publicationDate < cutoff
        ) {

          return false;

        }

      }

    }

  }


  // ========================================
  // DOCUMENT TYPE
  // ========================================

  const documentType =
    String(
      safeCriteria.documentType || ""
    )
      .trim()
      .toLowerCase();


  if (documentType) {

    const paperType =
      String(
        paper.type ||
        paper.documentType ||
        paper.publicationType ||
        ""
      )
        .toLowerCase();


    if (
      !paperType.includes(
        documentType
      )
    ) {

      return false;

    }

  }


  return true;

}

  


  // ==========================================
  // ABSTRACT
  // ==========================================

  function getAbstract(paper) {

    if (
      typeof paper.abstract_text === "string" &&
      paper.abstract_text.trim()
    ) {

      return paper.abstract_text;

    }


    if (
      typeof paper.abstract === "string"
    ) {

      return paper.abstract;

    }


    const index =
      paper.abstract_inverted_index;


    if (!index) {

      return "";

    }


    const words = [];


    for (const word in index) {

      const positions =
        index[word];


      if (!Array.isArray(positions)) {

        continue;

      }


      for (const position of positions) {

        words[position] =
          word;

      }

    }


    return words.join(" ");

  }


  // ==========================================
  // AUTHORS
  // ==========================================

  function getAuthors(paper) {

    if (
      typeof paper.authorship === "string" &&
      paper.authorship.trim()
    ) {

      return paper.authorship;

    }


    if (
      typeof paper.authors === "string"
    ) {

      return paper.authors;

    }


    if (
      Array.isArray(paper.authors)
    ) {

      return paper.authors.join(", ");

    }


    return (
      paper.authorships ||
      []
    )
      .map(
        author =>
          author.author?.display_name ||
          ""
      )
      .filter(Boolean)
      .join(" ");

  }


  // ==========================================
  // JOURNAL
  // ==========================================

  function getJournal(paper) {

    return (
      paper.journal_name ||
      paper.journal ||
      paper.primary_location
        ?.source
        ?.display_name ||
      ""
    );

  }


  // ==========================================
  // CONCEPTS
  // ==========================================

  function getConcepts(paper) {

    if (
      typeof paper.concepts_text === "string"
    ) {

      return paper.concepts_text;

    }


    if (
      typeof paper.concepts === "string"
    ) {

      return paper.concepts;

    }


    return (
      paper.concepts ||
      []
    )
      .map(
        concept => {

          if (
            typeof concept === "string"
          ) {

            return concept;

          }


          return (
            concept?.display_name ||
            ""
          );

        }
      )
      .filter(Boolean)
      .join(" ");

  }


  function displayResults(
    papers,
    title
  ) {

    currentResults =
      Array.isArray(papers)
        ? papers
        : [];


    currentVisible =
      10;

    window.STrackerCurrentResults = currentResults;
    window.dispatchEvent(new CustomEvent("stracker:results", {
      detail: {
        papers: currentResults,
        title: title,
        searchMeta: window.STrackerCurrentSearch || null
      }
    }));


    results.innerHTML = `

      <div class="card">
        <div class="results-heading-row">
          <div class="results-heading-copy">
            <h2>${escapeHtml(title)}</h2>
            <p id="resultCounter" aria-live="polite"></p>
          </div>
        </div>
      </div>

      <div id="paperList"></div>

      <div
        id="loadMoreArea"
        style="
          text-align: center;
          margin: 30px 0;
        "
      ></div>

    `;


    renderCurrentResults();

  }


  // ==========================================
  // RENDER RESULTS
  // ==========================================

  function citationCountValue(paper) {
    const value = paper && paper.cited_by_count;
    return value !== null && value !== undefined && value !== "" &&
      Number.isFinite(Number(value)) && Number(value) >= 0
      ? Math.floor(Number(value))
      : null;
  }


  function normalizeCitationDoi(value) {
    let doi = String(value || "").trim().toLowerCase();
    const prefixes = ["https://doi.org/", "http://doi.org/", "https://dx.doi.org/", "http://dx.doi.org/", "doi:"];
    const prefix = prefixes.find(item => doi.startsWith(item));
    return prefix ? doi.slice(prefix.length) : doi;
  }


  function openAlexCitationBatchUrl(papers) {
    const dois = Array.from(new Set((Array.isArray(papers) ? papers : [])
      .map(paper => normalizeCitationDoi(paper && paper.doi))
      .filter(Boolean)));
    if (!dois.length) return "";
    const filter = "doi:" + dois.map(doi => "https://doi.org/" + doi).join("|");
    const params = new URLSearchParams({
      filter,
      per_page: String(dois.length),
      select: "doi,cited_by_count"
    });
    return "https://api.openalex.org/works?" + params.toString();
  }


  function iCiteCitationBatchUrl(papers) {
    const pmids = Array.from(new Set((Array.isArray(papers) ? papers : [])
      .map(paper => String(paper && paper.pmid || "").trim())
      .filter(value => value && Array.from(value).every(character => character >= "0" && character <= "9"))));
    if (!pmids.length) return "";
    const params = new URLSearchParams({
      pmids: pmids.slice(0, 200).join(","),
      legacy: "false"
    });
    return "https://icite.od.nih.gov/api/pubs?" + params.toString();
  }


  async function enrichVisibleCitationCounts(papers) {
    const candidates = (Array.isArray(papers) ? papers : [])
      .filter(paper => paper && citationCountValue(paper) === null && !paper._citationCountChecked);
    if (!candidates.length) return;
    candidates.forEach(paper => { paper._citationCountChecked = true; });

    const openAlexUrl = openAlexCitationBatchUrl(candidates);
    const iCiteUrl = iCiteCitationBatchUrl(candidates);
    const requests = [];
    if (openAlexUrl) requests.push({
      provider: "OpenAlex",
      run: () => fetchJson(openAlexUrl)
    });
    if (iCiteUrl) requests.push({
      provider: "NIH iCite",
      run: () => fetchJson(iCiteUrl)
    });
    if (!requests.length) return;

    const responses = await Promise.allSettled(requests.map(request => request.run()));
    const counts = new Map();

    responses.forEach((response, index) => {
      const request = requests[index];
      if (response.status !== "fulfilled") {
        candidates.forEach(paper => { paper._citationCountChecked = false; });
        return;
      }
      const payload = response.value;
      const rows = request.provider === "OpenAlex"
        ? (Array.isArray(payload && payload.results) ? payload.results : [])
        : (Array.isArray(payload) ? payload : (Array.isArray(payload && payload.results) ? payload.results : []));
      rows.forEach(row => {
        const doi = normalizeCitationDoi(row && row.doi);
        const pmid = String(row && (row.pmid || row._id) || "").trim();
        const rawCount = request.provider === "OpenAlex" ? row.cited_by_count : row.citedByPmidCount;
        if (rawCount === null || rawCount === undefined || rawCount === "" ||
            !Number.isFinite(Number(rawCount)) || Number(rawCount) < 0) return;
        const count = Math.floor(Number(rawCount));
        const key = request.provider === "OpenAlex" ? "doi:" + doi : "pmid:" + pmid;
        if (key.endsWith(":")) return;
        const previous = counts.get(key);
        if (!previous || count > previous.count) counts.set(key, {count, source:request.provider});
      });
    });

    let changed = false;
    candidates.forEach(paper => {
      const doi = normalizeCitationDoi(paper.doi);
      const pmid = String(paper.pmid || "").trim();
      const found = (doi && counts.get("doi:" + doi)) || (pmid && counts.get("pmid:" + pmid));
      if (!found) return;
      const existing = citationCountValue(paper);
      if (existing === null || found.count > existing) {
        paper.cited_by_count = found.count;
        paper.citation_count_source = found.source;
        changed = true;
      }
    });

    if (!changed) return;
    candidates.forEach(paper => {
      const index = currentResults.indexOf(paper);
      if (index < 0) return;
      const card = document.querySelector('.paper[data-paper-index="' + index + '"]');
      const topline = card && card.querySelector(".paper-topline");
      if (topline) topline.innerHTML = getPaperToplineMarkup(paper);
    });
  }


  function renderCurrentResults() {

    const list =
      document.getElementById(
        "paperList"
      );


    const loadMoreArea =
      document.getElementById(
        "loadMoreArea"
      );


    const counter =
      document.getElementById(
        "resultCounter"
      );


    if (!list) {

      return;

    }


    list.innerHTML = "";


    const visible =
      currentResults.slice(
        0,
        currentVisible
      );


    visible.forEach(
      paper => {

        list.appendChild(
          createPaperCard(paper)
        );

      }
    );

    // Enrich only the cards currently on screen, using batched DOI/PMID lookups.
    enrichVisibleCitationCounts(visible);


    if (counter) {

      const remaining = Math.max(0, currentResults.length - visible.length);
      counter.textContent = remaining
        ? `Showing ${visible.length} of ${currentResults.length} returned results · ${remaining} remaining`
        : `All ${currentResults.length} returned results are displayed`;

    }


    if (loadMoreArea) {

      loadMoreArea.innerHTML = "";

    }


    if (
      currentVisible <
      currentResults.length
    ) {

      const button =
        document.createElement(
          "button"
        );


      const remaining = currentResults.length - currentVisible;
      const nextCount = Math.min(10, remaining);
      button.className = "load-more-button";
      button.textContent = "Show next " + nextCount + " results (" + remaining + " remaining)";


      button.addEventListener(
        "click",
        () => {

          currentVisible += 10;

          renderCurrentResults();

        }
      );


      if (loadMoreArea) {

        loadMoreArea.appendChild(
          button
        );

      }

    }

  }


  // ==========================================
  // UPDATE TRACKER COUNTER
  // ==========================================

  function updateTrackerCounter(
    newCount,
    totalCount
  ) {

    const counter =
      document.getElementById(
        "resultCounter"
      );


    if (!counter) {

      return;

    }


    counter.innerHTML = `

      Showing
      ${Math.min(
        currentVisible,
        totalCount
      )}
      of
      ${totalCount}
      returned results

      &nbsp;•&nbsp;

      ${ICONS.bell}
      <strong>
        ${newCount}
      </strong>
      new papers

    `;

  }


  function formatPublicationDate(value) {
    const raw = String(value || "").trim();
    if (!raw) return "";

    const match = raw.match(/^(\d{4})(?:-?(\d{2})(?:-?(\d{2}))?)?/);
    if (!match) return raw;

    const year = match[1];
    const month = match[2] ? Number(match[2]) : 0;
    const day = match[3] ? Number(match[3]) : 0;
    const monthNames = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"
    ];

    if (!month) return year;
    if (month < 1 || month > 12) return raw;
    if (!day) return monthNames[month - 1] + " " + year;
    if (day < 1 || day > 31) return raw;
    return day + " " + monthNames[month - 1] + " " + year;
  }


  function isFuturePublicationDate(value, today = new Date()) {
    const raw = String(value || "").trim();
    const match = raw.match(/^(\d{4})(?:-?(\d{2})(?:-?(\d{2}))?)?$/);
    if (!match) return false;

    const year = Number(match[1]);
    const month = match[2] ? Number(match[2]) : 1;
    const day = match[3] ? Number(match[3]) : 1;
    if (month < 1 || month > 12 || day < 1 || day > 31) return false;

    const issueDate = new Date(year, month - 1, day);
    const todayDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    return issueDate > todayDate;
  }


  function getPublicationDateEntries(paper, today = new Date()) {
    const explicitOnlineDate = paper?.published_online_date || "";
    const printDate = paper?.published_print_date || "";
    const fallbackDate = paper?.publication_date ||
      paper?.published ||
      paper?.publicationDate ||
      paper?.date ||
      "";

    const showPrintDate = Boolean(
      printDate && isFuturePublicationDate(printDate, today)
    );

    let onlineDate = explicitOnlineDate || fallbackDate;
    if (
      showPrintDate &&
      !explicitOnlineDate &&
      onlineDate &&
      String(onlineDate).trim() === String(printDate).trim()
    ) {
      onlineDate = "";
    }

    return [
      ...(onlineDate
        ? [{label: showPrintDate ? "Online" : "", date: onlineDate}]
        : []),
      ...(showPrintDate && printDate
        ? [{label: "Print issue", date: printDate}]
        : [])
    ];
  }


  function getPublicationDatesText(paper) {
    return getPublicationDateEntries(paper).map(entry => {
      const date = formatPublicationDate(entry.date);
      if (!date) return "";
      return entry.label ? entry.label + ": " + date : date;
    }).filter(Boolean).join(" · ");
  }


  function getPublicationDateMarkup(paper) {
    const rows = getPublicationDateEntries(paper).map(entry => {
      const date = formatPublicationDate(entry.date);
      if (!date) return "";

      const label = entry.label
        ? '<strong>' + escapeHtml(entry.label) + '</strong>'
        : "";
      const futureClass = entry.label === "Print issue"
        ? " paper-date-chip-future"
        : "";

      return '<span class="paper-date-entry">' + label +
        '<span class="paper-date-chip' + futureClass + '">' +
        escapeHtml(date) + '</span></span>';
    }).filter(Boolean);

    return rows.length
      ? '<div class="paper-publication-dates">' + rows.join("") + '</div>'
      : "";
  }


  function getCitationCountMarkup(paper) {
    const rawCount = paper && paper.cited_by_count;
    if (rawCount === null || rawCount === undefined || rawCount === "") return "";
    const count = Number(rawCount);
    if (!Number.isFinite(count) || count < 0) return "";
    const label = new Intl.NumberFormat().format(Math.floor(count)) + " citations";
    const source = paper.citation_count_source || paper.source_name || "source index";
    return '<span class="paper-citation-count" title="' +
      escapeAttribute("Citation count reported by " + source) +
      '" aria-label="' + escapeAttribute(label + " (" + source + ")") + '">' +
      '<span>' + escapeHtml(label) + '</span><small class="paper-citation-source">via ' + escapeHtml(source) + '</small></span>';
  }


  function getTrackerSeenMarkup(paper) {
    if (paper?.isNewToTracker === true) {
      return '<span class="badge badge-new paper-tracker-status">New</span>';
    }

    if (paper?.isPreviouslySeenByTracker === true) {
      return '<span class="badge badge-seen paper-tracker-status">Seen before</span>';
    }

    if (paper?.isTrackerBaseline === true) {
      return '<span class="badge badge-tracker-neutral paper-tracker-status">Baseline</span>';
    }

    if (paper?.isBeforeTracking === true) {
      return '<span class="badge badge-tracker-neutral paper-tracker-status">Before tracking</span>';
    }

    if (paper?.isTrackerDateUnknown === true) {
      return '<span class="badge badge-tracker-neutral paper-tracker-status">Date unknown</span>';
    }

    if (paper?.isTrackerDateImprecise === true) {
      return '<span class="badge badge-tracker-neutral paper-tracker-status">Date imprecise</span>';
    }

    if (paper?.isTrackerFutureDate === true) {
      return '<span class="badge badge-tracker-neutral paper-tracker-status">Future date</span>';
    }

    return "";
  }


  function getPaperToplineMarkup(paper) {
    return '<div class="paper-topline">' +
      '<div class="paper-status-date">' +
      getTrackerSeenMarkup(paper) +
      getPublicationDateMarkup(paper) +
      '</div>' +
      getCitationCountMarkup(paper) +
      '</div>';
  }


  // PAPER CARD
  // ==========================================

  function createPaperCard(paper) {
    const card = document.createElement("article");
    card.className = "paper";
    card.dataset.paperIndex = String(currentResults.indexOf(paper));

    const title = paper.title || "Untitled record";
    const authors = getAuthors(paper);
    const journal = getJournal(paper);
    const abstractText = typeof paper.abstract_text === "string" ? paper.abstract_text : (typeof paper.abstract === "string" ? paper.abstract : "");
    const abstractPreview = abstractText.trim().replace(/\s+/g, " ");
    const doi = String(paper.doi || "").trim().replace(/^(https?:\/\/)?(dx\.)?doi\.org\//i, "").replace(/^doi:\s*/i, "");
    const pmid = String(paper.pmid || paper.externalIds?.PubMed || "").trim();
    const sourceNames = getPaperSourceNames(paper);
    const sourceLabel = (sourceNames.length ? sourceNames : [paper.primary_location?.source?.display_name || "Source not supplied"]).slice(0, 4).join(", ");
    const directPublicationUrl = [paper.primary_location?.landing_page_url,paper.url].find(value => typeof value === "string" && /^https?:\/\//i.test(value.trim())) || "";
    const publicationUrl = directPublicationUrl || (doi ? "https://doi.org/" + encodeURI(doi) : "");
    const identifiers = [];
    if (doi) identifiers.push('<span><strong>DOI</strong> <a href="https://doi.org/' + escapeAttribute(encodeURIComponent(doi)) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(doi) + '</a></span>');
    if (pmid) identifiers.push('<span><strong>PMID</strong> <a href="https://pubmed.ncbi.nlm.nih.gov/' + escapeAttribute(encodeURIComponent(pmid)) + '/" target="_blank" rel="noopener noreferrer">' + escapeHtml(pmid) + '</a></span>');
    identifiers.push('<span class="paper-source-meta"><strong>Source</strong> ' + escapeHtml(sourceLabel) + '</span>');

    card.innerHTML = `
      ${getPaperToplineMarkup(paper)}
      <h2>${escapeHtml(title)}</h2>
      <div class="paper-record-meta">
        <p><strong>Authors</strong><span>${escapeHtml(authors || "Author information not supplied by the source.")}</span></p>
        <p><strong>Journal / venue</strong><span>${escapeHtml(journal || "Journal or venue not supplied by the source.")}</span></p>
      </div>
      ${abstractPreview ? '<p class="paper-abstract-preview">' + escapeHtml(abstractPreview) + '</p>' : ""}
      <div class="paper-identifiers paper-card-identifiers">${identifiers.join('<span class="paper-identifier-separator" aria-hidden="true">·</span>')}</div>
      ${publicationUrl ? '<a class="paper-link" href="' + escapeAttribute(publicationUrl) + '" target="_blank" rel="noopener noreferrer">View publication ' + ICONS.external + '</a>' : '<span class="paper-link paper-link-unavailable">Publication link unavailable</span>'}
    `;
    return card;
  }

  // ==========================================
  // CREATE OR UPDATE TRACKER
  // ==========================================

  function createOrUpdateTracker(
    criteria,
    papers
  ) {

    let trackers =
      getAdvancedTrackers();


    const normalizedCriteria =
      cloneCriteria(criteria);


    const profileKey =
      createTrackerProfileKey(
        normalizedCriteria
      );


    const matchingIndexes = [];


    trackers.forEach(
      (tracker, index) => {

        if (
          getTrackerProfileKey(tracker) ===
          profileKey
        ) {

          matchingIndexes.push(index);

        }

      }
    );


    if (!matchingIndexes.length) {
      const baselinePapers = Array.isArray(papers) ? papers : [];
      const seenIds = [];
      const seenAliases = [];

      baselinePapers.forEach(paper => {
        const id = getStablePaperId(paper);
        if (id) seenIds.push(id);
        getStablePaperIdAliases(paper).forEach(alias => seenAliases.push(alias));
      });

      const baselineDate = getToday();
      const baselineAt = new Date().toISOString();
      const tracker = {
        id: createStableTrackerId(profileKey),
        profileKey,
        criteria: normalizedCriteria,
        createdAt: baselineDate,
        lastChecked: baselineDate,
        lastCheckedAt: baselineAt,
        seenPaperIds: Array.from(new Set(seenIds)),
        seenPaperAliases: Array.from(new Set(seenAliases)),
        lastCheckNewPapers: 0,
        totalNewPapers: 0
      };

      // The first search is the reference snapshot, not a batch of new papers.
      // Only publications dated after this checkpoint can be announced later.
      trackers.push(tracker);
      saveAdvancedTrackers(trackers);

      return {
        tracker,
        newPapers: [],
        previouslySeenPapers: [],
        beforeTrackingPapers: [],
        undatedPapers: [],
        imprecisePapers: [],
        futurePapers: [],
        baselinePapers,
        isNewTracker: true,
        baselinePaperCount: baselinePapers.length
      };
    }

    const primaryIndex =
      matchingIndexes[0];


    const tracker =
      normalizeTracker(
        trackers[primaryIndex],
        normalizedCriteria,
        profileKey
      );


    if (matchingIndexes.length > 1) {

      const allSeenIds = new Set(
        tracker.seenPaperIds
      );
      const allSeenAliases = new Set(
        Array.isArray(tracker.seenPaperAliases) ? tracker.seenPaperAliases : []
      );


      let totalNew =
        Number(
          tracker.totalNewPapers || 0
        );


      let lastNew =
        Number(
          tracker.lastCheckNewPapers || 0
        );


      for (
        let i = 1;
        i < matchingIndexes.length;
        i++
      ) {

        const duplicate =
          normalizeTracker(
            trackers[
              matchingIndexes[i]
            ],
            normalizedCriteria,
            profileKey
          );


        duplicate.seenPaperIds
          .forEach(
            id =>
              allSeenIds.add(id)
          );

        (duplicate.seenPaperAliases || []).forEach(
          alias => allSeenAliases.add(alias)
        );


        totalNew =
          Math.max(
            totalNew,
            Number(
              duplicate.totalNewPapers || 0
            )
          );


        lastNew =
          Math.max(
            lastNew,
            Number(
              duplicate.lastCheckNewPapers || 0
            )
          );

      }


      tracker.seenPaperIds =
        Array.from(allSeenIds);

      tracker.seenPaperAliases =
        Array.from(allSeenAliases);


      tracker.totalNewPapers =
        totalNew;


      tracker.lastCheckNewPapers =
        lastNew;


      trackers =
        trackers.filter(
          (item, index) =>
            !matchingIndexes
              .slice(1)
              .includes(index)
        );


      const newPrimaryIndex =
        trackers.findIndex(
          item =>
            String(item.id) ===
            String(tracker.id)
        );


      if (newPrimaryIndex !== -1) {

        trackers[newPrimaryIndex] =
          tracker;

      }

    }


    const actualIndex =
      trackers.findIndex(
        item =>
          String(item.id) ===
          String(tracker.id)
      );


    const check =
      updateTrackerAfterCheck(
        tracker,
        papers
      );


    if (actualIndex !== -1) {

      trackers[actualIndex] =
        tracker;

    } else {

      trackers.push(tracker);

    }


    saveAdvancedTrackers(
      trackers
    );


    return {

      tracker,

      newPapers:
        check.newPapers,

      previouslySeenPapers:
        check.previouslySeenPapers,

      isNewTracker: false

    };

  }


  // ==========================================
  // NORMALIZE TRACKER
  // ==========================================

  function normalizeTracker(
    tracker,
    criteria,
    profileKey
  ) {

    const safeTracker =
      tracker || {};


    const seen =
      Array.isArray(
        safeTracker.seenPaperIds
      )
        ? safeTracker.seenPaperIds
            .filter(Boolean)
        : [];


    return {

      ...safeTracker,

      id:
        safeTracker.id ||
        createStableTrackerId(
          profileKey
        ),

      profileKey,

      criteria:
        cloneCriteria(criteria),

      createdAt:
        safeTracker.createdAt ||
        getToday(),

      lastChecked:
        safeTracker.lastChecked ||
        "",

      lastCheckedAt:
        safeTracker.lastCheckedAt ||
        "",

      seenPaperIds:
        Array.from(
          new Set(seen)
        ),

      seenPaperAliases:
        Array.from(
          new Set(
            Array.isArray(safeTracker.seenPaperAliases)
              ? safeTracker.seenPaperAliases.filter(Boolean)
              : []
          )
        ),

      lastCheckNewPapers:
        Number(
          safeTracker.lastCheckNewPapers || 0
        ),

      totalNewPapers:
        Number(
          safeTracker.totalNewPapers || 0
        )

    };

  }


  // ==========================================
  // LEGACY FUNCTION
  // ==========================================

  function createAdvancedTracker(
    criteria,
    papers
  ) {

    return createOrUpdateTracker(
      criteria,
      papers
    ).tracker;

  }


  // ==========================================
  // UPDATE EXISTING TRACKER AFTER CHECK
  // ==========================================

  function updateTrackerAfterCheck(
    tracker,
    papers
  ) {

    if (!tracker) {
      return {
        newPapers: [],
        previouslySeenPapers: [],
        beforeTrackingPapers: [],
        undatedPapers: [],
        imprecisePapers: [],
        futurePapers: [],
        allPapers: [],
        checkpointDate: ""
      };
    }

    const oldSeen = new Set([
      ...(Array.isArray(tracker.seenPaperIds) ? tracker.seenPaperIds : []),
      ...(Array.isArray(tracker.seenPaperAliases) ? tracker.seenPaperAliases : [])
    ]);

    // Profiles created before baseline capture may have an empty history.
    // Their creation date is the safest available starting point.
    const checkpointDate = String(
      tracker.lastChecked ||
      tracker.createdAt ||
      getToday()
    ).slice(0, 10);

    const newPapers = [];
    const previouslySeenPapers = [];
    const beforeTrackingPapers = [];
    const undatedPapers = [];
    const imprecisePapers = [];
    const futurePapers = [];
    const allPapers = Array.isArray(papers) ? papers : [];
    const currentIds = [];
    const currentAliases = [];

    allPapers.forEach(paper => {
      const id = getStablePaperId(paper);
      const aliases = getStablePaperIdAliases(paper);

      if (!id && !aliases.length) return;

      if (id) currentIds.push(id);
      aliases.forEach(alias => currentAliases.push(alias));

      const wasSeen = aliases.some(alias => oldSeen.has(alias));
      if (wasSeen) {
        previouslySeenPapers.push(paper);
        return;
      }

      const publicationStatus = getTrackerPublicationStatus(
        paper,
        checkpointDate
      );

      if (publicationStatus === "new") {
        newPapers.push(paper);
      } else if (publicationStatus === "future") {
        futurePapers.push(paper);
      } else if (publicationStatus === "undated") {
        undatedPapers.push(paper);
      } else if (publicationStatus === "imprecise") {
        imprecisePapers.push(paper);
      } else {
        beforeTrackingPapers.push(paper);
      }
    });

    // Store every matched identity, including old/undated papers, so that
    // delayed indexing cannot repeatedly resurface them as apparent novelties.
    tracker.seenPaperIds = Array.from(new Set([
      ...(Array.isArray(tracker.seenPaperIds) ? tracker.seenPaperIds : []),
      ...currentIds
    ]));

    tracker.seenPaperAliases = Array.from(new Set([
      ...(Array.isArray(tracker.seenPaperAliases) ? tracker.seenPaperAliases : []),
      ...currentAliases
    ]));

    tracker.lastChecked = getToday();
    tracker.lastCheckedAt = new Date().toISOString();
    tracker.lastCheckNewPapers = newPapers.length;
    tracker.totalNewPapers =
      Number(tracker.totalNewPapers || 0) + newPapers.length;

    window.dispatchEvent(new CustomEvent("stracker:tracker-check", {
      detail: {
        newCount: newPapers.length,
        totalCount: allPapers.length,
        trackerLabel: getTrackerShortLabel(tracker),
        checkedAt: tracker.lastChecked,
        checkpointDate
      }
    }));

    return {
      newPapers,
      previouslySeenPapers,
      beforeTrackingPapers,
      undatedPapers,
      imprecisePapers,
      futurePapers,
      allPapers,
      checkpointDate
    };
  }


  // REMOVE TRACKER STATE FROM PREVIEWS
  // ==========================================

  function clearTrackerPaperStatus(papers) {
    return (Array.isArray(papers) ? papers : []).map(paper => {
      const cleanPaper = { ...paper };
      delete cleanPaper.isNewToTracker;
      delete cleanPaper.isPreviouslySeenByTracker;
      return cleanPaper;
    });
  }


  // MARK TRACKER PAPERS
  // ==========================================

  function markTrackerPapers(
    papers,
    newPapers,
    previouslySeenPapers,
    beforeTrackingPapers,
    undatedPapers,
    imprecisePapers,
    baselinePapers,
    futurePapers
  ) {
    const collectAliases = entries => {
      const aliases = new Set();
      (Array.isArray(entries) ? entries : []).forEach(paper => {
        getStablePaperIdAliases(paper).forEach(alias => aliases.add(alias));
      });
      return aliases;
    };

    const newAliases = collectAliases(newPapers);
    const seenAliases = collectAliases(previouslySeenPapers);
    const beforeAliases = collectAliases(beforeTrackingPapers);
    const undatedAliases = collectAliases(undatedPapers);
    const impreciseAliases = collectAliases(imprecisePapers);
    const baselineAliases = collectAliases(baselinePapers);
    const futureAliases = collectAliases(futurePapers);

    return (Array.isArray(papers) ? papers : []).map(paper => {
      const aliases = getStablePaperIdAliases(paper);
      const hasIdentity = aliases.length > 0;
      const matches = set => hasIdentity && aliases.some(alias => set.has(alias));
      const isNew = matches(newAliases);
      const wasSeen = matches(seenAliases);
      const isBaseline = matches(baselineAliases);
      const isBeforeTracking = matches(beforeAliases);
      const isUndated = matches(undatedAliases);
      const isImprecise = matches(impreciseAliases);
      const isFuture = matches(futureAliases);

      return {
        ...paper,
        isNewToTracker: isNew,
        isPreviouslySeenByTracker: !isNew && !isBaseline && wasSeen,
        isTrackerBaseline: !isNew && isBaseline,
        isBeforeTracking: !isNew && !wasSeen && !isBaseline && isBeforeTracking,
        isTrackerDateUnknown: !isNew && !wasSeen && !isBaseline && !isBeforeTracking && isUndated,
        isTrackerDateImprecise: !isNew && !wasSeen && !isBaseline && !isBeforeTracking && !isUndated && isImprecise,
        isTrackerFutureDate: !isNew && !wasSeen && !isBaseline && !isBeforeTracking && !isUndated && !isImprecise && isFuture
      };
    });
  }


  // STABLE PAPER ID
  // ==========================================

  function normalizeTrackerDoi(value) {
    return String(value || "")
      .trim()
      .toLowerCase()
      .replace(/^doi:\s*/i, "")
      .replace(/^https?:\/\/(?:dx\.)?doi\.org\//i, "")
      .replace(/\/+$/, "")
      .replace(/[.,;]+$/, "");
  }


  function normalizeTrackerTitle(value) {
    return String(value || "")
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, " ")
      .replace(/\s+/g, " ")
      .trim();
  }


  function getStablePaperIdAliases(paper) {
    if (!paper) return [];

    const aliases = new Set();
    const pmid = String(paper.pmid || "")
      .trim()
      .toLowerCase()
      .replace(/^pmid:\s*/i, "");
    const doi = normalizeTrackerDoi(paper.doi);
    const title = normalizeTrackerTitle(paper.title);
    const providerId = String(paper.id || "").trim().toLowerCase();

    if (pmid) aliases.add("pmid:" + pmid);
    if (doi) aliases.add("doi:" + doi);
    if (title) aliases.add("title:" + title);
    if (providerId) aliases.add("id:" + providerId);

    return Array.from(aliases);
  }


  function getStablePaperId(paper) {
    if (!paper) return "";

    const pmid = String(paper.pmid || "")
      .trim()
      .toLowerCase()
      .replace(/^pmid:\s*/i, "");
    if (pmid) return "pmid:" + pmid;

    const doi = normalizeTrackerDoi(paper.doi);
    if (doi) return "doi:" + doi;

    const providerId = String(paper.id || "").trim().toLowerCase();
    if (providerId) return "id:" + providerId;

    const title = normalizeTrackerTitle(paper.title);
    return title ? "title:" + title : "";
  }


  // TRACKER PROFILE IDENTITY
  // ==========================================

  function createTrackerProfileKey(
    criteria
  ) {

    const safeCriteria =
      criteria || {};


    const hasGroups =
      Array.isArray(
        safeCriteria.keywordGroups
      ) &&
      safeCriteria.keywordGroups.length > 0;


    /*
     * Groups are combined with AND, which is
     * commutative, so the profile key sorts
     * groups (and the keywords within each
     * group) into a canonical order. That way
     * the same set of groups always produces
     * the same key, no matter what order they
     * were added in the UI.
     */

    const normalizedGroups =
      hasGroups
        ? safeCriteria.keywordGroups
            .map(
              group => ({

                mode:
                  group?.mode === "all"
                    ? "all"
                    : "any",

                keywords:
                  Array.isArray(group?.keywords)
                    ? group.keywords
                        .map(
                          item => ({

                            keyword:
                              normalizeString(
                                item?.keyword
                              ),

                            fields:
                              normalizeStringArray(
                                item?.fields
                              )

                          })
                        )
                        .filter(
                          item =>
                            item.keyword
                        )
                        .sort(
                          (a, b) =>
                            a.keyword.localeCompare(
                              b.keyword
                            )
                        )
                    : []

              })
            )
            .filter(
              group =>
                group.keywords.length > 0
            )
            .sort(
              (a, b) =>
                JSON.stringify(a)
                  .localeCompare(
                    JSON.stringify(b)
                  )
            )
        : [];


    const normalized = {

      keywordGroups:
        normalizedGroups,


      // Legacy fields, only populated when this
      // criteria object predates keyword groups.
      // Keeping them in the key means an old
      // tracker and a brand-new group-based
      // tracker never collide.

      keywords:
        !hasGroups
          ? normalizeStringArray(
              safeCriteria.keywords
            )
          : [],

      keywordData:
        !hasGroups &&
        Array.isArray(safeCriteria.keywordData)
          ? safeCriteria.keywordData
              .map(
                item => ({

                  keyword:
                    normalizeString(
                      item?.keyword
                    ),

                  fields:
                    normalizeStringArray(
                      item?.fields
                    )

                })
              )
              .sort(
                (a, b) =>
                  a.keyword.localeCompare(
                    b.keyword
                  )
              )
          : [],

      keywordFields:
        !hasGroups
          ? normalizeStringArray(
              safeCriteria.keywordFields
            )
          : [],

      keywordMode:
        safeCriteria.keywordMode === "any"
          ? "any"
          : "all",


      excluded:
        normalizeStringArray(
          safeCriteria.excluded
        ),

      author:
        normalizeString(
          safeCriteria.author
        ),

      journal:
        normalizeString(
          safeCriteria.journal
        ),

      field:
        normalizeString(
          safeCriteria.field
        ),

      dateRange:
        String(
          safeCriteria.dateRange || "all"
        )
          .trim()
          .toLowerCase(),

      documentType:
        normalizeString(
          safeCriteria.documentType
        ),

      accuracy:
        Number(
          safeCriteria.accuracy || 0
        )

    };


    return JSON.stringify(
      normalized
    );

  }


  // ==========================================
  // STABLE TRACKER ID
  // ==========================================

  function createStableTrackerId(
    profileKey
  ) {

    let hash = 0;


    for (
      let i = 0;
      i < profileKey.length;
      i++
    ) {

      hash =
        (
          (
            hash << 5
          ) -
          hash +
          profileKey.charCodeAt(i)
        ) |
        0;

    }


    return (
      "tracker-" +
      Math.abs(hash).toString(36)
    );

  }


  // ==========================================
  // GET TRACKER PROFILE KEY
  // ==========================================

  function getTrackerProfileKey(
    tracker
  ) {

    if (
      tracker?.profileKey
    ) {

      return tracker.profileKey;

    }


    return createTrackerProfileKey(
      tracker?.criteria || {}
    );

  }


  // ==========================================
  // NORMALIZE STRING
  // ==========================================

  function normalizeString(value) {

    return String(
      value || ""
    )
      .trim()
      .toLowerCase();

  }


  // ==========================================
  // NORMALIZE STRING ARRAY
  // ==========================================

  function normalizeStringArray(
    value
  ) {

    return (
      Array.isArray(value)
        ? value
        : []
    )
      .map(
        item =>
          normalizeString(item)
      )
      .filter(Boolean)
      .sort();

  }


  // ==========================================
  // CLONE CRITERIA
  // ==========================================

  function cloneCriteria(criteria) {

    const safeCriteria =
      criteria || {};


    const hasGroups =
      Array.isArray(
        safeCriteria.keywordGroups
      ) &&
      safeCriteria.keywordGroups.length > 0;


    const clonedGroups =
      hasGroups
        ? safeCriteria.keywordGroups.map(
            group => ({

              keywords:
                Array.isArray(group?.keywords)
                  ? group.keywords.map(
                      item => ({

                        keyword:
                          String(
                            item?.keyword || ""
                          ),

                        fields:
                          Array.isArray(item?.fields)
                            ? [...item.fields]
                            : []

                      })
                    )
                  : [],

              mode:
                group?.mode === "all"
                  ? "all"
                  : "any"

            })
          )
        : [];


    // Flat keyword list, regenerated from the
    // groups when present. Used to build the
    // free-text search query and for the
    // "is anything filled in" check — grouping
    // itself is preserved separately above.

    const flatKeywords =
      hasGroups
        ? clonedGroups.flatMap(
            group =>
              group.keywords.map(
                item =>
                  item.keyword
              )
          )
        : (
            Array.isArray(safeCriteria.keywords)
              ? [...safeCriteria.keywords]
              : []
          );


    const cloned = {

      keywordGroups:
        clonedGroups,

      keywords:
        flatKeywords,

      excluded:
        Array.isArray(safeCriteria.excluded)
          ? [...safeCriteria.excluded]
          : [],

      author:
        safeCriteria.author ||
        "",

      journal:
        safeCriteria.journal ||
        "",

      field:
        safeCriteria.field ||
        "",

      dateRange:
        safeCriteria.dateRange ||
        "all",

      documentType:
        safeCriteria.documentType ||
        "",

      accuracy:
        Number(
          safeCriteria.accuracy || 0
        )

    };


    // Preserve pre-migration fields verbatim so a
    // tracker saved before keyword groups existed
    // keeps using its original ALL/ANY behavior.

    if (!hasGroups) {

      if (
        Array.isArray(safeCriteria.keywordData)
      ) {

        cloned.keywordData =
          safeCriteria.keywordData.map(
            item => ({

              keyword:
                String(
                  item?.keyword || ""
                ),

              fields:
                Array.isArray(item?.fields)
                  ? [...item.fields]
                  : []

            })
          );

      }


      if (safeCriteria.keywordMode) {

        cloned.keywordMode =
          safeCriteria.keywordMode === "any"
            ? "any"
            : "all";

      }


      if (
        Array.isArray(safeCriteria.keywordFields)
      ) {

        cloned.keywordFields =
          [...safeCriteria.keywordFields];

      }

    }


    return cloned;

  }


  // ==========================================
  // GET TRACKERS
  // ==========================================

  function getAdvancedTrackers() {

    try {

      const saved =
        localStorage.getItem(
          "stracker_advanced"
        );


      if (!saved) {

        return [];

      }


      const parsed =
        JSON.parse(saved);


      if (!Array.isArray(parsed)) {

        return [];

      }


      return parsed;

    } catch (error) {

      console.error(
        "Could not load trackers:",
        error
      );


      return [];

    }

  }


  // ==========================================
  // SAVE TRACKERS
  // ==========================================

  function saveAdvancedTrackers(
    trackers
  ) {

    try {

      localStorage.setItem(
        "stracker_advanced",
        JSON.stringify(
          Array.isArray(trackers)
            ? trackers
            : []
        )
      );


      return true;

    } catch (error) {

      console.error(
        "Could not save trackers:",
        error
      );


      return false;

    }

  }


  // ==========================================
  // GET SEEN COUNT
  // ==========================================

  function getSeenCount(tracker) {

    return Array.isArray(
      tracker?.seenPaperIds
    )
      ? tracker.seenPaperIds.length
      : 0;

  }


  // ==========================================
  // TRACKER STATUS
  // ==========================================

  function getTrackerStatus(
    tracker
  ) {

    if (!tracker) {

      return {

        label: "Unknown",

        icon: ICONS.help,

        className: "tracker-status-unknown"

      };

    }


    const lastChecked =
      tracker.lastChecked || "";


    const lastNew =
      Number(
        tracker.lastCheckNewPapers || 0
      );


    if (!lastChecked) {

      return {

        label: "Never checked",

        icon: ICONS.clock,

        className: "tracker-status-never"

      };

    }


    if (lastNew > 0) {

      return {

        label: "New papers found",

        icon: ICONS.bell,

        className: "tracker-status-new"

      };

    }


    return {

      label: "No new papers",

      icon: ICONS.check,

      className: "tracker-status-clear"

    };

  }


  // ==========================================
  // TRACKER STATUS HTML
  // ==========================================

  function getTrackerStatusHtml(
    tracker
  ) {

    const status =
      getTrackerStatus(
        tracker
      );


    return `

      <span
        class="tracker-status ${status.className}"
      >
        <span class="tracker-status-icon">
          ${status.icon}
        </span>

        <span>
          ${escapeHtml(status.label)}
        </span>
      </span>

    `;

  }


  // ==========================================
  // CRITERIA BADGE
  // ==========================================

  function createCriteriaBadge(
    text,
    className = ""
  ) {

    if (!String(text || "").trim()) {

      return "";

    }


    return `

      <span
        class="tracker-criteria-badge ${className}"
      >
        ${escapeHtml(text)}
      </span>

    `;

  }


  // ==========================================
  // TRACKER CRITERIA HTML
  // ==========================================

  function buildTrackerCriteriaHtml(
  criteria
) {

  criteria = criteria || {};

  let topic = "";

  if (
    Array.isArray(criteria.keywordGroups) &&
    criteria.keywordGroups.length
  ) {

    topic =
      criteria.keywordGroups
        .map(group => {

          const words =
            Array.isArray(group.keywords)
              ? group.keywords
                  .map(item => item.keyword)
                  .filter(Boolean)
              : [];

          if (!words.length) {
            return "";
          }

          const joiner =
            group.mode === "all"
              ? " AND "
              : " OR ";

          const text =
            words.join(joiner);

          return words.length > 1
            ? `(${text})`
            : text;

        })
        .filter(Boolean)
        .join(" AND ");

  }

  if (!topic && Array.isArray(criteria.keywords) && criteria.keywords.length) {

    topic =
      criteria.keywords
        .filter(Boolean)
        .join(", ");

  }

  if (!topic) {

    if (criteria.author) {
      topic = `Author: ${criteria.author}`;
    }

    else if (criteria.journal) {
      topic = `Journal: ${criteria.journal}`;
    }

    else if (criteria.field) {
      topic = criteria.field;
    }

  }

  if (!topic) {

    topic =
      "Custom research profile";

  }

  return `

    <div class="tracker-criteria-text tracker-topic-name">
      ${escapeHtml(topic)}
    </div>

  `;

}

  // ==========================================
  // TRACKER STATISTICS HTML
  // ==========================================

    // ==========================================
  // TRACKER STATISTICS HTML
  // ==========================================

  function buildTrackerStatisticsHtml(
    tracker
  ) {

    const papersTracked =
      getSeenCount(tracker);

    const newSinceLastCheck =
      Number(
        tracker.lastCheckNewPapers || 0
      );

    const totalNewDiscovered =
      Number(
        tracker.totalNewPapers || 0
      );

    const checkedAt = tracker.lastCheckedAt
      ? new Date(tracker.lastCheckedAt)
      : null;
    const hasValidTimestamp =
      checkedAt instanceof Date &&
      Number.isFinite(checkedAt.getTime());

    const lastChecked = hasValidTimestamp
      ? new Intl.DateTimeFormat(undefined, {
          day: "2-digit",
          month: "short",
          year: "numeric"
        }).format(checkedAt)
      : tracker.lastChecked || "Never";

    const checkedTime = hasValidTimestamp
      ? new Intl.DateTimeFormat(undefined, {
          hour: "2-digit",
          minute: "2-digit"
        }).format(checkedAt)
      : "";

    return `

      <div class="tracker-readout">

        <div class="tracker-readout-cell">
          <span class="tracker-readout-value">${papersTracked}</span>
          <span class="tracker-readout-label">Papers tracked</span>
        </div>

        <div class="tracker-readout-cell${newSinceLastCheck > 0 ? " tracker-readout-cell-active" : ""}">
          <span class="tracker-readout-value">${newSinceLastCheck}</span>
          <span class="tracker-readout-label">New since last check</span>
        </div>

        <div class="tracker-readout-cell">
          <span class="tracker-readout-value">${totalNewDiscovered}</span>
          <span class="tracker-readout-label">New papers found (total)</span>
        </div>

        <div class="tracker-readout-cell tracker-readout-cell-date">
          <span class="tracker-readout-value tracker-readout-date">${escapeHtml(lastChecked)}</span>
          <span class="tracker-readout-label">Last checked${checkedTime ? " · " + escapeHtml(checkedTime) : ""}</span>
        </div>

      </div>

    `;

  }

  // ==========================================
  // DISPLAY TRACKED TOPICS
  // ==========================================

  function displayTrackedTopics() {

  if (!trackedTopics) {
    return;
  }

  const trackers = getAdvancedTrackers();

  if (!trackers.length) {

    trackedTopics.innerHTML = `
      <div class="card tracker-empty">
        <div class="section-eyebrow">${ICONS.flask}<span>My tracked research</span></div>
        <h2>No research profiles yet</h2>
        <p>
          Build an Advanced Research Tracker above to start
          monitoring a topic — new matching papers will appear
          here every time you check it.
        </p>
      </div>
    `;

    window.dispatchEvent(new CustomEvent("stracker:trackers-updated", {
      detail: { count: 0 }
    }));

    return;
  }

  const activeCount =
    trackers.filter(
      tracker => Number(tracker.lastCheckNewPapers || 0) > 0
    ).length;

  trackedTopics.innerHTML = `

    <div class="card tracker-dashboard">

      <div class="tracker-dashboard-header">
        <div class="section-eyebrow">${ICONS.flask}<span>My tracked research</span></div>
        <h2>Research monitors</h2>
        <p class="tracker-dashboard-sub">
          ${trackers.length} profile${trackers.length === 1 ? "" : "s"} being watched
          ${activeCount > 0 ? `&nbsp;·&nbsp; <span class="tracker-dashboard-highlight">${activeCount} with new results</span>` : ""}
        </p>
      </div>

      <div class="tracker-list">

        ${trackers.map((tracker, index) => {

          const trackerId = escapeAttribute(tracker.id || "");
          const specimenNumber = String(index + 1).padStart(2, "0");

          return `

            <article
              class="tracked-topic tracker-card"
              data-tracker-id="${trackerId}"
            >

              <div class="tracker-card-header">

                <div class="tracker-card-title">
                  <span class="tracker-specimen-no">${specimenNumber}</span>
                  <div class="tracker-card-copy">
                    <h3 class="tracker-id-label">
                      ${escapeHtml(getTrackerShortLabel(tracker))}
                    </h3>
                    <p class="tracker-topic-meta">
                      ${escapeHtml(getTrackerSecondaryLabel(tracker))}
                    </p>
                  </div>
                </div>

                <div class="tracker-card-status">
                  ${getTrackerStatusHtml(tracker)}
                </div>

              </div>

              <div class="tracker-section">
                ${buildTrackerStatisticsHtml(tracker)}
              </div>

              <div class="tracker-actions">

                <button
                  type="button"
                  class="ghost-button view-tracker-button tracker-action-icon-button"
                  data-tracker-id="${trackerId}"
                  aria-label="View tracked papers"
                  title="View tracked papers"
                >
                  ${ICONS.eye}
                </button>

                <button
                  type="button"
                  class="ghost-button check-tracker-button tracker-action-icon-button"
                  data-tracker-id="${trackerId}"
                  aria-label="Check for new papers"
                  title="Check for new papers"
                >
                  ${ICONS.refresh}
                </button>

                <button
                  type="button"
                  class="ghost-button ghost-button-danger delete-tracker-button tracker-delete-icon-button"
                  data-tracker-id="${trackerId}"
                  aria-label="Delete tracked research profile"
                  title="Delete tracked research profile"
                >
                  ${ICONS.trash}
                </button>

              </div>

            </article>

          `;

        }).join("")}

      </div>

    </div>

  `;

  window.dispatchEvent(new CustomEvent("stracker:trackers-updated", {
    detail: { count: trackers.length }
  }));

  attachTrackerDashboardEvents();

}
                  

  // ==========================================
  // SHORT TRACKER LABEL
  // ==========================================

  function getTrackerShortLabel(
    tracker
  ) {

    const criteria =
      tracker?.criteria || {};


    // ----------------------------------------
    // NEW FORMAT: keyword groups
    // ----------------------------------------

    if (
      Array.isArray(criteria.keywordGroups) &&
      criteria.keywordGroups.length
    ) {

      const groupLabels =
        criteria.keywordGroups
          .map(
            group => {

              const words =
                Array.isArray(group.keywords)
                  ? group.keywords
                      .map(
                        item =>
                          item.keyword
                      )
                      .filter(Boolean)
                  : [];


              if (!words.length) {

                return "";

              }


              const joiner =
                group.mode === "all"
                  ? " AND "
                  : " OR ";


              const text =
                words.join(joiner);


              return words.length > 1
                ? `(${text})`
                : text;

            }
          )
          .filter(Boolean);


      if (groupLabels.length) {

        const combined =
          groupLabels.join(" AND ");


        return combined;

      }

    }


    // ----------------------------------------
    // LEGACY FORMAT: flat keywords
    // ----------------------------------------

    const keywords =
      Array.isArray(criteria.keywords)
        ? criteria.keywords.filter(Boolean)
        : [];


    if (keywords.length) {

      const text =
        keywords.slice(0, 3).join(", ");


      if (keywords.length > 3) {

        return (
          `${text} +${keywords.length - 3}`
        );

      }


      return text;

    }


    if (criteria.author) {

      return `Author: ${criteria.author}`;

    }


    if (criteria.journal) {

      return `Journal: ${criteria.journal}`;

    }


    if (criteria.field) {

      return `Field: ${criteria.field}`;

    }


    return "Custom research profile";

  }


  function getTrackerSecondaryLabel(tracker) {
    const criteria = tracker?.criteria || {};
    const groups = Array.isArray(criteria.keywordGroups)
      ? criteria.keywordGroups.filter(group =>
          Array.isArray(group?.keywords) &&
          group.keywords.some(item => String(item?.keyword || "").trim())
        )
      : [];

    const groupedTerms = groups.flatMap(group =>
      group.keywords
        .map(item => String(item?.keyword || "").trim())
        .filter(Boolean)
    );

    const sourceTerms = Array.isArray(criteria.keywords) && criteria.keywords.length
      ? criteria.keywords
      : groupedTerms;

    const uniqueTerms = Array.from(new Set(
      sourceTerms
        .map(term => String(term || "").trim())
        .filter(Boolean)
        .map(term => term.toLocaleLowerCase())
    ));

    const details = [];

    if (uniqueTerms.length) {
      details.push(
        `${uniqueTerms.length} search term${uniqueTerms.length === 1 ? "" : "s"}`
      );

      if (groups.length > 1) {
        details.push(`${groups.length} keyword groups`);
      }
    }

    if (criteria.author && uniqueTerms.length) {
      details.push(`Author: ${criteria.author}`);
    }

    if (criteria.journal && uniqueTerms.length) {
      details.push(`Journal: ${criteria.journal}`);
    }

    if (criteria.field && uniqueTerms.length) {
      details.push(`Field: ${criteria.field}`);
    }

    if (details.length) {
      return details.join(" · ");
    }

    if (criteria.author) return "Author-specific monitoring";
    if (criteria.journal) return "Journal monitoring";
    if (criteria.field) return "Research field monitoring";

    return "Custom research profile";
  }


  // ==========================================
  // TRACKER DASHBOARD EVENTS
  // ==========================================

  function attachTrackerDashboardEvents() {

    // ----------------------------------------
    // VIEW
    // ----------------------------------------

    document
      .querySelectorAll(
        ".view-tracker-button"
      )
      .forEach(
        button => {

          button.addEventListener(
            "click",
            async () => {

              if (trackerActionInProgress) {

                return;

              }


              const trackerId =
                button.dataset.trackerId;


              const tracker =
                findTrackerById(
                  trackerId
                );


              if (!tracker) {

                showTrackerNotFound();

                return;

              }


              await runSavedTracker(
                tracker
              );

            }
          );

        }
      );


    // ----------------------------------------
    // CHECK
    // ----------------------------------------

    document
      .querySelectorAll(
        ".check-tracker-button"
      )
      .forEach(
        button => {

          button.addEventListener(
            "click",
            async () => {

              if (trackerActionInProgress) {

                return;

              }


              const trackerId =
                button.dataset.trackerId;


              const tracker =
                findTrackerById(
                  trackerId
                );


              if (!tracker) {

                showTrackerNotFound();

                return;

              }


              await runSavedTracker(
                tracker
              );

            }
          );

        }
      );


    // ----------------------------------------
    // DELETE
    // ----------------------------------------

    document
      .querySelectorAll(
        ".delete-tracker-button"
      )
      .forEach(
        button => {

          button.addEventListener(
            "click",
            () => {

              if (trackerActionInProgress) {

                return;

              }


              const trackerId =
                button.dataset.trackerId;


              const trackers =
                getAdvancedTrackers();


              const trackerIndex =
                trackers.findIndex(
                  tracker =>
                    String(
                      tracker.id || ""
                    ) ===
                    String(
                      trackerId || ""
                    )
                );


              if (trackerIndex === -1) {

                showTrackerNotFound();

                return;

              }


              const tracker =
                trackers[
                  trackerIndex
                ];


              const label =
                getTrackerShortLabel(
                  tracker
                );


              const confirmed =
                window.confirm(
                  `Delete this tracked research profile?\n\n${label}`
                );


              if (!confirmed) {

                return;

              }


              trackers.splice(
                trackerIndex,
                1
              );


              saveAdvancedTrackers(
                trackers
              );


              displayTrackedTopics();


              showMessage(`

                <h2>
                  Tracker deleted
                </h2>

                <p>
                  The research tracking profile
                  was deleted successfully.
                </p>

              `);

            }
          );

        }
      );

  }


  // ==========================================
  // FIND TRACKER BY ID
  // ==========================================

  function findTrackerById(
    trackerId
  ) {

    if (!trackerId) {

      return null;

    }


    const trackers =
      getAdvancedTrackers();


    return (
      trackers.find(
        tracker =>
          String(
            tracker.id || ""
          ) ===
          String(
            trackerId
          )
      ) ||
      null
    );

  }


  // ==========================================
  // TRACKER NOT FOUND
  // ==========================================

  function showTrackerNotFound() {

    showMessage(`

      <h2>
        Tracker not found
      </h2>

      <p>
        This tracking profile no longer
        exists in local storage.
      </p>

      <p>
        The tracker dashboard has been refreshed.
      </p>

    `);


    displayTrackedTopics();

  }


  // ==========================================
  // VIEW / CHECK SAVED TRACKER
  // ==========================================

  async function runSavedTracker(
    tracker
  ) {

    if (!tracker) {

      return;

    }


    if (trackerActionInProgress) {

      return;

    }


    trackerActionInProgress =
      true;


    // ----------------------------------------
    // NORMALIZE SAVED CRITERIA
    // ----------------------------------------

    const safeCriteria =
      cloneCriteria(
        tracker.criteria || {}
      );


    // ----------------------------------------
    // VALIDATE
    // ----------------------------------------

    const hasCriteria =
      safeCriteria.keywords.length > 0 ||
      safeCriteria.author ||
      safeCriteria.journal ||
      safeCriteria.field;


    if (!hasCriteria) {

      trackerActionInProgress =
        false;


      showMessage(`

        <h2>
          Invalid tracking profile
        </h2>

        <p>
          This saved tracking profile does
          not contain any searchable criteria.
        </p>

        <p>
          Delete this profile and create
          a new one.
        </p>

      `);

      return;

    }


    showSearchingMessage(
      "Checking tracked research…",
      `Looking for papers matching
       <strong>${escapeHtml(
         getTrackerShortLabel(tracker)
       )}</strong>.`
    );


    try {

      const papers =
        await searchWithCriteria(
          safeCriteria
        );


      // --------------------------------------
      // GET CURRENT TRACKER FROM STORAGE
      // --------------------------------------

      let trackers =
        getAdvancedTrackers();


      const profileKey =
        createTrackerProfileKey(
          safeCriteria
        );


      let trackerIndex =
        trackers.findIndex(
          item =>
            getTrackerProfileKey(item) ===
            profileKey
        );


      // --------------------------------------
      // FALLBACK TO STABLE ID
      // --------------------------------------

      if (trackerIndex === -1) {

        trackerIndex =
          trackers.findIndex(
            item =>
              String(item.id) ===
              String(tracker.id)
          );

      }


      if (trackerIndex === -1) {

        trackerActionInProgress =
          false;


        showTrackerNotFound();

        return;

      }


      // --------------------------------------
      // NORMALIZE CURRENT TRACKER
      // --------------------------------------

      tracker =
        normalizeTracker(
          trackers[trackerIndex],
          safeCriteria,
          profileKey
        );


      // --------------------------------------
      // COMPARE WITH HISTORY
      // --------------------------------------

      const check =
        updateTrackerAfterCheck(
          tracker,
          papers
        );


      // --------------------------------------
      // SAVE
      // --------------------------------------

      trackers[trackerIndex] =
        tracker;


      saveAdvancedTrackers(
        trackers
      );


      // --------------------------------------
      // REFRESH DASHBOARD
      // --------------------------------------

      displayTrackedTopics();


      // --------------------------------------
      // ZERO RESULTS
      // --------------------------------------

      if (!papers.length) {

        trackerActionInProgress =
          false;


        showMessage(`

          <h2>
            No matching papers
          </h2>

          <p>
            No papers currently match
            this tracking profile.
            The tracker was checked successfully.
          </p>

          ${buildTrackerStatisticsHtml(tracker)}

        `);

        return;

      }


      // --------------------------------------
      // MARK NEW / PREVIOUSLY SEEN
      // --------------------------------------

      const markedPapers =
        markTrackerPapers(
          papers,
          check.newPapers,
          check.previouslySeenPapers,
          check.beforeTrackingPapers,
          check.undatedPapers,
          check.imprecisePapers,
          [],
          check.futurePapers
        );


      // --------------------------------------
      // SHOW RESULTS
      // --------------------------------------

      displayResults(
        markedPapers,
        check.newPapers.length > 0
          ? `Tracked research — ${check.newPapers.length} new publications since ${check.checkpointDate}`
          : `Tracked research — no newer publications since ${check.checkpointDate}`
      );


      // --------------------------------------
      // SHOW TRACKER SUMMARY
      // --------------------------------------

      const counter =
        document.getElementById(
          "resultCounter"
        );


      if (counter) {

        counter.innerHTML = `

          Showing
          ${Math.min(10, markedPapers.length)}
          of
          ${markedPapers.length}
          papers

        `;

        counter.insertAdjacentHTML(
          "afterend",
          buildTrackerStatisticsHtml(tracker)
        );

      }


    } catch (error) {

      console.error(
        "Tracking search error:",
        error
      );


      showMessage(`

        <h2>
          Tracking search failed
        </h2>

        <p>
          ${escapeHtml(
            error?.message ||
            "Unknown error while contacting the free research sources."
          )}
        </p>

        <p>
          Please try again in a few seconds.
        </p>

      `);

    } finally {

      trackerActionInProgress =
        false;


      // Refresh the dashboard one final time
      // so statistics/status are always current.
      displayTrackedTopics();

    }

  }


  // ==========================================
  // SEARCHING MESSAGE
  // ==========================================

  function showSearchingMessage(heading, message, allowCancel = false) {
    showMessage(`
      <div class="search-status" role="status" aria-live="polite" aria-atomic="true">
        <span class="search-spinner" aria-hidden="true"></span>
        <div class="search-status-copy"><h2>${heading}</h2><p>${message}</p></div>
        ${allowCancel ? '<button type="button" class="secondary search-cancel-button" id="cancelQuickSearchButton">Cancel</button>' : ""}
      </div>
    `);
    if (allowCancel) {
      const cancelButton = document.getElementById("cancelQuickSearchButton");
      if (cancelButton) cancelButton.addEventListener("click", () => {
        quickSearchRunId += 1;
        showMessage('<div role="status" aria-live="polite"><h2>Search cancelled</h2><p>Results from this request will be ignored.</p></div>');
      });
    }
  }

  // ==========================================
  // MESSAGE
  // ==========================================

  function showMessage(html) {

    if (!results) {

      return;

    }


    results.innerHTML = `

      <div class="card">

        ${html}

      </div>

    `;

  }


  // ==========================================
  // TODAY
  // ==========================================

  function getToday() {

    const date =
      new Date();


    return (
      date.getFullYear() +
      "-" +
      String(
        date.getMonth() + 1
      ).padStart(2, "0") +
      "-" +
      String(
        date.getDate()
      ).padStart(2, "0")
    );

  }


  // ==========================================
  // ESCAPE HTML
  // ==========================================

  function escapeHtml(text) {

    const div =
      document.createElement("div");


    div.textContent =
      String(text);


    return div.innerHTML;

  }


  // ==========================================
  // ESCAPE ATTRIBUTE
  // ==========================================

  function escapeAttribute(text) {

    return String(text)
      .replace(
        /&/g,
        "&amp;"
      )
      .replace(
        /"/g,
        "&quot;"
      )
      .replace(
        /</g,
        "&lt;"
      )
      .replace(
        />/g,
        "&gt;"
      );

  }


  // ==========================================
  // INITIALIZE
  // ==========================================

  // Start the Advanced Research Tracker with one
  // empty keyword group so the AND/OR UI is ready
  // to use right away.

  createKeywordGroup();


  updateAdvancedFiltersSummary();


  displayTrackedTopics();

  // Public integration surface for browser-only workbench modules.
  window.STrackerApp = {
    getCurrentResults: () => currentResults,
    setCurrentResults: (papers) => {
      if (!Array.isArray(papers)) return;
      currentResults = papers;
      window.STrackerCurrentResults = currentResults;
      renderCurrentResults();
    },
    quickSearch: (query) => {
      if (searchInput && typeof query === "string") {
        searchInput.value = query;
      }
      quickSearch();
    },
    runSavedCriteria: async (criteria) => {
      if (!criteria) return;
      window.STrackerCurrentSearch = {
        query: buildSourceQuery(criteria.keywords || []),
        criteria: criteria,
        type: "advanced"
      };
      showSearchingMessage(
        "Re-running saved search…",
        "Restoring the saved research criteria."
      );
      try {
        const papers = await searchWithCriteria(criteria);
        displayResults(papers, "Re-run: saved research criteria");
      } catch (error) {
        showMessage("<h2>Search failed</h2><p>" +
          escapeHtml(error && error.message || "Could not rerun this search.") +
          "</p>");
      }
    },
    retrySource: async (sourceName) => {
      const source = SOURCE_FETCHERS.find(item => item.name === sourceName);
      if (!source) throw new Error("Unknown research source.");
      const meta = window.STrackerCurrentSearch || {};
      const criteria = meta.criteria || {};
      const query = meta.query ||
        criteria.author ||
        criteria.journal ||
        criteria.field ||
        "";
      if (!query) throw new Error("This search has no reusable source query.");

      const searchPlan = createQuickSearchPlan(query, meta.searchOptions || {});
      const records = await source.fn(query, searchPlan);
      const merged = new Map();

      (Array.isArray(currentResults) ? currentResults : []).forEach(paper => {
        mergeIntoResultsMap(merged, paper);
      });
      (Array.isArray(records) ? records : []).forEach(paper => {
        mergeIntoResultsMap(merged, paper);
      });

      const combined = mergeSimilarTitles(
        Array.from(merged.values())
      );
      sortPapersNewestFirst(combined);

      const diagnostics = window.STrackerDiagnostics || [];
      const row = diagnostics.find(item => item.name === sourceName);
      if (row) {
        row.count = Array.isArray(records) ? records.length : 0;
        row.status = row.count ? "Success" : "No results";
        row.detail = "Retried individually for the current query.";
      }
      window.STrackerDiagnostics = diagnostics;
      window.dispatchEvent(new CustomEvent("stracker:sources", {
        detail: { sources: diagnostics, query: query }
      }));
      displayResults(combined, "Search results after retrying " + sourceName);
      return Array.isArray(records) ? records.length : 0;
    },
    getDiagnostics: () => window.STrackerDiagnostics || [],
    formatPublicationDate,
    getPublicationDatesText
  };

});
