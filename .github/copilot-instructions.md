# {dev.talk} Website - Copilot Instructions

## Project Overview

Static community website built with **Eleventy (11ty)** and **Nunjucks templates**, hosted on Azure Static Web Apps. A monthly tech meetup site for Bournemouth/Dorset featuring sessions, speakers, venues, and event information.

**Key repos**: [devdottalkwebsite](https://github.com/mosoftwareenterprises/devdottalkwebsite)

## Architecture & Core Concepts

### Content Structure

- **Shared data files** hold events and sessions; templates render their content with Nunjucks macros.
- **YAML frontmatter** defines each page: layout, title, description, includeBlueskyPosts, permalink
- **Base layout** (`src/_includes/layout.njk`) provides HTML scaffold with header, footer, favicon, OG tags
- **Index page** (`src/index.njk`) composes feature-owned section templates.
- **Feature pages and assets** live under `src/features/`; reusable feature templates and build-time logic live under `src/_includes/features/`. Shared layout components stay in `src/_includes/`.
- **Tests** live under `tests/`, mirroring the relevant source directories.

### Component Patterns

**Reusable macros** under `src/_includes/features/` define repeating content blocks:

- `eventItem(...)` – renders event cards. It now accepts **either** a legacy parameter list or an `event` object from the shared data file.
- `sessionInfoItem(...)` – renders session entries. It now accepts **either** a legacy parameter list or a `session` object from the shared data file.

**Data sources:**

- Events data is stored centrally in `src/_data/events.json` with helper logic in `src/_data/events.js` that exposes `events.all`, `events.past`, and `events.upcoming`. Templates control which set to render via frontmatter field `eventScope` (`past`, `upcoming` or `all`).
- Sessions data is stored centrally in `src/_data/sessions.json` with helper logic in `src/_data/sessions.js` that exposes `sessions.allEvents`, `sessions.pastEvents`, and `sessions.upcomingEvents`. Templates control which set to render via frontmatter field `sessionScope` (`pastEvents`, `upcomingEvents` or `allEvents`).

Page templates invoke macros: `{% import "features/sessions/session-info-item.njk" as session %}`
then call: `{{ session.sessionInfoItem(sess) }}` with a session object from the data file.  
See [src/features/sessions/previous-sessions.njk](src/features/sessions/previous-sessions.njk) for examples.

### Image Handling

Custom Eleventy config (`.eleventy.js`) processes markdown images with extended attributes:

```markdown
![alt text](image.jpg){loading=lazy width=100%}
```

Transform extracts `{...}` attributes, encodes spaces in URLs, applies attributes to HTML `<img>` tags via JSDOM. Default: adds `loading="lazy"` if no attributes specified.

### Passthrough & Output

Eleventy copies static assets explicitly:

- CSS, JS, images, favicons, manifest → passed through to `_site/`
- Output location: `_site/` (configured in CI/CD)
- SWA config in `src/staticwebapp.config.json` routes redirects (e.g., `/next-event` → `/2026-march-location-info.html`)

## Development Workflow

### Setup

- **Runtime requirement**: Node 24 (enforced via `mise.toml`)
- **Tool**: [mise](https://mise.jdx.dev/) manages node/tooling and wraps npm commands
- **Install dependencies**: `mise install`
- **Build & serve**: use the provided mise tasks instead of calling npm directly:
  ```bash
  mise run build    # equivalent to `npm run build`, produces _site/
  mise start        #  serves with live reload
  mise run preview  # static server on :8080 after build
  ```

(The tasks are defined in `mise.toml` and mirror the npm scripts found in package.json.)

### Git Workflow

- Main branch auto-deploys via GitHub Actions → Azure Static Web Apps
- PR workflow: opens staging environment, closes on merge
- Merge strategy: standard (no special rebasing rules)

## Key Files & Directories

| Path                                                     | Purpose                                                                |
| -------------------------------------------------------- | ---------------------------------------------------------------------- |
| [src/features/](src/features/)                           | Feature pages and browser assets, including event location pages       |
| [src/_includes/layout.njk](src/_includes/layout.njk)     | Base HTML template with logo, styles, OG tags                          |
| [src/_includes/features/](src/_includes/features/)       | Feature-owned reusable templates and build-time logic                  |
| [src/_includes/](src/_includes/)                         | Shared layout and site-wide components                                |
| [.eleventy.js](.eleventy.js)                             | Config: image processing, markdown anchors, passthrough copy           |
| [src/styles.css](src/styles.css)                         | Main stylesheet                                                        |
| [src/features/community/bluesky.js](src/features/community/bluesky.js) | Bluesky social feed embed script                          |
| [staticwebapp.config.json](src/staticwebapp.config.json) | Azure SWA redirects & SPA fallback                                     |

## Common Tasks

**Add a new page**: Create it under `src/features/` in the relevant feature, with frontmatter, an explicit permalink, and content.
**Add index section**: Add its template under the appropriate `src/_includes/features/` slice and include it in [src/index.njk](src/index.njk).
**Add session/event**: Update the shared event and session data; see the event runbook in `readme.md`.

**Update redirect**: Edit [staticwebapp.config.json](src/staticwebapp.config.json) routes

**Reschedule a talk without a date**: Set its `eventID` to `0` and `status` to `upcoming` in `src/_data/sessions.json`, retaining its details. Remove its ID from the original event's `sessionIDs` in `src/_data/events.json`, and update the event title and overview if they mention the talk. Check the event page frontmatter, other promotional copy and ticketing information for stale references. Do not mark the whole event cancelled unless that is intended. See the rescheduling runbook in `readme.md`.

> ⚠️ When running any of the above locally, use `mise` commands (`mise run build`, `mise start`, etc.) rather than invoking `npm` directly. This ensures the correct Node version and environment flags are applied.

## Deployment

**CI/CD trigger**: Push to `main` branch  
**Pipeline**: `.github/workflows/azure-static-web-apps-*.yml`

- Installs mise + node 24
- Runs `npm ci` + `npm run build`
- Deploys `_site/` to Azure Static Web Apps
- PR creates staging environment automatically

## Development Conventions

- **File naming**: Kebab-case for .njk files (e.g., `previous-sessions.njk`)
- **Macro naming**: camelCase (e.g., `sessionInfoItem`, `eventItem`)
- **Frontmatter fields**: Consistent across pages (layout, title, description, permalink)
- **Data formats**: Use the existing shared data files for events and sessions; avoid introducing new data patterns.
- **Markdown content**: Use `.md` or `.njk`; markdown-it-anchor auto-generates heading anchors
- **Bluesky feed**: Include `includeBlueskyPosts: true` in frontmatter to load 3 posts
- **Styling**: All CSS must be in [src/styles.css](src/styles.css). Do NOT use inline `style` attributes in templates or markdown. Create new CSS classes instead and apply them via `class` attributes.

## Testing & Validation

- **Markdown lint**: [.markdownlint.json](.markdownlint.json) configured
- **Manual testing**: `npm start` locally before commits
- **PR validation**: GitHub Actions checks build succeeds

## Tools & Dependencies

| Package            | Role                                  |
| ------------------ | ------------------------------------- |
| @11ty/eleventy     | SSG core                              |
| @11ty/eleventy-img | Image optimization                    |
| jsdom              | DOM manipulation for image transforms |
| markdown-it-anchor | Auto heading anchors                  |

Vitest discovers all tests under `tests/`, organised to mirror the source tree.
