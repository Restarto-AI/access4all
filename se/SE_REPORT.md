# SE Setting Verification Report

Generated: 2026-07-14T11:33:05.555Z
Scope: se-scope.json
Files scanned: 15
Production lines: 1353

## Verdict: FAIL

- MUST violations: **7** (build blocker)
- SHOULD violations: 3 (warnings)

## MUST violations (delivery blocked)

- `app/api/costs/route.ts:40` **SE-R005** — Nesting depth 6 exceeds limit 5
- `app/costs/page.tsx:118` **SE-R005** — Nesting depth 6 exceeds limit 5
- `app/costs/page.tsx:123` **SE-R005** — Nesting depth 8 exceeds limit 5
- `app/costs/page.tsx:132` **SE-R005** — Nesting depth 8 exceeds limit 5
- `components/PropertyCard.tsx:34` **SE-R005** — Nesting depth 6 exceeds limit 5
- `components/SearchSection.tsx:156` **SE-R005** — Nesting depth 7 exceeds limit 5
- `lib/monad.ts:7` **SE-R006** — Function "getRecordCount" spans 130 lines (limit 80)

## SHOULD violations (warnings)

- `app/api/verify/route.ts:40` **SE-R010** — TODO/FIXME/HACK without reference — track debt explicitly.
- `components/PropertyCard.tsx:5` **SE-R011** — Explicit any in TypeScript — prefer typed interfaces.
- `lib/monad.ts:84` **SE-R011** — Explicit any in TypeScript — prefer typed interfaces.

## Doctrine

Legendary-engineering principles encoded in `config/settings/se.json`.

