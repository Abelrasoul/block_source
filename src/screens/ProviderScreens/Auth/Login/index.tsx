import { IntoOneImage, SmartPhoneIcon } from "@/assets";
import {
  BackButton,
  Card,
  Input,
  KeyboardAwareScrollView,
  LinearGradientView,
  PaddingView,
  Pressable,
  Text,
} from "@/comman";
import { useLogin } from "@/hooks/Queries";
import Colors from "@/themes/colors";
import { SCREENS_PATHS } from "@/utils/screensPaths";
import { useRouter } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ImageBackground, useWindowDimensions, View } from "react-native";

const LoginScreen = () => {
  const [phone, setPhone] = useState("");
  const router = useRouter();
  const { t } = useTranslation();
  const { mutate: login, isPending } = useLogin();
  const { height: windowHeight } = useWindowDimensions();

  const validatePhone = () => {
    const phoneRegex = /^\+?\d{8,15}$/;
    return phoneRegex.test(phone.trim());
  };

  const onLogin = () => {
    login(
      { phone, isProvider: true },
      {
        onSuccess: () => {
          router.navigate({
            pathname: SCREENS_PATHS.PROVIDER.VERIFY,
            params: {
              phone: phone,
              verificationType: "login",
            },
          });
        },
      },
    );
  };

  return (
    <KeyboardAwareScrollView
      style={{ flex: 1 }}
      contentContainerStyle={{ flexGrow: 1 }}
    >
      {/* minHeight (not flex-1): a flex:1 child here would compete with
          KeyboardAwareScrollView's internal keyboard-spacer for the
          ScrollView's free space and get stretched to cancel it out,
          leaving nothing to scroll when this short-content screen opens
          the keyboard. */}
      <ImageBackground
        source={IntoOneImage}
        className="w-full"
        style={{ minHeight: windowHeight }}
      >
        <LinearGradientView
          colors={[Colors.transparentWhite2, Colors.transparent]}
        >
          <PaddingView className="flex-1 w-full">
            <BackButton
              className="top-16"
              onPress={() => router.navigate(SCREENS_PATHS.AUTH.LOGIN)}
            />

            <View className="flex-1 justify-center py-10">
              <Card
                className="mt-16"
                backgroundColor={Colors.transparentWhite}
                blur={10}
              >
                <View className="w-full items-center justify-center">
                  <View className="w-full mt-6">
                    <Input
                      label={t("login.phone")}
                      labelClassName="text-textDarkGray"
                      placeholder={t("login.phonePlaceholder")}
                      icon={<SmartPhoneIcon />}
                      keyboardType="phone-pad"
                      enterKeyHint="done"
                      value={phone}
                      onChangeText={setPhone}
                      required
                    />

                    <Pressable
                      disabled={!validatePhone()}
                      onPress={onLogin}
                      text={t("login.login")}
                      backgroundColor={Colors.secondary}
                      textStyle={{ color: Colors.background }}
                      textSize="p1"
                      className="h-[56px] mt-6"
                      rounded={30}
                      loader={isPending}
                    />

                    <View className="flex-row items-center mt-6 justify-center flex-wrap">
                      <Text type="p3" className="text-textDarkGray me-1">
                        {t("login.dontHaveAccount")}
                      </Text>

                      <Pressable
                        text={t("login.register")}
                        onPress={() =>
                          router.navigate(SCREENS_PATHS.PROVIDER.REGISTER as any)
                        }
                        backgroundColor="transparent"
                        textStyle={{ color: Colors.secondary }}
                      />
                    </View>
                  </View>
                </View>
              </Card>
            </View>
          </PaddingView>
        </LinearGradientView>
      </ImageBackground>
    </KeyboardAwareScrollView>
  );
};

export default LoginScreen;
