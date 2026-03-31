// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDcnCX4pM9jvytP_l0-Ee4VzjOepdGAoAI",
  authDomain: "playground-e6c7e.firebaseapp.com",
  projectId: "playground-e6c7e",
  storageBucket: "playground-e6c7e.firebasestorage.app",
  messagingSenderId: "688168061051",
  appId: "1:688168061051:web:85dce2e159ec401f783ade",
  measurementId: "G-8G1DRVG4S3"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
export const db = getFirestore(app);