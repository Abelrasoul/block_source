import { loadCurrentLanguage } from "@/features/General/languageSlice";
import { loadCurrentLocation } from "@/features/General/locationSlice";
import { useLoadFonts } from "@/hooks/useLoadFonts";
import { useAppDispatch } from "@/hooks/reduxHooks";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SplashScreen from "expo-splash-screen";
import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

/**
 * AppBootstrap
 * -------------
 * A single, deterministic hydration gate. It is mounted *inside* redux-persist's
 * <PersistGate>, so by the time it renders the redux store (incl. auth) is
 * already rehydrated. It then waits — while the native splash screen stays
 * visible — for:
 *   1. Fonts
 *   2. Firebase
 *   3. One-time onboarding flags read from AsyncStorage
 *
 * Only when everything is ready does it hide the splash and render the app.
 * This removes the previous multi-stage flicker (500ms timer -> PersistGate
 * blank -> index spinner -> redirect) that caused login-screen flashing.
 */

export const LANGUAGE_SELECTED_KEY = "language_selected";
export const HAS_LAUNCHED_KEY = "hasLaunched";

export type BootstrapState = {
  languageSelected: boolean;
  hasLaunched: boolean;
};

const DEFAULT_BOOTSTRAP: BootstrapState = {
  languageSelected: false,
  hasLaunched: false,
};

const BootstrapContext = createContext<BootstrapState>(DEFAULT_BOOTSTRAP);

/** Read the one-time onboarding flags resolved during startup. */
export const useBootstrap = () => useContext(BootstrapContext);

type Props = {
  firebaseReady: boolean;
  children: React.ReactNode;
};

const AppBootstrap: React.FC<Props> = ({ firebaseReady, children }) => {
  const dispatch = useAppDispatch();
  const fontsLoaded = useLoadFonts();
  const [flags, setFlags] = useState<BootstrapState | null>(null);

  // Resolve the one-time onboarding flags exactly once.
  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const pairs = await AsyncStorage.multiGet([
          LANGUAGE_SELECTED_KEY,
          HAS_LAUNCHED_KEY,
        ]);
        if (cancelled) return;
        const map = Object.fromEntries(pairs);
        setFlags({
          languageSelected: map[LANGUAGE_SELECTED_KEY] === "true",
          hasLaunched: map[HAS_LAUNCHED_KEY] === "true",
        });
      } catch {
        // Corrupted / unavailable storage: fail open to the onboarding flow.
        if (!cancelled) setFlags(DEFAULT_BOOTSTRAP);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  // Kick off non-blocking global hydration (language + last known location).
  useEffect(() => {
    dispatch(loadCurrentLanguage());
    dispatch(loadCurrentLocation());
  }, [dispatch]);

  const ready = fontsLoaded && firebaseReady && flags !== null;

  // Hide the native splash exactly once, when everything is ready.
  useEffect(() => {
    if (ready) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [ready]);

  const value = useMemo(() => flags ?? DEFAULT_BOOTSTRAP, [flags]);

  // Render nothing until ready — the native splash remains on screen, so the
  // user never sees a blank frame or a premature login screen.
  if (!ready) return null;

  return (
    <BootstrapContext.Provider value={value}>
      {children}
    </BootstrapContext.Provider>
  );
};

export default AppBootstrap;
