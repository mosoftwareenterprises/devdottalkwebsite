# Code Layout Design

## Goal

Separate committed source assets from generated build artifacts, make CSS ownership explicit, replace cwd-relative JSON reads with a shared loader, and remove the unused `lib` directory.

## Asset Layout

Committed source images move from `src/images/` to `src/assets/images/`.

Eleventy passthrough copy maps `src/assets/images/` to the public `images/` directory. Existing public URLs remain unchanged.

Generated cards and event hero images must not be written beneath `src/`. Their build output is:

- `_site/images/<year>/<month>/<generated-file>.png`
- `_site/images/cropped/<cached-tile-file>.<ext>`

The `.tilecache/` directory remains a build cache for cropped source images and is ignored by Git. It is copied into `_site/images/cropped/` only by Eleventy passthrough copy.

The existing root static assets in `src/` remain in place unless a future change explicitly targets them. The scope of this change does not rename asset filenames or relocate non-image source assets.

## CSS Ownership

`src/styles.css` is the global, site-wide stylesheet.

Feature-owned CSS remains adjacent to the feature that owns it, including speaker, session, community, and event component styles. Passthrough mappings in `.eleventy.js` remain explicit.

`event-hero.css` is an internal template for generated event hero images, not a browser stylesheet.

No CSS migration into `src/styles.css` is required for this change.

## Shared JSON Loading

Add `src/features/site/load-json.js`.

The module resolves paths from `import.meta.url` or an equivalent source-file-independent absolute path API. It provides read-only JSON loading for:

- `src/_data/events.json`
- `src/_data/sessions.json`
- Any future shared JSON data that needs the same behavior

Event, session, and speaker data providers use the shared loader. Image-generation registration and tile-image generation also use it instead of `readFileSync()` calls based on `process.cwd()`.

The loader should not cache data across Eleventy builds when watch mode is active, because JSON changes must remain visible to subsequent builds.

## `lib` Directory

Remove the empty `lib/` directory.

## Verification

Tests cover:

- Shared JSON loading from a directory other than the repository root.
- Existing public image URLs remain unchanged after source asset relocation.
- Generated cards and hero images are excluded from source directories.
- Eleventy build produces the expected public card, hero, and cropped-tile paths.

The repository must pass the complete Vitest suite and a clean Eleventy build.
