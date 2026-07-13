import authSlice from "@/features/Auth";
import productsQuantitiesSlice from "@/features/Cart";
import languageSlice from "@/features/General/languageSlice";
import locationSlice from "@/features/General/locationSlice";
import toastReducer from "@/features/toaster";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { configureStore } from "@reduxjs/toolkit";
import {
  FLUSH,
  PAUSE,
  PERSIST,
  persistReducer,
  persistStore,
  PURGE,
  REGISTER,
  REHYDRATE,
} from "redux-persist";
const authPersistConfig = {
  key: "auth",
  storage: AsyncStorage,
};

const persistedAuthReducer = persistReducer(authPersistConfig, authSlice);

export const store = configureStore({
  reducer: {
    toast: toastReducer,
    language: languageSlice,
    auth: persistedAuthReducer,
    location: locationSlice,
    productsQuantities: productsQuantitiesSlice,
  },

  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
});

export const persistor = persistStore(store);

// Typed helpers consumed by `useAppSelector` / `useAppDispatch`.
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
