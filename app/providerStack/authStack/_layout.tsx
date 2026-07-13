import { SCREENS } from "@/utils/screensPaths";
import { Stack } from "expo-router";

const ProviderAuthLayout = () => {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name={SCREENS.LOGIN} />
      <Stack.Screen name="register" />
      <Stack.Screen name={SCREENS.VERIFY} />
    </Stack>
    
  )
}

export default ProviderAuthLayout;