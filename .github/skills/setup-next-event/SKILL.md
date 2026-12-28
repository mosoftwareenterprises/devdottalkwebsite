---
name: setup-next-event
description: Use when preparing the {dev.talk} website for an upcoming event—updating ticket info, event data, redirects, and creating a PR with worktree isolation
---

# Setup Next Event

## Overview

Promote a new upcoming event on the {dev.talk} website by updating event records, ticketing checkout IDs, site-wide redirects, and validating everything works. This skill ensures the event page, ticket link, and next-event redirect are ready for promotion immediately without breaking existing past events or current event pages.

**Core principle:** Always use an isolated git worktree and PR to prevent concurrent edits; validate build and redirects before merge.

## When to Use

- **New upcoming event needs promotion** – updating the event's photo album link, adding ticketing checkout ID, changing `/tickets` and `/next-event` site-wide
- **Coordinating with existing past events** – ensuring November event page stays accessible while December becomes the site-wide next-event redirect
- **Multiple edits across data files, config, and templates** – event JSON, sessions JSON, redirects config, and optional event page

**When NOT to use:**

- Rescheduling a talk with no new date (use the reschedule runbook in `readme.md` instead)
- Marking an event cancelled after it passes (handle separately after event date has passed)
- Minor one-file edits (use direct commit for small copy updates)

## Workflow

```
┌─ Collect Event Details ──┐
│  eventID, date, album    │
│  checkout ID, title      │
└────────┬─────────────────┘
         ▼
┌─ Create Isolated Worktree ─┐
│  Prevents concurrent edits  │
└────────┬────────────────────┘
         ▼
┌─ Update Event Data Files ───────────────────┐
│  1. src/_data/events.json (album, checkout) │
│  2. src/_data/sessions.json (status, links) │
│  3. src/staticwebapp.config.json (redirects)│
└────────┬──────────────────────────────────────┘
         ▼
┌─ Verify Data Consistency ───────────┐
│  • sessionIDs exist in sessions list │
│  • Sessions' eventID references work │
│  • Speaker bios/URLs present        │
└────────┬──────────────────────────────┘
         ▼
┌─ Validate Build & Runtime ──────────────────────┐
│  1. mise test (unit tests pass)                 │
│  2. mise run build (no generation errors)       │
│  3. Spot-check: event page, /tickets, /next-ev │
└────────┬───────────────────────────────────────────┘
         ▼
┌─ Create PR & Publish ─────────────┐
│  Single commit, semantic message  │
│  PR title references event details│
│  Title as link to ticketing URL   │
└───────────────────────────────────┘
```

## Steps

### 1. Collect Event Details

Gather before starting:

- **Event ID** (integer, unique in events.json)
- **Event date** (ISO format: `2027-01-20`)
- **Display date** (human-readable: `January 20th 2027`)
- **Event URL** (kebab-case: `/2027-january-location-info.html`)
- **Photo album URL** (publicly accessible HTTPS link to the event's photo album, not an individual image)
- **Checkout ID** (Luma checkout ID: `evt-XXXXX...`)
- **Luma slug** (from `/r/SLUG` link: `r4s310vc`)
- **Title & overview** (event tagline, description)
- **Session IDs** (array of linked sessions from `src/_data/sessions.json`)

**Spot-check:** Verify sessionIDs already exist in sessions.json and each has an `eventID` matching the event ID.

### 2. Create Isolated Worktree

**REQUIRED:** Always use a new worktree to prevent concurrent edits while other work is in progress.

```bash
# From repo root
git worktree add ../devdottalk-next-event main

cd ../devdottalk-next-event
git checkout -b setup/YYYY-MONTH-event

# Example:
git checkout -b setup/2027-january-event
```

**Why:** Multiple simultaneous branches on the same working directory cause merge conflicts and lost work. Worktrees isolate your changes.

### 3. Update Event Data Files

**File 1: `src/_data/events.json`**

Locate the event by ID or add it. Update/set these fields:

```json
{
  "id": 27,
  "date": "2027-01-20",
  "displayDate": "January 20th 2027",
  "url": "/2027-january-location-info.html",
  "title": "{dev.talk} - [event theme]",
  "photoUrl": "https://photos.app.goo.gl/EXAMPLE",
  "locationName": "Bournemouth University",
  "locationAddress": "Talbot Campus, Fern Barrow, Poole, Dorset, BH12 5BB",
  "venueName": "Room K101, Kimmeridge House",
  "sessionIDs": [49, 50],
  "lumaEventId": "evt-XXXXX",
  "overview": "Event description goes here"
}
```

`lumaEventId` drives the floating ticket button. Event pages use their own event's ID; the homepage and other pages use the earliest upcoming event with a `lumaEventId` (`events.nextTicketed`). Never hard-code a checkout ID in `src/features/site/partials/layout.njk`.

**Critical checks:**

- `photoUrl` links to the event's photo album, not an image file, and is not `"TODO"` or a placeholder
- Every ID in `sessionIDs` exists in `src/_data/sessions.json`
- `date` is ISO format (YYYY-MM-DD)
- `url` matches the page URL you're creating/updating

**File 2: `src/_data/sessions.json`**

Before changing `/next-event`, use its existing destination to find the previous event in `src/_data/events.json`. Set `status` to `"past"` for every session whose `eventID` matches that event's ID when promoting the new event. Preserve each session's other fields and leave sessions assigned to other events or `eventID: 0` unchanged. This moves the previous event's sessions out of upcoming listings immediately, even if its event date has not passed.

Verify every session in the event's `sessionIDs` has:

- Matching `eventID` field set to the event ID
- Speaker bios populated (not empty strings)
- Speaker URLs present (LinkedIn, website, etc.)
- Speaker photo URLs accessible

**File 3: `src/staticwebapp.config.json`**

Before changing `/next-event`, record its existing destination. That is the previous event URL, which needs the permanent 301 rules. For example, when moving `/next-event` from December 2026 to January 2027, update the redirects section as follows:

```json
{
  "route": "/tickets",
  "redirect": "https://lu.ma/[LUMA_SLUG]",
  "statusCode": 302
},
{
  "route": "/next-event",
  "redirect": "/2027-january-location-info.html",
  "statusCode": 302
},
{
  "route": "/2026-december-location-info",
  "redirect": "/2026-december-location-info.html",
  "statusCode": 301
},
{
  "route": "/2026-december-location-info.html",
  "redirect": "/2026-december-location-info.html",
  "statusCode": 301
}
```

**Rule:** `/tickets` points to the Luma ticketing URL; `/next-event` points to the new event page. For the previous `/next-event` destination, add any missing 301 rules: the extensionless URL redirects to its `.html` page, and the `.html` URL follows the existing event-page redirect pattern. Do not add these rules for the newly promoted event.

### 4. Verify Data Consistency

Before building, spot-check manually:

```bash
# From worktree root
# Check sessionIDs in events exist in sessions
grep -A5 '"id": 27' src/_data/events.json  # Find your event

# Check each session exists
grep -c '"id": 49' src/_data/sessions.json  # Should match, return 1

# Check session's eventID matches
grep -B1 -A3 '"id": 49' src/_data/sessions.json | grep eventID
```

**Validation checklist:**

- [ ] Every session ID in event's `sessionIDs` exists and has correct `eventID`
- [ ] Every session assigned to the previous `/next-event` event has `status: "past"`; new event sessions remain upcoming
- [ ] Speaker bios are not empty
- [ ] Speaker URLs and photo URLs are present (not empty strings)
- [ ] Event photo album URL is accessible and is not `"TODO"`
- [ ] `lumaEventId` is set on the event and matches the Luma event (the `/tickets` slug and checkout ID refer to the same event)

### 5. Validate Build & Runtime

```bash
# Run all three validations in order
mise test          # Must pass; if fails, fix tests first

mise run build     # Generates _site/; watch for JSON/Nunjucks errors

mise start         # Serves at http://localhost:8080 with live reload
```

**Spot-check in browser:**

1. **Event page exists:** http://localhost:8080/2027-january-location-info.html
   - Sessions render with speaker names and bios
   - Venue section visible (if `showVenueSection: true` in frontmatter)

2. **Redirects work:**
   - `/tickets` → Luma checkout URL
   - `/next-event` → event page
   - The previous event's extensionless URL returns 301 to its `.html` page, which remains accessible
   - The previous event's `.html` page has its 301 rule in the deployed configuration

3. **Upcoming events list:** http://localhost:8080/
   - January 2027 event appears at top of upcoming
   - Previous next-event (e.g., December) is no longer marked as next
   - No broken links or missing speaker cards

4. **Floating ticket button:**
   - On the homepage and the new event page, `data-luma-event-id` in the built HTML (`_site/index.html`) equals the new event's `lumaEventId`
   - Clicking opens Luma checkout for the new event

5. **Photo album:** Open the album URL. When the event appears in the previous events list, check its Photos link opens the album; `photoUrl` does not display an image.

**Stop if any check fails.** Debug before proceeding.

### 6. Create PR

**Commit once with semantic message:**

```bash
git add .

git commit -m "Setup January 2027 event (ID 27): photo, checkout, redirects

- Update events.json: photo album URL, Luma checkout ID
- Update staticwebapp.config.json: /tickets → Luma, /next-event → Jan event
- Verify sessions 49, 50 linked and speakers complete
- Validate: mise test, mise build, redirects working"
```

**Create PR:**

```bash
gh pr create \
  --title "Setup January 2027 event: ticket link & promotion" \
  --body "Promotes January 20 event, updates checkout ID, verifies sessions and speaker details."
```

**PR title options:**

- `Setup January 2027 event: ticket link & promotion`
- `Promote January 2027 event: photo, checkout, redirects`

**Wait for GitHub Actions.** Build must pass before merging.

### 7. Publish & Clean Up

After PR merges:

```bash
# Back in main repo root
git worktree remove ../devdottalk-next-event

# Verify site-wide /next-event in production now points to new event
# (Check 2-3 minutes after merge for Azure Static Web Apps propagation)
```

## Common Mistakes

| Mistake                                                    | Fix                                                                                          |
| ---------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Forgetting to update `/tickets` or `/next-event` redirects | Both must change together; test both in browser before PR                                    |
| `sessionIDs` reference non-existent sessions               | Grep `src/_data/sessions.json` to verify each ID exists                                      |
| Speaker bios are empty strings                             | Check session record; fill in before merge                                                   |
| `photoUrl: "TODO"` left as placeholder                     | Update to an accessible photo album URL; re-build and spot-check                             |
| Editing directly on main branch instead of worktree        | Restart: clean up stray edits, create worktree, branch from main                             |
| Skipping `mise test` or `mise build`                       | These catch data format errors; don't skip; fix failures before PR                           |
| Previous event's 301 redirects are missing                 | Use the old `/next-event` destination for the extensionless-to-HTML and event-page 301 rules |
| Merging PR before GitHub Actions passes                    | Always wait for build to succeed                                                             |

## Red Flags – STOP and Re-check

- `mise build` outputs JSON parse errors in events.json or sessions.json
- `mise test` fails (usually means macro or data linkage issue)
- Event page 404 or renders with "coming soon" despite sessions linked
- `/tickets` redirects to wrong URL or 404s
- `/next-event` still points to old event after build
- The previous event page's 301 rule is missing or the page is inaccessible
- Speaker card shows empty bio or missing image
- **Any of these = revert changes and debug before creating PR**

## Real-World Impact

Shipping a new event promotes it immediately site-wide:

- Ticket link goes live across all pages
- Next event redirect points visitors to new event page
- Past events remain accessible via permanent redirects
- Speaker bios and links drive visibility for presenters
- Build validation prevents broken redirects or malformed data reaching production

Skipping validation causes:

- Broken `/tickets` link (users can't buy tickets)
- `/next-event` pointing to wrong page (traffic misdirected)
- Missing speaker info (presenters lose visibility)
- Build fails in production (new event not published)

## See Also

- **Runbook: Add A New Event** – [readme.md](../../../readme.md#add-a-new-event-runbook) for monthly checklist
- **Runbook: Reschedule Talk** – [readme.md](../../../readme.md#reschedule-a-talk-with-no-new-date) for talks moving to different event
- **Data reference:** [events.json](../../../src/_data/events.json), [sessions.json](../../../src/_data/sessions.json), [redirects](../../../src/staticwebapp.config.json)
