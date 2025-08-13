import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Your Firebase config - using environment variables
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyAmrfCeCrL369-ODvk4sXx2ibD3Xl6q4GI",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "stock-bidding-auction.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "stock-bidding-auction",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "stock-bidding-auction.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "245089638293",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:245089638293:web:0b161f1d6404f9998d089c",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-F5ZLXCP8CS"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication and get a reference to the service
export const auth = getAuth(app);

// Initialize Cloud Firestore and get a reference to the service
export const db = getFirestore(app);

export default app;
