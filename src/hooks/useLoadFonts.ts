import { useFonts } from 'expo-font';

export function useLoadFonts() {
  const [loaded] = useFonts({
    "Azer_Regular": require('@/assets/fonts/Azer-Regular.otf'),
    "Azer_Medium": require('@/assets/fonts/Azer-Medium.otf'),
    "Azer_Bold": require('@/assets/fonts/Azer-Bold.otf'),
    "Kaff_Light": require('@/assets/fonts/Kaff-Light.ttf'),
    "Kaff_Semi_Bold": require('@/assets/fonts/Kaff_Semi_Bold.ttf'),
  });

  return loaded;
}