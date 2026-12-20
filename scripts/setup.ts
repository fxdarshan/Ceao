// Runs before `npm start`, so one command is enough on a fresh computer.
import { spawnSync } from 'node:child_process';
import { existsSync, statSync } from 'node:fs';

const major = Number(process.versions.node.split('.')[0]);
if (major < 26) {
  console.error(`Ceao needs Node.js 26 or newer. This computer has ${process.version}.`);
  process.exit(1);
}
const installed = 'node_modules/.package-lock.json';
if (!existsSync(installed) || statSync('package-lock.json').mtimeMs > statSync(installed).mtimeMs) {
  console.log('Installing what Ceao needs...');
  const result = spawnSync('npm ci --no-audit --no-fund', { stdio: 'inherit', shell: true });
  process.exit(result.status ?? 1);
}
