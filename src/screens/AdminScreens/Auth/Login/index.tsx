import { IntoOneImage } from "@/assets";
import {
  Card,
  Input,
  KeyboardAwareScrollView,
  LinearGradientView,
  PaddingView,
  Pressable,
  Text,
} from "@/comman";
import { useAdminLogin } from "@/hooks/Queries/Admin/useAdminLogin";
import Colors from "@/themes/colors";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { ImageBackground, useWindowDimensions, View } from "react-native";

const AdminLoginScreen = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { mutate: login, isPending, error } = useAdminLogin();
  const { height: windowHeight } = useWindowDimensions();

  const isValid = email.trim().length > 0 && password.length >= 6;

  const onLogin = () => {
    login({ email: email.trim(), password });
  };

  return (
    <KeyboardAwareScrollView
      style={{ flex: 1 }}
      contentContainerStyle={{ flexGrow: 1 }}
    >
      <ImageBackground
        source={IntoOneImage}
        className="w-full"
        style={{ minHeight: windowHeight }}
      >
        <LinearGradientView
          colors={[Colors.transparentWhite2, Colors.transparent]}
        >
          <PaddingView className="flex-1 w-full">
            <View className="flex-1 justify-center py-10">
              <Card
                className="mt-16"
                backgroundColor={Colors.transparentWhite}
                blur={10}
              >
                <View className="w-full items-center justify-center">
                  <View className="w-full mt-6 gap-1">
                    <Text type="h4" className="text-center text-mainTextColor mb-4">
                      لوحة الإدارة
                    </Text>

                    <Input
                      label="البريد الإلكتروني"
                      labelClassName="text-textDarkGray"
                      placeholder="أدخل البريد الإلكتروني"
                      icon={<Ionicons name="mail-outline" size={20} color={Colors.textDarkGray} />}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      enterKeyHint="next"
                      value={email}
                      onChangeText={setEmail}
                      required
                    />

                    <Input
                      label="كلمة المرور"
                      labelClassName="text-textDarkGray"
                      placeholder="أدخل كلمة المرور"
                      icon={<Ionicons name="lock-closed-outline" size={20} color={Colors.textDarkGray} />}
                      secureTextEntry
                      enterKeyHint="done"
                      value={password}
                      onChangeText={setPassword}
                      required
                    />

                    {error && (
                      <Text type="p4" className="text-red-500 text-center mt-1">
                        {(error as any)?.response?.data?.message ?? "بيانات الدخول غير صحيحة"}
                      </Text>
                    )}

                    <Pressable
                      disabled={!isValid || isPending}
                      onPress={onLogin}
                      text="تسجيل الدخول"
                      backgroundColor={Colors.secondary}
                      textStyle={{ color: Colors.background }}
                      textSize="p1"
                      className="h-[56px] mt-6"
                      rounded={30}
                      loader={isPending}
                    />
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

export default AdminLoginScreen;
