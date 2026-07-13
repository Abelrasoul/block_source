import { Linking, Platform, Share } from "react-native";

const IOS_STORE_URL = "https://apps.apple.com/us/app/block-بلك/id6758337121";
const ANDROID_STORE_URL =
  "https://play.google.com/store/apps/details?id=com.mihwarburu.block&hl=en";

const storeUrl = Platform.OS === "ios" ? IOS_STORE_URL : ANDROID_STORE_URL;

export const openStoreRating = async () => {
  const supported = await Linking.canOpenURL(storeUrl);
  if (supported) await Linking.openURL(storeUrl);
};

export const shareStoreLink = async () => {
  try {
    await Share.share({ message: storeUrl });
  } catch (error) {
    console.log("Share error:", error);
  }
};
