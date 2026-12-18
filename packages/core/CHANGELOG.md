# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## 1.0.0

- Forked and published as `@lololabs/easyblocks-core` with React 16.8–19 peer dependency support.
- Added rAF-throttled `--shopstory-viewport-width` updates, memoized `mergedComponents`, and `EMPTY_EXTERNAL_DATA` in `<Easyblocks />`.
- Added zero-copy same-origin `window.parent.__easyblocksCanvasBridge` subscription with `postMessage` fallback in `EasyblocksCanvasProvider`.
- Stabilized `EasyblocksMetadataProvider` context value and `ComponentBuilder` list keys (`_id`) + `React.memo`.
- Added `renderBox`, `resolveTextValue`, `getSectionPaintStyle`, `IndexedDBBackend`, and `createIndexedDBBackend`.

## [1.0.24](https://github.com/swellstores/easyblocks/compare/v1.0.23...v1.0.24) (2025-05-12)

**Note:** Version bump only for package @swell/easyblocks-core

## [1.0.23](https://github.com/swellstores/easyblocks/compare/v1.0.22...v1.0.23) (2025-05-05)

### Bug Fixes

- allow null to be the default value ([c3735ff](https://github.com/swellstores/easyblocks/commit/c3735ffbe9a5835d4fb3fd3b08e27c54fdcc16fe))

## [1.0.22](https://github.com/swellstores/easyblocks/compare/v1.0.21...v1.0.22) (2025-04-09)

**Note:** Version bump only for package @swell/easyblocks-core

## [1.0.21](https://github.com/swellstores/easyblocks/compare/v1.0.20...v1.0.21) (2025-04-09)

**Note:** Version bump only for package @swell/easyblocks-core

## [1.0.19](https://github.com/swellstores/easyblocks/compare/v1.0.18...v1.0.19) (2025-01-28)

**Note:** Version bump only for package @swell/easyblocks-core
