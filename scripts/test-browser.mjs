// Explicit real-browser suite. Keep it serial to avoid competing GUI instances.
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
const result = spawnSync(process.execPath, [
  '--test', '--test-concurrency=1',
  'test/smoke.test.mjs',
  'test/dialogs.smoke.test.mjs',
  'test/popup-dialog-integration.test.mjs',
  'test/credential-guard-mcp.test.mjs',
], { cwd: root, env: { ...process.env, RUN_CHROME_TESTS: '1' }, stdio: 'inherit' });
if (result.error) console.error(result.error.message);
process.exit(result.status ?? 1);
