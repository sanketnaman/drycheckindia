# Dry Day Data Entry Guide

All dry day entries live in `data/states/<state-slug>.ts` as TypeScript modules typed against `StateData` (`data/types.ts`).

## Line Format

Provide entries using this pipe-delimited format:

```text
YYYY-MM-DD | occasion | statewide or partial: Area1, Area2 | official/news/expected | url or note
```

### Fields

1. **Date (`YYYY-MM-DD`)**: Calendar date in IST.
2. **Occasion**: Name of the holiday, festival, election, or excise order (e.g., `Republic Day`, `1st of every month`).
3. **Scope**:
   - `statewide` for state/UT-wide closures (`scope: 'statewide'`)
   - `partial: Area1, Area2` for local/district/city restrictions (`scope: 'partial'`, `areas: ['Area1', 'Area2']`)
4. **Source Type / Status**:
   - `official` → `status: 'confirmed'` (requires `source.kind: 'official'`, `source.title`, and `source.url`)
   - `news` → `status: 'reported'` (requires `source.kind: 'news'`, `source.title`, optional `source.publisher`, and `source.url`)
   - `expected` → `status: 'expected'` (no `source` required; requires a non-empty `note`)
5. **URL or Note**:
   - For `official` or `news`: the supporting `http(s)` URL (plus optional title/publisher/orderNo if known).
   - For `expected`: an explanatory note (e.g., `Carried over from last year's excise schedule; official order pending`).

## Conversion Workflow

When converting entries into `data/states/<state-slug>.ts`:

1. Add or update the entry in the corresponding `data/states/<state-slug>.ts` file and update `lastVerified` to the current IST date (`YYYY-MM-DD`).
2. Remove the `// AUTO-GENERATED from Supabase backup. Remove this line once you edit by hand.` header line from that file so `npm run data:generate` will not overwrite your manual edits.
3. Run the validator to confirm schema, source/note rules, and uniqueness:

```bash
npm run data:check
```
