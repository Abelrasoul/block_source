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
import AppBottomSheetModal, {
  AppBottomSheetRef,
} from "@/comman/AppBottomSheetModal";
import { login } from "@/features/Auth";
import { updateProfileAction } from "@/features/Auth/actions";
import { showToast } from "@/features/toaster";
import {
  useLogin,
  usePhoneConfirmation,
  useResendOtp,
  useVerify,
} from "@/hooks/Queries";
import { queryClient, resetCacheForNewUser } from "@/hooks/Queries/queryClient";
import { useAppDispatch } from "@/hooks/reduxHooks";
import Colors from "@/themes/colors";
import { SCREENS_PATHS } from "@/utils/screensPaths";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Dimensions,
  I18nManager,
  Image,
  ImageBackground,
  Platform,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
const { width } = Dimensions.get("window");

const VerifyPhoneScreen = () => {
  const { bottom } = useSafeAreaInsets();
  const [otp_code, setCode] = useState("");
  const [detectedCode, setDetectedCode] = useState("");
  const router = useRouter();
  const { t } = useTranslation();
  const [remainingSeconds, setRemainingSeconds] = useState(120);
  const { mutate: verify, isPending } = useVerify();
  const { mutate: phoneConfirmation, isPending: isConfirmationPending } =
    usePhoneConfirmation();
  const { mutate: resend } = useLogin();
  const { mutate: resendVerificationOTP } = useResendOtp();
  const dispatch = useAppDispatch();
  const { phone, verificationType } = useLocalSearchParams<{
    phone: string;
    verificationType: "login" | "update_phone";
  }>();

  const otpSheetRef = useRef<AppBottomSheetRef>(null);

  useEffect(() => {
    if (Platform.OS !== "android") return;
    // SMS auto-read via react-native-otp-verify is optional and is NOT bundled
    // in this build. Load it through a non-literal require so Metro doesn't try
    // to resolve the missing native module, and guard it so the screen falls
    // back to manual code entry when the package is absent.
    // TODO(deps): `npm i react-native-otp-verify` + native rebuild, then restore
    // a static import to re-enable SMS auto-detection.
    let OtpVerify: any;
    try {
      const moduleName = "react-native-otp-verify";
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      OtpVerify = require(moduleName).default;
    } catch {
      return;
    }
    if (!OtpVerify) return;
    OtpVerify.getOtp()
      .then(() => {
        OtpVerify.addListener((message: string) => {
          if (!message) return;
          const match = message.match(/\b(\d{4})\b/);
          if (!match?.[1]) return;
          setDetectedCode(match[1]);
          otpSheetRef.current?.present();
        });
      })
      .catch(() => {});

    return () => {
      try {
        OtpVerify?.removeListener();
      } catch {}
    };
  }, []);

  const resendOTP = () => {
    resend(
      { phone, isProvider: false },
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
      onError: (error: any) => {
        setCode("");
        const status = error?.response?.status;
        dispatch(
          showToast(
            status === 410
              ? t("verification.otpExpired")
              : status >= 500
                ? t("verification.serverError")
                : t("verification.otpInvalid"),
          ),
        );
      },
    });
  };

  useEffect(() => {
    if (remainingSeconds <= 0) return;
    const id = setInterval(() => {
      setRemainingSeconds((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [remainingSeconds]);

  useEffect(() => {
    if (otp_code.length === 4) {
      if (verificationType === "login") onVerify();
      else onPhoneConfirmation();
    }
  }, [otp_code]);

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60)
      .toString()
      .padStart(2, "0");
    const s = (sec % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  const handleResend = () => {
    if (verificationType === "login") resendOTP();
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
      },
      {
        onSuccess: async ({ data }) => {
          const { token, user } = data;
          // Switching accounts on the same device must not leak the previous
          // session's cached data — the in-memory query cache is a singleton
          // and its keys aren't namespaced by user id.
          queryClient.clear();
          await resetCacheForNewUser().catch(() => {});
          dispatch(login({ token, user: { ...user, userType: "user" } }));
          router.replace(SCREENS_PATHS.APP.HOME);
        },
        onError: (error: any) => {
          setCode("");
          const status = error?.response?.status;
          dispatch(
            showToast(
              status === 410
                ? t("verification.otpExpired")
                : status >= 500
                  ? t("verification.serverError")
                  : t("verification.otpInvalid"),
            ),
          );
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

          <Text
            type="p4"
            className="mt-4 text-textDarkGray text-center w-[80%]"
          >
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
              verificationType === "login" ? onVerify : onPhoneConfirmation
            }
            text={t("verification.submit")}
            backgroundColor={Colors.secondary}
            textStyle={{ color: Colors.background }}
            textSize="p1"
            className="h-[56px] mt-10"
            containerStyle={{ width: width * 0.92 }}
            rounded={30}
            loader={
              verificationType === "login" ? isPending : isConfirmationPending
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
      <AppBottomSheetModal ref={otpSheetRef} snapPoints={["38%"]}>
        <View
          className="flex-1 bg-white px-6 pt-5 justify-between"
          style={{ paddingBottom: bottom + 16 }}
        >
          <View className="gap-3">
            <Text type="p2" className="text-right">
              {t("verification.smsTitle")}
            </Text>
            <Text type="p4" className="text-textDarkGray text-right">
              {t("verification.smsMessage", { code: detectedCode })}
            </Text>
          </View>

          <View className="flex-row items-center justify-between">
            <TouchableOpacity
              onPress={() => {
                setCode(detectedCode);
                otpSheetRef.current?.close();
              }}
              className="h-[44px] px-8 rounded-sm items-center justify-center"
              style={{ backgroundColor: Colors.secondary }}
            >
              <Text type="p2" style={{ color: Colors.background }}>
                {t("verification.smsAllow")}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => otpSheetRef.current?.close()}>
              <Text type="p2" className="text-textDarkGray">
                {t("verification.smsDecline")}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </AppBottomSheetModal>
      {/* <AppBottomSheetModal ref={otpSheetRef} snapPoints={["28%"]}>
        <View className="flex-1 bg-white px-6 pt-5 pb-6 justify-between">
          <View className="gap-3">
            <Text type="p2" className="text-right">
              {t("verification.smsTitle")}
            </Text>
            <Text type="p4" className="text-textDarkGray text-right">
              {t("verification.smsMessage", { code: detectedCode })}
            </Text>
          </View>

          <View className="flex-row items-center justify-between">
            <TouchableOpacity
              onPress={() => {
                setCode(detectedCode);
                otpSheetRef.current?.close();
              }}
              className="h-[44px] px-8 rounded-sm items-center justify-center"
              style={{ backgroundColor: Colors.secondary }}
            >
              <Text type="p2" style={{ color: Colors.background }}>
                {t("verification.smsAllow")}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => otpSheetRef.current?.close()}>
              <Text type="p2" className="text-textDarkGray">
                {t("verification.smsDecline")}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </AppBottomSheetModal> */}
    </LinearGradientView>
  );
};

export default VerifyPhoneScreen;
