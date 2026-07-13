import { ProvidersImage, ProvidersVectorImage, StarsIcon } from "@/assets";
import { Text } from "@/comman";
import Colors from "@/themes/colors";
import { SCREENS_PATHS } from "@/utils/screensPaths";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Image, Platform, TouchableOpacity, View } from "react-native";

const ProvidersCard = () => {
  const { t } = useTranslation();

  return (
    <View className="my-3 w-full">
      <View className="flex-row items-center gap-2 mb-3">
        <StarsIcon />
        <Text type="h5" className="text-textDarkGray2">
          {t("providers.shopNow")}
        </Text>
      </View>

      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => router.navigate(SCREENS_PATHS.APP.PROVIDERS)}
        className="rounded-2xl"
        style={{
          backgroundColor: Colors.white,

          // ✅ iOS Shadow (أنعم)
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 3 },
          shadowOpacity: 0.1,
          shadowRadius: 8,
          borderRadius: 7,
          // ✅ Android (أخف)
          elevation: 4,

          padding: 1,
        }}
      >
        <View className="flex-row items-center gap-1">
          <Image source={ProvidersImage} className="w-16 h-16 " />

          <View className="flex-1">
            <Text type="h6">{t("providers.availableProviders")}</Text>

            <Text
              type={Platform.OS === "ios" ? "p1" : "p2"}
              className="text-lightTextGray mt-1"
            >
              {t("providers.availableProvidersDescription")}
            </Text>
          </View>
        </View>

        <Image
          source={ProvidersVectorImage}
          className="absolute right-0 bottom-0 w-20 h-20 opacity-80"
        />
      </TouchableOpacity>
    </View>
  );
};

export default ProvidersCard;
