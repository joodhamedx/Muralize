// `npm run dev`: the website (Vite, with hot reload) and the enquiry API together.
// Vite proxies /api to the API server, so the questionnaire behaves as it will in production.
import { spawn } from 'node:child_process';

const procs = [
  ['web', 'npx', ['vite']],
  ['api', process.execPath, ['--watch', 'server/index.mjs']],
].map(([name, cmd, args]) => {
  const p = spawn(cmd, args, { stdio: ['ignore', 'pipe', 'pipe'], shell: process.platform === 'win32', env: { ...process.env, FORCE_COLOR: '1' } });
  const tag = name === 'web' ? '\x1b[35m[web]\x1b[0m ' : '\x1b[36m[api]\x1b[0m ';
  const pipe = (s, out) => s.on('data', (d) => out.write(String(d).split('\n').filter(Boolean).map((l) => tag + l).join('\n') + '\n'));
  pipe(p.stdout, process.stdout); pipe(p.stderr, process.stderr);
  p.on('exit', (code) => { if (code) console.error(`${tag}exited with code ${code}`); stop(); });
  return p;
});

let stopping = false;
function stop() { if (stopping) return; stopping = true; for (const p of procs) p.kill('SIGTERM'); }
process.on('SIGINT', stop); process.on('SIGTERM', stop);
