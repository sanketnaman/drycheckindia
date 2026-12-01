import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const STATES_DIR = path.join(ROOT_DIR, 'data', 'states');
const APP_STATES_JSON = path.join(ROOT_DIR, 'data', 'dry-days.json');

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const ALLOWED_STATUSES = new Set(['confirmed', 'reported', 'expected']);

function isValidDateString(value) {
  if (typeof value !== 'string' || !DATE_RE.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  if (m < 1 || m > 12) return false;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

function isValidHttpUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function todayIST() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
}

function addDays(dateStr, days) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  const year = dt.getUTCFullYear();
  const month = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const day = String(dt.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function padRight(text, width) {
  const str = String(text);
  return str.length >= width ? str : str + ' '.repeat(width - str.length);
}

function padLeft(text, width) {
  const str = String(text);
  return str.length >= width ? str : ' '.repeat(width - str.length) + str;
}

async function main() {
  const errors = [];
  const warnings = [];

  if (!fs.existsSync(APP_STATES_JSON)) {
    console.error(`Missing app state reference file: ${APP_STATES_JSON}`);
    process.exit(1);
  }
  const appStatesData = JSON.parse(fs.readFileSync(APP_STATES_JSON, 'utf8'));
  const expectedSlugs = new Set((appStatesData.states ?? []).map((s) => s.slug));

  if (!fs.existsSync(STATES_DIR)) {
    console.error(`Missing data/states directory: ${STATES_DIR}`);
    process.exit(1);
  }

  const files = fs
    .readdirSync(STATES_DIR)
    .filter((f) => f.endsWith('.ts'))
    .sort();

  const today = todayIST();
  const sevenDaysLater = addDays(today, 7);
  const fileSlugs = new Set();
  const loadedStates = [];
  const todoItems = [];

  for (const file of files) {
    const expectedSlugFromFilename = file.replace(/\.ts$/, '');
    const fullPath = path.join(STATES_DIR, file);
    const rawSource = fs.readFileSync(fullPath, 'utf8');

    const lines = rawSource.split(/\r?\n/);
    for (let lineIdx = 0; lineIdx < lines.length; lineIdx += 1) {
      if (lines[lineIdx].includes('TODO: verify')) {
        todoItems.push({
          slug: expectedSlugFromFilename,
          file: `data/states/${file}`,
          line: lineIdx + 1,
          text: lines[lineIdx].trim(),
        });
      }
    }

    const mod = await import(pathToFileURL(fullPath).href);
    const state = mod.default;

    if (!state || typeof state !== 'object') {
      errors.push(`${file}: default export is missing or not an object.`);
      continue;
    }

    if (typeof state.slug !== 'string' || !state.slug) {
      errors.push(`${file}: missing valid slug.`);
      continue;
    }

    if (state.slug !== expectedSlugFromFilename) {
      errors.push(
        `${file}: filename (${expectedSlugFromFilename}) does not match state.slug (${state.slug}).`
      );
    }

    if (!expectedSlugs.has(state.slug)) {
      errors.push(
        `${file}: slug "${state.slug}" is not in the app's current state slug list.`
      );
    }

    fileSlugs.add(state.slug);

    if (!isValidDateString(state.lastVerified)) {
      errors.push(`${file}: invalid lastVerified date "${state.lastVerified}" (expected YYYY-MM-DD).`);
    }

    const dryDays = Array.isArray(state.dryDays) ? state.dryDays : [];
    const seenDates = new Set();

    for (let i = 0; i < dryDays.length; i += 1) {
      const entry = dryDays[i];
      const ctx = `${file} dryDays[${i}] (${entry?.date ?? 'no-date'})`;

      if (!isValidDateString(entry?.date)) {
        errors.push(`${ctx}: invalid YYYY-MM-DD date "${entry?.date}".`);
      } else if (seenDates.has(entry.date)) {
        errors.push(`${ctx}: duplicate date "${entry.date}" in state "${state.slug}".`);
      } else {
        seenDates.add(entry.date);
      }

      if (!ALLOWED_STATUSES.has(entry?.status)) {
        errors.push(`${ctx}: invalid status "${entry?.status}" (expected confirmed | reported | expected).`);
      }

      const hasSource = Boolean(entry?.source && typeof entry.source === 'object');
      const hasValidUrl = Boolean(hasSource && isValidHttpUrl(entry.source.url));
      const hasNote = Boolean(typeof entry?.note === 'string' && entry.note.trim().length > 0);

      if (!hasSource && !hasNote) {
        errors.push(`${ctx}: entry must have either a source or a note.`);
      }

      if (hasSource && (typeof entry.source.title !== 'string' || !entry.source.title.trim())) {
        errors.push(`${ctx}: source.title must be a non-empty string.`);
      }
      if (hasSource && entry.source.issuedOn !== undefined && !isValidDateString(entry.source.issuedOn)) {
        errors.push(`${ctx}: invalid source.issuedOn date "${entry.source.issuedOn}" (expected YYYY-MM-DD).`);
      }

      if (entry?.status === 'confirmed') {
        if (!hasSource || entry.source.kind !== 'official' || !hasValidUrl) {
          errors.push(
            `${ctx}: confirmed entry requires source with kind === "official" and a non-empty valid url.`
          );
        }
      } else if (entry?.status === 'reported') {
        if (!hasSource || !hasValidUrl) {
          errors.push(
            `${ctx}: reported entry requires source with a non-empty valid url.`
          );
        }
      } else if (entry?.status === 'expected') {
        if (!hasNote) {
          errors.push(`${ctx}: expected entry requires a non-empty note.`);
        }
        if (
          isValidDateString(entry?.date) &&
          entry.date >= today &&
          entry.date <= sevenDaysLater
        ) {
          warnings.push(
            `recheck soon: ${state.slug} ${entry.date} (${entry.occasion}) is marked "expected" within the next 7 days IST`
          );
        }
      }

      if (
        entry?.scope === 'partial' &&
        (!Array.isArray(entry.areas) ||
          entry.areas.length === 0 ||
          entry.areas.some((a) => typeof a !== 'string' || !a.trim()))
      ) {
        errors.push(`${ctx}: partial scope requires a non-empty areas array.`);
      }
    }

    loadedStates.push(state);
  }

  for (const slug of expectedSlugs) {
    if (!fileSlugs.has(slug)) {
      errors.push(`Missing data file for app state slug "${slug}" (expected data/states/${slug}.ts).`);
    }
  }

  const rows = loadedStates
    .slice()
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((state) => {
      const dryDays = Array.isArray(state.dryDays) ? state.dryDays : [];
      const confirmed = dryDays.filter((d) => d.status === 'confirmed').length;
      const reported = dryDays.filter((d) => d.status === 'reported').length;
      const expected = dryDays.filter((d) => d.status === 'expected').length;
      const upcoming = dryDays
        .filter((d) => typeof d.date === 'string' && d.date >= today)
        .sort((a, b) => a.date.localeCompare(b.date))[0];
      return {
        state: state.slug,
        total: String(dryDays.length),
        confirmed: String(confirmed),
        reported: String(reported),
        expected: String(expected),
        nextUpcoming: upcoming ? upcoming.date : '-',
      };
    });

  const colWidths = {
    state: Math.max('state'.length, ...rows.map((r) => r.state.length)),
    total: Math.max('total'.length, ...rows.map((r) => r.total.length)),
    confirmed: Math.max('confirmed'.length, ...rows.map((r) => r.confirmed.length)),
    reported: Math.max('reported'.length, ...rows.map((r) => r.reported.length)),
    expected: Math.max('expected'.length, ...rows.map((r) => r.expected.length)),
    nextUpcoming: Math.max('next upcoming'.length, ...rows.map((r) => r.nextUpcoming.length)),
  };

  console.log('');
  console.log(
    `${padRight('state', colWidths.state)}  ${padLeft('total', colWidths.total)}  ${padLeft('confirmed', colWidths.confirmed)}  ${padLeft('reported', colWidths.reported)}  ${padLeft('expected', colWidths.expected)}  ${padRight('next upcoming', colWidths.nextUpcoming)}`
  );
  console.log(
    `${'-'.repeat(colWidths.state)}  ${'-'.repeat(colWidths.total)}  ${'-'.repeat(colWidths.confirmed)}  ${'-'.repeat(colWidths.reported)}  ${'-'.repeat(colWidths.expected)}  ${'-'.repeat(colWidths.nextUpcoming)}`
  );
  for (const row of rows) {
    console.log(
      `${padRight(row.state, colWidths.state)}  ${padLeft(row.total, colWidths.total)}  ${padLeft(row.confirmed, colWidths.confirmed)}  ${padLeft(row.reported, colWidths.reported)}  ${padLeft(row.expected, colWidths.expected)}  ${padRight(row.nextUpcoming, colWidths.nextUpcoming)}`
    );
  }
  console.log('');

  console.log(`TODO: verify (${todoItems.length}):`);
  if (todoItems.length === 0) {
    console.log('  (none)');
  } else {
    for (const item of todoItems) {
      console.log(`  - ${item.slug} (${item.file}:${item.line}): ${item.text}`);
    }
  }
  console.log('');

  if (warnings.length > 0) {
    console.log(`Warnings (${warnings.length}):`);
    for (const warn of warnings) {
      console.log(`  - ${warn}`);
    }
    console.log('');
  }

  if (errors.length > 0) {
    console.error(`Data check failed with ${errors.length} error(s):`);
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  console.log(`Data check passed for ${loadedStates.length} state(s).`);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : 'Data check failed.');
  process.exit(1);
});
