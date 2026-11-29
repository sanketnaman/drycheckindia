import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, test } from 'vitest';

const ROOT = path.resolve(__dirname, '..');

function read(relativePath: string): string {
  return fs.readFileSync(path.join(ROOT, relativePath), 'utf8');
}

function stripComments(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^[ \t]*\/\/.*$/gm, '');
}

/** Application source files (tests and fixtures excluded) as absolute paths. */
function appSourceFiles(): string[] {
  const files: string[] = [];
  for (const target of ['next.config.mjs', 'open-next.config.ts']) {
    files.push(path.join(ROOT, target));
  }
  for (const dir of ['app', 'lib', 'components', 'hooks']) {
    const relative = fs.readdirSync(path.join(ROOT, dir), { recursive: true }) as string[];
    for (const entry of relative) {
      if (/\.tsx?$/.test(entry)) files.push(path.join(ROOT, dir, entry));
    }
  }
  return files.filter((file) => fs.statSync(file).isFile());
}

describe('Cloudflare deployment environment contract', () => {
  test('local .env files stay gitignored', () => {
    const gitignore = read('.gitignore');
    expect(gitignore).toMatch(/^\.env\*$/m);
    expect(gitignore).toMatch(/^!\.env\.example$/m);
  });

  test('.env.example documents active public environment variables without Supabase keys', () => {
    const example = read('.env.example');
    expect(example).toContain('NEXT_PUBLIC_SITE_URL');
    expect(example).toContain('NEXT_PUBLIC_ADS_ENABLED');
    expect(example).toContain('NEXT_PUBLIC_GA_MEASUREMENT_ID');
    expect(example).not.toContain('SUPABASE');
  });

  test('environment variables are read only via static member expressions so Next.js inlines them at build', () => {
    for (const file of appSourceFiles()) {
      const code = stripComments(fs.readFileSync(file, 'utf8'));
      expect(code, file).not.toMatch(/process\.env\s*\[/);
      expect(code, file).not.toMatch(/process\.env\s*\(\s*/);
    }
  });

  test('no Supabase or service-role key references remain in application code or Wrangler config', () => {
    for (const file of appSourceFiles()) {
      const code = stripComments(fs.readFileSync(file, 'utf8'));
      expect(code, file).not.toContain('SUPABASE_');
    }
    expect(read('wrangler.jsonc')).not.toContain('SUPABASE_');
  });

  test('workers.dev default domains are noindexed via next.config.mjs and public/_headers to prevent duplicate content', () => {
    const nextConfig = read('next.config.mjs');
    expect(nextConfig).toContain('drycheckindia.nick-sanket2007.workers.dev');
    expect(nextConfig).toContain('workers');
    expect(nextConfig).toContain('X-Robots-Tag');
    expect(nextConfig).toContain('noindex, nofollow, noarchive');

    const headersFile = read('public/_headers');
    expect(headersFile).toContain('drycheckindia.nick-sanket2007.workers.dev');
    expect(headersFile).toContain('*.workers.dev');
    expect(headersFile).toContain('X-Robots-Tag: noindex, nofollow, noarchive');
  });
});
