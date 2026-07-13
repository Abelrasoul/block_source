import Colors from '@/themes/colors';
import { BlurView } from 'expo-blur';
import React from 'react';
import {
  Platform,
  StyleSheet,
  TouchableOpacity,
  TouchableOpacityProps,
  View
} from 'react-native';

type CardProps = TouchableOpacityProps & {
  children: React.ReactNode;
  style?: any;
  rounded?: number;
  shadow?: boolean;
  backgroundColor?: string;
  className?: string;
  blur?: number;
  disabled?: boolean;
}

const Card = ({
  children,
  style,
  rounded,
  shadow = false,
  backgroundColor,
  className,
  onPress,
  blur,
  disabled = false
}: CardProps) => {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}
      style={[
        styles.card,
        { borderRadius: rounded ?? 10, backgroundColor: backgroundColor ?? Colors.primary },
        style
      ]}
      className={`${className} ${shadow ? "shadow-sm" : ""}`}
      disabled={disabled}
    >
      {blur && (
        <BlurView
          // experimentalBlurMethod={Platform.OS === 'android' ? "dimezisBlurView" : "none"}
          intensity={Platform?.OS === "android" ? 50 : 0}
          tint='light'
          style={[StyleSheet.absoluteFillObject, { backgroundColor: Colors.transparentWhite2 }]}
        />
      )}
      <View style={styles.contentContainer}>
        {children}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    position: "relative",
    flexDirection: 'column',
    backgroundColor: Colors.primary,
    borderRadius: 10,
    padding: 15,
    overflow: 'hidden',
  },
  contentContainer: {
    position: 'relative',
    zIndex: 1,
  },
  noShadow: {
    shadowColor: 'transparent',
    elevation: 0,
  }
});

export default Card;