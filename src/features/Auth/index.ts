import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { updateProfileAction } from "./actions";
import { UserType } from "./types";

interface AuthStateType {
  token: string | null;
  isAuthed: boolean;
  user: UserType | null;
}

const initialState: AuthStateType = {
  token: null,
  isAuthed: false,
  user: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    login: (
      state,
      action: PayloadAction<{ token: string; user: UserType }>,
    ) => {
      const { token, user } = action.payload;
      state.token = token ?? null;
      state.user = user ?? null;
      state.isAuthed = !!token;
    },
    logout: (state) => {
      state.token = null;
      state.user = null;
      state.isAuthed = false;
    },
    updateUser: (state, action: PayloadAction<Partial<UserType>>) => {
      state.user = { ...(state.user ?? {}), ...action.payload } as UserType;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(
      updateProfileAction.fulfilled,
      (state, action: PayloadAction<UserType>) => {
        // Merge so a partial profile update never wipes existing fields.
        state.user = { ...(state.user ?? {}), ...action.payload } as UserType;
      },
    );
  },
});

export const { login, logout, updateUser } = authSlice.actions;
export default authSlice.reducer;
