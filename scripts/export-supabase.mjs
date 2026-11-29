import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClient } from '@supabase/supabase-js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const PAGE_SIZE = 1000;

const DRY_DAYS_ANON_COLUMNS =
  'id,state,dry_date,type,reason,verification_status,source_url,source_note,source_type,locality,time_start,time_end,is_published,created_at,updated_at';
const PUBLIC_NOTICES_ANON_COLUMNS =
  'id,title,body,severity,state,starts_at,ends_at,is_published,created_at,updated_at';

function parseEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return {};
  const raw = fs.readFileSync(filePath, 'utf8');
  const vars = {};
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex <= 0) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    let value = trimmed.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    vars[key] = value;
  }
  return vars;
}

function loadEnv() {
  const envLocal = parseEnvFile(path.join(ROOT_DIR, '.env.local'));
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || envLocal.NEXT_PUBLIC_SUPABASE_URL || '').trim();
  const serviceKey = (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    envLocal.SUPABASE_SERVICE_ROLE_KEY ||
    ''
  ).trim();
  const publishableKey = (
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    envLocal.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    ''
  ).trim();

  return {
    url,
    key: serviceKey || publishableKey,
    usingServiceRole: Boolean(serviceKey),
  };
}

async function fetchAllRows(supabase, table, columns, orderBy) {
  const rows = [];
  let offset = 0;

  for (;;) {
    let query = supabase.from(table).select(columns);
    for (const [col, ascending] of orderBy) {
      query = query.order(col, { ascending });
    }
    const { data, error } = await query.range(offset, offset + PAGE_SIZE - 1);
    if (error) {
      throw new Error(`Failed to fetch ${table}: ${error.message}`);
    }
    const batch = data ?? [];
    rows.push(...batch);
    if (batch.length < PAGE_SIZE) break;
    offset += PAGE_SIZE;
  }

  return rows;
}

async function main() {
  const { url, key, usingServiceRole } = loadEnv();
  if (!url || !key) {
    console.error(
      'Missing Supabase env vars in .env.local (expected NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY or SUPABASE_SERVICE_ROLE_KEY).'
    );
    process.exit(1);
  }

  if (!usingServiceRole) {
    console.warn(
      'Note: Using NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (anon). Under RLS, only published rows and active-window notices will be exported.'
    );
  }

  const supabase = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const dryDays = await fetchAllRows(
    supabase,
    'dry_days',
    usingServiceRole ? '*' : DRY_DAYS_ANON_COLUMNS,
    [
      ['dry_date', true],
      ['id', true],
    ]
  );

  const publicNotices = await fetchAllRows(
    supabase,
    'public_notices',
    usingServiceRole ? '*' : PUBLIC_NOTICES_ANON_COLUMNS,
    [
      ['created_at', false],
      ['id', true],
    ]
  );

  const outDir = path.join(ROOT_DIR, 'backup');
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, 'supabase-export.json');

  const payload = {
    dry_days: dryDays,
    public_notices: publicNotices,
  };

  fs.writeFileSync(outPath, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
  console.log(
    `Exported ${dryDays.length} dry_days rows and ${publicNotices.length} public_notices rows to backup/supabase-export.json`
  );
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : 'Export failed.');
  process.exit(1);
});
