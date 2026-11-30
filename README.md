# Hybrid AI Starter (#BuildHybridAI 2026)

My entry for [#BuildHybridAI 2026](https://firebasehybridaihackathon.devpost.com/), Google's Devpost hackathon for apps that run AI **on-device and in the cloud** with **Firebase AI Logic**.

> Rename this project and rewrite this README once the idea is chosen. Judges read it.

## What the app does

_TODO: one paragraph. Who it's for, the problem, and why hybrid AI helps (privacy, offline, speed, cost)._

## How it uses Firebase AI Logic

| Feature | Inference mode | Why |
|---|---|---|
| Starter prompt box | `PREFER_ON_DEVICE` | Gemini Nano in Chrome when available, Gemini in the cloud otherwise |
| _TODO_ | | |

- On-device: Gemini Nano in Chrome (Prompt API), via Firebase AI Logic hybrid inference.
- Cloud fallback: `gemini-3.5-flash-lite` (set with `VITE_CLOUD_MODEL`).
- App Check protects every AI request (required by Firebase AI Logic).
- Code: [`src/firebase.ts`](src/firebase.ts) (setup), [`src/ai.ts`](src/ai.ts) (hybrid calls), [`src/main.ts`](src/main.ts) (UI).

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
index.html          page shell
src/firebase.ts     Firebase app, App Check, AI Logic setup
src/ai.ts           hybrid inference helpers (one model per mode)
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
