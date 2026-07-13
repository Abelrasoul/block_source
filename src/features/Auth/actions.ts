import AsyncStorage from "@react-native-async-storage/async-storage";
import { createAsyncThunk } from "@reduxjs/toolkit";
import { UserType } from "./types";

/**
 * Auth side-effects.
 *
 * The single source of truth for the session is the redux `auth` slice,
 * persisted via redux-persist (key: `persist:auth`). These keys below are
 * only legacy/auxiliary entries that must be cleared on logout so nothing
 * stale survives into the next session.
 */
const LEGACY_TOKEN_KEY = "token";
const LEGACY_USER_KEY = "user";

/** Clear all stale auth-related storage on logout. Best-effort. */
const logoutAction = async () => {
  await AsyncStorage.multiRemove([
    LEGACY_TOKEN_KEY,
    LEGACY_USER_KEY,
    "current_location",
    "default_address",
    "last_payment_reference",
  ]);
};

/** Persist a profile update into the redux auth state. */
const updateProfileAction = createAsyncThunk(
  "auth/updateUserData",
  async (user: UserType) => user,
);

export { logoutAction, updateProfileAction };
