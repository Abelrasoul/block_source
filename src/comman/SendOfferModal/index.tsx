import Colors from "@/themes/colors";
import FontAwesome5 from "@expo/vector-icons/FontAwesome";
import { BlurView } from "expo-blur";
import { forwardRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Platform, View } from "react-native";

import AppBottomSheetModal, { AppBottomSheetRef } from "../AppBottomSheetModal";
import Input from "../Input";
import Pressable from "../Pressable";
import Text from "../Text";

export type SendOfferModalProps = {
  onConfirm: (data: any) => void;
  loader?: boolean;
};

const VAT = 0.15;

const SendOfferModal = forwardRef<AppBottomSheetRef, SendOfferModalProps>(
  ({ onConfirm, loader }, ref) => {
    const { t } = useTranslation();
    const [offerPrice, setOfferPrice] = useState<string>("");
    const [offerNotes, setOfferNotes] = useState<string>("");

    const numericPrice = Number(offerPrice || 0);
    const vatAmount = numericPrice * VAT;
    const totalWithVat = numericPrice + vatAmount;

    return (
      <AppBottomSheetModal
        ref={ref}
        snapPoints={[Platform.OS === "android" ? "60%" : "50%"]}
      >
        <BlurView
          experimentalBlurMethod={
            Platform.OS === "android" ? "dimezisBlurView" : "none"
          }
          tint="light"
          intensity={30}
          style={{ backgroundColor: Colors.transparentWhite }}
          className="w-full border-t border-t-gray rounded-t-2xl pt-6 pb-12 overflow-hidden"
        >
          <View className="mb-4 items-center gap-2 border-b border-b-lightGray pb-4">
            <Text type="h4">{t("orders.sendOffer")}</Text>
            <Text type="p2" className="text-lightTextGray">
              {t("orders.sendOfferPrice")}
            </Text>
          </View>
          <View className="px-4">
            <Input
              label={t("orders.offerPrice")}
              icon={
                <FontAwesome5
                  name="money"
                  size={24}
                  color={Colors.lightTextGray}
                />
              }
              value={offerPrice}
              onChangeText={setOfferPrice}
              placeholder={t("orders.sendOfferPrice")}
              placeholderTextColor={Colors.lightTextGray}
              keyboardType="numeric"
              isInsideModal
              containerClassName="mb-4"
            />
            <Input
              label={t("orders.offerNotes")}
              multiline
              value={offerNotes}
              onChangeText={setOfferNotes}
              placeholder={t("orders.offerNotesPlaceholder")}
              placeholderTextColor={Colors.lightTextGray}
              isInsideModal
            />
            {numericPrice > 0 && (
              <View className="flex-row items-center justify-between my-3 px-1">
                <Text type="p2" className="text-lightTextGray">
                  ضريبة القيمة المضافة (15%)
                </Text>
                <Text type="p2" className="text-lightTextGray">
                  {vatAmount.toFixed(2)} ر.س
                </Text>
              </View>
            )}
            {numericPrice > 0 && (
              <View className="flex-row items-center justify-between mb-2 px-1">
                <Text type="h6">الإجمالي شامل الضريبة</Text>
                <Text type="h6" style={{ color: Colors.secondary }}>
                  {totalWithVat.toFixed(2)} ر.س
                </Text>
              </View>
            )}
            <Pressable
              onPress={() => {
                onConfirm({
                  offerPrice: totalWithVat,
                  offerNotes,
                  includeTax: true,
                });
              }}
              text={t("orders.sendOffer")}
              backgroundColor={Colors.secondary}
              textStyle={{ color: Colors.background }}
              textSize="p1"
              className="flex-1 h-[56px] my-4"
              rounded={30}
              loader={loader}
            />
          </View>
        </BlurView>
      </AppBottomSheetModal>
    );
  },
);

SendOfferModal.displayName = "SendOfferModal";

export default SendOfferModal;
