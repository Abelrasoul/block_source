import { getApp } from "@react-native-firebase/app";
import messaging from "@react-native-firebase/messaging";

// 🔥 ensure Firebase is initialized first
try {
  getApp();

  messaging().setBackgroundMessageHandler(async (remoteMessage) => {
    console.log("📩 BACKGROUND MESSAGE:", remoteMessage);
  });
} catch (e) {
  console.log("❌ Firebase not ready yet (background handler)", e);
}
