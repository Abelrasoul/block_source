import AsyncStorage from '@react-native-async-storage/async-storage';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import ar from './ar.json';
import en from './en.json';

const LANGUAGE_KEY = 'user_language';

const resources = {
  ar: { translation: ar },
  en: { translation: en }
};

const initI18n = async (): Promise<void> => {
  const savedLanguage = await AsyncStorage.getItem(LANGUAGE_KEY);
  
  i18n.use(initReactI18next).init({
      resources,
      lng: savedLanguage || 'ar',
      fallbackLng: 'ar',
      interpolation: {
        escapeValue: false
      },
      compatibilityJSON: 'v4'
    });

  // Save language on change
  i18n.on('languageChanged', async (lng) => {
    await AsyncStorage.setItem(LANGUAGE_KEY, lng);
  });
};

initI18n();

export default i18n;