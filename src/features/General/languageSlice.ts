import i18n from "@/locales/i18n";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import * as Updates from "expo-updates";
import { DevSettings, I18nManager } from "react-native";

const STORAGE_KEY = "user_language";

type LangState = { current: "ar" | "en" | null };
const initialState: LangState = { current: null };

export const changeLanguage = createAsyncThunk(
  "language/change",
  async (target: "ar" | "en" | undefined = undefined, { getState }: any) => {
    const stored = await AsyncStorage.getItem(STORAGE_KEY);
    const next: "ar" | "en" =
      target ?? (stored === "ar" || stored === "en" ? stored : "ar");

    // Check if this is first language selection (before setting it)
    const languageSelected = await AsyncStorage.getItem("language_selected");
    const isFirstLanguageSelection = !languageSelected || languageSelected !== "true";

    await i18n.changeLanguage(next);
    await AsyncStorage.setItem(STORAGE_KEY, next);
    
    // If this is first language selection, mark it as selected before reload
    if (isFirstLanguageSelection) {
      await AsyncStorage.setItem("language_selected", "true");
    }

    const wantRTL = next === "ar";
    const currentState: any = getState();
    const currentLang = currentState?.language?.current;
    const isFirstLaunch = currentLang === null || !stored;
    
    // Always reload if:
    // 1. RTL state doesn't match the new language, OR
    // 2. Current language state is null (first launch), OR
    // 3. This is the first time selecting a language (from language selection screen)
    const shouldReload = I18nManager.isRTL !== wantRTL || isFirstLaunch || isFirstLanguageSelection;
    
    if (shouldReload) {
      I18nManager.allowRTL(true);
      I18nManager.forceRTL(wantRTL);
      
      // Small delay to ensure AsyncStorage is fully persisted before reload
      await new Promise(resolve => setTimeout(resolve, 300));
      
      if (__DEV__) {
        DevSettings.reload();
      } else {
        try {
          await Updates.reloadAsync();
        } catch (error) {
          console.error('Failed to reload app:', error);
          // Fallback to DevSettings.reload() if Updates.reloadAsync fails
          if (__DEV__) {
            DevSettings.reload();
          }
        }
      }
    }
    return next;
  }
);

export const loadCurrentLanguage = createAsyncThunk(
  "language/loadCurrent",
  async () => {
    const stored = await AsyncStorage.getItem(STORAGE_KEY);
    const current = stored ?? "ar";
    return current as LangState["current"];
  }
);

const slice = createSlice({
  name: "language",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(changeLanguage.fulfilled, (state, action) => {
        state.current = action.payload as LangState["current"];
      })
      .addCase(loadCurrentLanguage.fulfilled, (state, action) => {
        state.current = action.payload as LangState["current"];
      });
  },
});

export default slice.reducer;
