import IntroBackground from "@/assets/images/logo.png";
import { Container, ImagesSlider, PaddingView, Skeleton } from "@/comman";
import { GeneralProductsList, ProvidersCard } from "@/components";
import SearchInput from "@/components/SearchInput";
import { useBanners, useGeneralProducts } from "@/hooks/Queries";
import { useAppSelector } from "@/hooks/reduxHooks";
import { usePushNotifications } from "@/hooks/usePushNotifications";
import { useScreenStatusBar } from "@/hooks/useScreenStatusBar";
import { getMessaging, onTokenRefresh } from "@react-native-firebase/messaging";
// ✅ 1. Use modular importsimport axios from 'axios'; // or your custom API utility
import axios from "axios"; // or your custom API utility

import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import {
  Dimensions,
  Image,
  Keyboard,
  Platform,
  TouchableWithoutFeedback,
  View,
} from "react-native";

const { width } = Dimensions.get("window");

const BannerSkeleton = () => (
  <View style={{ width, alignItems: "center" }}>
    <Skeleton
      width="92%"
      height={(width * 0.92) / (16 / 6)}
      rounded={20}
      style={{ marginTop: 5 }}
    />
  </View>
);

const Home = () => {
  const { isAuthed, token: userToken } = useAppSelector((state) => state.auth);

  // Queries
  const { data: banners, isPending, refetch: refreshBanners } = useBanners();
  const {
    data: products,
    isPending: isProductsPending,
    refetch: refreshProducts,
  } = useGeneralProducts();

  // Notifications Hook
  const { setupNotificationListeners, requestPermissionAndToken } =
    usePushNotifications();

  // ✅ 2. Initialize Messaging
  const messaging = getMessaging();

  // Handle Notifications Setup & Token Sync
  useEffect(() => {
    let unsubscribeListeners: (() => void) | undefined;
    let unsubscribeTokenRefresh: (() => void) | undefined;

    const initNotifications = async () => {
      // Small delay to ensure native layer is ready
      await new Promise((resolve) => setTimeout(resolve, 500));

      // Setup Listeners (Foreground/Background)
      unsubscribeListeners = setupNotificationListeners();

      // Request Permission and Get Initial Token
      const fcmToken = await requestPermissionAndToken();

      if (fcmToken && isAuthed && userToken) {
        sendTokenToServer(fcmToken);
      }

      // Setup Token Refresh Listener
      unsubscribeTokenRefresh = onTokenRefresh(messaging, (newToken) => {
        console.log("🔄 TOKEN REFRESHED:", newToken);
        if (isAuthed && userToken) {
          sendTokenToServer(newToken);
        }
      });
    };

    const sendTokenToServer = async (token: string) => {
      try {
        console.log("📡 Syncing token with block-ksa...");
        // Using axios for cleaner error handling and automatic JSON transformation
        await axios.post(
          "https://block-ksa.com/api/device-token",
          {
            device_token: token,
            device_type: Platform.OS,
            device_id: token,
            device_name: Platform.OS === "ios" ? "iPhone" : "Android Device",
          },
          {
            headers: {
              Authorization: `Bearer ${userToken}`,
              Accept: "application/json",
            },
          },
        );

        console.log("✅ Token successfully saved to database");
      } catch (e: any) {
        // Axios errors are more descriptive (e.response.data)
        console.log(
          "❌ SERVER TOKEN SYNC ERROR:",
          e.response?.data || e.message,
        );
      }
    };

    initNotifications();

    return () => {
      if (unsubscribeListeners) unsubscribeListeners();
      if (unsubscribeTokenRefresh) unsubscribeTokenRefresh();
    };
  }, [isAuthed, userToken]); // Re-run if auth state changes to sync token

  // Status Bar & Splash Screen
  useScreenStatusBar({ style: "light" });

  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  // Cart <-> Redux sync is handled globally by `useCartSync` (mounted in the
  // root layout) — no per-screen sync effect needed here.

  const handleRefresh = async () => {
    await Promise.all([refreshBanners(), refreshProducts()]);
  };
  return (
    <View style={{ flex: 1, backgroundColor: "#F4F6F9" }}>
      {/* Brand watermark — centered over the whole page (behind all content) */}
      <View
        pointerEvents="none"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Image
          source={IntroBackground}
          resizeMode="contain"
          style={{
            width: 220,
            height: 300,
            opacity: 0.06,
          }}
        />
      </View>

      <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        <View style={{ flex: 1 }}>
          <Container
            backgroundOpacity={0}
            keyboardAware
            refreshingExternal={isPending}
            onRefresh={handleRefresh}
            noData={
              banners?.banners?.length === 0 || products?.products?.length === 0
            }
          >
            <View>
              {isPending ? (
                <BannerSkeleton />
              ) : (
                <ImagesSlider
                  slides={banners?.banners ? banners.banners : []}
                  indecatorType="dots"
                  sliderType="homeBanner"
                  autoPlay
                  autoPlayInterval={3000}
                />
              )}
            </View>
            <PaddingView>
              <ProvidersCard />
              <SearchInput />
              <GeneralProductsList
                categories={!isProductsPending ? products?.categories : []}
                isPending={isProductsPending}
              />
            </PaddingView>
          </Container>
          {/* <AIChatWidget /> */}
        </View>
      </TouchableWithoutFeedback>
    </View>
  );
};

export default Home;
