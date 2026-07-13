import {
  CurrentLocationIcon,
  DeleteGIF,
  EditIcon,
  PinMapIcon,
  TrashIcon,
} from "@/assets";
import {
  Card,
  ConfirmationModal,
  Container,
  PaddingView,
  Pressable,
  Skeleton,
  Text,
} from "@/comman";
import { saveDefaultAddress } from "@/features/General/locationSlice";
import { useAddresses, useDeleteAddress } from "@/hooks/Queries";
import { useAppDispatch, useAppSelector } from "@/hooks/reduxHooks";
import { useScreenStatusBar } from "@/hooks/useScreenStatusBar";
import Colors from "@/themes/colors";
import { SCREENS_PATHS } from "@/utils/screensPaths";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Image, Platform, StyleSheet, View } from "react-native";
import MapView, { PROVIDER_GOOGLE } from "react-native-maps";

const MyAddresses = () => {
  const [showModal, setShowModal] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState(0);
  const [selectedDefaultAddress, setDefaultAddress] = useState<any>(null);

  const { t } = useTranslation();
  const router = useRouter();
  const { screenName, addressDesc, addressId } = useLocalSearchParams();
  const { data: myAddresses, isPending } = useAddresses();
  const { mutate: deleteAddress, isPending: isDeletePending } = useDeleteAddress();
  const dispatch = useAppDispatch();
  const { defaultAddress } = useAppSelector((state) => state.location);
  const location = useAppSelector((state) => state.location);
  const mapRef = useRef<MapView | null>(null);
  useScreenStatusBar({ style: "dark" });

  // Prefer the saved default address coords, fall back to device location
  const mapLat = selectedDefaultAddress?.location?.latitude ?? location?.latitude;
  const mapLng = selectedDefaultAddress?.location?.longitude ?? location?.longitude;
  const hasCoords = !!(mapLat && mapLng);

  // ── Default address ───────────────────────────────────────────────────────
  useEffect(() => {
    if (addressDesc && addressId) {
      return setDefaultAddress({ id: addressId, full_address: addressDesc });
    }
    if (myAddresses) {
      const findDefaultAddress = myAddresses.find(
        (address: any) => address?.is_default === true,
      );
      setDefaultAddress(findDefaultAddress);
      dispatch(saveDefaultAddress(findDefaultAddress));

      // Move map to the saved address coords once data loads
      const lat = findDefaultAddress?.location?.latitude;
      const lng = findDefaultAddress?.location?.longitude;
      if (lat && lng) {
        mapRef.current?.animateCamera(
          { center: { latitude: lat, longitude: lng }, zoom: 15 },
          { duration: 500 },
        );
      }
    }
  }, [myAddresses, dispatch, addressId, addressDesc]);

  // ── Actions ───────────────────────────────────────────────────────────────
  const onDeleteAddress = () => {
    if (selectedAddress === defaultAddress?.id)
      dispatch(saveDefaultAddress(null));
    deleteAddress(selectedAddress);
    setShowModal(false);
    setSelectedAddress(0);
  };

  const oncancelModal = () => {
    setShowModal(false);
    setSelectedAddress(0);
  };

  const onOpenModal = (id: number) => {
    setShowModal(true);
    setSelectedAddress(id);
  };

  const goToEditAddress = (id: number) => {
    router.navigate({
      pathname: SCREENS_PATHS.APP.LOCATION,
      params: { id },
    });
  };

  const onSelectAddress = (address: any) => {
    if (screenName === "preorder") {
      setDefaultAddress(address);
      dispatch(saveDefaultAddress(address));
      router.back();
    }
  };

  const AddressCardSkeleton = () => (
    <Card backgroundColor={Colors.white} shadow className="w-full mb-4 border border-gray">
      <View className="flex-row items-center">
        <Skeleton width="50%" height={16} />
        <View className="flex-1" />
        <Skeleton width={36} height={36} rounded={8} style={{ marginHorizontal: 8 }} />
        <Skeleton width={36} height={36} rounded={8} />
      </View>
      <View className="flex-row items-center my-2">
        <Skeleton width={20} height={20} rounded={10} style={{ marginEnd: 8 }} />
        <Skeleton width="70%" height={14} />
      </View>
    </Card>
  );

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <>
      <Container
        className="mt-[100]"
        noData={!myAddresses?.length}
      >
        <PaddingView className="flex-1 items-center justify-center mb-6">

          {/* ── MAP with centered PinMapIcon ── */}
          <View style={styles.mapWrapper}>
            {hasCoords ? (
              <>
                <MapView
                  ref={mapRef}
                  style={styles.map}
                  userInterfaceStyle="light"
                  provider={Platform.OS === "android" ? PROVIDER_GOOGLE : undefined}
                  initialRegion={{
                    latitude: mapLat!,
                    longitude: mapLng!,
                    latitudeDelta: 0.01,
                    longitudeDelta: 0.01,
                  }}
                  scrollEnabled={false}
                  zoomEnabled={false}
                  rotateEnabled={false}
                  pitchEnabled={false}
                />
                {/* Centered pin — same style as LocationScreen */}
                <View style={styles.centerPin} pointerEvents="none">
                  <PinMapIcon />
                </View>
              </>
            ) : (
              <View style={[styles.map, styles.loadingMap]} />
            )}
          </View>

          {/* ── ADDRESS CARDS ── */}
          {isPending ? (
            <>
              <AddressCardSkeleton />
              <AddressCardSkeleton />
              <AddressCardSkeleton />
            </>
          ) : (
            myAddresses &&
            myAddresses.map((address: any, i: number) => (
              <Card
                key={i}
                backgroundColor={Colors.white}
                shadow
                className={`w-full mb-4 ${
                  Number(selectedDefaultAddress?.id) === address?.id
                    ? "border border-headreBG"
                    : "border border-gray"
                }`}
                onPress={() => onSelectAddress(address)}
              >
                <View className="flex-row items-center">
                  <Text type="p2" className="flex-1">
                    {address?.label_display}
                  </Text>
                  <View className="flex-row items-center">
                    <Pressable
                      onPress={() => goToEditAddress(address?.id)}
                      icon={<EditIcon width={20} height={20} />}
                      backgroundColor={Colors.btnBG}
                      className="p-2 mx-2"
                    />
                    <Pressable
                      onPress={() => onOpenModal(address?.id)}
                      icon={<TrashIcon width={22} height={22} />}
                      backgroundColor={Colors.btnBG}
                      className="p-2"
                    />
                  </View>
                </View>
                <View className="flex-row items-center my-2">
                  <CurrentLocationIcon />
                  <Text type="p4" className="text-lightTextGray mx-2 mt-1">
                    {address?.full_address}
                  </Text>
                </View>
              </Card>
            ))
          )}

          <ConfirmationModal
            title={t("general.doYouWantToDelete")}
            description={t("general.areYouSureToDelete")}
            visible={showModal}
            onCancel={oncancelModal}
            onConfirm={onDeleteAddress}
            icon={<Image source={DeleteGIF} />}
            confirmText={t("general.confirm")}
            cancelText={t("general.cancel")}
            loader={isDeletePending}
          />
        </PaddingView>
      </Container>

      <View className="bg-background w-full h-[125] px-6 py-4 shadow-md">
        <Card
          style={{ paddingHorizontal: 15 }}
          backgroundColor={Colors.secondary}
          rounded={100}
        >
          <Pressable
            text={t("general.addNewAddress")}
            backgroundColor={Colors.secondary}
            onPress={() => router.navigate(SCREENS_PATHS.APP.LOCATION)}
            textStyle={{ color: Colors.white }}
            textSize="p1"
          />
        </Card>
      </View>
    </>
  );
};

export default MyAddresses;

const styles = StyleSheet.create({
  mapWrapper: {
    width: "100%",
    height: 220,
    borderRadius: 16,
    overflow: "hidden",
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#eee",
  },
  map: {
    flex: 1,
    width: "100%",
    height: "100%",
  },
  loadingMap: {
    backgroundColor: "#f0f0f0",
  },
  centerPin: {
    position: "absolute",
    top: "50%",
    left: "50%",
    marginTop: -25,
    marginLeft: -25,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
  },
});
