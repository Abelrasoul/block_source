import { NotificationBanner, OfflineBar, Toast } from "@/comman";
import ContactSupportFab from "@/components/ContactSupportFab";
import AppBootstrap from "@/core/AppBootstrap";
import { persistor, store } from "@/core/store";
import { useSettings } from "@/hooks/Queries";
import { PersistedQueryProvider } from "@/hooks/Queries/queryClient";
import { useAppSelector } from "@/hooks/reduxHooks";
import { useCartSync } from "@/hooks/useCartSync";
import i18n from "@/locales/i18n";
import { SCREENS_PATHS } from "@/utils/screensPaths";
import { tabBarClearance } from "@/utils/tabBarLayout";
import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getApps, initializeApp } from "@react-native-firebase/app";
import {
  AuthorizationStatus,
  getMessaging,
  onMessage,
  onNotificationOpenedApp,
  requestPermission,
} from "@react-native-firebase/messaging";
import { useQueryClient } from "@tanstack/react-query";
import * as Linking from "expo-linking";
import { Stack, useRouter, useSegments } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { I18nextProvider } from "react-i18next";
import { Alert, Platform, Vibration } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Provider } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";
import "../global.css";

// ─── Global initialization ──────────────────────────────────────────────────
const firebaseConfig = {
  apiKey: "AIzaSyDxs3I3cTakcxJ6zGOAbRPzuGAeW8pGFPU",
  appId: Platform.select({
    ios: "1:977094305803:ios:8b8e981e267bc1a1a7ff0e",
    android: "1:977094305803:android:7eceada6b51562c6a7ff0e",
  }),
  projectId: "block-application",
  messagingSenderId: "977094305803",
  databaseURL: "https://block-application-default-rtdb.firebaseio.com",
  storageBucket: "block-application.appspot.com",
};

let isFirebaseReady = false;

try {
  if (getApps().length === 0) {
    initializeApp(firebaseConfig);
  }
  isFirebaseReady = true;
} catch (e) {
  console.error("Firebase initialization failed:", e);
}

if (__DEV__) {
  import("../ReactotronConfig");
}

// Keep the native splash up until <AppBootstrap> has finished hydrating.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  return (
    <Provider store={store}>
      {/* PersistGate -> redux (incl. auth) is fully rehydrated before children render. */}
      <PersistGate loading={null} persistor={persistor}>
        {/* AppBootstrap -> waits for fonts/firebase/onboarding flags, owns the splash. */}
        <AppBootstrap firebaseReady={isFirebaseReady}>
          <AppProviders />
        </AppBootstrap>
      </PersistGate>
    </Provider>
  );
}

/**
 * Providers that depend on rehydrated redux state. Lives below <PersistGate>
 * so `userId` is stable/correct and the React Query cache is scoped per user.
 */
function AppProviders() {
  const userId = useAppSelector((state) => state.auth.user?.id);

  return (
    <PersistedQueryProvider userKey={userId != null ? String(userId) : null}>
      <I18nextProvider i18n={i18n}>
        <GestureHandlerRootView style={{ flex: 1 }}>
          {/* KeyboardProvider powers all centralized keyboard handling. */}
          <KeyboardProvider>
            <BottomSheetModalProvider>
              <OfflineBar />
              <AppRoot />
              <Toast />
            </BottomSheetModalProvider>
          </KeyboardProvider>
        </GestureHandlerRootView>
      </I18nextProvider>
    </PersistedQueryProvider>
  );
}

function AppRoot() {
  const [fgRemoteMessage, setFgRemoteMessage] = useState<any>();
  const [bannerVisible, setBannerVisible] = useState(false);
  const queryClient = useQueryClient();
  const router = useRouter();
  const segments = useSegments();
  const insets = useSafeAreaInsets();
  const { data: settings } = useSettings();

  // Customer-side support FAB — mirrors the provider one, but since the
  // customer's (tabs) and appStack are SIBLINGS at the root (unlike the
  // provider stack, which nests its tabs inside one outer stack), it has to
  // be mounted here to cover both instead of in either child layout.
  const showCustomerFab = segments[0] === "(tabs)" || segments[0] === "appStack";

  // Single app-wide Redux <-> React Query cart mirror.
  useCartSync();

  // ─── Deep links (payment callbacks) ─────────────────────────────────────
useEffect(() => {
    const sub = Linking.addEventListener("url", async (event) => {
      if (!event.url.includes("payment-success")) return;

      const parsed = Linking.parse(event.url);
      const isTopup = parsed.queryParams?.topup === "1";

      // ─── Wallet topup ────────────────────────────────────────────────
      if (isTopup) {
        const amount = parsed.queryParams?.amount;
        Alert.alert("✅ تم الشحن بنجاح", amount ? `تم إضافة ${amount} ر.س إلى محفظتك` : "تم شحن المحفظة");
        queryClient.invalidateQueries({ queryKey: ["wallet"] });
        queryClient.invalidateQueries({ queryKey: ["walletTransactions"] });
        return;
      }

      // ─── Order payment ───────────────────────────────────────────────
      const reference = await AsyncStorage.getItem("last_payment_reference");
      if (!reference) {
        Alert.alert("Payment reference missing");
        return;
      }
      try {
        const res = await fetch(
          `https://block-ksa.com/api/payments/check/${reference}`,
        );
        const data = await res.json();
        const payment = data?._embedded?.payment?.[0];
        const state = payment?.state;
        if (
          state === "PURCHASED" ||
          state === "CAPTURED" ||
          state === "AUTHORIZED"
        ) {
          Alert.alert("✅ Payment Successful");
        } else {
          Alert.alert("❌ Payment Failed");
        }
      } catch (e) {
        console.warn("Payment verification failed:", e);
      }
    });
    return () => sub.remove();
  }, []);

  // ─── Push notifications ─────────────────────────────────────────────────
  useEffect(() => {
    if (getApps().length === 0) return;

    const messaging = getMessaging();

    const setupMessaging = async () => {
      if (Platform.OS === "ios") {
        const authStatus = await requestPermission(messaging);
        if (
          authStatus !== AuthorizationStatus.AUTHORIZED &&
          authStatus !== AuthorizationStatus.PROVISIONAL
        ) {
          return;
        }
      }

      const unsubscribeOnMessage = onMessage(messaging, async (remoteMessage) => {
        setFgRemoteMessage(remoteMessage);
        setBannerVisible(true);
        Vibration.vibrate(200);

        queryClient.invalidateQueries({
          queryKey: ["unreadNotificationsCounter"],
        });

        if (remoteMessage?.data?.order_id) {
          queryClient.invalidateQueries({
            queryKey: ["orderDetails", Number(remoteMessage.data.order_id)],
          });
        }
      });

      const unsubscribeOnOpen = onNotificationOpenedApp(
        messaging,
        (remoteMessage) => {
          const rawNav = remoteMessage?.data?.navigation;
          if (rawNav) {
            try {
              const href =
                typeof rawNav === "string" ? JSON.parse(rawNav) : rawNav;
              router.navigate(href);
            } catch (e) {
              console.warn("FCM navigation error:", e);
            }
          }
        },
      );

      return () => {
        unsubscribeOnMessage();
        unsubscribeOnOpen();
      };
    };

    const cleanerPromise = setupMessaging();
    return () => {
      cleanerPromise.then((unsub) => unsub?.());
    };
  }, [queryClient, router]);

  return (
    <>
      <StatusBar style="auto" translucent={false} />
      <NotificationBanner
        remoteMessage={fgRemoteMessage}
        visible={bannerVisible}
        onHide={() => setBannerVisible(false)}
        duration={5000}
      />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="authStack" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="informativeStack" />
        <Stack.Screen name="appStack" options={{ gestureEnabled: false }} />
        <Stack.Screen name="providerStack" options={{ gestureEnabled: false }} />
        <Stack.Screen name="adminStack" options={{ gestureEnabled: false }} />
      </Stack>
      {showCustomerFab && (
        <ContactSupportFab
          bottomOffset={tabBarClearance(insets.bottom)}
          onContactSupport={() => router.push(SCREENS_PATHS.APP.CONTACTUS as any)}
          whatsappNumber={settings?.data?.contact_whatsapp}
        />
      )}
    </>
  );
}
