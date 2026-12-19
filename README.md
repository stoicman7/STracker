# STracker

STracker is a local-first scientific paper discovery and literature-review workbench. It supports paper searching and tracking, a personal library, collections, screening and extraction workflows, citation context, analytics, exports, and scheduled checks while the browser tab is open.

## Run locally

STracker is a zero-build static web app. There is no package manifest, dependency installation, bundler, or build step.

1. Download or clone this repository.
2. Open `index.html` in a modern browser, or serve the folder with a simple static server. For example:

   ```sh
   python -m http.server 8000
   ```

3. Visit `http://localhost:8000`.

The app's research connectors make browser requests to their respective services, so an internet connection is needed for live discovery and citation lookups.

## Data storage and privacy

Personal workspace data is stored in this browser's `localStorage`:

- `stracker_workbench` — My Library, collections, projects, literature reviews, screening and extraction data, search history, and workspace preferences.
- `stracker_advanced` — saved Advanced Research Tracker profiles and tracking state.

There is no STracker application backend. Saved library records, notes, review decisions, and workspace settings remain in the browser's local storage. Search queries and citation lookups are sent to the selected external research sources. Use the app's JSON backup and restore/merge controls to export or recover local workspace data. Clearing browser/site data can permanently remove local data unless it has been backed up; local storage does not synchronize across devices.

## Research sources

- OpenAlex
- NIH iCite
- Europe PMC
- OpenCitations

Coverage and available metadata depend on each source's index and API.

## Research workbench and validation

See [RESEARCH_WORKBENCH.md](RESEARCH_WORKBENCH.md) for workspace capabilities, limitations, storage details, and validation notes.

The GitHub Actions validation workflow uses Node.js 20. Run the same checks from the repository root:

```sh
node --check app.js
node --check workbench.js
node tests/integration-smoke.js
```

No `npm install` or build command is required.
