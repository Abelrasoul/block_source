import { PinMapIcon } from "@/assets";
import { Pressable, Text } from "@/comman";
import { usePostChatLocation } from "@/hooks/Queries";
import { useAppSelector } from "@/hooks/reduxHooks";
import Colors from "@/themes/colors";
import { Feather, MaterialIcons } from "@expo/vector-icons";
import * as Location from "expo-location";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Alert, Modal, Platform, StyleSheet, View } from "react-native";
import MapView, { PROVIDER_GOOGLE, Region } from "react-native-maps";

const DEFAULT_LAT = 24.7136; // Riyadh
const DEFAULT_LNG = 46.6753;
const DELTA = 0.01;

interface LocationPickerProps {
  visible: boolean;
  roomId: number;
  onClose: () => void;
  onSend: () => void;
}

const LocationPicker = ({ visible, roomId, onClose, onSend }: LocationPickerProps) => {
  const { t } = useTranslation();
  const mapRef = useRef<MapView | null>(null);
  const location = useAppSelector((state) => state.location);
  const { defaultAddress } = location;
  const { mutate: postLocationMessage, isPending: isSending } =
    usePostChatLocation(roomId);

  const initialLat = location?.latitude ?? DEFAULT_LAT;
  const initialLng = location?.longitude ?? DEFAULT_LNG;

  const [selectedCoords, setSelectedCoords] = useState({
    latitude: initialLat,
    longitude: initialLng,
  });

  useEffect(() => {
    if (visible) {
      const lat = location?.latitude ?? DEFAULT_LAT;
      const lng = location?.longitude ?? DEFAULT_LNG;
      setSelectedCoords({ latitude: lat, longitude: lng });

      const timer = setTimeout(() => {
        mapRef.current?.animateToRegion(
          { latitude: lat, longitude: lng, latitudeDelta: DELTA, longitudeDelta: DELTA },
          300,
        );
      }, 150);

      return () => clearTimeout(timer);
    }
  }, [visible, location?.latitude, location?.longitude]);

  const handleRegionChangeComplete = (region: Region) => {
    setSelectedCoords({ latitude: region.latitude, longitude: region.longitude });
  };

  const moveToCurrentLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(t("chat.error"), t("chat.locationPermissionDenied"), [
          { text: t("common.ok") },
        ]);
        return;
      }
      const loc = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = loc.coords;
      mapRef.current?.animateToRegion(
        { latitude, longitude, latitudeDelta: DELTA, longitudeDelta: DELTA },
        300,
      );
      setSelectedCoords({ latitude, longitude });
    } catch (_) {
      Alert.alert(t("chat.error"), t("chat.locationFetchFailed"), [
        { text: t("common.ok") },
      ]);
    }
  };

  const handleSend = async () => {
    let address: string | undefined;
    try {
      const results = await Location.reverseGeocodeAsync(selectedCoords);
      const place = results?.[0];
      if (place) {
        address = [place.name, place.street, place.city, place.country]
          .filter(Boolean)
          .join(", ");
      }
    } catch (_) {
      // fall back silently to defaultAddress below
    }

    postLocationMessage(
      {
        latitude: selectedCoords.latitude,
        longitude: selectedCoords.longitude,
        address: address || defaultAddress?.full_address,
      },
      {
        onSuccess: () => {
          onSend();
          onClose();
        },
      },
    );
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={styles.container}>
        <MapView
          ref={mapRef}
          style={styles.map}
          userInterfaceStyle="light"
          provider={Platform.OS === "android" ? PROVIDER_GOOGLE : undefined}
          initialRegion={{
            latitude: initialLat,
            longitude: initialLng,
            latitudeDelta: DELTA,
            longitudeDelta: DELTA,
          }}
          onRegionChangeComplete={handleRegionChangeComplete}
        />
        <View style={styles.centerMarker} pointerEvents="none">
          <PinMapIcon />
        </View>

        <View className="absolute top-16 left-4 right-4 flex-row items-center">
          <Pressable
            onPress={onClose}
            backgroundColor={Colors.white}
            className="w-10 h-10 items-center justify-center"
            rounded={50}
            shadow
            icon={<Feather name="x" size={20} color={Colors.textDarkGray} />}
          />
          <View className="flex-1 items-center">
            <View className="bg-white px-4 py-2 rounded-full" style={styles.shadow}>
              <Text type="p4" className="text-mainTextColor font-semibold">
                {t("chat.chooseLocation")}
              </Text>
            </View>
          </View>
          <View className="w-10 h-10" />
        </View>

        <View className="absolute top-32 left-4 right-4 items-center">
          <View className="bg-white px-4 py-2 rounded-full" style={styles.shadow}>
            <Text type="p5" className="text-lightTextGray text-center">
              {t("chat.dragMapHint")}
            </Text>
          </View>
        </View>

        <Pressable
          onPress={moveToCurrentLocation}
          backgroundColor={Colors.white}
          className="absolute bottom-28 right-4 w-11 h-11 items-center justify-center"
          rounded={50}
          shadow
          icon={<MaterialIcons name="my-location" size={22} color={Colors.secondary} />}
        />

        <View className="absolute bottom-6 left-4 right-4">
          <Pressable
            onPress={handleSend}
            text={t("chat.sendLocation")}
            textSize="p1"
            textStyle={{ color: Colors.white }}
            backgroundColor={Colors.secondary}
            className="h-[56]"
            rounded={50}
            loader={isSending}
          />
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  map: {
    flex: 1,
    width: "100%",
    height: "100%",
  },
  centerMarker: {
    position: "absolute",
    top: "50%",
    left: "50%",
    marginTop: -25,
    marginLeft: -25,
    alignItems: "center",
    justifyContent: "center",
  },
  shadow: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
});

export default LocationPicker;
