import { LogoImage } from "@/assets";
import {
  Input,
  KeyboardAwareScrollView,
  LinearGradientView,
  Pressable,
  Text,
} from "@/comman";
import { auth } from "@/firebase";
import { useAppDispatch } from "@/hooks/reduxHooks";
import Colors from "@/themes/colors";
import { SCREENS_PATHS } from "@/utils/screensPaths";
import { useRouter } from "expo-router";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Alert, Image, TouchableOpacity, View } from "react-native";

const SignupScreen = () => {
  const router = useRouter();
  const { t } = useTranslation();
  const dispatch = useAppDispatch();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSignup = async () => {
    // 1. Clean Inputs (Remove spaces from email)
    const cleanEmail = email.trim();

    // 2. Basic Validation
    if (!cleanEmail || !password || !confirmPassword) {
      return Alert.alert("خطأ", "الرجاء تعبئة جميع الحقول");
    }
    if (password !== confirmPassword) {
      return Alert.alert("خطأ", "كلمات المرور غير متطابقة");
    }
    if (password.length < 6) {
      return Alert.alert("خطأ", "كلمة المرور يجب أن تكون 6 أحرف على الأقل");
    }

    setIsLoading(true);

    try {
      // 3. Firebase Create User
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        cleanEmail,
        password,
      );

      console.log("✅ Firebase Account Created:", userCredential.user.email);

      Alert.alert("نجاح", "تم إنشاء الحساب بنجاح!", [
        {
          text: "تسجيل الدخول",
          onPress: () => router.replace(SCREENS_PATHS.AUTH.LOGIN),
        },
      ]);
    } catch (error: any) {
      console.log("Signup Error:", error.code);

      // Enhanced Error Mapping
      let errorMessage = "حدث خطأ ما، يرجى المحاولة لاحقاً";

      if (error.code === "auth/email-already-in-use") {
        errorMessage = "هذا البريد الإلكتروني مستخدم بالفعل";
      } else if (error.code === "auth/invalid-email") {
        errorMessage = "البريد الإلكتروني غير صحيح";
      } else if (error.code === "auth/weak-password") {
        errorMessage = "كلمة المرور ضعيفة جداً";
      }

      Alert.alert("فشل إنشاء الحساب", errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAwareScrollView
      style={{ flex: 1 }}
      contentContainerStyle={{ flexGrow: 1 }}
    >
        <LinearGradientView>
          <View className="flex-1 w-full items-center justify-start px-8">
            <Image
              source={LogoImage}
              className="mt-16 mb-8 w-[120px] h-[120px]"
              resizeMode="contain"
            />

            <Text type="h3">إنشاء حساب جديد</Text>
            <Text type="p1" className="mt-2 text-textDarkGray text-center">
              قم بإدخال بريدك الإلكتروني لتبدأ معنا
            </Text>

            <View className="w-full mt-8 space-y-4">
              <Input
                label="البريد الإلكتروني"
                placeholder="example@mail.com"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false} // Prevents "Fixing" the email address while typing
                value={email}
                onChangeText={setEmail}
              />

              <Input
                label="كلمة المرور"
                placeholder="********"
                secureTextEntry={true}
                value={password}
                onChangeText={setPassword}
              />

              <Input
                label="تأكيد كلمة المرور"
                placeholder="********"
                secureTextEntry={true}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
              />

              <Pressable
                onPress={handleSignup}
                text="إنشاء حساب"
                backgroundColor={Colors.secondary}
                textStyle={{ color: Colors.background }}
                className="h-[56px] mt-6"
                loader={isLoading}
                rounded={7}
              />

              <View className="flex-row justify-center mt-6 mb-10">
                <Text type="p3">لديك حساب بالفعل؟ </Text>
                <TouchableOpacity
                  onPress={() => router.navigate(SCREENS_PATHS.AUTH.LOGIN)}
                >
                  <Text type="p3" className="text-blue font-bold">
                    تسجيل الدخول
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </LinearGradientView>
    </KeyboardAwareScrollView>
  );
};

export default SignupScreen;
