import Colors from "@/themes/colors";
import { useTranslation } from "react-i18next";
import { I18nManager, Modal, Platform, View } from "react-native";
import KeyboardAvoidingView from "../KeyboardAvoidingView";
import OTPInputs from "../OTPInputs";
import Pressable from "../Pressable";
import Text from "../Text";

export type ConfirmDeliveryModalProps = {
  visible: boolean;
  otp: string;
  onChange: (val: string) => void;
  onConfirm: () => void;
  onCancel: () => void;
  onResend: () => void;
  loader?: boolean;
  resendLoader?: boolean;
};

const ConfirmDeliveryModal = ({
  visible,
  otp,
  onChange,
  onConfirm,
  onCancel,
  onResend,
  loader,
  resendLoader,
}: ConfirmDeliveryModalProps) => {
  const { t } = useTranslation();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onCancel}
    >
      <KeyboardAvoidingView className="flex-1" screenName="Product">
        <Pressable
          className="flex-1 items-center justify-center opacity-30"
          backgroundColor={Colors?.black}
          onPress={onCancel}
          rounded={0}
        />
        <View
          style={{ backgroundColor: Colors.screenBG }}
          className={`${Platform.OS === "ios" ? "bottom-0" : "bottom-10"} w-full rounded-t-2xl bg-white px-5 pt-6 pb-8 overflow-hidden`}
        >
          <View className="items-center mb-2">
            <Text type="h5" className="text-textDarkGray text-center mb-2">
              {t("orders.deliveryOtpModalTitle")}
            </Text>
            <Text type="p3" className="text-lightTextGray text-center mb-6">
              {t("orders.deliveryOtpModalBody")}
            </Text>

            <OTPInputs
              length={4}
              otp={otp}
              setOtp={onChange}
              rtl={I18nManager.isRTL}
              autoFocus
              className="mb-6"
            />

            <Pressable
              loader={loader}
              disabled={otp.length < 4}
              text={t("orders.confirmDelivery")}
              onPress={onConfirm}
              backgroundColor={Colors.secondary}
              textStyle={{ color: Colors?.white }}
              className="h-[56] w-full"
            />

            <Pressable
              loader={resendLoader}
              text={t("orders.resendDeliveryOtp")}
              onPress={onResend}
              backgroundColor="transparent"
              textStyle={{ color: Colors.secondary }}
              className="mt-4"
            />
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

export default ConfirmDeliveryModal;
