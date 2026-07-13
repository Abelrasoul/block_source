// import { getApp, getApps, initializeApp } from "firebase/app";
// import { getAuth } from "firebase/auth";
// const firebaseConfig = {
//   apiKey: "AIzaSyCnVOeiH4rW4kbA7AthXj3uYFWB1OcATpA",
//   authDomain: "block-application.firebaseapp.com",
//   projectId: "block-application",
//   storageBucket: "block-application.appspot.com",
//   messagingSenderId: "977094305803",
//   appId: "1:977094305803:web:5097e8d4aa26efa9a7ff0e",
//   measurementId: "G-08GDW4GKR3",
// };

// // Initialize once for the entire project
// const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
// export const auth = getAuth(app);
// export default app;
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getApp, getApps, initializeApp } from "firebase/app";

import { getReactNativePersistence, initializeAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCnVOeiH4rW4kbA7AthXj3uYFWB1OcATpA",
  authDomain: "block-application.firebaseapp.com",
  projectId: "block-application",
  storageBucket: "block-application.appspot.com",
  messagingSenderId: "977094305803",
  appId: "1:977094305803:web:5097e8d4aa26efa9a7ff0e",
  measurementId: "G-08GDW4GKR3",
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});

export default app;
