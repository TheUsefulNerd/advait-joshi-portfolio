---
slug: song-popularity-prediction
title: Song Popularity Prediction
tagline: An end-to-end data science project on what makes a song popular, with a model that predicts Spotify streams and a live dashboard. I presented it in a 30+ minute walkthrough featured on Satyajit Pattnaik's YouTube channel.
status: Live
tags: ["Python", "scikit-learn", "XGBoost", "EDA", "Streamlit"]
liveUrl: "https://song-analysis-data-science-project.streamlit.app/"
githubUrl: "https://github.com/TheUsefulNerd/Song-Analysis"
videoUrl: "https://youtu.be/wQq6Q2G2xV8"
cover: ""
sleeps: true
order: 5
date: 2025-07-06
draft: false
emoji: 🎶
---
## The question

Streaming platforms host millions of tracks, but only a small share ever take off. What actually drives a song's streams: how it sounds, or where it's placed?

## What I did

- **Exploratory analysis** of real audio and platform data: how streams are distributed, seasonality, playlist and chart presence, and audio traits like danceability, energy and valence.
- **Modelling.** I compared Linear Regression, Random Forest and XGBoost, each before and after a log transform of the stream counts, with and without cross-validation. Random Forest on the log-transformed target did best, with **R² ≈ 0.79**.
- **A live dashboard.** A multi-page Streamlit app with the EDA insights, the model results, a prediction tool where you enter a song's features and get an estimated stream count, and a summary.

## What I found

Being on Spotify and Apple Music playlists had by far the most predictive power. Audio features like energy and danceability mattered, but only moderately. Placement beat sound.

## The video

I made a 30+ minute walkthrough of the whole project, from the data to the deployed app, and it was featured on Satyajit Pattnaik's YouTube channel as "Song Popularity Prediction | End to End ML Project". It's embedded at the top of this page.

## Tech stack

- **Language:** Python
- **Analysis:** pandas, NumPy, Matplotlib, seaborn
- **Models:** scikit-learn, XGBoost
- **App:** Streamlit
