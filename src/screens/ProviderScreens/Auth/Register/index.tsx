import {
  AvatarImagePicker,
  BackButton,
  CheckBoxInput,
  Input,
  KeyboardAwareScrollView,
  LinearGradientView,
  PaddingView,
  Pressable,
  SelectPicker,
  Text,
} from "@/comman";
import { showToast } from "@/features/toaster";
import { useAddressViaCoords, useCities, useRegisterProvider } from "@/hooks/Queries";
import { useAppDispatch, useAppSelector } from "@/hooks/reduxHooks";
import Colors from "@/themes/colors";
import { SCREENS_PATHS } from "@/utils/screensPaths";
import Ionicons from "@expo/vector-icons/Ionicons";
import * as Location from "expo-location";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, View } from "react-native";

const PHONE_REGEX = /^0?5[0-9]{8}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type LogoFile = { uri: string; name: string; type: string };
type Coords = { latitude: number; longitude: number };

const ProviderRegisterScreen = () => {
  const router = useRouter();
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const { current: lang } = useAppSelector((state) => state.language);
  const { data: cities } = useCities();
  const { mutate: registerProvider, isPending } = useRegisterProvider();

  const [logoFile, setLogoFile] = useState<LogoFile | null>(null);
  const [name, setName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [registrationNumber, setRegistrationNumber] = useState("");
  const [cityId, setCityId] = useState<number | null>(null);
  const [taxNumber, setTaxNumber] = useState("");
  const [accountHolderName, setAccountHolderName] = useState("");
  const [bankName, setBankName] = useState("");
  const [iban, setIban] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [coords, setCoords] = useState<Coords | null>(null);
  const [address, setAddress] = useState("");
  const [isLocating, setIsLocating] = useState(false);
  const [locationDenied, setLocationDenied] = useState(false);

  const { data: geocoded } = useAddressViaCoords(
    coords?.latitude ?? null,
    coords?.longitude ?? null,
    lang ?? "ar",
  );

  useEffect(() => {
    if (geocoded?.formatted_address) setAddress(geocoded.formatted_address);
  }, [geocoded]);

  const detectLocation = async () => {
    setIsLocating(true);
    setLocationDenied(false);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setLocationDenied(true);
        return;
      }
      const loc = await Location.getCurrentPositionAsync({});
      setCoords({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      });
    } catch {
      setLocationDenied(true);
    } finally {
      setIsLocating(false);
    }
  };

  useEffect(() => {
    detectLocation();
  }, []);

  const ibanNormalized = iban.trim().toUpperCase();

  const isFormValid = () =>
    name.trim() !== "" &&
    businessName.trim() !== "" &&
    PHONE_REGEX.test(phone.trim()) &&
    EMAIL_REGEX.test(email.trim()) &&
    registrationNumber.trim() !== "" &&
    cityId != null &&
    !!coords &&
    address.trim() !== "" &&
    acceptedTerms;

  const onSubmit = () => {
    const formData = new FormData();
    formData.append("name", name.trim());
    formData.append("business_name", businessName.trim());
    formData.append("phone", phone.trim());
    formData.append("email", email.trim());
    formData.append("registration_number", registrationNumber.trim());
    formData.append("city_id", String(cityId));
    formData.append("latitude", String(coords!.latitude));
    formData.append("longitude", String(coords!.longitude));
    formData.append("address", address.trim());
    formData.append("terms", "1");
    if (taxNumber.trim()) formData.append("tax_number", taxNumber.trim());
    if (accountHolderName.trim())
      formData.append("account_holder_name", accountHolderName.trim());
    if (bankName.trim()) formData.append("bank_name", bankName.trim());
    if (ibanNormalized) formData.append("iban", ibanNormalized);
    if (logoFile) formData.append("logo", logoFile as any);

    registerProvider(formData, {
      onSuccess: (data) => {
        dispatch(showToast(data?.message));
        router.navigate({
          pathname: SCREENS_PATHS.PROVIDER.VERIFY,
          params: { phone: phone.trim(), verificationType: "register" },
        });
      },
      onError: () =>
        dispatch(showToast(t("providerRegister.registrationFailed"))),
    });
  };

  return (
    <LinearGradientView>
      <PaddingView className="flex-1 w-full">
        <BackButton className="top-16 z-10" />

        <KeyboardAwareScrollView
          contentContainerStyle={{ paddingTop: 70, paddingBottom: 60 }}
          showsVerticalScrollIndicator={false}
        >
          <Text type="h3" className="text-center">
            {t("providerRegister.title")}
          </Text>
          <Text
            type="p3"
            className="mt-2 text-textDarkGray text-center"
          >
            {t("providerRegister.subtitle")}
          </Text>

          <AvatarImagePicker
            fieldName="logo"
            size={110}
            onSetFormData={setLogoFile}
          />

          <Input
            label={t("providerRegister.name")}
            placeholder={t("providerRegister.namePlaceholder")}
            icon={<Ionicons name="person-outline" size={20} color={Colors.lightTextGray} />}
            value={name}
            onChangeText={setName}
            required
            mainViewClassName="mb-4"
          />

          <Input
            label={t("providerRegister.businessName")}
            placeholder={t("providerRegister.businessNamePlaceholder")}
            icon={<Ionicons name="storefront-outline" size={20} color={Colors.lightTextGray} />}
            value={businessName}
            onChangeText={setBusinessName}
            required
            mainViewClassName="mb-4"
          />

          <Input
            label={t("providerRegister.phone")}
            placeholder={t("providerRegister.phonePlaceholder")}
            keyboardType="phone-pad"
            maxLength={10}
            value={phone}
            onChangeText={setPhone}
            required
            mainViewClassName="mb-4"
          />

          <Input
            label={t("providerRegister.email")}
            placeholder={t("providerRegister.emailPlaceholder")}
            icon={<Ionicons name="mail-outline" size={20} color={Colors.lightTextGray} />}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            value={email}
            onChangeText={setEmail}
            required
            mainViewClassName="mb-4"
          />

          <Input
            label={t("providerRegister.registrationNumber")}
            placeholder={t("providerRegister.registrationNumberPlaceholder")}
            icon={<Ionicons name="document-text-outline" size={20} color={Colors.lightTextGray} />}
            keyboardType="number-pad"
            value={registrationNumber}
            onChangeText={setRegistrationNumber}
            required
            mainViewClassName="mb-4"
          />

          <View className="mb-4">
            <SelectPicker
              label={t("general.city")}
              placeholder={t("general.selectCity")}
              data={cities ?? []}
              value={cityId}
              onChange={(value: number) => setCityId(value)}
            />
          </View>

          <View className="mb-4">
            <Text type="p2">{t("providerRegister.location")}</Text>
            <Pressable
              onPress={detectLocation}
              backgroundColor={Colors.background}
              className="h-[56px] border border-lightGray justify-start px-3"
              containerStyle={{ justifyContent: "flex-start" }}
              rounded={16}
            >
              <View className="flex-row items-center flex-1">
                {isLocating ? (
                  <ActivityIndicator size="small" color={Colors.secondary} />
                ) : (
                  <Ionicons
                    name="location-outline"
                    size={20}
                    color={Colors.lightTextGray}
                  />
                )}
                <Text
                  type="p3"
                  className="text-textDarkGray ms-2 flex-1"
                  numberOfLines={2}
                >
                  {isLocating
                    ? t("providerRegister.detectingLocation")
                    : address || t("providerRegister.locationPlaceholder")}
                </Text>
              </View>
            </Pressable>
            {locationDenied && (
              <Text type="p3" className="mt-2 text-error">
                {t("chat.locationPermissionDenied")}
              </Text>
            )}
          </View>

          <Input
            label={t("providerRegister.taxNumber")}
            placeholder={t("providerRegister.taxNumberPlaceholder")}
            icon={<Ionicons name="receipt-outline" size={20} color={Colors.lightTextGray} />}
            keyboardType="number-pad"
            value={taxNumber}
            onChangeText={setTaxNumber}
            mainViewClassName="mb-4"
          />

          <Input
            label={t("providerRegister.accountHolderName")}
            placeholder={t("providerRegister.accountHolderNamePlaceholder")}
            icon={<Ionicons name="person-circle-outline" size={20} color={Colors.lightTextGray} />}
            value={accountHolderName}
            onChangeText={setAccountHolderName}
            mainViewClassName="mb-4"
          />

          <Input
            label={t("bankAccounts.bankName")}
            placeholder={t("bankAccounts.bankNamePlaceholder")}
            icon={<Ionicons name="business-outline" size={20} color={Colors.lightTextGray} />}
            value={bankName}
            onChangeText={setBankName}
            mainViewClassName="mb-4"
          />

          <Input
            label={t("bankAccounts.iban")}
            placeholder={t("bankAccounts.ibanPlaceholder")}
            icon={<Ionicons name="card-outline" size={20} color={Colors.lightTextGray} />}
            autoCapitalize="characters"
            value={iban}
            onChangeText={(text) => setIban(text.toUpperCase())}
            mainViewClassName="mb-6"
          />

          <View className="flex-row items-center mb-6 flex-wrap">
            <CheckBoxInput
              checked={acceptedTerms}
              onChange={setAcceptedTerms}
            />
            <Text type="p3" className="text-textDarkGray ms-2">
              {t("providerRegister.acceptPrefix")}
            </Text>
            <Pressable
              text={t("login.terms")}
              onPress={() =>
                router.navigate(SCREENS_PATHS.INFORMATIVE.TERMS_AND_CONDITIONS)
              }
              backgroundColor="transparent"
              textStyle={{ color: Colors.secondary }}
            />
          </View>

          <Pressable
            onPress={onSubmit}
            disabled={!isFormValid()}
            text={t("providerRegister.submit")}
            backgroundColor={Colors.secondary}
            textStyle={{ color: Colors.background }}
            textSize="p1"
            className="h-[56px]"
            rounded={30}
            loader={isPending}
          />

          <View className="flex-row items-center mt-6 justify-center flex-wrap">
            <Text type="p3" className="text-textDarkGray me-1">
              {t("providerRegister.alreadyHaveAccount")}
            </Text>
            <Pressable
              text={t("providerRegister.loginNow")}
              onPress={() => router.back()}
              backgroundColor="transparent"
              textStyle={{ color: Colors.secondary }}
            />
          </View>
        </KeyboardAwareScrollView>
      </PaddingView>
    </LinearGradientView>
  );
};

export default ProviderRegisterScreen;
