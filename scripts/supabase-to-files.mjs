import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const MIN_DATE = '2026-12-01';
const EXPORT_PATH = path.join(ROOT_DIR, 'backup', 'supabase-export.json');
const NEEDS_REVIEW_PATH = path.join(ROOT_DIR, 'backup', 'needs-review.json');
const MIGRATION_PATH = path.join(ROOT_DIR, 'supabase', 'migrations', '0002_dry_days.sql');
const STATES_REF_PATH = path.join(ROOT_DIR, 'data', 'dry-days.json');
const OUT_STATES_DIR = path.join(ROOT_DIR, 'data', 'states');

export const AUTO_GENERATED_HEADER =
  '// AUTO-GENERATED from Supabase backup. Remove this line once you edit by hand.';

const REGIME_MAP = {
  bihar: { regime: 'prohibition', todo: false },
  gujarat: { regime: 'prohibition', todo: false },
  nagaland: { regime: 'prohibition', todo: false },
  mizoram: { regime: 'prohibition', todo: true },
  lakshadweep: { regime: 'partial-prohibition', todo: true },
  manipur: { regime: 'partial-prohibition', todo: true },
};

const CLEARLY_STATEWIDE_TYPES = new Set(['national', 'festival', 'state']);
const CLEARLY_LOCAL_TYPES = new Set(['local']);

function readAllowedTypesFromMigration() {
  const sql = fs.readFileSync(MIGRATION_PATH, 'utf8');
  const match = sql.match(/type\s+in\s*\(([^)]+)\)/i);
  if (!match) {
    throw new Error('Could not parse allowed dry_days.type values from 0002_dry_days.sql');
  }
  const values = Array.from(match[1].matchAll(/'([^']+)'/g), (m) => m[1]);
  if (values.length === 0) {
    throw new Error('Parsed empty dry_days.type list from 0002_dry_days.sql');
  }
  return new Set(values);
}

function resolveRegime(slug) {
  return REGIME_MAP[slug] ?? { regime: 'open', todo: false };
}

function todayIST() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
}

function formatTimeHHMM(value) {
  if (!value || typeof value !== 'string') return '';
  const match = value.trim().match(/^(\d{2}:\d{2})/);
  return match ? match[1] : value.trim();
}

function formatHours(timeStart, timeEnd) {
  const start = formatTimeHHMM(timeStart);
  const end = formatTimeHHMM(timeEnd);
  if (start && end) return `${start}-${end}`;
  if (start) return start;
  if (end) return end;
  return undefined;
}

function sanitizeCommentValue(value) {
  return String(value).replace(/[\r\n]+/g, ' ').trim();
}

function mapRowToDryDay(row) {
  const scope = CLEARLY_LOCAL_TYPES.has(row.type) ? 'partial' : 'statewide';
  const entry = {
    date: row.dry_date,
    occasion: String(row.reason ?? '').trim(),
    scope,
  };

  if (scope === 'partial' && typeof row.locality === 'string' && row.locality.trim()) {
    entry.areas = [row.locality.trim()];
  }

  const hours = formatHours(row.time_start, row.time_end);
  if (hours) {
    entry.hours = hours;
  }

  entry.status = 'reported';

  if (typeof row.source_note === 'string' && row.source_note.trim()) {
    entry.note = row.source_note.trim();
  }

  const oldSourceUrl =
    typeof row.source_url === 'string' && row.source_url.trim()
      ? sanitizeCommentValue(row.source_url)
      : undefined;

  return { entry, oldSourceUrl };
}

function renderStateFile(stateData, todo) {
  const lines = [
    AUTO_GENERATED_HEADER,
    "import type { StateData } from '../types';",
    '',
    'export default {',
    `  slug: ${JSON.stringify(stateData.slug)},`,
    `  name: ${JSON.stringify(stateData.name)},`,
    `  regime: ${JSON.stringify(stateData.regime)},${todo ? ' // TODO: verify regime' : ''}`,
    `  lastVerified: ${JSON.stringify(stateData.lastVerified)},`,
  ];

  if (stateData.dryDays.length === 0) {
    lines.push('  dryDays: [],');
  } else {
    lines.push('  dryDays: [');
    for (const item of stateData.dryDays) {
      const { entry, oldSourceUrl } = item;
      if (oldSourceUrl) {
        lines.push(`    // old unverified source: ${oldSourceUrl}`);
      }
      lines.push('    {');
      lines.push(`      date: ${JSON.stringify(entry.date)},`);
      lines.push(`      occasion: ${JSON.stringify(entry.occasion)},`);
      lines.push(`      scope: ${JSON.stringify(entry.scope)},`);
      if (entry.areas) {
        lines.push(`      areas: ${JSON.stringify(entry.areas)},`);
      }
      if (entry.hours) {
        lines.push(`      hours: ${JSON.stringify(entry.hours)},`);
      }
      lines.push(`      status: ${JSON.stringify(entry.status)},`);
      if (entry.note) {
        lines.push(`      note: ${JSON.stringify(entry.note)},`);
      }
      lines.push('    },');
    }
    lines.push('  ],');
  }

  lines.push('} satisfies StateData;');
  lines.push('');
  return lines.join('\n');
}

function shouldSkipExistingFile(filePath, force) {
  if (force || !fs.existsSync(filePath)) {
    return { skip: false };
  }
  const existing = fs.readFileSync(filePath, 'utf8');
  const firstLine = existing.split(/\r?\n/, 1)[0]?.trim();
  if (firstLine !== AUTO_GENERATED_HEADER) {
    return { skip: true, reason: 'missing auto-generated header' };
  }
  if (/status:\s*['"]confirmed['"]/.test(existing)) {
    return { skip: true, reason: "contains status: 'confirmed'" };
  }
  return { skip: false };
}

function main() {
  const force = process.argv.includes('--force');

  if (!fs.existsSync(EXPORT_PATH)) {
    console.error(`Missing export file: ${path.relative(ROOT_DIR, EXPORT_PATH)}`);
    console.error('Run `npm run data:backup` first to export Supabase data.');
    process.exit(1);
  }

  const allowedDbTypes = readAllowedTypesFromMigration();
  const exportJson = JSON.parse(fs.readFileSync(EXPORT_PATH, 'utf8'));
  const statesRefJson = JSON.parse(fs.readFileSync(STATES_REF_PATH, 'utf8'));
  const appStates = statesRefJson.states ?? [];
  const dryDaysRows = Array.isArray(exportJson.dry_days) ? exportJson.dry_days : [];

  const verifiedDate = todayIST();
  const knownSlugs = new Set(appStates.map((s) => s.slug));

  const perStateByDate = new Map(appStates.map((s) => [s.slug, new Map()]));
  const allIndiaRows = [];
  const needsReview = [];
  let skippedBeforeMinDate = 0;
  let skippedUnpublished = 0;
  let skippedUnknownState = 0;

  for (const row of dryDaysRows) {
    if (row.is_published === false) {
      skippedUnpublished += 1;
      continue;
    }
    if (!row.dry_date || String(row.dry_date) < MIN_DATE) {
      skippedBeforeMinDate += 1;
      continue;
    }

    const rowType = typeof row.type === 'string' ? row.type.trim() : '';
    const isKnownAllowedType = allowedDbTypes.has(rowType);
    const isClearType =
      isKnownAllowedType &&
      (CLEARLY_STATEWIDE_TYPES.has(rowType) || CLEARLY_LOCAL_TYPES.has(rowType));

    if (!isClearType) {
      needsReview.push({
        id: row.id ?? null,
        state: row.state ?? null,
        dry_date: row.dry_date ?? null,
        type: row.type ?? null,
        reason: row.reason ?? null,
        locality: row.locality ?? null,
        source_url: row.source_url ?? null,
        review_reason:
          rowType === 'election'
            ? 'election type requires manual review'
            : `unclear type "${row.type}"`,
      });
      continue;
    }

    if (row.state === 'all') {
      allIndiaRows.push(row);
      continue;
    }

    if (!knownSlugs.has(row.state)) {
      skippedUnknownState += 1;
      console.warn(`Skipping dry_days row with unknown state slug: ${row.state} (${row.dry_date})`);
      continue;
    }

    const dateMap = perStateByDate.get(row.state);
    const mapped = mapRowToDryDay(row);
    const existing = dateMap.get(mapped.entry.date);

    if (!existing) {
      dateMap.set(mapped.entry.date, mapped);
    } else if (existing.entry.scope === 'partial' && mapped.entry.scope === 'partial') {
      const mergedAreas = Array.from(
        new Set([...(existing.entry.areas ?? []), ...(mapped.entry.areas ?? [])])
      );
      if (mergedAreas.length > 0) existing.entry.areas = mergedAreas;
      console.warn(
        `Merged duplicate partial dry_days rows on ${row.state} ${mapped.entry.date} (${mapped.entry.occasion})`
      );
    } else {
      console.warn(
        `Duplicate dry_days row on ${row.state} ${mapped.entry.date}; keeping "${existing.entry.occasion}", skipping "${mapped.entry.occasion}".`
      );
    }
  }

  for (const row of allIndiaRows) {
    const mapped = mapRowToDryDay(row);
    for (const stateRef of appStates) {
      const { regime } = resolveRegime(stateRef.slug);
      if (regime !== 'open' && regime !== 'partial-prohibition') continue;
      const dateMap = perStateByDate.get(stateRef.slug);
      if (!dateMap.has(mapped.entry.date)) {
        dateMap.set(mapped.entry.date, {
          entry: { ...mapped.entry },
          oldSourceUrl: mapped.oldSourceUrl,
        });
      }
    }
  }

  fs.mkdirSync(path.dirname(NEEDS_REVIEW_PATH), { recursive: true });
  fs.writeFileSync(NEEDS_REVIEW_PATH, `${JSON.stringify(needsReview, null, 2)}\n`, 'utf8');

  fs.mkdirSync(OUT_STATES_DIR, { recursive: true });

  let writtenCount = 0;
  let totalEntries = 0;
  const skippedFiles = [];

  for (const stateRef of appStates) {
    const filePath = path.join(OUT_STATES_DIR, `${stateRef.slug}.ts`);
    const skipCheck = shouldSkipExistingFile(filePath, force);
    if (skipCheck.skip) {
      skippedFiles.push({ file: `data/states/${stateRef.slug}.ts`, reason: skipCheck.reason });
      continue;
    }

    const { regime, todo } = resolveRegime(stateRef.slug);
    const items = Array.from(perStateByDate.get(stateRef.slug).values()).sort((a, b) =>
      a.entry.date.localeCompare(b.entry.date)
    );
    totalEntries += items.length;

    const stateData = {
      slug: stateRef.slug,
      name: stateRef.name,
      regime,
      lastVerified: verifiedDate,
      dryDays: items,
    };

    fs.writeFileSync(filePath, renderStateFile(stateData, todo), 'utf8');
    writtenCount += 1;
  }

  console.log(
    `Allowed DB types from 0002_dry_days.sql: ${Array.from(allowedDbTypes).join(', ')}`
  );
  console.log(
    `Files written: ${writtenCount}, files skipped: ${skippedFiles.length}, dry day entries (>= ${MIN_DATE}): ${totalEntries}`
  );
  if (skippedFiles.length > 0) {
    for (const item of skippedFiles) {
      console.log(`  Skipped ${item.file} (${item.reason})`);
    }
  }
  console.log(`Needs-review rows saved to backup/needs-review.json: ${needsReview.length}`);
  for (const item of needsReview) {
    console.log(
      `  [needs-review] ${item.state} | ${item.dry_date} | type=${item.type} | ${item.reason} (${item.review_reason})`
    );
  }
  if (skippedBeforeMinDate > 0) {
    console.log(`Skipped ${skippedBeforeMinDate} row(s) before ${MIN_DATE}.`);
  }
  if (skippedUnpublished > 0) {
    console.log(`Skipped ${skippedUnpublished} unpublished row(s).`);
  }
  if (skippedUnknownState > 0) {
    console.log(`Skipped ${skippedUnknownState} row(s) with unknown state slug.`);
  }
}

main();
