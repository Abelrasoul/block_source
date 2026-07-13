import Colors from "@/themes/colors";
import { BlurView } from "expo-blur";
import React from "react";
import {
  ActivityIndicator,
  I18nManager,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import Text from "../Text";

export type ConfirmModalProps = {
  visible: boolean;
  title?: string;
  description?: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
  primaryColor?: string;
  cancelColor?: string;
  icon?: React.ReactNode;
  loader?: boolean;
};

const ConfirmationModal = ({
  visible,

  title = "يرجى تسجيل الدخول",
  description = "لن تتمكن من اضافة منتجات حتى تقوم بالتسجيل أولاً",
  confirmText = "تسجيل الدخول",
  cancelText = "تراجع",
  onConfirm,
  onCancel,
  primaryColor = Colors.secondary,
  cancelColor = Colors.tabsHeaderBackground,
  icon,
  loader = false,
}: ConfirmModalProps) => {
  const rtl = I18nManager.isRTL;
  const { width } = useWindowDimensions();
  const isTablet = width >= 768; // 👈 iPad detection

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onCancel}
    >
      {/* Background Overlay */}
      <View
        style={{
          flex: 1,
          backgroundColor: "rgba(0,0,0,0.5)",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Pressable style={StyleSheet.absoluteFill} onPress={onCancel} />

        <BlurView
          style={{
            backgroundColor: Colors.transparentWhite,
            width: isTablet ? 500 : "90%", // 👈 Fixed width for iPad
            maxWidth: 500,
            borderRadius: 20,
            paddingHorizontal: 20,
            paddingTop: 24,
            paddingBottom: 20,
            alignItems: "center",
            overflow: "hidden",
          }}
          experimentalBlurMethod={
            Platform.OS === "android" ? "dimezisBlurView" : "none"
          }
          intensity={Platform?.OS === "android" ? 15 : 0}
        >
          {icon ?? (
            <View
              className="w-28 h-28 rounded-full items-center justify-center"
              style={{ backgroundColor: "#EED3CB" }}
            >
              <View
                className="w-24 h-24 rounded-full items-center justify-center"
                style={{ backgroundColor: "#C5543A" }}
              >
                <Text className="text-white text-5xl font-bold">!</Text>
              </View>
            </View>
          )}

          <Text type="h5" className="m-4" style={{ textAlign: "center" }}>
            {title}
          </Text>
          <Text
            type="p4"
            className="text-gray-500 mb-5"
            style={{ textAlign: "center" }}
          >
            {description}
          </Text>

          {/* Action Buttons */}
          <View
            className="flex-row w-full gap-3"
            style={{ flexDirection: rtl ? "row" : "row-reverse" }}
          >
            <Pressable
              onPress={onCancel}
              className="flex-1 rounded-full h-[50] items-center justify-center"
              style={{ backgroundColor: cancelColor }}
            >
              <Text type="p3" className="text-white text-center">
                {cancelText}
              </Text>
            </Pressable>

            <Pressable
              disabled={loader}
              onPress={onConfirm}
              className="flex-1 rounded-full h-[50] items-center justify-center"
              style={{ backgroundColor: primaryColor }}
            >
              {loader ? (
                <ActivityIndicator color={Colors.white} />
              ) : (
                <Text type="p3" className="text-white text-center">
                  {confirmText}
                </Text>
              )}
            </Pressable>
          </View>
        </BlurView>
      </View>
    </Modal>
    //   <Modal
    //     visible={visible}
    //     transparent
    //     animationType="fade"
    //     statusBarTranslucent
    //     onRequestClose={onCancel}
    //   >
    //     <View
    //       style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' }}
    //     ></View>
    // <Pressable
    //     className="absolute top-0 left-0 right-0 bottom-0"
    //     onPress={onCancel}
    //   />
    //     <BlurView
    //       style={{ backgroundColor: Colors.transparentWhite,
    //           width: isTablet ? 500 : '90%', // 👈 Fixed width for iPad
    //           maxWidth: 500,
    //           borderRadius: 20,
    //           paddingHorizontal: 20,
    //           paddingTop: 24,
    //           paddingBottom: 20,
    //           alignItems: 'center',
    //           overflow: 'hidden',}}
    //       experimentalBlurMethod={Platform.OS === 'android' ? "dimezisBlurView" : "none"}
    //       intensity={Platform?.OS === "android" ? 15 : 0}
    //       className="absolute w-11/12 max-w-md rounded-2xl bg-transparentWhite px-5 pt-6 pb-5 items-center overflow-hidden top-[30%] left-[4%]">
    //       {icon ?? (
    //         <View className="w-28 h-28 rounded-full items-center justify-center" style={{ backgroundColor: '#EED3CB' }}>
    //           <View className="w-24 h-24 rounded-full items-center justify-center" style={{ backgroundColor: '#C5543A' }}>
    //             <Text className="text-white text-5xl font-bold">!</Text>
    //           </View>
    //         </View>
    //       )}

    //       <Text type='h5' className='m-4' >{title}</Text>
    //       <Text type='p4' className="text-gray-500 mb-5" style={{ textAlign: 'center' }}>{description}</Text>

    //       <View className="flex-row w-full gap-3" style={{ flexDirection: rtl ? 'row' : 'row-reverse' }}>
    //         <Pressable
    //           onPress={onCancel}
    //           className="flex-1 py-3 rounded-full h-[50] items-center justify-center"
    //           style={{ backgroundColor: cancelColor }}
    //         >
    //           <Text type='p3' className="text-white text-center">{cancelText}</Text>
    //         </Pressable>

    //         <Pressable
    //           disabled={loader}
    //           onPress={onConfirm}
    //           className="flex-1 py-3 rounded-full h-[50] items-center justify-center"
    //           style={{ backgroundColor: primaryColor }}
    //         >
    //           {
    //             loader ? <ActivityIndicator color={Colors.white} /> :
    //               <Text type='p3' className="text-white text-center">{confirmText}</Text>
    //           }
    //         </Pressable>
    //       </View>
    //     </BlurView>
    //   </Modal>
  );
};

export default ConfirmationModal;
