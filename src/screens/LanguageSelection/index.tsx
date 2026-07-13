import { ARIcon, ENIcon, LogoImage } from '@/assets';
import { Card, LinearGradientView, Pressable, Text } from '@/comman';
import { changeLanguage } from '@/features/General/languageSlice';
import { useAppDispatch, useAppSelector } from '@/hooks/reduxHooks';
import { useScreenStatusBar } from '@/hooks/useScreenStatusBar';
import Colors from '@/themes/colors';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Image, TouchableOpacity, View } from 'react-native';

const LANGUAGE_SELECTED_KEY = 'language_selected';

const LanguageSelectionScreen = () => {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const [isLoading, setIsLoading] = useState(false);
  const [language, setLanguage] = useState<'ar' | 'en'>('ar');
  const currentLanguage = useAppSelector(state => state?.language?.current);
  useScreenStatusBar({ style: 'dark' });

  const handleLanguageSelect = async (selectedLanguage: 'ar' | 'en') => {
    setIsLoading(true);
    try {
      console.log('currentLanguage ...', currentLanguage, selectedLanguage);
      // Note: LANGUAGE_SELECTED_KEY will be set by changeLanguage after reload
      // We dispatch changeLanguage first, which will check if it's first selection
      await dispatch(changeLanguage(selectedLanguage));
      // After reload, this code won't execute, but if reload fails, we set it here
      await AsyncStorage.setItem(LANGUAGE_SELECTED_KEY, 'true');
    } catch (error) {
      console.error('Error selecting language:', error);
      setIsLoading(false);
    }
  };

  return (
    <LinearGradientView>
      <View className='flex-1 w-full'>
        <View className='flex-1 w-full items-center'>
          <Image source={LogoImage} className='mt-[50%] mb-10 w-[160px] h-[160px]' resizeMode='contain' />
        </View>

        <Card backgroundColor={Colors.background} className='border border-lightGray rounded-3xl px-6 py-14'>
          <View className='items-center mb-8'>
            <Text type='h1' className='text-center text-secondary mb-2'>
              {t('languageSelection.title')}
            </Text>
            <Text type='p2' className='text-center text-textDarkGray'>
              {t('languageSelection.description')}
            </Text>
          </View>

          <View className='flex-row gap-6 items-center justify-center mb-6'>
            <TouchableOpacity
              activeOpacity={0.7}
              className={`border ${language === 'ar' ? 'border-secondary' : 'border-lightGray'} rounded-2xl p-2`}
              onPress={() => setLanguage('ar')}
            >
              <ARIcon width={120} height={120} />
            </TouchableOpacity>
            <TouchableOpacity
              activeOpacity={0.7}
              className={`border ${language === 'en' ? 'border-secondary' : 'border-lightGray'} rounded-2xl p-2`}
              onPress={() => setLanguage('en')}
            >
              <ENIcon width={120} height={120} />
            </TouchableOpacity>
          </View>

          <Pressable
            onPress={() => handleLanguageSelect(language)}
            text={t('general.confirm')}
            backgroundColor={Colors.secondary}
            textStyle={{ color: Colors.white }}
            textSize='p1'
            className='w-full h-[56px]'
            rounded={50}
            loader={isLoading}
            disabled={isLoading}
          />
        </Card>
      </View>
    </LinearGradientView>
  );
};

export default LanguageSelectionScreen;
