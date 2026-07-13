import Colors from "@/themes/colors";
import { LinearGradient } from "expo-linear-gradient";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  DimensionValue,
  LayoutChangeEvent,
  StyleProp,
  StyleSheet,
  ViewStyle,
} from "react-native";

interface SkeletonProps {
  width?: DimensionValue;
  height?: DimensionValue;
  rounded?: number;
  style?: StyleProp<ViewStyle>;
}

const Skeleton: React.FC<SkeletonProps> = ({
  width = "100%",
  height = 14,
  rounded = 6,
  style,
}) => {
  const [layoutWidth, setLayoutWidth] = useState(0);
  const translateX = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!layoutWidth) return;

    translateX.setValue(-layoutWidth);
    const loop = Animated.loop(
      Animated.timing(translateX, {
        toValue: layoutWidth,
        duration: 1100,
        useNativeDriver: true,
      }),
    );
    loop.start();
    return () => loop.stop();
  }, [layoutWidth, translateX]);

  const onLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    if (w !== layoutWidth) setLayoutWidth(w);
  };

  return (
    <Animated.View
      onLayout={onLayout}
      style={[
        {
          width,
          height,
          borderRadius: rounded,
          backgroundColor: Colors.gray,
          overflow: "hidden",
        },
        style,
      ]}
    >
      {layoutWidth > 0 && (
        <Animated.View
          style={[
            StyleSheet.absoluteFillObject,
            { width: layoutWidth, transform: [{ translateX }] },
          ]}
        >
          <LinearGradient
            colors={["transparent", Colors.white, "transparent"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={{ flex: 1, opacity: 0.6 }}
          />
        </Animated.View>
      )}
    </Animated.View>
  );
};

export default Skeleton;
