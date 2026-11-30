# LogLens demo video script (target 2:45, hard limit 3:00)

Record your screen with QuickTime (File > New Screen Recording) or Cmd + Shift + 5, with your voice. Use Chrome at https://loglens-e7f60.web.app, zoomed to 125% so the text is readable. Upload to YouTube as **Public** and paste the link into Devpost.

| Time | On screen | Say (roughly) |
|---|---|---|
| 0:00 to 0:25 | A wall of red error text: the Python crash sample pasted in a terminal, or the log box scrolled | "Your code just crashed and you're staring at a wall of error text. Maybe you're offline, or it's work code you're not allowed to paste into a public chatbot. LogLens is private, offline AI that reads your error logs and tells you what went wrong, using Gemini Nano right inside Chrome." |
| 0:25 to 0:45 | The LogLens page, then the "Gemini Nano ready" pill | "LogLens is built on Firebase AI Logic hybrid inference. It runs on-device first, and uses the cloud only when you ask. This pill shows Gemini Nano is ready on this laptop." |
| 0:45 to 1:25 | Try a sample, Python crash. Point at the stat chips, click Analyze on-device, show the green On-device badge, then click a "line N" link so it jumps to the flagged line | "Before any AI runs, LogLens filters the log locally: 3 errors, 1 warning, and only about 600 characters go to the model. Gemini Nano explains the problem in plain English: the checkpoints folder doesn't exist. And this green badge proves it ran on my device." |
| 1:25 to 1:50 | Turn on Strict private mode. Turn Wi-Fi off and run the website build error sample | "With strict private mode, LogLens never touches the cloud. It still works with Wi-Fi off, because the model lives in Chrome." |
| 1:50 to 2:25 | Turn Wi-Fi back on. Robot (AUV) failure sample, triage, then edit the summary box, add context, and click Ask cloud Gemini to show the blue Cloud badge | "For harder problems, Deep dive asks cloud Gemini for the root cause and exact commands to confirm it. Notice that only this short summary is sent, never the raw log, and I can edit it first." |
| 2:25 to 2:45 | The README modes table on GitHub, or a simple slide | "Under the hood, each feature picks its own Firebase AI Logic inference mode: prefer on-device for triage, on-device only for strict privacy, and prefer cloud for deep dives, all protected by App Check. LogLens: private, fast debugging for students, developers and robotics teams." |

Tips:
- If Nano isn't available while recording, the triage falls back to the cloud. Say so honestly, and show strict mode's clear message instead of the Wi-Fi-off step.
- Keep it under 3:00, because judges only watch the first 3 minutes.
- Add English captions in YouTube Studio (auto-captions are fine).
