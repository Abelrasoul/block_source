export default ({ config }) => ({
  expo: {
    name: "Block - بلك",
    slug: "block",
    version: "1.0.9",
    orientation: "portrait",
    icon: "./src/assets/images/icon.png",
    scheme: "blockapp",
    userInterfaceStyle: "automatic",
    newArchEnabled: true,
    ios: {
      googleServicesFile: "./GoogleService-Info.plist",
      supportsTablet: true,
      bundleIdentifier: "com.mihwarburu.block",
      entitlements: {
        "aps-environment": "production",
      },
      infoPlist: {
        NSUserNotificationUsageDescription:
          "Allow notifications to receive updates about your orders",

        UIBackgroundModes: ["remote-notification"],
        NSLocationWhenInUseUsageDescription:
          "Allow $(PRODUCT_NAME) to access your location while you use the app so it can show relevant content and services.",
        NSPhotoLibraryUsageDescription:
          "Allow $(PRODUCT_NAME) to access your photo library to select photos used by the app.",
      },
    },
    android: {
      package: "com.mihwarburu.block",
      googleServicesFile: "google-services.json",
      config: {
        googleMaps: {
          apiKey: process.env.EXPO_PUBLIC_DEV_MAP_KEY,
        },
      },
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
    },
    web: {
      output: "static",
      favicon: "./src/assets/images/favicon.png",
    },
    plugins: [
      "@react-native-firebase/app",
      "@react-native-firebase/messaging",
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
      [
        "expo-web-browser",
        {
          experimentalLauncherActivity: true,
        },
      ],
      [
        "expo-splash-screen",
        {
          image: "./src/assets/images/splash-icon.png",
          resizeMode: "contain",
          imageWidth: 200,
          backgroundColor: "#FDF8F7",
          dark: {
            image: "./src/assets/images/splash-icon.png",
            resizeMode: "contain",
            imageWidth: 200,
            backgroundColor: "#FDF8F7",
          },
        },
      ],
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
      },
    },
    owner: "mihwarburu",
  },
});
