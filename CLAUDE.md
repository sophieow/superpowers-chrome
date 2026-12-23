# Superpowers Chrome development

Use feature branches for development. Reserve `main` for stable releases.
Keep changes focused on the requested behavior and verify them locally.

## Working on the plugin

- The MCP server starts in `mcp/src/index.ts`. It loads the shared Chrome
  DevTools Protocol library from `skills/browsing/chrome-ws-lib.js`. See
  [CDP notes](docs/cdp/INDEX.md) for protocol-specific behavior.
- Keep stdout clear for MCP messages. Log diagnostics to stderr with
  `console.error()`.
- For source changes run `npm run build`, check startup with
  `node mcp/dist/index.js` and restart any test worker using the old build.
  Commit the rebuilt `mcp/dist/index.js` with its source. Exclude
  `node_modules/` and other build output.
- Run `npm test` for lint, bundle freshness and tests without Chrome.
  [Browser tests](README.md#local-validation) run separately with
  `npm run test:browser`. Use disposable profiles, account for the headed
  check and verify cleanup. Run these tests before releasing browser changes.
- After bridge, dialog or MCP changes and before releases, run the
  [agent scenarios](docs/maintenance.md#agent-driven-test-scenarios).
  Add focused scenarios for uncovered real-use bugs and new agent-visible behavior.

## Maintenance and releases

Consult the [maintenance guide](docs/maintenance.md) for build details,
debugging, versioning, distribution and release procedures. For a release
follow the [release process](docs/maintenance.md#release-engineering-process)
and [checklist](docs/maintenance.md#release-checklist-template). Keep root
and MCP versions identical and update the changelog. Skill metadata has its
own version. Only tag, publish or update the marketplace for an authorized release.
