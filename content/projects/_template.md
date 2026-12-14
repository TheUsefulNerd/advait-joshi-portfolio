---
# ─────────────────────────────────────────────────────────────────────────────
# PROJECT TEMPLATE. Files starting with "_" are ignored by the site.
# Copy this file to content/projects/<slug>.md and fill it in.
#
# Format rules (the site uses a simple one-line-per-field parser):
#   - One field per line: `key: value`. No multi-line values.
#   - Quote any text that contains a colon (:) or a #.
#   - Lists use brackets: ["A", "B"]
#
# slug        URL id: lowercase, hyphenated, ASCII only -> /projects/<slug>
# title       Project name, shown on the card and page.
# tagline     One sentence. Card text (3 lines max) and link-preview description.
# status      One of: Live | Demo video | Completed | In progress | Archived
# tags        Tech / topics. The card shows the first 4, the page shows all.
# liveUrl     Deployed app. Shows the "Try it live" button. Leave "" if none.
# githubUrl   Repository. Shows the "Source code" button. Leave "" if none.
# videoUrl    Demo video. Shows "Watch the demo" and an embedded player.
#             Supported: YouTube (watch, youtu.be, shorts), Loom share links,
#             Google Drive file links (shared "Anyone with the link"),
#             or a direct .mp4 / .webm URL (e.g. /projects/my-demo.mp4 in public/).
# cover       Card image + link-preview image. Path under public/ (e.g.
#             /projects/my-project/cover.png) or full URL. Ideally 1200x630.
#             Leave "" to show the title's initials instead.
# sleeps      true if liveUrl is on a free tier that sleeps when idle (shows a
#             "first load can take up to a minute" note).
# order       Number. Lower comes first on /projects.
# date        YYYY-MM-DD. Used for sitemap lastmod and tie-breaking order.
# draft       true = hidden everywhere (page, grid, sitemap). Set false to publish.
# featured    true = the big card at the top of /projects (one project at a time).
# emoji       Shown on the card when there is no cover image.
# seriesUrl   Optional: blog post for a "Read the series" button (e.g. /blog/my-post).
# stages      Optional: number of parts in the series (shows a progress bar).
# stagesDone  Optional: how many parts are done.
# ─────────────────────────────────────────────────────────────────────────────
slug: "my-project"
title: "My Project"
tagline: "One sentence on what it does and why it matters."
status: "In progress"
tags: ["Python", "LangGraph", "FastAPI", "RAG"]
liveUrl: ""
githubUrl: ""
videoUrl: ""
cover: ""
sleeps: false
order: 10
date: "2026-12-12"
draft: true
---

## Problem

Who has the problem, what it costs them, and why existing options fall short. Two or three short paragraphs.

## What I built

The product in plain words: what a user does, what they get back. Link the live app and demo if they exist.

## Architecture

![Architecture diagram](/projects/my-project/architecture.png)

Walk through the diagram: main components, how data flows, where the model(s) sit.

## Key decisions and trade-offs

- **Decision:** what you chose, the alternative you rejected, and why.
- **Decision:** ...

## Evaluation / results

Numbers, not adjectives. How you measured, on what data, against what baseline.

| Metric | Baseline | This project |
| ------ | -------- | ------------ |
| Accuracy | 0.00 | 0.00 |
| p95 latency | 0 ms | 0 ms |
| Cost per 1k requests | $0.00 | $0.00 |

## What broke and what I'd change

Failures you hit in practice, what you learned, and what you'd do differently next time.

## Tech stack

- **Backend:** ...
- **Models:** ...
- **Data / storage:** ...
- **Frontend / hosting:** ...
