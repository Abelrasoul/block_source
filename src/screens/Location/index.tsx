
import { PinMapIcon } from "@/assets";
import { Pressable } from "@/comman";
import { LocationSearch } from "@/components";
import { useAddressDetails } from "@/hooks/Queries";
import { useAppSelector } from '@/hooks/reduxHooks';
import { useScreenStatusBar } from '@/hooks/useScreenStatusBar';
import Colors from "@/themes/colors";
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Platform, StyleSheet, View } from 'react-native';
import MapView, { AnimatedRegion, PROVIDER_GOOGLE } from 'react-native-maps';

type CoordsType = {
  latitude: number,
  longitude: number
}

const LocationScreen = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const addressId = id ? Number(id) : null
  const { data: addressDetails } = useAddressDetails(addressId);
  const mapRef = useRef<MapView | null>(null);
  const location = useAppSelector(state => state.location);
  const lastCoordsRef = useRef<{ latitude: number; longitude: number } | null>(null);
  const isUpdatingFromUser = useRef(false);
  const [updatedCoords, setUpdatedCoords] = useState<CoordsType | null>(null);
  useScreenStatusBar({ style: 'dark' });
  const DEFAULT_LAT = 24.7136; // Riyadh
  const DEFAULT_LNG = 46.6753;
  //////////////////// Logic for determining which coordinates to use ─────────────────────────
  const hasAddressCoords = !!(addressDetails?.location?.latitude && addressDetails?.location?.longitude);
  const hasDeviceCoords = !!(location?.latitude && location?.longitude);

  const initialLat = hasAddressCoords ? addressDetails!.location!.latitude : (location?.latitude ?? DEFAULT_LAT);
  const initialLng = hasAddressCoords ? addressDetails!.location!.longitude : (location?.longitude ?? DEFAULT_LNG);
  const hasCoords = true; // always render map with fallback coords

  const markerAnimated = useRef<any>(
    new AnimatedRegion({
      latitude: initialLat ?? 24.7136,
      longitude: initialLng ?? 46.6753,
    })
  );

  const hasCoordinatesChanged = useCallback((newLat: number, newLng: number) => {
    if (!lastCoordsRef.current) return true;
    const { latitude: oldLat, longitude: oldLng } = lastCoordsRef.current;
    const threshold = 0.0001;
    return (
      Math.abs(newLat - oldLat) > threshold ||
      Math.abs(newLng - oldLng) > threshold
    );
  }, []);

  const updateCurrentRegion = useCallback(({ latitude, longitude }: CoordsType) => {
    if (!hasCoordinatesChanged(latitude, longitude)) return;

    lastCoordsRef.current = { latitude, longitude };
    setUpdatedCoords({ latitude, longitude });
    markerAnimated.current.timing(
      {
        latitude,
        longitude,
        duration: 400,
        useNativeDriver: false,
      } as any
    ).start();

    if (!isUpdatingFromUser.current) {
      mapRef.current?.animateCamera(
        { center: { latitude, longitude }, zoom: 18 },
        { duration: 1000 }
      );
    }
    isUpdatingFromUser.current = false;
  }, [hasCoordinatesChanged]);

  useEffect(() => {
    if (addressDetails && addressDetails?.location?.latitude && addressDetails?.location?.longitude) {
      const latitude = addressDetails?.location?.latitude;
      const longitude = addressDetails?.location?.longitude;

      updateCurrentRegion({ latitude, longitude })
    }
  }, [addressDetails, updateCurrentRegion]);

  useEffect(() => {
    if (addressDetails?.location?.latitude && addressDetails?.location?.longitude) {
      return;
    }

    if (location?.latitude && location?.longitude && !lastCoordsRef.current) {
      const latitude = location.latitude;
      const longitude = location.longitude;
      updateCurrentRegion({ latitude, longitude });
    }
  }, [location, updateCurrentRegion, addressDetails]);

  const handleSelectedCoords = ({ latitude, longitude }: CoordsType) => {
    updateCurrentRegion({ latitude, longitude })
  }

  const handleRegionChangeComplete = useCallback((region: any) => {
    const { latitude, longitude } = region;
    updateCurrentRegion({ latitude, longitude })
  }, [updateCurrentRegion]);

  const moveCameraToCurrentLocation = () => {
    if (location?.latitude && location?.longitude) {
      const { latitude, longitude } = location;
      updateCurrentRegion({ latitude, longitude });
    }
  }

  return (
    <View style={styles.container}>
      {hasCoords ? (
        <>
          <MapView
            userInterfaceStyle="light"
            ref={mapRef}
            style={styles.map}
            provider={Platform.OS === "android" ? PROVIDER_GOOGLE : undefined}
            initialRegion={{
              latitude: initialLat,
              longitude: initialLng,
              latitudeDelta: 0.05,
              longitudeDelta: 0.05,
            }}
            onRegionChangeComplete={handleRegionChangeComplete}
          />
          <View style={styles.centerMarkerContainer} pointerEvents="none">
            <PinMapIcon />
          </View>
        </>
      ) : (
        <View style={styles.map}>
          <ActivityIndicator size="large" />
        </View>
      )}

      <Pressable
        backgroundColor={Colors.secondary}
        onPress={moveCameraToCurrentLocation}
        className="absolute top-[120] left-4 w-[40] h-[40]"
        icon={<MaterialIcons name="my-location" size={24} color={Colors.white} />}
      />

      <LocationSearch
        setPlaceCoords={handleSelectedCoords}
        address={addressDetails}
        updatedCoords={updatedCoords}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'stretch',
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
  map: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  centerMarkerContainer: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    marginTop: -25,
    marginLeft: -25,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 0,
  }
});

export default LocationScreen;
