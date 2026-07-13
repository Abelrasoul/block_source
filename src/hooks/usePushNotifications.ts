import notifee, { AndroidImportance } from "@notifee/react-native";
import { Alert, Platform } from "react-native";
// ✅ 1. Only import the modular functions you need
import {
  AuthorizationStatus,
  getInitialNotification,
  getMessaging,
  getToken,
  onMessage,
  onNotificationOpenedApp,
  registerDeviceForRemoteMessages,
  requestPermission,
} from "@react-native-firebase/messaging";

export const usePushNotifications = () => {
  // ✅ 2. Initialize the messaging instance
  const messaging = getMessaging();

  const requestPermissionAndToken = async () => {
    try {
      // ✅ 3. Use modular requestPermission
      const authStatus = await requestPermission(messaging);
      console.log("🔔 Permission status:", authStatus);

      const enabled =
        authStatus === AuthorizationStatus.AUTHORIZED ||
        authStatus === AuthorizationStatus.PROVISIONAL;

      if (!enabled) {
        console.log("❌ Permission not granted");
        Alert.alert(
          "الإشعارات معطلة",
          "يرجى تمكين الإشعارات من إعدادات الجهاز لتلقي التحديثات المهمة.",
        );
        return null;
      }

      // ✅ 4. Use modular register for iOS
      if (Platform.OS === "ios") {
        await registerDeviceForRemoteMessages(messaging);
      }

      if (Platform.OS === "android") {
        const channelId = await notifee.createChannel({
          id: "default",
          name: "Default Channel",
          importance: AndroidImportance.HIGH,
        });
        console.log("Android Notification Channel Created:", channelId);
      }

      // ✅ 5. Use modular getToken
      const token = await getToken(messaging);
      console.log("🔥 FCM TOKEN:", token);

      return token;
    } catch (e) {
      console.log("❌ FCM ERROR: ", e);
      return null;
    }
  };
  const setupNotificationListeners = () => {
    // ✅ 6. Foreground Notification handling
    const unsubscribeOnMessage = onMessage(messaging, async (remoteMessage) => {
      console.log("📩 FOREGROUND NOTIFICATION:", remoteMessage);

      await notifee.displayNotification({
        title: remoteMessage.notification?.title || "New Notification",
        body: remoteMessage.notification?.body || "",
        android: {
          channelId: "default",
          // لتعطيل الـ Banner في أندرويد، نستخدم أهمية منخفضة
          importance: AndroidImportance.LOW, // يظهر الإشعار صامتاً في القائمة بدون Popup
          pressAction: { id: "default" },
        },
        ios: {
          foregroundPresentationOptions: {
            badge: true,
            sound: true,
            banner: false, // ❌ تعطيل البانر العلوي
            list: true, // ✅ إبقاء الإشعار في قائمة الإشعارات
          },
        },
      });
    });

    const unsubscribeOnNotificationOpenedApp = onNotificationOpenedApp(
      messaging,
      (remoteMessage) => {
        console.log("📲 APP OPENED FROM BACKGROUND:", remoteMessage);
      },
    );

    getInitialNotification(messaging).then((remoteMessage) => {
      if (remoteMessage) {
        console.log("🚀 APP LAUNCHED FROM KILLED STATE:", remoteMessage);
      }
    });

    return () => {
      unsubscribeOnMessage();
      unsubscribeOnNotificationOpenedApp();
    };
  };
  // const setupNotificationListeners = () => {
  //   // ✅ 6. Use modular onMessage (Foreground)
  //   const unsubscribeOnMessage = onMessage(messaging, async (remoteMessage) => {
  //     console.log("📩 FOREGROUND NOTIFICATION:", remoteMessage);

  //     await notifee.displayNotification({
  //       title: remoteMessage.notification?.title || "New Notification",
  //       body: remoteMessage.notification?.body || "",
  //       android: {
  //         channelId: "default",
  //         pressAction: { id: "default" },
  //       },
  //       ios: {
  //         foregroundPresentationOptions: {
  //           badge: true,
  //           sound: true,
  //           banner: true,
  //           list: true,
  //         },
  //       },
  //     });
  //   });

  //   // ✅ 7. Use modular onNotificationOpenedApp (Background)
  //   const unsubscribeOnNotificationOpenedApp = onNotificationOpenedApp(
  //     messaging,
  //     (remoteMessage) => {
  //       console.log("📲 APP OPENED FROM BACKGROUND:", remoteMessage);
  //     },
  //   );

  //   // ✅ 8. Use modular getInitialNotification (Killed State)
  //   getInitialNotification(messaging).then((remoteMessage) => {
  //     if (remoteMessage) {
  //       console.log("🚀 APP LAUNCHED FROM KILLED STATE:", remoteMessage);
  //     }
  //   });

  //   return () => {
  //     unsubscribeOnMessage();
  //     unsubscribeOnNotificationOpenedApp();
  //   };
  // };

  return { requestPermissionAndToken, setupNotificationListeners };
};
