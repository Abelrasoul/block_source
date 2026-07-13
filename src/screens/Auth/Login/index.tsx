import { LoginPatternImage, LogoImage, SmartPhoneIcon } from "@/assets";
import {
  Input,
  KeyboardAwareScrollView,
  LinearGradientView,
  Pressable,
  Text,
} from "@/comman";
import { useLogin } from "@/hooks/Queries";
import Colors from "@/themes/colors";
import { SCREENS_PATHS } from "@/utils/screensPaths";
import AsyncStorage from "@react-native-async-storage/async-storage";
import messaging from "@react-native-firebase/messaging";
import { useRouter } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Image,
  ImageBackground,
  PermissionsAndroid,
  Platform,
  TouchableOpacity,
  View,
} from "react-native";

const LoginScreen = () => {
  const [phone, setPhone] = useState("");
  const router = useRouter();
  const { t } = useTranslation();
  const { mutate: login, isPending } = useLogin();

  const requestUserPermission = async () => {
    try {
      // 🚫 منع التشغيل على simulator
      // if (__DEV__ && Platform.OS === "ios") {
      //   console.log("⚠️ Firebase Messaging requires real device on iOS");
      //   return;
      // }

      // طلب permission
      const authStatus = await messaging().requestPermission();

      const enabled =
        authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
        authStatus === messaging.AuthorizationStatus.PROVISIONAL;

      if (!enabled) {
        console.log("❌ Notification permission not granted");
        return;
      }

      console.log("✅ Permission granted:", authStatus);

      // تسجيل الجهاز
      await messaging().registerDeviceForRemoteMessages();

      // الحصول على token
      const token = await messaging().getToken();

      if (token) {
        console.log("🔥 FCM Token:", token);
        await AsyncStorage.setItem("deviceToken", token);
      }
    } catch (error) {
      console.log("🔥 Firebase Messaging Error:", error);
    }
  };

  useEffect(() => {
    const initNotifications = async () => {
      if (Platform.OS === "android") {
        await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
        );
      }
      await requestUserPermission();
      const unsubscribe = messaging().onTokenRefresh(async (token) => {
        console.log("New FCM Token:", token);
        await AsyncStorage.setItem("deviceToken", token);
      });
      return unsubscribe;
    };
    initNotifications().then((unsubscribe) => {
      if (unsubscribe) {
        return () => unsubscribe();
      }
    });
  }, []);

  useEffect(() => {
    const hideSplash = async () => {
      await SplashScreen.hideAsync();
    };
    hideSplash();
  }, []);

  const validatePhone = () => {
    const phoneRegex = /^\+?\d{8,15}$/;
    return phoneRegex.test(phone.trim());
  };

  const onLogin = () => {
    console.log("Phone being sent:", phone); // ← add this
    login(
      { phone, isProvider: false },
      {
        onSuccess: (data) => {
          router.navigate({
            pathname: SCREENS_PATHS.AUTH.VERIFY,
            params: {
              phone: phone, // ← use the phone from local state directly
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
        <LinearGradientView>
          <View className="flex-1 w-full items-center px-6">
            <Image
              source={LogoImage}
              className="mt-20 mb-8 w-[160px] h-[160px]"
              resizeMode="contain"
            />

            <Text type="h3" className="text-center">
              {t("login.welcome")}
            </Text>

            <Text type="p1" className="mt-3 text-textDarkGray text-center">
              {t("login.insertData")}
            </Text>

            <View className="w-full mt-10">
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

              <View className="flex-row items-center my-5 flex-wrap">
                <Text type="p3" className="text-textDarkGray">
                  {t("login.accept")}
                </Text>

                <Pressable
                  text={t("login.terms")}
                  onPress={() =>
                    router.navigate(
                      SCREENS_PATHS.INFORMATIVE.TERMS_AND_CONDITIONS,
                    )
                  }
                  backgroundColor="transparent"
                  textStyle={{ color: Colors.secondary }}
                />
              </View>

              <Pressable
                disabled={!validatePhone()}
                onPress={onLogin}
                text={t("login.login")}
                backgroundColor={Colors.secondary}
                textStyle={{ color: Colors.background }}
                textSize="p1"
                className="h-[56px]"
                rounded={30}
                loader={isPending}
              />

              <TouchableOpacity
                onPress={() => router.replace(SCREENS_PATHS.APP.HOME)}
                className="self-center mt-5"
                activeOpacity={0.7}
              >
                <Text type="p3" className="text-textDarkGray text-center">
                  {t("login.loginAsVistor")}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <ImageBackground
            source={LoginPatternImage}
            className="w-full items-center h-[200px] mt-6"
            resizeMode="cover"
          >
            <Pressable
              onPress={() => router.navigate("/providerStack/authStack")}
              text={t("login.loginAsProvider")}
              className="absolute bottom-14 h-[56px] w-[220px] border border-blue"
              backgroundColor={Colors.background}
              textStyle={{
                color: Colors.blue,
                textAlign: "center",
                width: "100%",
              }}
              rounded={15}
              activeOpacity={0.7}
            />
          </ImageBackground>
        </LinearGradientView>
    </KeyboardAwareScrollView>
  );
};

export default LoginScreen;

// import { Input, LinearGradientView, Pressable, Text } from "@/comman";
// import { auth } from "@/firebase";
// import { useLogin } from "@/hooks/Queries";
// import Colors from "@/themes/colors";
// import { SCREENS_PATHS } from "@/utils/screensPaths";
// import AsyncStorage from "@react-native-async-storage/async-storage";
// import { FirebaseRecaptchaVerifierModal } from "expo-firebase-recaptcha";
// import { useRouter } from "expo-router";
// import * as SplashScreen from "expo-splash-screen";

// import { LoginPatternImage, LogoImage, SmartPhoneIcon } from "@/assets";
// import { login as loginAction } from "@/features/Auth";
// import { useAppDispatch } from "@/hooks/reduxHooks";
// import { signInWithPhoneNumber } from "firebase/auth";
// import { useEffect, useRef, useState } from "react";
// import { useTranslation } from "react-i18next";
// import {
//   Image,
//   ImageBackground,
//   KeyboardAvoidingView,
//   Platform,
//   ScrollView,
//   TouchableOpacity,
//   View,
// } from "react-native";

// const LoginScreen = () => {
//   const router = useRouter();
//   const { t } = useTranslation();
//   const dispatch = useAppDispatch();
//   const { mutate: login, isPending } = useLogin();

//   const [phone, setPhone] = useState(""); // user input
//   const recaptchaVerifier = useRef<FirebaseRecaptchaVerifierModal>(null);

//   useEffect(() => {
//     const hideSplash = async () => await SplashScreen.hideAsync();
//     hideSplash();
//   }, []);

//   const handlePhoneChange = (text: string) => {
//     text = text.replace(/^\+966/, ""); // remove +966 if typed
//     if (text.length > 10) return; // max 10 digits
//     setPhone(text);
//   };

//   const sendOtp = async () => {
//     if (phone.length !== 10 || !phone.startsWith("05")) {
//       return alert("رقم الجوال غير صحيح (مثال: 05XXXXXXXX)");
//     }

//     const fullPhone = `+966${phone.replace(/^0/, "")}`;

//     // Check if phone already verified
//     const alreadyVerified = await AsyncStorage.getItem(`verified_${phone}`);
//     if (alreadyVerified === "true") {
//       console.log("🔥 Phone already verified → login directly");

//       const formattedPhone = phone.startsWith("0") ? phone : `0${phone}`;

//       return login(
//         { phone: formattedPhone, isProvider: false },
//         {
//           onSuccess: async (res) => {
//             const { token, user } = res.data;
//             if (!token) return alert("Login failed: token missing");

//             await AsyncStorage.setItem("token", token);
//             dispatch(
//               loginAction({ token, user: { ...user, userType: "user" } }),
//             );

//             router.replace(SCREENS_PATHS.APP.HOME);
//           },
//           onError: () => alert("Login failed"),
//         },
//       );
//     }

//     // Not verified → send OTP using Firebase
//     try {
//       const confirmation = await signInWithPhoneNumber(
//         auth,
//         fullPhone,
//         recaptchaVerifier.current,
//       );

//       console.log("OTP sent, verificationId:", confirmation.verificationId);
//       alert("تم إرسال رمز التحقق");

//       // Navigate to verify screen immediately using the confirmation ID
//       login(
//         { phone, isProvider: false },
//         {
//           onSuccess: (res) => {
//             router.navigate({
//               pathname: SCREENS_PATHS.AUTH.VERIFY,
//               params: {
//                 phone: res.data.phone,
//                 otpCode: res.data.otp_code,
//                 verificationType: "login",
//                 verificationId: confirmation.verificationId, // ✅ use direct value
//               },
//             });
//           },
//           onError: () => alert("Login failed"),
//         },
//       );
//     } catch (error) {
//       console.log("----------------------------");
//       console.log("Firebase Error Code:", error.code);
//       console.log("Firebase Error Message:", error.message);
//       console.log("----------------------------");
//       alert(`Error: ${error.code}`);
//     }
//   };

//   return (
//     <KeyboardAvoidingView
//       style={{ flex: 1 }}
//       behavior={Platform.OS === "ios" ? "padding" : "height"}
//       keyboardVerticalOffset={Platform.OS === "ios" ? 60 : 0}
//     >
//       <ScrollView
//         contentContainerStyle={{ flexGrow: 1 }}
//         keyboardShouldPersistTaps="handled"
//       >
//         <LinearGradientView>
//           <FirebaseRecaptchaVerifierModal
//             ref={recaptchaVerifier}
//             firebaseConfig={auth.app.options}
//             attemptInvisibleVerification={true} // invisible reCAPTCHA
//           />

//           <View className="flex-1 w-full items-center justify-start px-8">
//             <Image
//               source={LogoImage}
//               className="mt-20 mb-10 w-[160px] h-[160px]"
//               resizeMode="contain"
//             />

//             <Text type="h3">{t("login.welcome")}</Text>
//             <Text type="p1" className="mt-4 text-textDarkGray">
//               {t("login.insertData")}
//             </Text>

//             <View className="w-full mt-10 space-y-4">
//               <Input
//                 label={t("login.phone")}
//                 placeholder="05XXXXXXXX"
//                 keyboardType="phone-pad"
//                 icon={<SmartPhoneIcon />}
//                 value={phone}
//                 onChangeText={handlePhoneChange}
//               />

//               <Pressable
//                 onPress={sendOtp}
//                 text="التحقق من الجوال"
//                 backgroundColor={Colors.secondary}
//                 textStyle={{ color: Colors.background }}
//                 textSize="p1"
//                 className="h-[56px] mt-4"
//                 rounded={7}
//                 loader={isPending}
//               />
//             </View>
//           </View>
//         </LinearGradientView>
//       </ScrollView>

//       {/* Footer */}
//       <ImageBackground
//         source={LoginPatternImage}
//         className="w-full items-center h-[200px] justify-end pb-10"
//         resizeMode="cover"
//       >
//         <TouchableOpacity
//           onPress={() => router.navigate(SCREENS_PATHS.APP.HOME)}
//           className="mb-4"
//         >
//           <Text type="p3" className="text-textDarkGray">
//             {t("login.loginAsVistor")}
//           </Text>
//         </TouchableOpacity>

//         <Pressable
//           onPress={() => router.navigate(SCREENS_PATHS.PROVIDER.LOGIN)}
//           text={t("login.loginAsProvider")}
//           className="h-[56px] w-[200px] border border-blue"
//           backgroundColor={Colors.background}
//           textStyle={{ color: Colors.blue, textAlign: "center", width: "100%" }}
//           rounded={15}
//         />
//       </ImageBackground>
//     </KeyboardAvoidingView>
//   );
// };

// export default LoginScreen;
