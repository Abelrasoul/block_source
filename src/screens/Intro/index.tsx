import { ImagesSlider } from '@/comman';
import { useScreenStatusBar } from '@/hooks/useScreenStatusBar';
import { introSliders } from '@/utils/dataProvider';
import { SCREENS_PATHS } from '@/utils/screensPaths';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from "expo-router";
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

const IntroScreen = () => {
  const router = useRouter();
  const { t } = useTranslation();
  useScreenStatusBar({ style: 'light' });
  
  const disableFirstLaunch = async () => {
    await AsyncStorage.setItem('hasLaunched', 'true');
    console.log("IntroScreen: Set hasLaunched to true");
    
    SplashScreen.hideAsync();
  }

  useEffect(() => {
    disableFirstLaunch();
  }, []);
  
  return (
    <View className='flex-1 items-center justify-center' style={{ flex: 1 }}>
      <ImagesSlider
        slides={introSliders(t)}
        indecatorType="dashes"
        onDone={() => router.navigate(SCREENS_PATHS.AUTH.LOGIN)}
      />
    </View>
  );
};

export default IntroScreen;
