# LogLens

**Private, offline AI that reads your error logs.**

Built for [#BuildHybridAI 2026](https://firebasehybridaihackathon.devpost.com/) with **Firebase AI Logic hybrid inference**: Gemini Nano runs on your device in Chrome, and Gemini in the cloud helps only when you ask.

**Live demo:** <https://loglens-e7f60.web.app> (desktop Chrome)

## What it does

When a robot fails mid-test, you're left with thousands of lines of ROS logs, often with no Wi-Fi and with code you can't paste into a public chatbot. LogLens fixes that:

1. **Paste or open a log**: any error message, crash log, build output or terminal output. It's read locally and never uploaded.
2. **Instant local filter**: LogLens counts fatals, errors and warnings and keeps only the lines that matter plus a little context.
3. **On-device triage**: Gemini Nano summarizes what went wrong, lists the top issues with line numbers, and names the likely first failure. Click a line number to jump to it.
4. **Optional cloud deep dive**: only the short, editable summary (never the raw log) goes to cloud Gemini for root cause, confirming commands and a fix.

A badge on every answer shows whether it ran **on-device** or **in the cloud**.

## How it uses Firebase AI Logic

| Feature | Inference mode | Why |
|---|---|---|
| Triage (default) | `PREFER_ON_DEVICE` | Private, free, works offline; falls back to cloud only if Nano is missing |
| Triage (strict private mode) | `ONLY_ON_DEVICE` | Guarantees nothing leaves the machine |
| Deep dive | `PREFER_IN_CLOUD` | Stronger reasoning, sees only the user-approved summary |

- On-device: Gemini Nano in Chrome via Firebase AI Logic hybrid inference.
- Cloud: `gemini-3.5-flash-lite` (set with `VITE_CLOUD_MODEL`).
- App Check (reCAPTCHA Enterprise) protects every AI request.
- One `GenerativeModel` instance per inference mode.
- The app reads `inferenceSource` from each response to show where it ran, and checks Chrome's `LanguageModel.availability()` to show Nano status.
- Code: [`src/ai.ts`](src/ai.ts) (hybrid calls and prompts), [`src/firebase.ts`](src/firebase.ts) (Firebase + App Check), [`src/logparse.ts`](src/logparse.ts) (local log filter), [`src/main.ts`](src/main.ts) (UI).

## Try it

Pick a sample from **Try a sample…**: a Python crash, a website build error, a phone app crash, or an underwater robot failure. No hardware, accounts or setup needed.

## Run it locally

You need Node.js 20+ and a recent desktop Chrome.

1. Create a Firebase project at <https://console.firebase.google.com>, add a **Web app**, and turn on **AI Logic** with the **Gemini Developer API** (free tier).
2. In **App Check**, register the web app with **reCAPTCHA Enterprise** and copy the site key.
3. `cp .env.example .env.local` and paste in the web app config and site key.
4. `npm install`
5. `npm run dev`, then open the printed URL in Chrome.
6. Open the browser console, copy the **App Check debug token**, and add it under App Check > Manage debug tokens. Reload.
7. For on-device answers, open `chrome://flags`, enable **"Gemma 4 for Built-in AI"**, and relaunch Chrome. Without it, answers come from the cloud.

Deploy to Firebase Hosting: `npm install -g firebase-tools`, `firebase login`, `firebase use --add`, then `npm run deploy`.

## Project layout

```
index.html          page layout
src/firebase.ts     Firebase app, App Check, AI Logic setup
src/ai.ts           hybrid inference: on-device triage, cloud deep dive
src/logparse.ts     local (non-AI) log filter and stats
src/render.ts       safe answer rendering with clickable line numbers
src/sample.ts       sample AUV failure log
src/main.ts         UI wiring
src/style.css       styles
docs/               hackathon requirements, submission checklist, description template
firebase.json       Firebase Hosting config (serves dist/)
.env.example        config template (copy to .env.local, never commit secrets)
```

## Built during the hackathon

Everything in this repo was created during the submission period (Nov 11 to Nov 30, 2026). Starter scaffolding was generated with an AI coding assistant, which the rules allow.

## License

[Apache 2.0](LICENSE)
