import { useBootstrap } from "@/core/AppBootstrap";
import { useAppSelector } from "@/hooks/reduxHooks";
import { IntroScreen, LanguageSelectionScreen, LoginScreen } from "@/screens";
import { SCREENS_PATHS } from "@/utils/screensPaths";
import { Redirect } from "expo-router";

/**
 * Entry route.
 *
 * Onboarding flags and redux-persist hydration are already resolved by
 * <AppBootstrap> + <PersistGate> before this renders, so the decision below
 * is fully synchronous — no spinner, no async race, no login-screen flash.
 */
const Index = () => {
  const { isAuthed, user } = useAppSelector((state) => state.auth);
  const { languageSelected, hasLaunched } = useBootstrap();

  // Language not selected yet.
  if (!languageSelected) {
    return <LanguageSelectionScreen />;
  }

  // Intro not completed yet.
  if (!hasLaunched) {
    return <IntroScreen />;
  }

  // Authenticated -> route to the correct home based on role.
  if (isAuthed) {
    if (user?.userType === "provider") {
      return <Redirect href={SCREENS_PATHS.PROVIDER.HOME as any} />;
    }
    if (user?.userType === "admin") {
      return <Redirect href={SCREENS_PATHS.ADMIN.ORDERS as any} />;
    }
    return <Redirect href={SCREENS_PATHS.APP.HOME as any} />;
  }

  // Guest.
  return <LoginScreen />;
};

export default Index;
