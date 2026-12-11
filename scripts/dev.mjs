import { execSync, spawn } from 'node:child_process';

const apiProc = spawn('node', ['server/index.mjs'], {
  stdio: 'inherit',
  shell: false,
});

const viteProc = spawn('npx', ['vite', '--configLoader', 'native'], {
  stdio: 'inherit',
  shell: true,
});

function shutdown() {
  for (const proc of [apiProc, viteProc]) {
    if (proc.pid) {
      try {
        execSync(`taskkill /pid ${proc.pid} /T /F`, { stdio: 'ignore' });
      } catch {
        proc.kill();
      }
    }
  }
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
viteProc.on('exit', (code) => {
  shutdown();
  process.exit(code ?? 0);
});
