# STracker Research Workbench

The `feature/research-workbench` branch adds a browser-only research workspace without introducing a backend or server database.

## Included

- Unified My Library for saved papers, reading status, notes and tags.
- User-created collections and collection assignment.
- Paper detail view with abstract, DOI/PMID metadata, external publication link and direct citation relationships from OpenAlex, NIH iCite, Europe PMC and OpenCitations.
- APA-like citation copying and RIS, BibTeX and CSV library exports.
- Literature review projects with title/abstract screening, inclusion/exclusion/uncertain decisions, exclusion reasons, screening notes and structured study-data extraction.
- Review screening CSV export and local selection counts, refreshed as screening decisions change. Counts are explicitly not represented as a complete PRISMA 2020 flow.
- Search history with a compact record snapshot and rerun support for saved advanced criteria.
- Search source diagnostics showing success, zero results, failures, disabled connectors and configured result caps, with individual retry for failed sources.
- Dataset-level publication-year, author and journal analytics.
- Transparent keyword-coverage explanations and sorting by coverage, date or citation count.
- JSON backup and restore/merge.
- Optional scheduled checks for saved trackers while this browser tab is visible, with browser notifications when new records are found.
- Conservative near-title matching: possible related versions are annotated rather than destructively collapsed.
- Records with missing or malformed publication dates are retained and labelled as undated.

## Storage and privacy

The personal workspace is stored in browser `localStorage` under `stracker_workbench`. No user library, notes, review decisions or backup data are sent to a STracker server. Use the JSON backup regularly; clearing site data can delete the local workspace. This local storage is not cross-device synchronization.

Existing Advanced Research Tracker profiles remain under the original `stracker_advanced` key and are not migrated or overwritten by the workbench.

## Browser-only limitations

- Automatic checking works only while the STracker page is open and visible. Browser throttling, source rate limits and network failures can delay checks. No background jobs or push delivery are provided.
- Search source limits are reported, but full pagination across all source APIs is not yet implemented.
- Citation graph results depend on exact identifiers and on the coverage of OpenAlex, NIH iCite, Europe PMC and OpenCitations. These indexes are queried independently; their citation counts are not added together.
- Bibliographic exports depend on metadata supplied by the source and may need manual correction.
- The review workspace supports screening and extraction, but it does not provide a complete systematic-review protocol manager or a formally validated PRISMA flow. Record search counts, duplicate handling and full-text exclusions separately before reporting a formal review.
- Analytics describe only the retrieved result set or the user's local library, not the entire literature.
- Keyword coverage is an explainable textual match indicator, not scientific quality, risk-of-bias or evidence certainty.

## Validation

GitHub Actions runs JavaScript syntax checks and a lightweight integration smoke test using Node.js built-ins. Browser-level interaction testing is still required before release.
