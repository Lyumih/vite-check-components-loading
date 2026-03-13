#!/usr/bin/env node
/**
 * Запускает dev-сервер и замеряет время до появления "Local: http" в выводе (cold start).
 * Выводит результат в stdout и в файл .cold-start-result для использования в бенчмарке.
 */
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

const root = path.join(__dirname, '..');
const env = { ...process.env, NX_DAEMON: 'false' };
const nxPath = path.join(root, 'node_modules', '.bin', 'nx');
const child = spawn(
  process.platform === 'win32' ? 'npx.cmd' : nxPath,
  process.platform === 'win32' ? ['nx', 'run', 'real:serve:development'] : ['run', 'real:serve:development'],
  { cwd: root, env, stdio: ['ignore', 'pipe', 'pipe'] }
);

const start = Date.now();
let resolved = false;

function finish(ms, reason) {
  if (resolved) return;
  resolved = true;
  try { child.kill('SIGTERM'); } catch (_) {}
  const result = { coldStartMs: ms, coldStartSec: Math.round(ms / 10) / 100, reason };
  console.log(JSON.stringify(result));
  fs.writeFileSync(path.join(root, '.cold-start-result'), `COLD_START_MS=${ms}\nCOLD_START_SEC=${result.coldStartSec}\n`);
  process.exit(0);
}

const timeout = 120000;
const t = setTimeout(() => finish(Date.now() - start, 'timeout'), timeout);

function onData(chunk) {
  const text = chunk.toString();
  process.stdout.write(text);
  if (/Local:\s*http/i.test(text)) {
    clearTimeout(t);
    finish(Date.now() - start, 'ready');
  }
}

child.stdout.on('data', onData);
child.stderr.on('data', onData);
child.on('error', () => finish(Date.now() - start, 'error'));
child.on('exit', (code) => {
  if (!resolved) finish(Date.now() - start, code !== 0 ? 'exit-' + code : 'exit');
});
