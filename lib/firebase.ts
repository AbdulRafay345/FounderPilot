import { initializeApp, getApps, type FirebaseApp } from "firebase/app"
import { getAuth, type Auth } from "firebase/auth"
import { getFirestore, type Firestore } from "firebase/firestore"

type FirebaseServices = {
  app: FirebaseApp
  auth: Auth
  db: Firestore
}

function getFirebaseConfig() {
  return {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
    measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
  }
}

export function isFirebaseConfigured() {
  const cfg = getFirebaseConfig()
  return Boolean(cfg.apiKey && cfg.authDomain && cfg.projectId && cfg.appId)
}

let cached: FirebaseServices | null = null

export function getFirebase(): FirebaseServices {
  if (cached) return cached

  const cfg = getFirebaseConfig()
  if (!isFirebaseConfigured()) {
    throw new Error("Firebase is not configured (missing NEXT_PUBLIC_FIREBASE_* env vars).")
  }

  const app = getApps().length ? getApps()[0]! : initializeApp(cfg)
  const auth = getAuth(app)
  const db = getFirestore(app)

  cached = { app, auth, db }
  return cached
}

