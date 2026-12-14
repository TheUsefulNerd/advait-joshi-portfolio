---
slug: support-triage-agent
title: AI Support Triage Agent
tagline: Ranked 66 of 1,309 at HackerRank Orchestrate 2026, as a solo, under-24-hour build. It classifies and answers support tickets for three companies, and hands risky ones to a human before the AI ever sees them.
status: Completed
tags: ["Python", "RAG", "BM25", "LLMs", "Pydantic"]
liveUrl: ""
githubUrl: "https://github.com/TheUsefulNerd/Support-Triage-AI-Agent"
videoUrl: ""
cover: ""
sleeps: false
order: 3
date: 2026-05-02
draft: false
emoji: 🎫
---
## The problem

My solo submission for the HackerRank Orchestrate hackathon (May 2026), built in under 24 hours. It ranked **66 out of 1,309**. The task: triage, classify and respond to support tickets for three very different companies (HackerRank, Claude by Anthropic, and Visa India), using only each company's own documentation.

A support agent that answers confidently and wrongly, or answers a ticket that should have gone to a person, does real damage. So the design starts from safety, not from the model.

## How it works

One straight pipeline, no multi-agent framework, for low latency and consistent output:

1. **Normalise** the ticket.
2. **Score the risk.** Twelve signals (identity theft, prompt injection, grade manipulation, data deletion and more) add up to a score. Above 0.75, the ticket is escalated straight away and the LLM is skipped entirely.
3. **Retrieve** with BM25 from the company's documentation, boosting the ticket's own company so answers don't leak across companies.
4. **Classify and respond** in a single LLM call that returns every field as strict JSON, including the model's own confidence.
5. **Finalise.** If confidence is below 0.5, the ticket is escalated instead of answered.

## Key decisions

- **BM25 instead of embeddings.** Deterministic, free, no API calls, sub-millisecond. For short support docs, keyword search was the right tool.
- **One LLM call, not two.** Classification and response come back together, halving the round trips.
- **Specific escalations.** Nine templates, so a billing issue is told it went to the billing team, not "I don't know".
- **No fabrication.** The prompt forbids URLs, policies or phone numbers that aren't in the docs, and Pydantic validation rejects malformed output.
- **Resilience.** Exponential backoff on rate limits, and a local cache so re-runs skip repeat calls.

## Tech stack

- **Language:** Python
- **Model:** Llama 4 Scout on Groq
- **Retrieval:** rank_bm25 over header-aware markdown chunks
- **Validation:** Pydantic
