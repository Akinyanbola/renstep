// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAREJtFyFIolmXUDQybIR-p0-5EY74uoks",
  authDomain: "renstep.firebaseapp.com",
  projectId: "renstep",
  storageBucket: "renstep.firebasestorage.app",
  messagingSenderId: "945559645097",
  appId: "1:945559645097:web:e125b1299291c9928432b8",
  measurementId: "G-W39VGXD6N2"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
