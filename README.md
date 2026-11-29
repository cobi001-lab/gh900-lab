# GH-900 Lab

Study lab for the GitHub Foundations (GH-900) exam. The goal is to use every feature from the official skills outline at least once, not just read about it.

## How tracking works

- One issue per official learning objective (36), plus two extras: booking the exam and the practice assessment.
- Labels: `domain-1` … `domain-7` for the exam domain, and `hands-on`, `theory-only` or `practice` for the type of work.
- Milestones `W1` … `W6`, one per study week.
- All issues live in the org project "GH-900 Study".

Each issue lists its lab tasks. An issue is done when the labs are finished and the notes are written.

## Seeding the issues

The issues come from `tracking/objectives.json`. The script skips issues that already exist and stops before creating anything if a milestone is missing.

```bash
node scripts/seed-issues.mjs --dry-run            # list titles only
node scripts/seed-issues.mjs --project <number>   # create missing issues and add them to the project
node --test "scripts/*.test.mjs"                  # run the tests
```

Requires Node 20+ and the GitHub CLI with the `project` scope.

## Content

`site/` holds a minimal static page for the GitHub Pages lab. Everything else in this repo (license, CODEOWNERS, issue forms, workflows, dev container) is added during the labs.
