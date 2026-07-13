import { useScreenStatusBar } from '@/hooks/useScreenStatusBar';
import { Stack } from "expo-router";

const AuthLayout = () => {
  useScreenStatusBar({ style: 'dark' });
  
  return (
    <Stack>
      <Stack.Screen 
        name="login" 
        options={{ headerShown: false }} 
      />
      <Stack.Screen 
        name="verify" 
        options={{ headerShown: false }} 
      />
    </Stack>
  )
}

export default AuthLayout;