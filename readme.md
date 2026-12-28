# {dev.talk} website

Built using [Eleventy Static Site Generator](https://www.11ty.dev/), and hosted on [Azure Static Web Apps](https://docs.microsoft.com/azure/static-web-apps/overview).

To build and run it locally, install [mise](https://mise.jdx.dev/), then run `mise start` in the root folder.

Production website at [https://devdottalk.uk](https://devdottalk.uk)

## Source structure

Pages, assets, templates and build-time logic live under
[`src/features/`](src/features/), grouped by capability. Event location pages
are in `src/features/events/locations/`; reusable templates live in each
feature's `partials/` directory, with shared layout components under
`src/features/site/partials/`. Eleventy excludes these partials from page
generation. Explicit page permalinks and asset passthrough mappings preserve
the public URLs.

- `src/styles.css` owns global browser-site styles.
- Feature CSS remains beside the feature components.
- Event hero CSS is a private template used to render generated images.

The JSON files in `src/_data/` remain the editable source of event and session
data. Eleventy registers global data providers from their feature modules in
`.eleventy.js`; event, session and speaker data refresh when the JSON changes
during watch mode. Markdown and HTML rendering is registered by
`src/features/site/register-rendering.js`.
Feature image-generation hooks are registered from `.eleventy.js`.

Committed source images live in `src/assets/images/`. Public image URLs remain
under `/images/...`, Eleventy copies the source assets to that public path,
and generated speaker-card and event-hero images are written to
`_site/images/...` only when no committed source image has the same public
path. `.tilecache/` is cache/output state, not a source asset location.

## Attendee comments

Edit [the comments data](src/_data/comments.json) to add or update homepage comments. Each entry has `commentText`, `commentLink`, `commenter`, and `commentDate` fields. Enter dates as `YYYY-MM-DD`; the six newest comments appear on the homepage, with undated comments last. Leave names or dates empty until they are known.

## Mise Tasks

```bash
mise run build       # Build: npm install → npm ci → npm run build
mise run test        # Run tests: npm run test
mise run test-watch  # Run tests in watch mode: npm run test:watch
mise run format      # Format all files with Prettier
mise start           # Start dev: build → test → npm start (watch)
```

## Code Quality & Pre-commit Hooks

This project uses **Husky** pre-commit hooks to automatically run formatting and tests on every commit.

### What Runs On Commit

When you commit, the following automatically execute:

1. **Prettier** - Formats all staged files
2. **Test suite** - Runs `npm run test`

The commit will be **blocked** if tests fail, ensuring no broken code is committed.

### Using Pre-commit Hooks

#### Normal Git Commits (Recommended)

```bash
git commit -m "Your message"
# Husky automatically runs format + tests
```

If the pre-commit hook fails:

- Fix the failing tests
- Stage the changes: `git add .`
- Run: `git commit -m "Your message"`

#### Bypass Hooks (If Needed)

```bash
git commit --no-verify -m "Skip pre-commit hooks"
```

#### Using Mise (Ensures Correct Node Version)

For guaranteed Node 24 compatibility:

```bash
mise exec -- git commit -m "Your message"
```

### Manual Formatting & Testing

```bash
# Format all files
mise run format

# Run tests
mise run test

# Format + test together
mise run format && mise run test
```

### Configuration Files

- **[.prettierrc](.prettierrc)** - Prettier formatting rules
- **[.prettierignore](.prettierignore)** - Files to skip during formatting
- **[.lintstagedrc](.lintstagedrc)** - Lint-staged configuration
- **[.husky/pre-commit](.husky/pre-commit)** - Pre-commit hook script

## Testing Guide

This project includes comprehensive unit tests for all Nunjucks components using [Vitest](https://vitest.dev/).

### Run Tests Locally

```bash
# Run tests once
mise x node@24 -- npm run test

# Run tests in watch mode (re-runs on file changes)
mise x node@24 -- npm run test:watch
```

### Tests on `mise start`

Tests automatically run before the development server starts:

```bash
mise test
```

If any test fails, the dev server will not start. Fix the failing tests and run again.

## Add A New Event (Runbook)

Use this monthly checklist to keep event updates complete.

- [ ] Create the event page in `src/features/events/locations/` (copy the previous month), then set frontmatter: `permalink`, `title`, `description`, `eventId`, `showVenueSection`.
- [ ] Add or update the event in `src/_data/events.json` with `id`, date/display fields, URL/title, location fields, `overview`, and `sessionIDs`.
- [ ] Add or update talks in `src/_data/sessions.json` with unique session `id`, matching `eventID`, speaker/title/description, `status`, `videoUrl`, and `slidesUrl`.
- [ ] Before updating `/next-event`, find the event it currently points to and set `status` to `past` for its assigned sessions. Do this when promoting the new event, even if the previous event date has not passed; leave unassigned or rescheduled sessions unchanged.
- [ ] To reserve an undisclosed speaker slot, start the session title with uppercase `ALLOCATED`. The session is hidden from public listings and counts as one filled slot, even without a speaker name.
- [ ] Keep event/session links in sync:
  - every `sessionIDs` entry must exist in sessions
  - every session with a nonzero `eventID = X` must be listed in event `id = X` `sessionIDs`; `eventID = 0` means no event is assigned
- [ ] If no talks are confirmed yet, keep `sessionIDs` empty and show "coming soon" content.
- [ ] Confirm the page wiring still works: `events.findById(eventId)`, `currentEvent.sessionIDs`, and `eventVenues.findByEvent(currentEvent)`.
- [ ] If using a new venue, add its template under `src/features/venues/partials/`, update `src/features/venues/eventVenues.js`, and map it in `venue-details.njk` in the partials directory.
- [ ] Update ticketing links:
  - `lumaEventId` (`evt-...`) on the event in `src/_data/events.json`. The floating ticket button on pages without an `eventId` (e.g. the homepage) uses the earliest upcoming event that has a `lumaEventId` (`events.nextTicketed`); do not hard-code an ID in `src/features/site/partials/layout.njk`
  - `/tickets` redirect in `src/staticwebapp.config.json`
  - `/next-event` redirect in `src/staticwebapp.config.json`
- [ ] When an event becomes past, add its event-page URL to `src/staticwebapp.config.json` as a permanent self-redirect (`route` and `redirect` use the same URL, with status code `301`) so the historical link stays stable.
- [ ] When promoting the next event, update `/next-event` in `src/staticwebapp.config.json` to the new upcoming event page; remove or update any outdated event-specific short links without removing historical event URLs.
- [ ] Update `src/_data/kofiSupporters.json` if new supporters were received.
- [ ] Optional polish: refresh images in `src/assets/images/`, verify `hideMainLogo`/`hideNextEventBanner`, and check month/title/ticket wording.
- [ ] Validate before commit:
  - run `mise test`
  - run `mise run build`
  - spot-check with `mise start`: new event page, `/next-event`, `/tickets`, floating ticket button
- [ ] Final sanity check: upcoming lists look right, speaker cards render correctly (or "coming soon" intentionally), venue visibility toggles with `showVenueSection`, and no broken links remain.
- [ ] Ensure all speakers for the event have a Bio, A Bio Pic Url, and a Url.
- [ ] Add the event photo url

## Reschedule a Talk With No New Date

1. In `src/_data/sessions.json`, retain the talk and speaker details, set `eventID` to `0` and ensure `status` is `upcoming`.
2. In `src/_data/events.json`, remove the session ID from the original event's `sessionIDs`. Update its title and overview to describe the remaining confirmed lineup; don't cancel the whole event unless it is actually cancelled.
3. Check the event page's frontmatter and content, other promotional copy and ticketing information for references to the old talk or event title. Update them where applicable.
4. Verify the talk appears in upcoming sessions without an assigned event and no longer appears in the original event's lineup. Check the event page and event listings for stale descriptions.
5. When a new date is confirmed, set the session's `eventID` to the new event's ID and add its ID to that event's `sessionIDs`; update the event's promotional details as needed.

## Test Structure

All tests live under `tests/`, with directories mirroring the related source.
Shared fixtures and test helpers also live there:

```text
tests/
├── _data/                   # Shared data tests
├── features/                # Feature tests, including mirrored partials/
├── fixtures/data.js         # Shared fake session and event data
└── helpers/nunjucks.js      # Nunjucks rendering utilities
vitest.config.js             # Discovers tests under tests/
```

### Mock Data

The `tests/fixtures/data.js` file contains:

- **`mockSessions`** - 4 fake sessions with IDs 999, 998, 997, 996
- **`mockEvents`** - 3 fake events with test event IDs

Mock data uses completely fake URLs and names to avoid conflicts with real website data when searching or indexing.

## Resources

- [Vitest Documentation](https://vitest.dev/)
- [Nunjucks Documentation](https://mozilla.github.io/nunjucks/)
- [Eleventy Documentation](https://www.11ty.dev/)

PRs welcome.

## Community Projects

The [`src/community-projects.md`](src/community-projects.md) page showcases blogs, articles, videos, GitHub repos, and websites created by {dev.talk} community members.

### How to Contribute

Adding your project takes a few minutes:

1. Open [`src/community-projects.md`](src/community-projects.md).
2. Find the section that best fits your project:
   - **Blogs & Personal Sites** — personal blogs or portfolio sites
   - **Articles** — published articles on Dev.to, Medium, personal blogs, etc.
   - **Videos** — YouTube videos, conference recordings, screencasts
   - **GitHub Repos & Open Source** — open source tools, libraries or experiments
   - **Websites & Apps** — live sites or apps you've built
3. Add a bullet point in this format:

   ```text
   - [Project Name](https://your-project-url) — A short description. *by [Your Name](https://your-profile-link)*
   ```

4. If your project doesn't fit an existing section, add a new `##` heading.
5. Submit a Pull Request — all community project contributions are welcome!

> Not sure how to raise a PR? Drop a message via [contactus@devdottalk.uk](mailto:contactus@devdottalk.uk).
