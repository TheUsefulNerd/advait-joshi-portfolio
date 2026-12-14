---
title: "Cross Validation"
slug: "cross-validation"
description: "Why a single train/test split can mislead you, and how K-fold cross validation gives a more reliable estimate of model performance."
date: "2025-07-03"
category: tech
tags: ["Machine Learning", "Fundamentals"]
---
## When do we use Cross Validation

- EDA
- Feature Engineering
- Train/Test Split
- Model Selection
- Model Evaluation – *this is where cross validation comes in*

## Problem it Solves

When we train a machine learning model, we usually split the data into **training and test datasets**. First, we train the model on the **training dataset**, which includes the target labels. Then, we test the model on the **test dataset**, which doesn’t contain the target — the model has to predict it.

However, the accuracy and other metrics we get from this method are **not always reliable**.

**Reason**: When we use `train_test_split` from scikit-learn, the data is split **randomly**, so the model might behave differently depending on how the data was divided. This randomness means that the same model might perform well or poorly just based on which samples ended up in the train or test set.

This makes it hard to know how well the model will **actually perform on new, unseen data**.

**Cross Validation** solves this by:

- Reducing the chance of overfitting or underfitting.
- Giving a more **reliable estimate of model performance**.
- Helping us **compare models fairly**, especially when the dataset is small.

Here, instead of relying on just one train-test split, **cross validation** tries multiple splits and then averages the results. This gives us a much better idea of how the model would work in the real world.

## Cross Validation

**Cross Validation** is a resampling technique used to evaluate machine learning models on a **limited data sample**. Instead of training and testing the model just once (with one fixed train-test split), it trains and tests the model **multiple times on different splits** of the data and **averages the performance**.

This gives a much **more stable and reliable estimate** of how your model would perform on unseen data.

The most common form of Cross Validation used is **K-Fold Cross Validation**.

## K-Fold Cross Validation

1. **Choose a value for K** (commonly 5 or 10).
2. **Split the dataset into K equal parts** (called **folds**).
3. For each of the K folds:
   - Take one fold as the **validation set (test fold)**.
   - Combine the remaining K-1 folds into a **training set**.
   - Train the model on the training set and evaluate it on the validation set.
   - Record the performance metric (e.g., accuracy, F1-score).
4. After K iterations, **average the scores** from all K runs.

This average score is your final **cross-validated performance metric**.

### Visualization of a dataset

![Cross Validation: K Fold vs Monte Carlo | Towards Data Science](/blog/cross-validation/k-fold.png)

*Image: Towards Data Science.*

---

*Originally published on [The Nerd's Library](https://thenerdslibrary.substack.com/p/cross-validation), my Substack.*
