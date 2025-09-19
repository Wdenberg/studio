// src/lib/firebase.ts
import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  "projectId": "new-prototype-x6wom",
  "appId": "1:72557623196:web:4076670025e6545e0dba59",
  "storageBucket": "new-prototype-x6wom.appspot.com",
  "apiKey": "AIzaSyA0pIE_Gk57vgP1zcUT3wV4yIvohShh6y4",
  "authDomain": "new-prototype-x6wom.firebaseapp.com",
  "messagingSenderId": "72557623196"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);
const auth = getAuth(app);
const storage = getStorage(app);

export { app, db, auth, storage };
