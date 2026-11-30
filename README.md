# LogLens

**Private, offline AI that reads your error logs.**

Built for [#BuildHybridAI 2026](https://firebasehybridaihackathon.devpost.com/) with **Firebase AI Logic hybrid inference**: Gemini Nano runs on your device in Chrome, and Gemini in the cloud helps only when you ask.

**Live demo:** <https://loglens-e7f60.web.app> (desktop Chrome)

## What it does

Built first for robotics field tests: your robot stopped, you have an exported log, a laptop, patchy Wi-Fi, and one decision to make before the next run. It works the same for any crash or build log.

1. **Paste or open a log.** It's read locally and never uploaded.
2. **Local evidence selection (no AI).** LogLens counts fatals, errors and warnings across the whole log, collapses repeated messages into one line with a count and line range, and builds a small evidence packet with a fixed priority: full-log counts, every distinct fatal, every distinct error (with context), the end of the run, then collapsed warnings. 180 noisy warnings can no longer push the real failure out.
3. **Quick diagnosis on-device.** Gemini Nano reports the first reported error and the earliest relevant clue (often a warning before it), how the failure unfolded, whether the system recovered, and what is noise (only with a reason). Click a line number to jump to it.
4. **Nothing goes to the cloud without consent.** If Nano isn't available, the button becomes **Review excerpt for cloud analysis** and shows the exact text that would be sent, editable, before anything leaves the laptop. Strict private mode never uses the cloud.
5. **Honest about gaps.** If a detected fatal/error didn't fit in the evidence, or the AI claims "no errors" when LogLens found some, the answer is flagged as incomplete.
6. **Deep dive.** Sends the diagnosis plus exactly the evidence already approved, so redactions carry forward (shown and editable), to cloud Gemini, which separates what the log proves from hypotheses, lists competing causes, and gives the **next check that tells them apart**. No made-up confidence percentages.

A badge on every answer shows whether it ran **on-device** or **in the cloud**.

## How it uses Firebase AI Logic

| Feature | Inference mode | Why |
|---|---|---|
| Quick diagnosis, Nano available | `ONLY_ON_DEVICE` | The log cannot leave the machine; works offline |
| Quick diagnosis, Nano missing | `ONLY_IN_CLOUD`, after the user approves the exact excerpt | Explicit consent instead of a silent fallback |
| Deep dive | `PREFER_IN_CLOUD` | Stronger reasoning; falls back to on-device when offline |

- On-device: Gemini Nano in Chrome via Firebase AI Logic hybrid inference. The app checks Chrome's `LanguageModel.availability()` to choose the route and label the button.
- Cloud: `gemini-3.5-flash-lite` (set with `VITE_CLOUD_MODEL`).
- App Check (reCAPTCHA Enterprise) protects every AI request.
- One `GenerativeModel` instance per inference mode; `inferenceSource` on each response drives the badge.
- Code: [`src/logparse.ts`](src/logparse.ts) (evidence selection), [`src/ai.ts`](src/ai.ts) (routing and prompts), [`src/main.ts`](src/main.ts) (UI and consent flow), [`src/firebase.ts`](src/firebase.ts) (Firebase + App Check).

## Try it

Pick a sample from **Try a sample…**:
- **Robot (AUV) field-test failure**: the IMU drops off USB, the estimator goes blind, the heading controller winds up, and the safety monitor kills the thrusters.
- **Robot mission: 183 noisy lines**: 180 harmless display warnings, then the real failure at the very end (missing route file on line 182, mission cancelled on line 183).
- **Robot: stale camera frame, safe stop**: the first clue is a warning (a frame 1,800 ms old), the first error is the planner losing its pose, and the vehicle stops safely.
- **Full-stack: checkout returns 500**: browser and API lines pasted together, linked by request ID `r17`.
- Python crash, website build error, phone app crash.

Optional **What did you expect? / What happened instead?** fields are added to the evidence (and shown in the review step), so LogLens can explain wrong results, not just crashes.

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
