# Devpost description draft: LogLens

**Tagline:** Private, offline AI that reads your error logs.

## Inspiration
When an underwater robot fails during a pool test or competition run, you're left with thousands of lines of ROS logs, often with patchy Wi-Fi and code you're not allowed to paste into a public chatbot. You have one decision to make before the next run: what broke first?

## What it does
- Paste or open any robot, build or crash log. It's read in the browser and never uploaded. Optional **What did you expect? / What happened instead?** fields let it diagnose wrong results, not just crashes.
- **Local evidence selection, no AI:** counts every fatal, error and warning, collapses repeated messages (180 identical warnings become one line with a count), and always reserves room for every distinct fatal and error, their context, and the end of the run. Noise can't hide the real failure.
- **Quick diagnosis on-device** with Gemini Nano: the first reported error *and* the earliest relevant clue (often a warning before it), how the failure unfolded, whether the system recovered, and what's noise (only with a reason). It uses the log's own words, so a controlled abort is never called a crash.
- **Consent before cloud:** if Nano isn't available, LogLens shows the exact excerpt it would send and waits for approval. Strict private mode never uses the cloud.
- **Honest about gaps:** if evidence didn't fit, or the AI contradicts the detected errors, the answer is flagged as incomplete.
- **Deep dive** with cloud Gemini: reuses exactly the evidence you approved (redactions carry forward), separates facts from hypotheses, lists competing causes, and gives the next check that tells them apart. No invented confidence numbers.

## How we built it with Firebase AI Logic
- Firebase AI Logic Web SDK with app-level routing between inference modes, one model instance per mode:
  - `ONLY_ON_DEVICE` for the quick diagnosis when Gemini Nano is ready, so the log never leaves the laptop.
  - `ONLY_IN_CLOUD` only after the user approves the exact excerpt, instead of a silent fallback.
  - `PREFER_IN_CLOUD` for the deep dive, falling back to on-device when offline.
- Chrome's `LanguageModel.availability()` decides the route and the button label; `inferenceSource` on each response drives the on-device/cloud badge.
- App Check with reCAPTCHA Enterprise; hosted on Firebase Hosting. TypeScript + Vite, no backend.

## Value proposition
For robotics teams, students and developers who debug under time pressure, offline, or with sensitive code: private by default, fast, and explicit about what leaves the machine.

## Challenges
Our first version cut the log at a character limit in line order, so a log with 180 harmless warnings before the real error made the AI say "no errors occurred." We rebuilt evidence selection around priorities (fatals, errors, end of run, then collapsed warnings) and added a completeness check. The 183-line case is now a built-in sample. A second round of testing showed the opposite trap: when the first clue is a warning (a camera frame 1,800 ms stale) and the first error is only the symptom (the planner losing its pose). The diagnosis now reports both the first error and the earliest clue, and that camera log is a built-in sample too.

## What's next
**Compare with the last successful run:** open yesterday's working log and today's failing one, both kept on the laptop, and LogLens shows the earliest meaningful divergence with clickable lines from each run, plus one check that separates the plausible causes. Then **multi-file cases** (browser + API logs, cited as file + line, linked by request ID), and one format at a time for other fields: game engine logs with frame times, ML training metrics (first NaN step), data pipelines (where rows multiplied), and backtests (where signals diverged). Also: testing on real, sanitized incidents from our underwater robotics team with known outcomes, and ROS bag metadata.

## Testing instructions for judges
1. Open https://loglens-e7f60.web.app in desktop Chrome.
2. Pick **Robot mission: 183 noisy lines** (or any sample) from **Try a sample…** and click the main button. Without Gemini Nano it reads **Review excerpt for cloud analysis**: check the text and click **Send this to cloud Gemini**.
3. Click **Ask cloud Gemini** for the deep dive (competing causes and the next check).
4. Optional: enable `chrome://flags` > "Gemma 4 for Built-in AI" and relaunch Chrome. The button then says **Analyze on-device** and the diagnosis runs locally with a green badge.

## Video plan (3:00 max)
- 0:00 to 0:30: the problem (a failed robot run, a huge log, no Wi-Fi, private code) and the one-line pitch.
- 0:30 to 1:45: load a real log, run on-device triage, show the green on-device badge, click a line number. Turn on strict private mode, or turn off Wi-Fi, and run it again.
- 1:45 to 2:30: deep dive, showing that only the summary is sent and the blue cloud badge.
- 2:30 to 3:00: how hybrid inference works (the modes table) and who it helps.
