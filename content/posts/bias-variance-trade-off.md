---
title: "The Bias-Variance Trade-off"
slug: "bias-variance-trade-off"
description: "What bias and variance actually mean, how they lead to underfitting and overfitting, and why reducing one tends to raise the other."
date: "2025-06-23"
category: tech
tags: ["Machine Learning", "Fundamentals"]
---
**Bias** is the error introduced by a machine learning model when it tries to make very simple assumptions by approximating a real world problem, which may be complex.

In Technical terms: **Bias = Expected Prediction - Actual Target** ( The difference between them )

- If the bias is high - **High bias** - The model is too simple, i.e., it misses a lot of important patterns, which is also called as Underfitting.
- Underfitting: Happens when a model is too simple to capture the underlying patterns/ structure in the data.
- if the bias is low - **Low Bias** - Model Learns well (but alone, is not sufficient)

**Variance** is the error introduced by the model's sensitivity to small fluctuations in the training data.

- Variance is High - **High Variance** - Model pays too much attention to the training data - its too sensitive - learns noise - leads to overfitting.
- Overfitting - Happens when the model learns the training data too well, including noise or outliers, which hurts its performance on new/ unseen data.
- Low Variance - Its always good to have low variance.

What is the best combination of bias and variance? The answer is : Low Bias and Low Variance.

But, in reality - The trade off :

- When we reduce Bias - There is a risk that Variance will increase.
- Similarly, when we reduce the Variance - Bias may increase.

Bias and Variance are *components* of error, not entire error themselves:

- Expected Total Error=Bias^2+Variance+Irreducible Error
- **Irreducible Error**: Comes from noise in the data — stuff you can't predict even with a perfect model.

---

*Originally published on [The Nerd's Library](https://thenerdslibrary.substack.com/p/bias-variance-trade-off), my Substack.*
