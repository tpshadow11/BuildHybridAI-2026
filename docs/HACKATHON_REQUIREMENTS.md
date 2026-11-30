# #BuildHybridAI 2026: requirements at a glance

Source: <https://firebasehybridaihackathon.devpost.com/> (overview, rules, resources, FAQ, updates), read Nov 25, 2026. The official Rules win if anything here disagrees.

## Key dates (Pacific Time)
- Submissions close: **Mon Nov 30, 2026, 2:00 PM PT** (5:00 PM ET). No extensions, no edits after, commits after the deadline are ignored.
- Judging: Dec 10 to Dec 16, 2026, 2:00 PM PT. The demo link must keep working until then.
- Winners: on or around Dec 21, 2026, 12:00 PM PT.

## Must build
- A generative AI app where **all AI inference goes through Firebase AI Logic** (no direct calls to other model APIs).
- **Hybrid**: combine on-device and cloud inference; pick a mode per feature (prefer on-device, prefer cloud, on-device only, cloud only).
- At least one platform: **Web/Chrome** (Gemini Nano), **Android** (Gemini Nano), or **iOS** (Apple Foundation Models). Not desktop macOS/Windows apps.
- **App Check** is required (debug tokens are fine for judging).
- App must support English.

## Must submit (on Devpost)
- [ ] Platform category (Web/Chrome, Android, iOS)
- [ ] Text description: how Firebase AI Logic is used, features, value proposition
- [ ] Public GitHub repo with all source, assets, run instructions, and Firebase AI Logic actually called in code
- [ ] Open-source license visible in the repo About section (Apache 2.0 preferred)
- [ ] Public YouTube demo video, **3 minutes or less**, in English, showing the app running on the platform
- [ ] Free testing access for judges through Dec 16 (hosted URL strongly encouraged; include test login if needed)
- [ ] If reusing older code: summary of what was built after Nov 11
- [ ] No API keys, secrets, debug tokens, or personal data in the repo or form

## Judging
Stage 1 is pass/fail on the requirements above. Stage 2 scores four equal criteria from 1 to 5:
1. **Technological implementation**: how well it's built and how well it uses hybrid inference.
2. **Design**: a complete, coherent product, not just a tech demo.
3. **Potential impact**: a real problem for a real audience.
4. **Quality of the idea**: creative, non-obvious use of Firebase AI Logic.

Ties go to criteria in that order.

## Prizes ($30,000)
Grand $10,000 · 1st runner-up $7,000 · 2nd runner-up $4,000 · Best Web/Chrome, Best Android, Best iOS $3,000 each. One project can win the Grand Prize and at most one "Best" prize.

## Eligibility gotchas
- Age of majority where you live (20+ in Taiwan). No minors.
- Not eligible: residents of Brazil, Quebec, Crimea, Russia, Italy, Syria, Sudan, Belarus, Cuba, Iran, North Korea, or OFAC-sanctioned countries; Google/Devpost employees, contractors, interns and their families; government employees.
- Teams: no size limit; every member must be eligible and added on Devpost.
- Multiple entries OK if substantially different.
- No credits. The last free quota request (Sprint 3) closed Nov 25, 10:00 AM PT. Text inference stays free within limits.

## Links
- Hybrid web guide: <https://firebase.google.com/docs/ai-logic/hybrid/web/get-started>
- Hybrid overview: <https://firebase.google.com/docs/ai-logic/hybrid>
- Chrome + Firebase AI Logic: <https://developer.chrome.com/docs/ai/firebase-ai-logic>
- Models (free vs billing): <https://firebase.google.com/docs/ai-logic/models>
- Production checklist (App Check etc.): <https://firebase.google.com/docs/ai-logic/production-checklist>
- Build Session recording: <https://youtu.be/lEsZMYkftiU>
- Android sample: <https://github.com/FirebaseExtended/FriendlyMeals-Android>
- Firebase agent skills for AI coding tools: <https://firebase.google.com/docs/ai-assistance/agent-skills>
- Help: Devpost Discord <https://discord.gg/Mfbaz3AaC> (#hackathon-help)
