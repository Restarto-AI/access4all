# Design Setting Report

**State:** DESIGN_FAILED
**Activation:** User-facing UI without customer design spec — Design Setting ON (world-class default)
**Scope source:** design-scope.json
**Product name:** AccessLink
**Domain keywords:** accessible travel, wheelchair accessible, hotels, Airbnb, accessibility, verified listings, community data

**Title detected:** AccessLink - Accessible Travel Made Easy
**H1 detected:** Travel With Confidence & Dignity

- HTML entries: 1
- CSS files: 6
- UI sources: 11
- MUST violations: 24
- SHOULD violations: 1

## MUST violations (build blockers)

- **D-R002** app/globals.css:1 — CSS missing design token prefixes (--forge-, --color-, --font-, etc.)
- **D-R012** index.html:1 — Missing data-forge-theme on <html> — every app must use a vertical color theme
- **D-R019** index.html:0 — Missing outcome identity layer — link forge-identity.css or forge-bespoke markers (shared chrome alone is not elite)
- **D-R013** index.html:undefined — Missing data-forge-shell on <html>
- **D-R016** index.html:undefined — Missing data-forge-font on <html>
- **D-R017** index.html:undefined — Missing forge-identity.css link
- **D-R013** index.html:undefined — Missing forge-layout-shells.css link
- **D-R015** index.html:undefined — Missing signature element class "forge-signature--ticker-strip"
- **D-R018** portfolio:undefined — Fingerprint collision with ml-experiment-tracker
- **D-E012** index.html:undefined — Layout shell declared on <html>: matched 0, need ≥1
- **D-E012** index.html:undefined — Font pair declared on <html>: matched 0, need ≥1
- **D-E012** index.html:undefined — Theme declared on <html>: matched 0, need ≥1
- **D-E010** index.html:undefined — Theme CSS linked: missing link to forge-design-themes.css
- **D-E010** index.html:undefined — Font pair CSS linked: missing link to forge-font-pairs.css
- **D-E010** index.html:undefined — Layout shell CSS linked: missing link to forge-layout-shells.css
- **D-E010** index.html:undefined — Per-outcome forge-identity.css linked: missing link to forge-identity.css
- **D-E010** index.html:undefined — Enriched product CSS linked: missing link to forge-enriched-product.css
- **D-E012** index.html:undefined — Google Fonts loaded for display typography: matched 0, need ≥1
- **D-E012** index.html:undefined — Domain signature element in DOM: matched 0, need ≥1
- **D-E012** index.html:undefined — color-scheme meta for dark/light surfaces: matched 0, need ≥1
- **D-E012** index.html:undefined — KPI row or product hero: matched 0, need ≥1
- **D-E012** index.html:undefined — Layout shell body class: matched 0, need ≥1
- **D-E011** app/styles.css:undefined — App styles.css depth (≥80 lines): found 0 non-empty lines, need ≥80
- **D-E015** index.html:undefined — Missing signature class forge-signature--ticker-strip from enriched design contract

## SHOULD violations (warnings)

- **D-R010** index.html:0 — Recommend linking published/_shared/forge-design-system.css

## Remediation

1. Add `design-scope.json` with productName + domainKeywords from the customer request.
2. Link `../_shared/forge-design-tokens.css` and `../_shared/forge-design-system.css` in HTML.
3. Replace template/wrong-vertical copy; remove implementation strings from subtitles.
4. Re-run `node tools/forge-design-verify.mjs --outcome <path>`.

