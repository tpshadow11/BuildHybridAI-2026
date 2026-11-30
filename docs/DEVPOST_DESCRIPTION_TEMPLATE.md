# Devpost description draft: LogLens

**Tagline:** Private, offline AI that reads your error logs.

## Inspiration
When a robot fails during a pool test or competition run, you get thousands of lines of ROS logs, often with no Wi-Fi, and often with code you're not allowed to paste into a public chatbot. Finding the first real failure under time pressure is slow and stressful.

## What it does
- Paste or open any robot, build or system log. It's read in the browser and never uploaded.
- A local filter flags fatals, errors and warnings instantly and keeps only the important lines.
- Gemini Nano, running on-device in Chrome, writes a plain-English summary, the top issues with line numbers, and the likely first failure. Click a line number to jump to it.
- An optional **Deep dive** sends only the short, editable summary to cloud Gemini for root cause, commands to confirm it, and a fix.
- Every answer shows a badge: on-device or cloud.

## How we built it with Firebase AI Logic
- Hybrid inference via the Firebase AI Logic Web SDK, one model instance per mode:
  - Triage uses `PREFER_ON_DEVICE` (or `ONLY_ON_DEVICE` in strict private mode) because logs can be sensitive and debugging often happens offline.
  - Deep dive uses `PREFER_IN_CLOUD` for stronger reasoning, but only on a user-approved summary.
- `inferenceSource` on each response drives the on-device/cloud badge. Chrome's `LanguageModel.availability()` shows whether Nano is ready.
- App Check with reCAPTCHA Enterprise protects the AI endpoint. Hosted on Firebase Hosting.
- Built with TypeScript and Vite, no backend server.

## Value proposition
For robotics students, competition teams and lab engineers who debug under time pressure, offline, or with sensitive code: on-device first keeps it private, free and fast, and the cloud adds depth without ever uploading the raw log.

## Challenges
Fitting long logs into Gemini Nano's small context window. We solved it with a local pre-filter that keeps errors plus surrounding context and caps the excerpt size.

## What's next
A Chrome extension that triages logs right inside CI pages and web terminals, plus ROS bag metadata support.

## Testing instructions for judges
1. Open https://loglens-e7f60.web.app in desktop Chrome.
2. Pick any sample from **Try a sample…**, then click **Analyze on-device**.
3. Click **Ask cloud Gemini** for the deep dive.
4. Optional: enable `chrome://flags` > "Gemma 4 for Built-in AI" and relaunch to see triage run on-device. Without it, triage falls back to the cloud automatically.

## Video plan (3:00 max)
- 0:00 to 0:30: the problem (a failed robot run, a huge log, no Wi-Fi, private code) and the one-line pitch.
- 0:30 to 1:45: load a real log, run on-device triage, show the green on-device badge, click a line number. Turn on strict private mode, or turn off Wi-Fi, and run it again.
- 1:45 to 2:30: deep dive, showing that only the summary is sent and the blue cloud badge.
- 2:30 to 3:00: how hybrid inference works (the modes table) and who it helps.
