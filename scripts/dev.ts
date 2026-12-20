// For building Ceao: both parts restart by themselves when a file changes.
import { spawn } from 'node:child_process';

const run = (args: string[]) => spawn(process.execPath, args, { stdio: 'inherit' });
const children = [
  run(['--watch-path=apps/server', '--watch-path=packages', 'apps/server/src/main.ts']),
  run(['node_modules/vite/bin/vite.js', 'apps/web']),
];
const stop = () => children.forEach((child) => child.kill());
children.forEach((child) => child.on('exit', stop));
process.on('SIGINT', stop);
