# Task 3 Report

## RED evidence

- Added explicit `outputRoot` contract tests for event heroes and speaker cards.
- Before implementation, both targeted tests failed because omission produced Node's generic `"path" argument must be of type string. Received undefined"` error instead of identifying `outputRoot`.

## GREEN evidence

- Added explicit `outputRoot` validation to both generators.
- `mise run test -- tests/features/events/event-hero-images.test.js tests/features/speakers/speaker-card-images.test.js`
- Result: 2 test files passed, 20 tests passed.
- The Eleventy registration assertion passed: `register-event-images.js` contains `path.resolve("_site")` and uses `path.resolve("src")` as `sourceRoot`.
- The temporary `outputRoot` boundary test passed and the existing unchanged-file tests passed.

## Files changed

- `src/features/events/generate-event-hero-images.js`
- `src/features/speakers/generate-speaker-card-images.js`
- `tests/features/events/event-hero-images.test.js`
- `tests/features/speakers/speaker-card-images.test.js`
- `.superpowers/sdd/2026-12-28-code-layout-improvements/task-3-report.md`

`src/features/events/register-event-images.js` was self-reviewed and already had the required `sourceRoot: path.resolve("src")` and `outputRoot: path.resolve("_site")`; no change was needed.

## Self-review findings

- Generated paths remain relative public URLs such as `images/.../*.png`.
- Generator writes use `outputRoot` only; source assets remain read-only inputs.
- Temporary `outputRoot` behavior remains supported.
- Existing unchanged-image `mtime` behavior remains covered and passing.

## Concerns

- No concerns.
