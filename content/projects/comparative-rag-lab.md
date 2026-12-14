---
slug: comparative-rag-lab
title: Comparative RAG Lab
tagline: An enterprise RAG system built by experiment, not guesswork. Every stage tests several strategies against the same golden dataset, scored on quality and production cost.
status: In progress
tags: ["Python", "RAG", "Vector DBs", "Guardrails", "Evaluation"]
liveUrl: ""
githubUrl: ""
videoUrl: ""
cover: ""
sleeps: false
order: 2
date: 2026-07-03
draft: false
featured: false
emoji: 🧪
seriesUrl: /blog/comparative-rag-lab-evaluation-dataset
stages: 8
stagesDone: 1
---
## What it is

A "Financial Q&A Bot" over three public annual reports: Apple's FY2025 10-K, Tesla's FY2025 10-K and Infosys's Integrated Annual Report 2024-25. Three very different documents: a clean SEC filing, a narrative-heavy one, and a regulatory format full of images and tables.

## How it works

The project is split into two pipelines:

1. **Ingestion:** document loading and parsing, splitting and chunking, embeddings and vector stores, and ingestion guardrails (PII redaction, content moderation, data filtering).
2. **Inference:** UI, query processing, retrieval, the LLM, and inference guardrails (input validation, output grounding, escalation).

For every stage I implement several valid strategies and run them against the same corpus and the same 30-question golden dataset. Every comparison reports a **quality metric** (is the answer right?) and a **systems metric** (is it viable in production?).

## The series

1. Evaluation dataset ✓
2. Document parsing
3. Chunking
4. Vectorization
5. Retrieval
6. Guardrails
7. Observability
8. The best pipeline, benchmarked against a naive baseline
