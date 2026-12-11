# setup-next-event Skill - Quick Reference

## Skill File

📍 **Location:** `docs/superpowers/skills/setup-next-event.SKILL.md`

## One-Line Summary

**Always use a worktree and validate build before merging—setup an upcoming event with its photo album link, ticketing checkout, and site-wide redirects.**

## When to Use This Skill

✅ **USE:**

- New upcoming event needs promotion (photo album URL, ticketing checkout ID)
- Coordinating `/tickets` and `/next-event` redirects
- Multiple edits across events.json, sessions.json, staticwebapp.config.json

❌ **DON'T USE:**

- One-word typo fix → direct commit
- Rescheduling a talk → use readme.md reschedule runbook
- Redirect update only → direct edit + spot-check

## 7-Step Workflow

```
1. Collect event details (ID, date, photo album URL, checkout ID)
   ↓
2. Create worktree: git worktree add ../devdottalk-next-event main
   ↓
3. Update files:
   • src/_data/events.json (photo album URL, checkout ID)
   • src/_data/sessions.json (verify sessionIDs exist + speaker bios)
   • src/staticwebapp.config.json (record old /next-event; update /tickets and /next-event; add missing 301 rules for the old destination)
   ↓
4. Verify data consistency (grep to confirm links)
   ↓
5. Validate: mise test → mise run build → mise start
   ↓
6. Spot-check in browser: event page, /tickets, /next-event, upcoming list
   ↓
7. Create PR + wait for GitHub Actions build to pass
```

## Critical Rules (Never Violate)

🚫 **MUST CREATE WORKTREE FIRST** – prevents concurrent edits
🚫 **MUST UPDATE /tickets AND /next-event TOGETHER** – both redirects
🚫 **MUST ADD THE PREVIOUS EVENT'S 301 RULES** – use the old `/next-event` destination, not the new event URL
🚫 **MUST RUN mise test + mise build** – catches JSON/Nunjucks errors
🚫 **MUST SPOT-CHECK IN BROWSER** – verify redirects actually work
🚫 **MUST WAIT FOR GITHUB ACTIONS** – don't merge before build passes

## Common Mistakes (Stop & Debug)

| ❌ Mistake                                   | ✅ Fix                                                         |
| -------------------------------------------- | -------------------------------------------------------------- |
| `sessionIDs` reference non-existent sessions | Grep sessions.json to verify each ID exists                    |
| Speaker bios are empty strings               | Update session record; fill bio in before merge                |
| `/tickets` redirects to wrong URL            | Update both `/tickets` and `/next-event` as pair               |
| `photoUrl: "TODO"` left as placeholder       | Update to an accessible photo album URL; re-build & spot-check |
| `mise build` fails                           | Usually JSON error; check syntax in updated files              |
| `/next-event` still points to old event      | Rebuild locally to verify staticwebapp.config.json changes     |

## Commands Cheatsheet

```bash
# Start worktree
git worktree add ../devdottalk-next-event main
cd ../devdottalk-next-event
git checkout -b setup/YYYY-MONTH-event

# Verify data consistency
grep '"id": 73' src/_data/sessions.json
grep -A5 '"id": 27' src/_data/events.json

# Validate (all three, in order)
mise test
mise run build
mise start  # then open browser to http://localhost:8080

# After validation, create PR
git add .
git commit -m "Setup January 2027 event: photo, checkout, redirects"
gh pr create --title "Setup January 2027 event: ticket link & promotion"

# After merge, clean up worktree
git worktree remove ../devdottalk-next-event
```

## Browser Spot-Checks

1. **Event page:** http://localhost:8080/2027-january-location-info.html
   - Sessions render with speaker names ✓
   - Venue section visible ✓

2. **Redirects:**
   - `/tickets` → Luma checkout ✓
   - `/next-event` → event page ✓

3. **Homepage:** http://localhost:8080/
   - New event at top of upcoming ✓
   - No broken speaker cards ✓
   - Floating button uses correct checkout ID ✓

4. **Photo album:** Open the album URL; when listed in previous events, its Photos link opens the album ✓

## Real-World Impact

**Doing it right:**

- Ticket link goes live across site
- Visitors directed to new event page
- Speaker bios drive visibility
- Build validation prevents production errors

**Skipping steps:**

- Broken `/tickets` = no ticket sales ❌
- Wrong `/next-event` = traffic misdirected ❌
- Missing speaker bios = presenters invisible ❌
- Build fails = event not published ❌

## See Also

- Full skill: `docs/superpowers/skills/setup-next-event.SKILL.md`
- Event runbook: `readme.md` → "Add A New Event"
- Reschedule runbook: `readme.md` → "Reschedule a Talk With No New Date"
