# Setup Next Event Skill - Summary

## What Was Created

A comprehensive skill for preparing the {dev.talk} website for upcoming events has been created at:

**`docs/superpowers/skills/setup-next-event.SKILL.md`**

## Why This Skill

The setup-next-event skill encodes best practices for a multi-step, error-prone process that involves:

1. **Multiple data files** (events.json, sessions.json, staticwebapp.config.json)
2. **Configuration changes** (site-wide redirects for /tickets and /next-event)
3. **Git workflow** (worktree isolation, PR creation)
4. **Validation** (build, tests, runtime spot-checks)

Without guidance, users might:
- Edit directly on main branch (risk conflicts)
- Forget to validate before merging (broken redirects in production)
- Overlook speaker data consistency (missing bios or photo URLs)
- Skip one of the redirects (/tickets OR /next-event but not both)
- Forget to verify sessionIDs exist in sessions.json

## Skill Features

The skill enforces through its design:

### ✅ Always First: Worktree Creation
```bash
git worktree add ../devdottalk-next-event main
cd ../devdottalk-next-event
git checkout -b setup/YYYY-MONTH-event
```
Prevents concurrent edits while other work is in progress. Non-negotiable even under time pressure.

### ✅ Structured File Updates
1. **events.json** – Add/update event with photo URL and checkout ID
2. **sessions.json** – Verify (don't modify unless new sessions added)
3. **staticwebapp.config.json** – Update /tickets AND /next-event redirects together

### ✅ Mandatory Validation (Before PR)
- `mise test` – Unit tests must pass
- `mise run build` – No JSON/Nunjucks errors
- `mise start` – Live browser spot-checks of:
  - Event page exists and renders
  - Redirects work correctly
  - Upcoming events list shows new event at top
  - Floating ticket button uses correct checkout ID

### ✅ Common Mistakes & Red Flags Table
Specific failures that require stopping and debugging before PR.

### ✅ Real-World Impact
Explains why validation matters: broken /tickets means no ticket sales; wrong /next-event means traffic misdirected.

## Usage

**When this skill applies:**
- New upcoming event needs promotion (photo, checkout ID, redirects)
- Coordinating with existing past events (November stays accessible while December becomes "next event")
- Multiple coordinated edits across data files and config

**When to skip:**
- Simple one-word typo fix → direct edit
- Rescheduling a talk → use reschedule runbook in readme.md
- Promotional redirect update only → direct edit, spot-check

## Testing

The skill was validated with pressure-test scenarios:

### Baseline Test (without skill)
Agent covered most steps but lacked emphasis on:
- Worktree isolation requirement
- Mandatory validation sequence
- When to stop and debug

### GREEN Test (with skill present)
Agent correctly:
- Started with worktree creation
- Updated all three files in correct order
- Insisted on all validation steps
- Explicitly rejected skipping validation under time pressure
- Cited skill guidance when challenged

Result: **Skill successfully enforces discipline and prevents common failures.**

## File Location

```
devdottalkwebsite/
└── docs/superpowers/
    ├── skills/
    │   └── setup-next-event.SKILL.md         ← New skill
    ├── specs/
    │   └── 2026-11-23-december-event-design.md  (example from spec)
    └── plans/
        └── 2026-11-23-december-event-promotion.md
```

## Next Steps

1. **Copy to your skills directory** (if running Copilot CLI/Gemini CLI):
   ```bash
   cp docs/superpowers/skills/setup-next-event.SKILL.md ~/.claude/skills/
   # or on Copilot: ~/.copilot/skills/
   ```

2. **Use the skill** when setting up a new event:
   - Ask Copilot to reference the skill
   - Or load it explicitly with `/skill setup-next-event`

3. **Example usage:**
   ```
   I need to promote the January 2027 event (ID 27).
   Event date: 2027-01-20
   Photo: https://example.com/jan-photo.jpg
   Luma checkout: evt-JAN27CHECK123
   Sessions: 73, 74
   
   Please use the setup-next-event skill to guide me through this.
   ```

## Maintenance

The skill is self-contained and doesn't require updates unless:
- Project changes data file structure significantly
- New validation steps become necessary
- Common mistakes list grows from real-world experience

**To update:** Edit `docs/superpowers/skills/setup-next-event.SKILL.md` and re-test with pressure scenarios.

---

**Committed:** Yes, to `main` branch with full test suite passing (249 tests ✓)
