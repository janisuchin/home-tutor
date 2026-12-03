/**
 * Runs a command with extra environment variables, the same on Windows, macOS and Linux
 * (round 4, goal 5d; replaces the POSIX-only `VAR=value cmd` form in package.json).
 * Usage: tsx scripts/run-env.ts NAME=value [NAME=value ...] -- command args...
 */
import { spawnSync } from 'node:child_process';

const args = process.argv.slice(2);
const sep = args.indexOf('--');
if (sep < 1 || sep === args.length - 1) {
  console.error('usage: tsx scripts/run-env.ts NAME=value ... -- command args...');
  process.exit(2);
}
const env = { ...process.env };
for (const pair of args.slice(0, sep)) {
  const i = pair.indexOf('=');
  if (i < 1) {
    console.error(`not NAME=value: ${pair}`);
    process.exit(2);
  }
  env[pair.slice(0, i)] = pair.slice(i + 1);
}
const [cmd, ...rest] = args.slice(sep + 1);
// shell: true lets Windows find npx.cmd and the like; the arguments here come from package.json only.
const r = spawnSync(cmd, rest, { stdio: 'inherit', env, shell: process.platform === 'win32' });
process.exit(r.status ?? 1);
