// import "expo-router/entry";
// // App.tsx
// import LoginScreen from "@/screens/Auth/Login/index"; // عدّل حسب مسارك
// import AsyncStorage from "@react-native-async-storage/async-storage";
// import messaging from "@react-native-firebase/messaging";
// import { NavigationContainer } from "@react-navigation/native";
// import { useEffect } from "react";
// import { PermissionsAndroid, Platform } from "react-native";

// export default function App() {
//   useEffect(() => {
    
//     const initFirebaseMessaging = async () => {
//       try {
//         // طلب إذن على أندرويد
//         if (Platform.OS === "android") {
//           await PermissionsAndroid.request(
//             PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
//           );
//         }

//         // تسجيل الجهاز مع Firebase
//         await messaging().registerDeviceForRemoteMessages();

//         // جلب token
//         const token = await messaging().getToken();
//         if (token) await AsyncStorage.setItem("deviceToken", token);
//         console.log("FCM Token:", token);

//         // الاستماع لتحديث token
//         const unsubscribe = messaging().onTokenRefresh(async (newToken) => {
//           console.log("New FCM Token:", newToken);
//           await AsyncStorage.setItem("deviceToken", newToken);
//         });

//         return unsubscribe;
//       } catch (err) {
//         console.log("Firebase Messaging Error:", err);
//       }
//     };

//     initFirebaseMessaging();
//   }, []);

//   return (
//   <NavigationContainer linking={linking}>
//   <LoginScreen />
// </NavigationContainer>
//   );
// }
import "expo-router/entry";

import LoginScreen from "@/screens/Auth/Login/index";

import AsyncStorage from "@react-native-async-storage/async-storage";

import messaging from "@react-native-firebase/messaging";

import { NavigationContainer } from "@react-navigation/native";

import { useEffect } from "react";

import {
  PermissionsAndroid,
  Platform
} from "react-native";


const linking = {

  prefixes: ["blockapp://"],

  config: {

    screens: {

      PaymentSuccess:
        "payment-success",

      PaymentCancel:
        "payment-cancel",

    },

  },

};


export default function App() {

  useEffect(() => {

    const initFirebaseMessaging =
      async () => {

        try {

          if (
            Platform.OS === "android"
          ) {

            await PermissionsAndroid.request(
              PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
            );

          }

          await messaging()
            .registerDeviceForRemoteMessages();

          const token =
            await messaging().getToken();

          if (token) {

            await AsyncStorage.setItem(
              "deviceToken",
              token
            );

          }

          console.log(
            "FCM Token:",
            token
          );

          const unsubscribe =
            messaging().onTokenRefresh(
              async (newToken) => {

                console.log(
                  "New FCM Token:",
                  newToken
                );

                await AsyncStorage.setItem(
                  "deviceToken",
                  newToken
                );

              }
            );

          return unsubscribe;

        } catch (err) {

          console.log(
            "Firebase Messaging Error:",
            err
          );

        }

      };

    initFirebaseMessaging();

  }, []);


  return (

    <NavigationContainer linking={linking}>

      <LoginScreen />

    </NavigationContainer>

  );

}