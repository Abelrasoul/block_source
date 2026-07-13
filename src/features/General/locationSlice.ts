import AsyncStorage from "@react-native-async-storage/async-storage";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

interface LocationType {
  latitude: number | null;
  longitude: number | null;
  defaultAddress: any;
}

const initialState: LocationType = {
  latitude: null,
  longitude: null,
  defaultAddress: null,
};

const CURRENT_LOCATION_KEY = "current_location";
const DEFAULT_ADDRESS = "default_address";

export const saveDefaultAddress = createAsyncThunk(
  "location/saveDefaultAddress",
  async (address: any) => {
    if (!address) {
      await AsyncStorage.removeItem(DEFAULT_ADDRESS);
      return null;
    }

    await AsyncStorage.setItem(DEFAULT_ADDRESS, JSON.stringify(address));
    return address;
  }
);

export const getDefaultAddress = createAsyncThunk(
  "location/getDefaultAddress",
  async () => {
    const address = await AsyncStorage.getItem(DEFAULT_ADDRESS);
    const parsedAddress = address ? JSON.parse(address) : null;

    return parsedAddress;
  }
);

export const loadCurrentLocation = createAsyncThunk(
  "location/loadCurrentLocation",
  async () => {
    const cached = await AsyncStorage.getItem(CURRENT_LOCATION_KEY);
    if (!cached) return initialState;
    try {
      const parsed = JSON.parse(cached) as LocationType;
      return parsed ?? initialState;
    } catch {
      return initialState;
    }
  }
);

export const currentLocation = createAsyncThunk(
  "location/currentLocation",
  async (location: LocationType, { rejectWithValue }) => {
    try {
      if (location?.latitude == null || location?.longitude == null) {
        return rejectWithValue("invalid_location");
      }

      const cached = await AsyncStorage.getItem(CURRENT_LOCATION_KEY);
      if (cached) {
        try {
          const parsed = JSON.parse(cached) as LocationType;
          if (
            parsed?.latitude === location.latitude &&
            parsed?.longitude === location.longitude
          ) {
            return parsed;
          }
        } catch {}
      }

      await AsyncStorage.setItem(
        CURRENT_LOCATION_KEY,
        JSON.stringify({
          latitude: location.latitude,
          longitude: location.longitude,
        })
      );

      return location;
    } catch (e) {
      console.warn(e);
      return rejectWithValue("persist_failed");
    }
  }
);

const locationSlice = createSlice({
  name: "location",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadCurrentLocation.fulfilled, (state, action) => {
        state.latitude = action.payload.latitude;
        state.longitude = action.payload.longitude;
      })
      .addCase(currentLocation.fulfilled, (state, action) => {
        state.latitude = action.payload.latitude;
        state.longitude = action.payload.longitude;
      })
      .addCase(saveDefaultAddress.fulfilled, (state, action) => {
        state.defaultAddress = action?.payload;
      })
      .addCase(getDefaultAddress.fulfilled, (state, action) => {
        state.defaultAddress = action?.payload;
      });
  },
});

export default locationSlice.reducer;
