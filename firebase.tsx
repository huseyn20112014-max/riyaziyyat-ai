"use client";

import { initializeApp, getApps, getApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
} from "firebase/auth";
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  collection,
  getDocs,
  serverTimestamp,
} from "firebase/firestore";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "SİZİN_API_KEY",
  authDomain:
    process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ||
    "SİZİN_PROJECT_ID.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "SİZİN_PROJECT_ID",
  storageBucket:
    process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET ||
    "SİZİN_PROJECT_ID.appspot.com",
  messagingSenderId:
    process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "SİZİN_SENDER_ID",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "SİZİN_APP_ID",
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
export const auth = getAuth(app);
export const db = getFirestore(app);

const provider = new GoogleAuthProvider();
export const loginWithGoogle = () => signInWithPopup(auth, provider);
export const logoutUser = () => signOut(auth);

export interface SavedLessonResult {
  lessonId: string;
  grade?: string;
  chapter?: string;
  title?: string;
  score: number;
  total: number;
  completed?: boolean;
  updatedAt?: unknown;
}

export async function saveLessonResultToDB(
  userId: string,
  result: SavedLessonResult
): Promise<void> {
  if (!userId || !result.lessonId) return;
  const resultRef = doc(db, "users", userId, "results", result.lessonId);
  await setDoc(
    resultRef,
    {
      ...result,
      completed: true,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export async function fetchUserResultsFromDB(
  userId: string
): Promise<Record<string, SavedLessonResult>> {
  if (!userId) return {};
  const resultsCol = collection(db, "users", userId, "results");
  const snapshot = await getDocs(resultsCol);
  const map: Record<string, SavedLessonResult> = {};

  snapshot.forEach((docSnap) => {
    const data = docSnap.data() as SavedLessonResult;
    const key = data.lessonId || docSnap.id;
    map[key] = {
      ...data,
      lessonId: key,
    };
  });

  return map;
}

export async function getUserProfileDoc(userId: string) {
  if (!userId) return null;
  const userRef = doc(db, "users", userId);
  const snap = await getDoc(userRef);
  return snap.exists() ? snap.data() : null;
}