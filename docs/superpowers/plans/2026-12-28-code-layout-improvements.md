# Code Layout Improvements Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Separate source assets from generated artifacts, document and enforce CSS ownership boundaries, centralize JSON loading, and remove the empty `lib` directory.

**Architecture:** Keep Eleventy and the existing feature slices, add one source-independent JSON loader beside site build utilities, move committed images under `src/assets/images/`, and make image generators use the Eleventy output directory instead of source directories.

**Tech Stack:** Eleventy 3, Node.js 24, Nunjucks, Vitest, Sharp, Playwright.

## Global Constraints

- Runtime is Node 24 as configured by `mise.toml`.
- Public image URLs remain unchanged.
- `src/styles.css` remains the global/site-wide stylesheet.
- Feature-owned CSS remains beside the owning feature.
- `.tilecache/` remains an ignored build cache.
- Generated cards and heroes must not be written beneath `src/`.
- All JSON reads used by build-time feature modules must go through `src/features/site/load-json.js`.
- The empty `lib/` directory must be removed.

---

### Task 1: Add a source-independent JSON loader

**Files:**
- Create: `src/features/site/load-json.js`
- Modify: `src/features/events/events.js`
- Modify: `src/features/sessions/sessions.js`
- Modify: `src/features/speakers/speakers.js`
- Modify: `src/features/events/register-event-images.js`
- Modify: `src/features/sessions/tile-images.js`
- Test: `tests/features/site/load-json.test.js`

**Interfaces:**
- Consumes: `src/features/site/load-json.js`
- Produces: `loadJson(relativePath)` for project-relative JSON paths and `loadSharedJson(filename)` for files in `src/_data/`

The implementation shall use module-relative resolution:

```js
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const sourceRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../.."
);

export function loadJson(relativePath) {
  const absolutePath = path.resolve(sourceRoot, relativePath);
  return JSON.parse(readFileSync(absolutePath, "utf8"));
}

export function loadSharedJson(filename) {
  return loadJson(path.join("src", "_data", filename));
}
```

- [ ] **Step 1: Write the failing loader test**

Create `tests/features/site/load-json.test.js`:

```js
import path from "node:path";
import { expect, it } from "vitest";
import { loadSharedJson } from "../../../src/features/site/load-json.js";

it("loads shared JSON independently of the process working directory", () => {
  const originalCwd = process.cwd();
  process.chdir(path.parse(originalCwd).root);
  try {
    expect(loadSharedJson("events.json")).toBeInstanceOf(Array);
    expect(loadSharedJson("sessions.json")).toBeInstanceOf(Array);
  } finally {
    process.chdir(originalCwd);
  }
});
```

- [ ] **Step 2: Run the test and verify it fails**

Run: `mise exec -- npm test -- tests/features/site/load-json.test.js`

Expected: FAIL because `src/features/site/load-json.js` does not exist.

- [ ] **Step 3: Implement the loader**

Create `src/features/site/load-json.js` with the module shown in the Interfaces section.

- [ ] **Step 4: Replace JSON reads in feature modules**

In `src/features/events/events.js`, replace the `fs`, `path`, and `fileURLToPath` imports and `eventsPath` logic with:

```js
import { loadSharedJson } from "../site/load-json.js";
```

Replace:

```js
const list = JSON.parse(fs.readFileSync(eventsPath, "utf-8"));
```

with:

```js
const list = loadSharedJson("events.json");
```

In `src/features/sessions/sessions.js`, use the same pattern:

```js
import { loadSharedJson } from "../site/load-json.js";
```

Replace its file read with `loadSharedJson("sessions.json")`.

In `src/features/speakers/speakers.js`, use `loadSharedJson("sessions.json")` and remove `fs`, `path`, `fileURLToPath`, and `sessionsPath`.

In `src/features/events/register-event-images.js`, import `loadSharedJson` and replace both `readFileSync()` calls with loader calls.

In `src/features/sessions/tile-images.js`, import `loadSharedJson`, remove `readFileSync`, and replace its file read with `loadSharedJson("sessions.json")`.

- [ ] **Step 5: Run targeted tests**

Run: `mise exec -- npm test -- tests/features/site/load-json.test.js tests/features/site/data-watch.test.js tests/_data/events-data-schema.test.js tests/_data/sessions-speaker-consistency.test.js`

Expected: PASS.

- [ ] **Step 6: Commit the loader change**

```bash
git add src/features/site/load-json.js src/features/events/events.js src/features/sessions/sessions.js src/features/speakers/speakers.js src/features/events/register-event-images.js src/features/sessions/tile-images.js tests/features/site/load-json.test.js
git -c core.pager=cat commit -m "refactor: centralize shared JSON loading" -m "Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>"
```

### Task 2: Move source images and pass them through Eleventy

**Files:**
- Move: `src/images/**` to `src/assets/images/**`
- Modify: `.eleventy.js`
- Modify: `tests/_data/sessions-image-files.test.js`
- Modify: `readme.md`

**Interfaces:**
- Consumes: public image paths stored in `src/_data/sessions.json`, such as `/images/speakers/alice.jpg`
- Produces: public `/images/...` URLs via Eleventy passthrough copy from `src/assets/images`

- [ ] **Step 1: Update the failing image reference test**

In `tests/_data/sessions-image-files.test.js`, change:

```js
const srcDir = join(process.cwd(), "src");
```

to:

```js
const assetsDir = join(process.cwd(), "src", "assets");
```

Change the disk lookup:

```js
!existsSync(join(srcDir, decodeURI(value.replace(/^\//, ""))))
```

to:

```js
!existsSync(join(assetsDir, decodeURI(value.replace(/^\/?/, ""))))
```

For public `/images/foo.png`, this resolves to `src/assets/images/foo.png`.

- [ ] **Step 2: Run the test and verify it fails**

Run: `mise run test -- tests/_data/sessions-image-files.test.js`

Expected: FAIL because files still exist under `src/images/`.

- [ ] **Step 3: Move the source image directory**

Run:

```powershell
Move-Item -Path src/images -Destination src/assets/images
```

- [ ] **Step 4: Update Eleventy passthrough copy**

In `.eleventy.js`, replace:

```js
eleventyConfig.addPassthroughCopy("src/images");
```

with:

```js
eleventyConfig.addPassthroughCopy({
  "src/assets/images": "images",
});
```

- [ ] **Step 5: Update image-generation source roots**

In `src/features/events/register-event-images.js`, set:

```js
sourceRoot: path.resolve("src"),
outputRoot: path.resolve("_site"),
```

In any direct image lookup code, public paths under `/images/` continue to resolve through `sourceRoot`: card and hero generation must translate `/images/foo.png` to `src/assets/images/foo.png`, not `src/images/foo.png`.

Update `imageDataUri()` in `src/features/speakers/generate-speaker-card-images.js`:

```js
const normalizedPath = imagePath.replace(/^\//, "");
const imageRelativePath = normalizedPath.startsWith("images/")
  ? path.join("assets", normalizedPath)
  : normalizedPath;
const absolutePath = path.join(sourceRoot, imageRelativePath);
```

- [ ] **Step 6: Update documentation**

In `readme.md`, add that committed images live in `src/assets/images/`, public URLs remain `/images/...`, generated images go to `_site/images/...`, and `.tilecache/` is not a source asset location.

- [ ] **Step 7: Run targeted tests**

Run: `mise exec -- npm test -- tests/_data/sessions-image-files.test.js tests/features/events/event-hero-images.test.js tests/features/speakers/speaker-card-images.test.js`

Expected: PASS.

- [ ] **Step 8: Commit the asset layout**

```bash
git add .eleventy.js src/assets src/images src/features/speakers/generate-speaker-card-images.js src/features/events/register-event-images.js tests/_data/sessions-image-files.test.js readme.md
git -c core.pager=cat commit -m "refactor: separate source and generated images" -m "Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>"
```

### Task 3: Make generated card and hero output build-only

**Files:**
- Modify: `src/features/events/register-event-images.js`
- Modify: `src/features/events/generate-event-hero-images.js`
- Modify: `src/features/speakers/generate-speaker-card-images.js`
- Test: `tests/features/events/event-hero-images.test.js`
- Test: `tests/features/speakers/speaker-card-images.test.js`

**Interfaces:**
- Consumes: `sourceRoot: path.resolve("src")`
- Consumes: `outputRoot: path.resolve("_site")`
- Produces: `_site/images/...` PNG files

- [ ] **Step 1: Add a failing generated-output boundary test**

In `tests/features/events/event-hero-images.test.js`, add:

```js
it("does not return or write source-relative paths outside an explicit output root", async () => {
  const outputRoot = await fs.mkdtemp(path.join(os.tmpdir(), "event-output-"));
  try {
    const files = await generateEventHeroImages({
      sessions,
      events,
      sourceRoot: path.join(process.cwd(), "src"),
      outputRoot,
    });
    expect(await fs.stat(path.join(outputRoot, files[0]))).toBeDefined();
  } finally {
    await fs.rm(outputRoot, { recursive: true, force: true });
  }
});
```

- [ ] **Step 2: Run the test and verify it fails or passes only against the old behavior**

Run: `mise exec -- npm test -- tests/features/events/event-hero-images.test.js tests/features/speakers/speaker-card-images.test.js`

Expected: if sourceRoot/outputRoot already function generically, this test will pass; add the implementation assertion below before relying on it.

The Eleventy registration assertion should be added to a test:

```js
import fs from "node:fs/promises";

it("configures event image generation to write into _site", async () => {
  const source = await fs.readFile(
    "src/features/events/register-event-images.js",
    "utf8"
  );
  expect(source).toContain('path.resolve("_site")');
  expect(source).not.toContain('path.resolve("src")' + "\n" +
    "      outputRoot");
});
```

- [ ] **Step 3: Update Eleventy registration**

Set `sourceRoot: path.resolve("src")` and `outputRoot: path.resolve("_site")` in `src/features/events/register-event-images.js`.

Keep the generators generic: their `outputRoot` argument remains required and tests use temporary directories.

- [ ] **Step 4: Run targeted generator tests**

Run: `mise run test -- tests/features/events/event-hero-images.test.js tests/features/speakers/speaker-card-images.test.js`

Expected: PASS and unchanged-file tests remain PASS.

- [ ] **Step 5: Commit the generated-output boundary**

```bash
git add src/features/events/register-event-images.js src/features/events/generate-event-hero-images.js src/features/speakers/generate-speaker-card-images.js tests/features/events/event-hero-images.test.js tests/features/speakers/speaker-card-images.test.js
git -c core.pager=cat commit -m "refactor: write generated images to _site" -m "Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>"
```

### Task 4: Standardize CSS ownership and remove `lib`

**Files:**
- Modify: `.eleventy.js`
- Modify: `readme.md`
- Delete: `lib/`
- Test: `tests/features/site/css-layout.test.js`

**Interfaces:**
- Consumes: `src/styles.css` and feature CSS files
- Produces: explicit passthrough mappings and documented ownership rules

- [ ] **Step 1: Write the CSS layout test**

Create `tests/features/site/css-layout.test.js`:

```js
import fs from "node:fs/promises";
import path from "node:path";
import { expect, it } from "vitest";

it("keeps global CSS at src/styles.css and feature CSS under feature directories", async () => {
  expect(await fs.stat(path.resolve("src/styles.css"))).toBeDefined();
  expect(await fs.stat(path.resolve("src/features/speakers/speaker-card.css"))).toBeDefined();
  expect(await fs.stat(path.resolve("src/features/sessions/speaker-slots.css"))).toBeDefined();
});

it("does not treat event hero CSS as a public passthrough asset", async () => {
  const config = await fs.readFile(".eleventy.js", "utf8");
  expect(config).not.toContain("event-hero/event-hero.css");
});
```

- [ ] **Step 2: Run the test and verify it passes or fail only on missing documented structure**

Run: `mise exec -- npm test -- tests/features/site/css-layout.test.js`

Expected: PASS because the source layout already matches. The test adds a guard for future drift.

- [ ] **Step 3: Make CSS passthrough ownership explicit**

In `.eleventy.js`, add a named CSS mapping table before `addPassthroughCopy`:

```js
  const featureStyles = {
    "src/features/community/bluesky.css": "bluesky.css",
    "src/features/community/supporters.css": "supporters.css",
    "src/features/sessions/speaker-slots.css": "speaker-slots.css",
    "src/features/speakers/speaker-card.css": "speaker-card.css",
    "src/features/speakers/speaker-session.css": "speaker-session.css",
    "src/features/speakers/speakers.css": "speakers.css",
  };
```

Replace the corresponding individual mappings with:

```js
  eleventyConfig.addPassthroughCopy(featureStyles);
```

Keep `src/*.css` passthrough copy as the global stylesheet passthrough.

- [ ] **Step 4: Document the ownership rule**

In `readme.md` Source structure section, state:

- `src/styles.css` owns global browser-site styles.
- Feature CSS remains beside the feature components.
- Event hero CSS is a private template used to render generated images.

- [ ] **Step 5: Remove the empty directory**

Run:

```powershell
Remove-Item -LiteralPath lib
```

- [ ] **Step 6: Run targeted tests**

Run: `mise exec -- npm test -- tests/features/site/css-layout.test.js tests/features/speakers/speaker-card.test.js tests/features/sessions/speaker-session-css.test.js tests/features/sessions/speaker-slots-page.test.js`

Expected: PASS.

- [ ] **Step 7: Commit CSS ownership and cleanup**

```bash
git add .eleventy.js readme.md tests/features/site/css-layout.test.js
git rm -r lib
git -c core.pager=cat commit -m "docs: clarify feature CSS ownership and remove lib" -m "Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>"
```

### Task 5: Run full verification

**Files:**
- Modify: `_site/` through build output only
- Test: `tests/**/*.test.js`

- [ ] **Step 1: Build the site**

Run: `mise run build`

Expected: Eleventy completes successfully.

- [ ] **Step 2: Verify public image paths**

Run:

```powershell
Test-Path _site/images
Test-Path _site/images/cropped
Get-ChildItem _site/images -Recurse -File | Select-Object -First 20 FullName
```

Expected: source image passthrough and generated `_site/images/...` files exist. No generated card or hero file exists beneath `src/images/` or `src/assets/images/`.

- [ ] **Step 3: Run the complete test suite**

Run: `mise run test`

Expected: PASS with no failures.

- [ ] **Step 4: Verify `lib` is absent and source assets are in the approved location**

Run:

```powershell
Test-Path lib
Test-Path src/assets/images
Test-Path src/images
git --no-pager status --short
```

Expected: `lib` is `False`, `src/assets/images` is `True`, `src/images` is `False`, and only intended changes remain.

- [ ] **Step 5: Commit any remaining implementation adjustments**

If verification reveals only formatting or test updates, run:

```bash
git add -A
git -c core.pager=cat commit -m "test: complete code layout verification" -m "Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>"
```
