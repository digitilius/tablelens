# Changelog

All notable changes to `@digitilius/tablelens` are documented in this file.

## [0.1.0] - 2026-12-28

Initial public release of Digitilius TableLens.

### Added

- Focus+context table visualization with 18px compact bar-rows, inline labels, and expandable focal rows (`×` collapse button, click-to-toggle, `Escape`).
- Column sorting, search, group/kind filtering, reusable categorical `valueFilters`, dual-handle `rangeFilter`, and anomaly filtering/badges.
- Outlier-resistant bar scaling (`linear`, configurable `clipped` percentile up to `99.99`, `log`), `scaleScope: 'visible'`, per-column scale override, and overflow hatch indicators.
- Opt-in `rowActionLabel`, customizable UI `labels` (i18n), light/dark theme tokens, strict VS Code webview CSP compatibility, zero runtime dependencies, Apache-2.0 license.
