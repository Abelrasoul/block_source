export default ({ config }) => ({
  expo: {
    name: "Block - بلك",
    slug: "bolck",
     "scheme": "blockapp",
    version: "1.0.9", // Bump this for app version
    android: {
      ...config?.android,
      versionCode: 10,
      package: "com.mihwarburu.block",
      googleServicesFile: "google-services.json",
      permissions: [
        "ACCESS_FINE_LOCATION",
        "ACCESS_COARSE_LOCATION",
        "POST_NOTIFICATIONS",
        "READ_EXTERNAL_STORAGE",
      ],
      adaptiveIcon: {
        backgroundColor: "#FDF8F7",
        foregroundImage: "./src/assets/images/adaptive-icon.png",
        backgroundImage: "./src/assets/images/adaptive-icon.png",
        monochromeImage: "./src/assets/images/adaptive-icon.png",
      },
      edgeToEdgeEnabled: true,
      predictiveBackGestureEnabled: false,
      config: {
        googleMaps: {
          apiKey: process.env.EXPO_PUBLIC_DEV_MAP_KEY,
        },
      },
    },
    ios: {
      ...config?.ios,
      bundleIdentifier: "com.mihwarburu.block",
      googleServicesFile: "./GoogleService-Info.plist",
      supportsTablet: true,
      entitlements: {
        "aps-environment": "production",
      },
      infoPlist: {
        UIBackgroundModes: ["remote-notification"],

        NSLocationWhenInUseUsageDescription:
          "We use your location to show nearby suppliers and to improve delivery availability around your area.",

        NSPhotoLibraryUsageDescription:
          "We access your photo library so you can upload images, such as product photos or order attachments.",

        NSCameraUsageDescription:
          "We use the camera so you can take photos to upload with your orders or product listings.",

        NSContactsUsageDescription:
          "We access your contacts so you can quickly select and share delivery information or invite contacts to use the app.",
      },
    },
    icon: "./src/assets/images/icon.png",
    splash: {
      image: "./src/assets/images/splash-icon.png",
      resizeMode: "contain",
      backgroundColor: "#FDF8F7",
    },
    userInterfaceStyle: "automatic",
    scheme: "block",
    owner: "mihwarburu",

    plugins: [
      // "@react-native-firebase/app",
      // "@react-native-firebase/messaging",
      [
        "expo-build-properties",
        {
          ios: {
            useFrameworks: "static",
            forceStaticLinking: ["RNFBApp", "RNFBMessaging"],
          },
        },
      ],
      "expo-router",
      ["expo-web-browser", { experimentalLauncherActivity: true }],
      [
        "expo-font",
        {
          fonts: [
            "./src/assets/fonts/Azer-Regular.otf",
            "./src/assets/fonts/Azer-Medium.otf",
            "./src/assets/fonts/Azer-Bold.otf",
            "./src/assets/fonts/Kaff-Light.ttf",
            "./src/assets/fonts/Kaff_Semi_Bold.ttf",
          ],
        },
      ],
      [
        "expo-location",
        {
          locationAlwaysAndWhenInUsePermission:
            "Allow $(PRODUCT_NAME) to use your location.",
        },
      ],
      "expo-localization",
    ],
    experiments: {
      typedRoutes: true,
      reactCompiler: true,
    },
    extra: {
      router: {},
      eas: {
        projectId: "c50610e2-59b3-4066-8498-c6ff8d661092",
        owner: "mihwarburu",
      },
    },
  },
});
