import { LocationIcon, LocationName } from "@/assets";
import { CheckBoxInput, Input, PaddingView, Pressable } from "@/comman";
import { saveDefaultAddress } from "@/features/General/locationSlice";
import {
  useAddressViaCoords,
  useCityPlace,
  usePostAddress,
  useUpdateAddress,
} from "@/hooks/Queries";
import { useAppDispatch, useAppSelector } from "@/hooks/reduxHooks";
import Colors from "@/themes/colors";
import BottomSheet, { BottomSheetView } from "@gorhom/bottom-sheet";
import { useRouter } from "expo-router";
import { memo, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import PlacesList from "./PlacesList";

type Prediction = {
  description: string;
  place_id?: string;
  structured_formatting?: {
    main_text?: string;
    secondary_text?: string;
  };
  terms: any[];
};

type Coords = {
  latitude: number;
  longitude: number;
  item: Prediction | null;
};

interface LocationSearchType {
  setPlaceCoords: (coords: Coords) => void;
  address: {
    id: number;
    full_address: string;
    location: {
      latitude: number;
      longitude: number;
    };
    label?: string;
    is_default?: boolean;
    city?: string;
  } | null;
  updatedCoords?: {
    latitude: number;
    longitude: number;
  } | null;
}

const LocationSearch = ({
  setPlaceCoords,
  address,
  updatedCoords,
}: LocationSearchType) => {
  const [selectedPlaceAddress, setSelectedPlaceAddress] =
    useState<Coords | null>(null);
  const [defaultAddress, setDefaultAddress] = useState<boolean>(
    address?.is_default ?? false,
  );
  const [label, setLabel] = useState<string>(address?.label ?? "");
  const { mutate: postAddress, isPending } = usePostAddress();
  const { mutate: updateAddress, isPending: isUpdatePending } =
    useUpdateAddress();
  const location = useAppSelector((state) => state.location);
  const language = useAppSelector((state) => state.language.current);
  const [currentCoords, setCurrentCoords] = useState({
    latitude: location?.latitude,
    longitude: location?.longitude,
  });
  const { data: addressViaCoords } = useAddressViaCoords(
    currentCoords?.latitude,
    currentCoords?.longitude,
    language,
  );
  const { data: cityDetails } = useCityPlace(
    selectedPlaceAddress?.item?.place_id ?? null,
    language,
  );
  const [addressDesc, setAddressDesc] = useState<string>(
    address?.full_address ?? "",
  );
  const router = useRouter();
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const sheetRef = useRef<BottomSheet>(null);
  const snapPoints = useMemo(() => ["40%"], []);

  useEffect(() => {
    if (address && address?.full_address) {
      setLabel(address?.label ?? "");
      setDefaultAddress(address?.is_default ?? false);
      setAddressDesc(address?.full_address);
    } else if (addressViaCoords && addressViaCoords?.formatted_address) {
      const { formatted_address, address_components, geometry, place_id } =
        addressViaCoords;
      setAddressDesc(formatted_address);
      setSelectedPlaceAddress({
        latitude: geometry.location.lat,
        longitude: geometry.location.lng,
        item: {
          description: formatted_address,
          terms: address_components,
          place_id,
        },
      });
    }
  }, [address, addressViaCoords]);

  useEffect(() => {
    if (
      updatedCoords &&
      updatedCoords?.latitude !== currentCoords?.latitude &&
      updatedCoords?.longitude !== currentCoords?.longitude
    ) {
      setCurrentCoords(updatedCoords);
    }
  }, [updatedCoords, currentCoords]);

  const getCityName = () => {
    if (cityDetails && cityDetails?.address_components) {
      const components = cityDetails.address_components || [];
      const cityComponent =
        components.find((c: any) => c.types.includes("locality")) ||
        components.find((c: any) =>
          c.types.includes("administrative_area_level_2"),
        ) ||
        components.find((c: any) =>
          c.types.includes("administrative_area_level_1"),
        );

      const city = cityComponent?.long_name || "";
      return city;
    }
    return "";
  };

  const handleSelectedCoords = (coords: Coords) => {
    if (coords?.item?.description) setAddressDesc(coords?.item?.description);

    sheetRef.current?.snapToIndex(0);

    setSelectedPlaceAddress(coords);
    setPlaceCoords(coords);
  };

  const onSaveLocation = () => {
    if (
      selectedPlaceAddress &&
      selectedPlaceAddress?.latitude &&
      selectedPlaceAddress?.longitude &&
      selectedPlaceAddress?.item
    ) {
      const { latitude, longitude, item } = selectedPlaceAddress;
      postAddress(
        {
          latitude,
          longitude,
          address: item?.description,
          city: getCityName(),
          is_default: defaultAddress,
          label,
        },
        {
          onSuccess: (data) => {
            if (!location?.defaultAddress)
              dispatch(saveDefaultAddress(data?.data));

            router.back();
          },
        },
      );
    }
  };

  const onUpdateLocation = () => {
    if (
      address &&
      address?.location &&
      address?.location?.latitude &&
      address?.location?.longitude
    ) {
      const full_address =
        selectedPlaceAddress?.item?.description ?? address.full_address;
      const city = address?.city ?? getCityName();

      updateAddress(
        {
          id: address?.id,
          request: {
            latitude:
              selectedPlaceAddress?.latitude ?? address.location.latitude,
            longitude:
              selectedPlaceAddress?.longitude ?? address.location.longitude,
            address: full_address,
            city,
            is_default: defaultAddress,
            label,
          },
        },
        {
          onSuccess: () => {
            router.back();
          },
        },
      );
    }
  };

  return (
    <BottomSheet
      ref={sheetRef}
      snapPoints={snapPoints}
      enableDynamicSizing={true}
      keyboardBehavior="interactive"
      keyboardBlurBehavior="restore"
    >
      <BottomSheetView className="flex-1 pt-[35]">
        <PaddingView className="bottom-10">
          <Input
            placeholder={t("addresses.addressLabel")}
            placeholderTextColor="#2c2c2cff"
            icon={<LocationName />}
            value={label}
            onChangeText={setLabel}
            isInsideModal
          />
          <Input
            placeholder={t("addresses.search")}
            icon={<LocationIcon />}
            placeholderTextColor="#323232ff"
            value={addressDesc}
            onChangeText={setAddressDesc}
            containerClassName="my-4"
            showClearButton={true}
            isInsideModal
          />
          <PlacesList
            search={
              address?.full_address !== addressDesc &&
              addressViaCoords?.formatted_address !== addressDesc
                ? addressDesc
                : ""
            }
            setPlaceCoords={handleSelectedCoords}
          />
          <CheckBoxInput
            checked={defaultAddress}
            onChange={() => setDefaultAddress(!defaultAddress)}
            label={t("addresses.saveAsDefault")}
          />
          <Pressable
            disabled={!selectedPlaceAddress && !address}
            onPress={address ? onUpdateLocation : onSaveLocation}
            text={address ? t("addresses.edit") : t("addresses.save")}
            textSize="p1"
            backgroundColor={Colors.secondary}
            textStyle={{ color: Colors.white }}
            className="p-3 mt-3 h-[56]"
            rounded={50}
            loader={address ? isUpdatePending : isPending}
          />
        </PaddingView>
      </BottomSheetView>
    </BottomSheet>
  );
};

export default memo(LocationSearch);
