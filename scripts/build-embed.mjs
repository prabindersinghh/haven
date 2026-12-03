// Builds Haven to be hosted inside another Vercel site under a sub-path.
//
//   node scripts/build-embed.mjs [--base /haven/] [--api /api/haven-session]
//
// Output:
//   embed/static/   -> copy to the host's public folder at <base> (e.g. public/haven/)
//   embed/api.js    -> copy to the host's api/ folder (e.g. api/haven-session.js)
// The host then rewrites its page URL (e.g. /awaaz) to <base>index.html.

import { execSync } from 'node:child_process';
import { rmSync, mkdirSync } from 'node:fs';
import { build } from 'esbuild';

const arg = (name, fallback) => {
  const i = process.argv.indexOf(name);
  return i > -1 ? process.argv[i + 1] : fallback;
};
const base = arg('--base', '/haven/');
const api = arg('--api', '/api/haven-session');

rmSync('embed', { recursive: true, force: true });
mkdirSync('embed', { recursive: true });

execSync('npx tsc --noEmit', { stdio: 'inherit' });
execSync('npx vite build --outDir embed/static --emptyOutDir', {
  stdio: 'inherit',
  env: { ...process.env, HAVEN_BASE: base, VITE_HAVEN_API: api, HAVEN_SOURCEMAP: 'false' },
});
await build({
  entryPoints: ['server/vercel.js'],
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node18',
  outfile: 'embed/api.js',
  banner: { js: '// Generated from github.com/prabindersinghh/haven (server/vercel.js). Do not edit here.' },
  logLevel: 'error',
});
console.log(`\nEmbed build ready: base ${base}, API ${api}`);
