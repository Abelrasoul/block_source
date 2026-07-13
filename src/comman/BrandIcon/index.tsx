import { AdaptiveIcon } from "@/assets";
import { Image, StyleSheet, View } from "react-native";

// AdaptiveIcon is the full vertical brand lockup (the "B" mark stacked over
// the "بلك" wordmark pill), not a square icon with a safe-zone margin — so it
// must be contained, not cropped, or the badge only ever shows a sliver of it.
const BrandIcon = ({
  top = 20,
  inline = false,
  size = 34,
}: {
  top?: number;
  inline?: boolean;
  size?: number;
}) => {
  const clip = (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 3.8,
        overflow: "hidden",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Image
        source={AdaptiveIcon}
        style={{ width: size, height: size }}
        resizeMode="contain"
      />
    </View>
  );

  if (inline) return clip;

  return (
    <View pointerEvents="none" style={[styles.wrap, { top }]}>
      {clip}
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    position: "absolute",
    left: 0,
    right: 0,
    alignItems: "center",
    zIndex: 20,
  },
});

export default BrandIcon;
