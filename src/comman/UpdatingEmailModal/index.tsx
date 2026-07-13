import {
  useChangeEmail,
  useConfirmEmailChange,
  useResendEmailOtp,
} from "@/hooks/Queries";
import Colors from "@/themes/colors";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Modal, TouchableOpacity, View } from "react-native";
import Input from "../Input";
import KeyboardAvoidingView from "../KeyboardAvoidingView";
import OTPInputs from "../OTPInputs";
import Pressable from "../Pressable";
import Text from "../Text";

export type UpdatingEmailModalProps = {
  visible: boolean;
  onCancel: () => void;
  onSuccess: (email: string) => void;
};

// Mirrors the backend's 2-step OTP flow (profile/email/change ->
// profile/email/confirm): a new email is never written directly — it's
// always staged server-side and only committed once the 6-digit code sent
// to that address is confirmed.
const UpdatingEmailModal = ({
  visible,
  onCancel,
  onSuccess,
}: UpdatingEmailModalProps) => {
  const { t } = useTranslation();
  const [stage, setStage] = useState<"enter" | "verify">("enter");
  const [newEmail, setNewEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [seconds, setSeconds] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const { mutate: sendCode, isPending: isSending } = useChangeEmail();
  const { mutate: confirmCode, isPending: isConfirming } =
    useConfirmEmailChange();
  const { mutate: resend, isPending: isResending } = useResendEmailOtp();

  const [error, setError] = useState("");

  const startCountdown = () => {
    setSeconds(60);
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setSeconds((s) => {
        if (s <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
  };

  useEffect(
    () => () => {
      if (timerRef.current) clearInterval(timerRef.current);
    },
    [],
  );

  const reset = () => {
    setStage("enter");
    setNewEmail("");
    setOtp("");
    setError("");
  };

  const handleCancel = () => {
    reset();
    onCancel();
  };

  const onSend = () => {
    if (!newEmail.trim()) {
      setError(t("emailChange.emailRequired"));
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(newEmail.trim())) {
      setError(t("emailChange.emailInvalid"));
      return;
    }
    setError("");
    sendCode(newEmail.trim().toLowerCase(), {
      onSuccess: () => {
        setStage("verify");
        setOtp("");
        startCountdown();
      },
      onError: (err: any) =>
        setError(err?.response?.data?.message ?? t("general.error")),
    });
  };

  const onResend = () => {
    if (seconds > 0) return;
    resend(undefined, {
      onSuccess: () => startCountdown(),
      onError: (err: any) =>
        setError(err?.response?.data?.message ?? t("general.error")),
    });
  };

  const onConfirm = () => {
    if (otp.length < 6) {
      setError(t("emailChange.otpRequired"));
      return;
    }
    setError("");
    confirmCode(otp, {
      onSuccess: () => {
        const confirmedEmail = newEmail.trim().toLowerCase();
        reset();
        onSuccess(confirmedEmail);
      },
      onError: (err: any) =>
        setError(err?.response?.data?.message ?? t("general.error")),
    });
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={handleCancel}
    >
      <KeyboardAvoidingView className="flex-1">
        <Pressable
          className="flex-1 items-center justify-center opacity-30"
          backgroundColor={Colors?.black}
          onPress={handleCancel}
          rounded={0}
        />
        <View
          style={{ backgroundColor: Colors.screenBG }}
          className="bottom-10 w-full rounded-t-2xl bg-white px-5 pt-6 overflow-hidden"
        >
          {stage === "enter" ? (
            <View className="items-center mb-4">
              <Input
                label={t("emailChange.newEmail")}
                value={newEmail}
                onChangeText={setNewEmail}
                placeholder={t("emailChange.newEmailPlaceholder")}
                keyboardType="email-address"
                autoCapitalize="none"
              />
              {!!error && (
                <Text className="text-error mt-2 w-full text-center">
                  {error}
                </Text>
              )}
              <Pressable
                loader={isSending}
                text={t("emailChange.sendCode")}
                onPress={onSend}
                backgroundColor={Colors.secondary}
                textStyle={{ color: Colors?.white }}
                className="h-[56] w-full mt-4"
              />
            </View>
          ) : (
            <View className="items-center mb-4">
              <Text type="p3" className="text-center text-textDarkGray mb-4">
                {t("emailChange.otpHint", { email: newEmail.trim() })}
              </Text>
              <OTPInputs length={6} otp={otp} setOtp={setOtp} />
              {!!error && (
                <Text className="text-error mt-2 w-full text-center">
                  {error}
                </Text>
              )}
              <View className="items-center mt-4">
                {seconds > 0 ? (
                  <Text className="text-textDarkGray">
                    {t("emailChange.resendIn", { seconds })}
                  </Text>
                ) : (
                  <TouchableOpacity onPress={onResend} disabled={isResending}>
                    <Text className="text-secondary">
                      {t("emailChange.resend")}
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
              <Pressable
                loader={isConfirming}
                text={t("emailChange.confirm")}
                onPress={onConfirm}
                backgroundColor={Colors.secondary}
                textStyle={{ color: Colors?.white }}
                className="h-[56] w-full mt-4"
              />
              <TouchableOpacity
                className="items-center py-3"
                onPress={() => {
                  setStage("enter");
                  setOtp("");
                  setError("");
                }}
              >
                <Text className="text-textDarkGray">
                  {t("emailChange.changeEmail")}
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

export default UpdatingEmailModal;
