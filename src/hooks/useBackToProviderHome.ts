import { SCREENS_PATHS } from "@/utils/screensPaths";
import { useIsFocused } from "@react-navigation/native";
import { useRouter } from "expo-router";
import { useCallback, useEffect } from "react";
import { BackHandler } from "react-native";
import { Gesture } from "react-native-gesture-handler";
import { runOnJS } from "react-native-reanimated";

/**
 * Hardware back button + horizontal swipe both return the provider to the
 * Home tab. The back handler is only attached while the screen using this
 * hook is focused, so switching tabs doesn't leave a stale listener behind.
 */
export const useBackToProviderHome = () => {
  const router = useRouter();
  const isFocused = useIsFocused();

  const goHome = useCallback(() => {
    router.navigate(SCREENS_PATHS.PROVIDER.HOME as any);
  }, [router]);

  useEffect(() => {
    if (!isFocused) return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      goHome();
      return true;
    });
    return () => sub.remove();
  }, [isFocused, goHome]);

  return Gesture.Pan().onEnd((event) => {
    "worklet";
    if (event.translationX > 100 || event.translationX < -100) {
      runOnJS(goHome)();
    }
  });
};
