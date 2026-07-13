import { LogoImage } from "@/assets";
import { useRouter } from "expo-router";
import React, { useEffect, useRef } from "react";
import {
  Animated,
  Easing,
  Image,
  Platform,
  Pressable,
  StatusBar,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import Text from "../Text";

type BannerProps = {
  remoteMessage: any;
  visible: boolean;
  onHide: () => void;
  duration?: number;
};

const NotificationBanner: React.FC<BannerProps> = ({
  remoteMessage,
  visible,
  onHide,
  duration = 5000,
}) => {
  const translateY = useRef(new Animated.Value(-120)).current;
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const router = useRouter();
  const notification = remoteMessage?.notification;

  const topInset =
    Platform.OS === "android" ? (StatusBar.currentHeight ?? 0) : 44;

  useEffect(() => {
    if (visible) {
      Animated.timing(translateY, {
        toValue: 0,
        duration: 280,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
      timerRef.current && clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        Animated.timing(translateY, {
          toValue: -120,
          duration: 240,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: true,
        }).start(({ finished }) => finished && onHide());
      }, duration);
    } else {
      Animated.timing(translateY, {
        toValue: -120,
        duration: 200,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }).start();
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [visible, duration, onHide, translateY]);

  const handleNavigation = () => {
    if (remoteMessage?.data?.navigation)
      router.navigate(JSON.parse(remoteMessage?.data?.navigation));
  };

  if (!visible) return null;

  return (
    <Animated.View
      pointerEvents="box-none"
      style={[
        styles.bannerContainer,
        { transform: [{ translateY }], paddingTop: topInset + 8 },
      ]}
    >
      <TouchableOpacity
        activeOpacity={0.8}
        style={styles.bannerCard}
        onPress={handleNavigation}
      >
        <Image
          source={LogoImage}
          style={{ width: 60, height: 60, marginEnd: 15 }}
          resizeMode="contain"
        />
        <View style={{ flex: 1 }}>
          {notification?.title && (
            <Text numberOfLines={1} style={styles.bannerTitle}>
              {notification?.title}
            </Text>
          )}
          {notification?.body && (
            <Text numberOfLines={2} style={styles.bannerBody}>
              {notification?.body}
            </Text>
          )}
        </View>
        <Pressable onPress={onHide} hitSlop={10} style={styles.bannerClose}>
          <Text style={styles.bannerCloseText}>×</Text>
        </Pressable>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  bannerContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 9999,
    elevation: 9999,
    alignItems: "center",
  },
  bannerCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    width: "94%",
    backgroundColor: "#f04d2892", // neutral-900
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
  bannerTitle: {
    color: "white",
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 2,
  },
  bannerBody: {
    color: "white",
    opacity: 0.85,
    fontSize: 13,
  },
  bannerClose: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    alignSelf: "flex-start",
  },
  bannerCloseText: {
    color: "white",
    fontSize: 20,
    lineHeight: 20,
  },
});

export default NotificationBanner;
