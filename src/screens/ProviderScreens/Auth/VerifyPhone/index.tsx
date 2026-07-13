import { LoginPatternImage, OTPVerifyGIF } from "@/assets";
import {
  BackButton,
  KeyboardAwareScrollView,
  LinearGradientView,
  OTPInputs,
  PaddingView,
  Pressable,
  Text,
} from "@/comman";
import { login } from "@/features/Auth";
import { updateProfileAction } from "@/features/Auth/actions";
import { showToast } from "@/features/toaster";
import {
  useLogin,
  usePhoneConfirmation,
  useResendOtp,
  useResendRegistrationOtp,
  useVerify,
  useVerifyRegistrationOtp,
} from "@/hooks/Queries";
import { queryClient, resetCacheForNewUser } from "@/hooks/Queries/queryClient";
import { useAppDispatch } from "@/hooks/reduxHooks";
import Colors from "@/themes/colors";
import { SCREENS_PATHS } from "@/utils/screensPaths";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Dimensions,
  I18nManager,
  Image,
  ImageBackground,
  Platform,
  View,
} from "react-native";

const { width } = Dimensions.get("window");

// react-native-otp-verify isn't part of this app's native build, so require it
// dynamically and no-op if it's absent (keeps Metro bundling safe, mirrors the
// customer VerifyPhone screen).
let OtpVerify: any;
try {
  const moduleName = "react-native-otp-verify";
  OtpVerify = require(moduleName).default;
} catch {}

const VerifyPhoneScreen = () => {
  const [otp_code, setCode] = useState("");
  const router = useRouter();
  const { t } = useTranslation();
  const [remainingSeconds, setRemainingSeconds] = useState(120);
  const { mutate: verify, isPending } = useVerify();
  const { mutate: phoneConfirmation, isPending: isConfirmationPending } =
    usePhoneConfirmation();
  const { mutate: resend } = useLogin();
  const { mutate: resendVerificationOTP } = useResendOtp();
  const { mutate: verifyRegistration, isPending: isRegisterVerifyPending } =
    useVerifyRegistrationOtp();
  const { mutate: resendRegistrationOtp } = useResendRegistrationOtp();
  const dispatch = useAppDispatch();
  const { phone, verificationType } = useLocalSearchParams<{
    phone: string;
    verificationType: "login" | "update_phone" | "register";
  }>();

  const resendOTP = () => {
    resend(
      { phone, isProvider: true },
      {
        onSuccess: () => dispatch(showToast(t("verification.codeResent"))),
      },
    );
  };

  const onPhoneConfirmation = () => {
    phoneConfirmation(otp_code.trim(), {
      onSuccess: (data) => {
        const user = data?.data;
        dispatch(showToast(data?.message));
        dispatch(updateProfileAction(user));
        router.back();
      },
    });
  };

  const onRegisterVerify = () => {
    verifyRegistration(
      { phone, otp_code: otp_code.trim() },
      {
        onSuccess: () => {
          dispatch(showToast(t("verification.registerPendingBody")));
          router.replace(SCREENS_PATHS.PROVIDER.LOGIN as any);
        },
      },
    );
  };

  useEffect(() => {
    if (remainingSeconds <= 0) return;
    const id = setInterval(() => {
      setRemainingSeconds((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [remainingSeconds]);

  // Android SMS OTP auto-fill (mirrors the customer VerifyPhone screen).
  useEffect(() => {
    if (!OtpVerify) return;
    try {
      OtpVerify.getOtp().then(OtpVerify.addListener);
      OtpVerify.addListener((message: string) => {
        const match = message?.match(/\d{4}/);
        if (match) {
          setCode(match[0]);
        }
      });
    } catch {}
    return () => {
      try {
        OtpVerify?.removeListener();
      } catch {}
    };
  }, []);

  useEffect(() => {
    if (otp_code.length === 4) {
      if (verificationType === "login") onVerify();
      else if (verificationType === "register") onRegisterVerify();
      else onPhoneConfirmation();
    }
  }, [otp_code]);

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60).toString().padStart(2, "0");
    const s = (sec % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  const handleResend = () => {
    if (verificationType === "login") resendOTP();
    else if (verificationType === "register")
      resendRegistrationOtp(phone, {
        onSuccess: (data) => dispatch(showToast(data?.message)),
      });
    else
      resendVerificationOTP(undefined, {
        onSuccess: (data) => dispatch(showToast(data?.message)),
      });
    setRemainingSeconds(120);
  };

  const onVerify = async () => {
    const storedToken = await AsyncStorage.getItem("deviceToken");

    verify(
      {
        phone,
        otp_code: otp_code.trim(),
        device_token: storedToken || "",
        device_type: Platform.OS,
        isProvider: true,
      },
      {
        onSuccess: async ({ data }) => {
          const { token, user } = data;
          // Switching providers/accounts on the same device must not leak the
          // previous session's cached orders — the in-memory query cache is a
          // singleton and its keys aren't namespaced by user/provider id.
          queryClient.clear();
          await resetCacheForNewUser().catch(() => {});
          dispatch(login({ token, user: { ...user, userType: "provider" } }));
          router.replace(SCREENS_PATHS.PROVIDER.HOME as any);
        },
      },
    );
  };

  return (
    <LinearGradientView>
      <ImageBackground
        source={LoginPatternImage}
        resizeMode="cover"
        style={{
          position: "absolute",
          bottom: 0,
          width: "100%",
          height: 200,
        }}
      />

      <PaddingView className="flex-1 w-full">
        <BackButton className="top-16 z-10" />

        <KeyboardAwareScrollView
          contentContainerStyle={{
            flexGrow: 1,
            alignItems: "center",
            paddingTop: 40,
            paddingBottom: 140,
          }}
        >
          <Image
            source={OTPVerifyGIF}
            className="w-[200px] h-[200px]"
            resizeMode="contain"
          />

          <Text type="h4" className="mt-2 text-center">
            {t("verification.title")}
          </Text>

          <Text type="p4" className="mt-4 text-textDarkGray text-center w-[80%]">
            {t("verification.body")}
          </Text>

          <OTPInputs
            length={4}
            rtl={I18nManager.isRTL}
            otp={otp_code}
            setOtp={setCode}
            className="mt-8"
            autoFocus={false}
          />

          <Pressable
            onPress={
              verificationType === "login"
                ? onVerify
                : verificationType === "register"
                  ? onRegisterVerify
                  : onPhoneConfirmation
            }
            text={t("verification.submit")}
            backgroundColor={Colors.secondary}
            textStyle={{ color: Colors.background }}
            textSize="p1"
            className="h-[56px] mt-10"
            containerStyle={{ width: width * 0.92 }}
            rounded={30}
            loader={
              verificationType === "login"
                ? isPending
                : verificationType === "register"
                  ? isRegisterVerifyPending
                  : isConfirmationPending
            }
            disabled={otp_code.length < 4}
          />

          <View className="flex-row items-center justify-center mt-8 flex-wrap">
            <Text type="p3" className="text-textDarkGray">
              {t("verification.dontReceive")}
            </Text>

            {remainingSeconds > 0 ? (
              <Text type="p3" className="mx-2 text-secondary">
                {formatTime(remainingSeconds)}
              </Text>
            ) : (
              <Pressable
                onPress={handleResend}
                text={t("verification.resend")}
                backgroundColor="transparent"
                textStyle={{ color: Colors.secondary }}
                className="ms-2"
              />
            )}
          </View>
        </KeyboardAwareScrollView>
      </PaddingView>
    </LinearGradientView>
  );
};

export default VerifyPhoneScreen;