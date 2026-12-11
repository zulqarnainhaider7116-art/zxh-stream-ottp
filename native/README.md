# XURVYNA Play — Android App

Standalone React Native / Expo Android app restored from the previous XURVYNA native project and connected to the current Vercel OTT backend.

## App identity
- App name: **XURVYNA Play**
- Android package: `com.zxh.xurvynaplay`
- Developer: ZULQARNAIN X HAIDER

## Features
- Native home catalogue, movies, series, search and details.
- Native navigation, watchlist and history.
- Embedded video playback and HLS Live TV playback.
- Season and episode selection with numbered servers.
- Native downloads queue with pause, resume, cancel, retry and remove.
- Saved files and local playback support.

## Backend
The default API is `https://zxh-stream-ottp.vercel.app`. Set the GitHub Actions variable `EXPO_PUBLIC_API_BASE_URL` to override it for another deployment. Never place private API keys in the mobile app.

## Build APK
1. Open GitHub → Actions → **Build XURVYNA Play Android APK**.
2. Run the workflow on `main`.
3. Wait for Expo diagnostics, TypeScript validation and Gradle release build.
4. Download the `XURVYNA-PLAY-ANDROID-APK` artifact.

A successful cloud build is not a substitute for real-device playback, download and Android back-navigation acceptance tests. Download only media you are authorized to save.
