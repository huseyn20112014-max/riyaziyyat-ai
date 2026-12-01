import { initializeApp, getApps } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  User,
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
    process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ||
    "SİZİN_SENDER_ID",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "SİZİN_APP_ID",
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

export interface SavedLessonResult {
  lessonId: string;
  lessonTitle: string;
  chapterTitle: string;
  score: number;
  passed: boolean;
  attempts: number;
  updatedAt?: unknown;
}

export const loginWithGoogle = async (): Promise<User | null> => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error) {
    console.error("Google ilə daxil olma xətası:", error);
    return null;
  }
};

export const logoutUser = async (): Promise<void> => {
  try {
    await signOut(auth);
  } catch (error) {
    console.error("Çıxış xətası:", error);
  }
};

// Dərs nəticəsini bazada saxlayır (əvvəlki bal yüksəkdirsə, ən yüksək balı qoruyur)
export const saveLessonResultToDB = async (
  userId: string,
  lessonId: string,
  lessonTitle: string,
  chapterTitle: string,
  newScore: number
): Promise<SavedLessonResult | null> => {
  try {
    const resultRef = doc(db, "users", userId, "results", lessonId);
    const existingSnap = await getDoc(resultRef);

    let bestScore = newScore;
    let attempts = 1;

    if (existingSnap.exists()) {
      const prevData = existingSnap.data() as SavedLessonResult;
      bestScore = Math.max(prevData.score || 0, newScore);
      attempts = (prevData.attempts || 0) + 1;
    }

    const payload: SavedLessonResult = {
      lessonId,
      lessonTitle,
      chapterTitle,
      score: bestScore,
      passed: bestScore >= 30,
      attempts,
      updatedAt: serverTimestamp(),
    };

    await setDoc(resultRef, payload, { merge: true });
    return payload;
  } catch (error) {
    console.error("Nəticəni bazaya yazmaq mümkün olmadı:", error);
    return null;
  }
};

// İstifadəçinin bütün dərs nəticələrini bazadan oxuyur
export const fetchUserResultsFromDB = async (
  userId: string
): Promise<{ [lessonId: string]: SavedLessonResult }> => {
  try {
    const resultsCol = collection(db, "users", userId, "results");
    const snapshot = await getDocs(resultsCol);
    const map: { [lessonId: string]: SavedLessonResult } = {};

    snapshot.forEach((docSnap) => {
      const data = docSnap.data() as SavedLessonResult;
      map[docSnap.id] = data;
    });

    return map;
  } catch (error) {
    console.error("Nəticələri bazadan oxumaq mümkün olmadı:", error);
    return {};
  }
};