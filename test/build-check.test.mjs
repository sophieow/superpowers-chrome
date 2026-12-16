import { strict as assert } from 'node:assert';
import { spawnSync } from 'node:child_process';
import { chmodSync, copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { realChromeSkipReason } from './helpers/real-chrome.mjs';

describe('local validation lifecycle', () => {
  it('requires explicit opt-in for an installed real browser', () => {
    assert.match(realChromeSkipReason(true, {}), /opt-in/);
    assert.equal(realChromeSkipReason(true, { RUN_CHROME_TESTS: '1' }), false);
    assert.equal(realChromeSkipReason(false, { RUN_CHROME_TESTS: '1' }), 'Chrome not installed');
  });

  for (const mode of ['fresh', 'stale', 'failed']) {
    it(`preserves the original bundle after a ${mode} verification build`, () => {
      const root = mkdtempSync(join(tmpdir(), 'bundle-check-test-'));
      try {
        for (const name of ['scripts', 'bin', 'mcp/src', 'mcp/dist', 'mcp/node_modules']) {
          mkdirSync(join(root, name), { recursive: true });
        }
        copyFileSync(new URL('../scripts/check-bundle-fresh.sh', import.meta.url), join(root, 'scripts/check.sh'));
        writeFileSync(join(root, 'mcp/package.json'), '{}');
        writeFileSync(join(root, 'mcp/tsconfig.json'), '{}');
        writeFileSync(join(root, 'mcp/src/index.ts'), '// source');
        writeFileSync(join(root, 'mcp/dist/index.js'), 'original\n');
        const npm = join(root, 'bin/npm');
        writeFileSync(npm, '#!/bin/bash\nmkdir -p dist\nif [ "$BUILD_TEST_MODE" = fresh ]; then echo original > dist/index.js; else echo changed > dist/index.js; fi\nif [ "$BUILD_TEST_MODE" = failed ]; then exit 7; fi\n');
        chmodSync(npm, 0o755);
        const result = spawnSync('bash', [join(root, 'scripts/check.sh')], {
          cwd: tmpdir(),
          env: { ...process.env, PATH: `${join(root, 'bin')}:${process.env.PATH}`, BUILD_TEST_MODE: mode },
          encoding: 'utf8',
        });
        assert.equal(result.status, mode === 'fresh' ? 0 : 1, result.stderr);
        assert.equal(readFileSync(join(root, 'mcp/dist/index.js'), 'utf8'), 'original\n');
      } finally {
        rmSync(root, { recursive: true, force: true });
      }
    });
  }
});
