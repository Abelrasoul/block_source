import {
  AboutUsIcon,
  AppShareIcon,
  CodeCircleIcon,
  ContactsIcon,
  LeftArrowIcon,
  PolicyIcon,
  RateIcon,
  TermsIcon,
  WalletSmallIcon,
} from "@/assets";
import { Card, PaddingView, Text } from "@/comman";
import { useAppSelector } from "@/hooks/reduxHooks";
import { useScreenStatusBar } from "@/hooks/useScreenStatusBar";
import Colors from "@/themes/colors";
import { openStoreRating } from "@/utils/openStoreRating";
import { SCREENS_PATHS } from "@/utils/screensPaths";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { I18nManager, ScrollView, Share, View } from "react-native";

const More = () => {
  const router = useRouter();
  const { t } = useTranslation();
  const { current } = useAppSelector((state) => state.language);
  const rtl = I18nManager?.isRTL || current === "ar";
  useScreenStatusBar({ style: "light" });

  const renderCard = (
    icon: React.ReactNode,
    label: string,
    onPress: () => void,
  ) => (
    <Card
      backgroundColor={Colors.background}
      className="flex-row mb-4"
      onPress={onPress}
    >
      <View className="flex-row items-center">
        <View className="w-10 h-10 items-center justify-center rounded-full bg-secondary">
          {icon}
        </View>
        <Text
          type="p3"
          className="flex-1 mx-4"
          style={{ writingDirection: rtl ? "rtl" : "ltr" }}
        >
          {label}
        </Text>
        <LeftArrowIcon
          style={{ transform: [{ rotate: rtl ? "0deg" : "180deg" }] }}
        />
      </View>
    </Card>
  );

  return (
    <ScrollView
      className="flex-1"
      contentContainerStyle={{ paddingBottom: 40 }}
      showsVerticalScrollIndicator={false}
    >
      <PaddingView>
        {renderCard(<ContactsIcon />, t("more.contactUs"), () =>
          router.navigate(SCREENS_PATHS.APP.CONTACTUS),
        )}

        {renderCard(<CodeCircleIcon />, t("more.marketingCode"), () =>
          router.navigate(SCREENS_PATHS.APP.MARKETING_CODE),
        )}

        {renderCard(<CodeCircleIcon />, t("more.bankAccounts"), () =>
          router.navigate(SCREENS_PATHS.APP.BANK_ACCOUNTS),
        )}

        {renderCard(<CodeCircleIcon />, t("more.myAddresses"), () =>
          router.navigate(SCREENS_PATHS.APP.MYADDRESSES),
        )}

        {renderCard(<WalletSmallIcon />, t("more.wallet"), () =>
          router.navigate(SCREENS_PATHS.APP.WALLET),
        )}

        {renderCard(<CodeCircleIcon />, t("more.invoices"), () =>
          router.navigate(SCREENS_PATHS.APP.INVOICES),
        )}

        {renderCard(<AboutUsIcon />, t("more.aboutUs"), () =>
          router.navigate(SCREENS_PATHS.INFORMATIVE.ABOUT_US),
        )}

        {renderCard(<PolicyIcon />, t("more.privacyPolicy"), () =>
          router.navigate(SCREENS_PATHS.INFORMATIVE.POLICY),
        )}

        {renderCard(<TermsIcon />, t("more.termsAndConditions"), () =>
          router.navigate(SCREENS_PATHS.INFORMATIVE.TERMS_AND_CONDITIONS),
        )}

        {renderCard(<AppShareIcon />, t("more.appSharing"), async () => {
          try {
            await Share.share({
              message:
                "Check out this app 👇\nhttps://apps.apple.com/iq/iphone/apps?l=ar",
            });
          } catch (error) {
            console.log("Share error:", error);
          }
        })}

        {renderCard(<RateIcon />, t("more.rateUs"), openStoreRating)}
      </PaddingView>
    </ScrollView>
  );
};

export default More;
