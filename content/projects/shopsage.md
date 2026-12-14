---
slug: shopsage
title: ShopSage
tagline: An AI shopping assistant that never recommends something over budget, out of stock or in the wrong size, with hybrid search, memory across visits, and an eval of 100+ queries.
status: In progress
tags: ["Python", "RAG", "Qdrant", "Supabase", "Hybrid search", "Streamlit"]
liveUrl: ""
githubUrl: "https://github.com/TheUsefulNerd/ShopSage"
videoUrl: ""
cover: ""
sleeps: false
order: 4
date: 2026-08-05
draft: false
emoji: 🛍️
---
## The idea

Most shopping chatbots are a search box with a friendly voice. They happily suggest something you can't afford, that's out of stock, or that doesn't come in your size. ShopSage treats those as hard rules, not suggestions.

## How it works

- **Hybrid search.** Every query runs two searches over 250 products: one by meaning (dense embeddings) and one by exact words (BM25). Qdrant merges the two rankings with Reciprocal Rank Fusion.
- **Guaranteed constraints.** After retrieval and *before* the LLM sees anything, a deterministic filter removes products that break the budget, stock, size or colour. The model can't recommend what it never sees.
- **Two layers of memory.** Within a session it remembers what it showed you, so "I'll take the red one" works. Across sessions, Supabase remembers your budget and favourite categories.
- **Live data.** Stock and prices are looked up from Postgres at answer time, not baked into the index.

## Evaluation

An automated script tests the retrieval layer against 100+ queries: budget limits, rating checks, fuzzy matching and out-of-scope questions.

## Status

Working, but not yet polished. I'm reworking it, and this page will grow as it does.

## Tech stack

- **Model:** Llama 3.3 70B on Groq
- **Search:** Qdrant Cloud, FastEmbed (MiniLM dense and BM25 sparse, run locally)
- **Data and memory:** Supabase (Postgres)
- **Frontend:** Streamlit
