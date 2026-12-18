# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## 1.0.0

- Forked and published as `@lololabs/easyblocks-editor` with React 16.8–19 peer dependency support and bundled `@easyblocks/design-system`.
- Added `heightMode`, `documentRevision`, and `theme` (`"studio"` / `"classic"`) props on `<EasyblocksEditor />`.
- Added zero-reload page switching & in-place reset (`EditorBackendInitializer`, `EditorHistory.reset`, per-version `formId`).
- Added rAF-coalesced zero-copy `window.__easyblocksCanvasBridge`, idle-scheduled `useDataSaver` with `flushSave`, iframe/bridge teardown on unmount, and built-in Studio UI theme.

## [1.0.24](https://github.com/swellstores/easyblocks/compare/v1.0.23...v1.0.24) (2025-05-12)

**Note:** Version bump only for package @swell/easyblocks-editor

## [1.0.23](https://github.com/swellstores/easyblocks/compare/v1.0.22...v1.0.23) (2025-05-05)

### Bug Fixes

- send canvas data after editor reloading ([16725e7](https://github.com/swellstores/easyblocks/commit/16725e7102e18b97e3bbddbd525a871c85cd0d2a))

## [1.0.22](https://github.com/swellstores/easyblocks/compare/v1.0.21...v1.0.22) (2025-04-09)

**Note:** Version bump only for package @swell/easyblocks-editor

## [1.0.21](https://github.com/swellstores/easyblocks/compare/v1.0.20...v1.0.21) (2025-04-09)

**Note:** Version bump only for package @swell/easyblocks-editor

## [1.0.19](https://github.com/swellstores/easyblocks/compare/v1.0.18...v1.0.19) (2025-01-28)

**Note:** Version bump only for package @swell/easyblocks-editor
