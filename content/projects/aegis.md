---
slug: aegis
title: AEGIS
tagline: An AI-assisted compliance engine for network devices, built for Smart India Hackathon 2026. It reads any vendor's config and checks it against CIS, NIST, DISA STIG and ISO rules, and the AI can never pass a control on its own.
status: Demo video
tags: ["Python", "FastAPI", "LLMs", "Security", "Evaluation", "Next.js"]
liveUrl: ""
githubUrl: "https://github.com/TheUsefulNerd/aegis"
videoUrl: "https://youtu.be/TNLwJxkQQEc"
cover: ""
sleeps: false
order: 1
date: 2026-09-29
draft: false
featured: true
emoji: 🛡️
---
## The problem

Built for Smart India Hackathon 2026, under NTRO's problem statement on multi-vendor network configuration compliance.

**My role:** I led our six-person team, SIX ORIGINS, and designed and built the system end to end, using Claude Code as my coding partner. One teammate worked with me in depth on the network security standards, and another reviewed the architecture and tested the generated code. The rest of the team handled testing, market research and the presentation.

Every network device (routers, firewalls, switches) has a configuration file, and every vendor writes it differently: plain CLI text, nested blocks, XML, JSON. Checking those configs against security benchmarks by hand is slow, and getting it wrong in the "looks fine" direction is the dangerous mistake. A compliance tool that says PASS when it shouldn't is worse than no tool.

## What I built

AEGIS takes a device's configuration in any of those formats, finds its security-relevant settings, and checks them against **39 hand-written rules across CIS, NIST SP 800-53, DISA STIG and ISO/IEC 27001**, plus **96 rules mapped from official DISA STIG releases**. The output is a PDF report: findings ordered by urgency, the exact config line each one rests on, how it was decided, and a paste-in fix.

When it meets syntax it has never seen, it asks a human once, and recognises that line instantly on every device after that. No code change, no redeploy. Adding a new vendor is one YAML file.

## How a config flows through it

1. **Redaction first.** Passwords, keys and community strings are replaced with placeholders before anything else runs. Originals never get stored, sent to an AI or returned.
2. **Fingerprint.** Detect the format and vendor, and read the device identity.
3. **Injection gate.** Any line shaped like an instruction to an AI is sent to human review *before any AI call*. Free-text fields never reach the AI at all.
4. **Tiered resolution.** Known patterns match instantly. Unknown lines go to an AI classifier with strict schema validation. Anything malformed or uncertain goes to a human, and the human's answer becomes a new pattern.
5. **Deterministic rules.** The verdict itself never comes from the AI. ACLs are evaluated in order, and an unreadable line gives *unknown*, never PASS.
6. **Signed report.** Every report is signed (Ed25519), and every human decision is hash-chained, so an edit after the fact is detectable.

## Key decisions

- **The AI can fail a control, but never pass one without a human.** A vendor default can also fail a rule but never pass one. Both rules exist because a false PASS is the costly error.
- **Undecided over guessed.** On real configs it had never seen, AEGIS leaves some checks undecided instead of guessing.
- **Runs fully offline.** It can use a local model, or no AI at all, in which case every unknown line goes to a person.

## Results

All of these are reproducible from the repo's eval scripts.

| Test | Result |
| ---- | ------ |
| 73 hand-labelled verdicts, 7 configs, 5 vendors | 73 of 73 correct, AI off or on |
| 7 real public configs it had never seen (labels committed before the first run) | First run: 0 false PASS. Current build: 41 of 41 decided verdicts correct, 15 left undecided |
| Prompt-injection lines reaching the AI | 0 of 52 |
| Processing time per new file | 8 to 17 s (was 2 to 12 minutes before batching) |

Four adversarial review rounds tried to make it report PASS on configs that don't deserve one. Every path they found is fixed and kept as a regression test.

## Limitations

- In cloud mode, config structure (not secrets) goes to the AI provider. Local and offline modes keep everything on your network.
- Redaction is regex-based and covers the common credential formats, not every one.
- Rule coverage is partial, and stated against the whole benchmark: 101 of 267 DISA STIG rules are automated, and the rest are reported as manual review.

## Tech stack

- **Backend:** FastAPI (Python 3.11), SQLAlchemy and SQLite, 314 offline tests in CI
- **Models:** Groq and Gemini, or any local OpenAI-compatible model (Ollama, vLLM); sentence-transformers for embeddings
- **Reports and tracing:** ReportLab, Langfuse
- **Frontend:** Next.js, React, Tailwind
