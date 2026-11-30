// Firebase setup: the app itself, App Check (required by Firebase AI Logic),
// and the AI Logic entry point. Values come from .env.local (see .env.example).
import { initializeApp } from 'firebase/app';
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from 'firebase/app-check';
import { getAI, GoogleAIBackend } from 'firebase/ai';

const env = import.meta.env;

export const app = initializeApp({
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.VITE_FIREBASE_APP_ID,
});

// In local development, ask App Check for a debug token instead of a real
// reCAPTCHA check. The token prints in the browser console; register it in the
// Firebase console. Debug tokens are allowed for hackathon judging, but never
// commit the token itself.
if (env.DEV && env.VITE_APPCHECK_DEBUG === 'true') {
  (self as unknown as { FIREBASE_APPCHECK_DEBUG_TOKEN: boolean }).FIREBASE_APPCHECK_DEBUG_TOKEN = true;
}

export const appCheck = initializeAppCheck(app, {
  provider: new ReCaptchaEnterpriseProvider(env.VITE_RECAPTCHA_ENTERPRISE_SITE_KEY ?? ''),
  isTokenAutoRefreshEnabled: true,
});

// Gemini Developer API backend (free tier available, no billing needed for text).
export const ai = getAI(app, { backend: new GoogleAIBackend() });
