// import Colors from '@/themes/colors';
// import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
// import { useTranslation } from 'react-i18next';
// import {
//   Animated,
//   Dimensions,
//   I18nManager,
//   ImageBackground,
//   Platform,
//   StyleSheet,
//   TouchableOpacity,
//   View,Linking ,
// } from 'react-native';
// import Pressable from '../Pressable';
// import Text from '../Text';
// const scaleAnim = useRef(new Animated.Value(1)).current;

// const { width, height } = Dimensions.get('window');
// const onPressIn = () => {
//   Animated.spring(scaleAnim, {
//     toValue: 0.97,
//     useNativeDriver: true,
//   }).start();
// };

// const onPressOut = () => {
//   Animated.spring(scaleAnim, {
//     toValue: 1,
//     useNativeDriver: true,
//   }).start();
// };
// interface Slide {
//   id: number;
//   image: any;
//   title: string;
//   description?: string;
//   link?: string;
// }

// interface ImagesSliderProps {
//   slides: Slide[];
//   onDone?: () => void;
//   indecatorType?: 'dots' | 'progress' | 'dashes';
//   sliderType?: 'intro' | 'homeBanner';
//   autoPlay?: boolean;
//   autoPlayInterval?: number;
// }

// export default function ImagesSlider({
//   slides,
//   onDone,
//   indecatorType = 'dots',
//   sliderType = 'intro',
//   autoPlay = false,
//   autoPlayInterval = 3000,
// }: ImagesSliderProps) {
//   const [index, setIndex] = useState(0);
//   const flatRef = useRef<Animated.FlatList<Slide> | null>(null);
//   const scrollX = useRef(new Animated.Value(0)).current;
//   const autoPlayTimerRef = useRef<NodeJS.Timeout | null>(null);
//   const { t } = useTranslation();
//   const rtl = I18nManager.isRTL;
//   const isAndroidRTL = rtl && Platform.OS === 'android';

//   const normalizedSlides = useMemo(
//     () => slides.map(s => ({ ...s, description: s.description ?? '' })),
//     [slides]
//   );

//   const viewabilityConfig = useRef({
//     itemVisiblePercentThreshold: 60
//   }).current;

//   const onViewableItemsChanged = useRef(({ viewableItems }: { viewableItems: any[] }) => {
//     if (viewableItems?.length > 0) {
//       const firstItem = viewableItems[0];
//       if (firstItem && typeof firstItem.index === 'number') {
//         setIndex(firstItem.index);
//       }
//     }
//   }).current;

//   const scrollToIndex = useCallback((targetIndex: number) => {
//     flatRef.current?.scrollToIndex({
//       index: targetIndex,
//       animated: true
//     });
//   }, []);

//   const goToNext = useCallback(() => {
//     if (index < slides.length - 1) scrollToIndex(index + 1);
//     else if (autoPlay) scrollToIndex(0);
//     else onDone?.();
//   }, [index, slides.length, autoPlay, scrollToIndex, onDone]);

//   const goToSkip = useCallback(() => {
//     onDone?.();
//   }, [onDone]);

//   useEffect(() => {
//     if (!autoPlay) return;

//     const startAutoPlay = () => {
//       autoPlayTimerRef.current = setInterval(() => {
//         goToNext();
//       }, autoPlayInterval);
//     };

//     const stopAutoPlay = () => {
//       if (autoPlayTimerRef.current) {
//         clearInterval(autoPlayTimerRef.current);
//         autoPlayTimerRef.current = null;
//       }
//     };

//     startAutoPlay();

//     return () => {
//       stopAutoPlay();
//     };
//   }, [autoPlay, autoPlayInterval, goToNext]);

//   const handleManualScroll = useCallback(() => {
//     if (autoPlay && autoPlayTimerRef.current) {
//       clearInterval(autoPlayTimerRef.current);
//       autoPlayTimerRef.current = setInterval(() => {
//         goToNext();
//       }, autoPlayInterval);
//     }
//   }, [autoPlay, autoPlayInterval, goToNext]);
//   const renderSlideItem = useCallback(({ item }: { item: Slide }) => {
//   const isBanner = sliderType === 'homeBanner';

//   return (
//     <View style={{ width, alignItems: 'center' }}>
//       {/* Container defines the shape, ImageBackground fills it */}
//       <View style={isBanner ? styles.homeBannerContainer : styles.introContainer}>
//         <ImageBackground
//           source={isBanner ? { uri: item.image } : item.image}
//           style={styles.fullSize}
//           imageStyle={{
//             // 'cover' ensures the 16:6 area is fully filled without gaps
//             resizeMode: 'cover',
//             borderRadius: isBanner ? 20 : 0
//           }}
//         >
//           <Pressable
//             onPress={async () => {
//               const url = item.link || 'https://www.google.com';
//               const supported = await Linking.canOpenURL(url);
//               if (supported) await Linking.openURL(url);
//             }}
//             style={{ flex: 1 }}
//           >
//             {!isBanner && (
//               <IntroSlideContent
//                 title={item.title}
//                 description={item.description ?? ''}
//               />
//             )}
//           </Pressable>
//         </ImageBackground>
//       </View>
//     </View>
//   );
// }, [sliderType, width]);

// //   const renderSlideItem = useCallback(({ item }: { item: Slide }) => (
// //    <View
// //   key={`ImageSliderKey_${item.id}`}
// //  style={{
// //       // Use the actual slider width, not global width
// //       width: sliderType === 'homeBanner' ? width : width,
// //       alignItems: 'center',
// //     }}
// // >
// //   <ImageBackground
// //     source={sliderType === 'homeBanner' ? { uri: item.image } : item.image}
// //     style={[styles.bg, sliderType === 'homeBanner' && styles.homeBanner]}
// //     imageStyle={[
// //       { resizeMode: sliderType === 'homeBanner' ? 'cover' : 'contain'},
// //       sliderType === 'homeBanner' && { borderRadius: 20 }
// //     ]}
// //   >
// //   <Pressable

// //      onPress={async () => {
// //       console.log(item.id);
// //     const url = item.link || 'https://www.google.com';

// //     const supported = await Linking.canOpenURL(url);
// //     if (supported) {
// //       await Linking.openURL(url);
// //     } else {
// //       console.warn("Can't open URL:", url);
// //     }
// //   }}
// //     style={{ flex: 1 }}
// //   >
// //       {sliderType === 'intro' && (
// //         <IntroSlideContent
// //           title={item.title}
// //           description={item.description ?? ''}
// //         />
// //       )}
// //     </Pressable>
// //   </ImageBackground>
// // </View>

// //   ), [sliderType]);

//   const renderIndicator = useCallback(() => {
//     const indicatorProps = { slides, scrollX, width, isAndroidRTL };

//     switch (indecatorType) {
//       case 'progress':
//         return <ProgressIndicator {...indicatorProps} />;
//       case 'dashes':
//         return <DashesIndicator {...indicatorProps} />;
//       case 'dots':
//       default:
//         return <DotsIndicator {...indicatorProps} />;
//     }
//   }, [indecatorType, slides, scrollX, isAndroidRTL]);

//   return (
//     <View style={sliderType === 'homeBanner' ? { width } : styles.container}>
//       {sliderType === 'intro' && (
//         <SkipButton onPress={goToSkip} rtl={rtl} label={t('intro.skip')} />
//       )}

//       <Animated.FlatList
//         ref={flatRef}
//         data={normalizedSlides}
//         keyExtractor={(_, idx) => `${sliderType}_slide_${idx}`}
//         renderItem={renderSlideItem}
//         horizontal
//         pagingEnabled
//         bounces={false}
//         showsHorizontalScrollIndicator={false}
//         onScroll={Animated.event(
//           [{ nativeEvent: { contentOffset: { x: scrollX } } }],
//           { useNativeDriver: false }
//         )}
//         onScrollBeginDrag={handleManualScroll}
//         onViewableItemsChanged={onViewableItemsChanged}
//         viewabilityConfig={viewabilityConfig}
//       />

//       <View className='flex-1 items-center'>
//         {renderIndicator()}
//       </View>

//       {sliderType === 'intro' && (
//         <NavigationButton
//           isLastSlide={index === slides.length - 1}
//           onPress={goToNext}
//           nextLabel={t('intro.next')}
//           doneLabel={t('intro.startNow')}
//         />
//       )}
//     </View>
//   );
// }

// const IntroSlideContent = ({ title, description }: { title: string; description: string }) => (
//   <>
//     <View style={styles.overlay} />
//     <View style={[styles.textWrap, styles.textAlignStart]}>
//       <Text type="h2" style={[styles.title, styles.writingDirection]}>
//         {title}
//       </Text>
//       <Text type="p3" style={[styles.desc, styles.writingDirection]}>
//         {description}
//       </Text>
//     </View>
//   </>
// );

// const BannerSlideContent = ({ title }: { title: string }) => (
//   <View className="w-[90%] bg-bannerOpacity items-center py-2 px-4 mt-4 self-center rounded-xl">
//     <Text type="p3" className="text-secondary">
//       {title}
//     </Text>
//   </View>
// );

// const SkipButton = ({ onPress, rtl, label }: { onPress: () => void; rtl: boolean; label: string }) => (
//   <TouchableOpacity
//     style={[styles.skip, rtl ? { left: 20 } : { right: 20 }]}
//     onPress={onPress}
//   >
//     <Text style={styles.skipTxt}>{label}</Text>
//   </TouchableOpacity>
// );

// const NavigationButton = ({
//   isLastSlide,
//   onPress,
//   nextLabel,
//   doneLabel
// }: {
//   isLastSlide: boolean;
//   onPress: () => void;
//   nextLabel: string;
//   doneLabel: string;
// }) => (
//   <Pressable
//     text={isLastSlide ? doneLabel : nextLabel}
//     textSize="p1"
//     textStyle={{ color: Colors.white }}
//     backgroundColor={Colors.secondary}
//     onPress={onPress}
//     rounded={50}
//     containerStyle={styles.navButton}
//   />
// );

// interface IndicatorProps {
//   slides: Slide[];
//   scrollX: Animated.Value;
//   width: number;
//   isAndroidRTL: boolean;
// }

// const ProgressIndicator = ({ slides, scrollX, width }: IndicatorProps) => (
//   <View style={styles.progressTrack}>
//     <Animated.View
//       style={[
//         styles.progressFill,
//         {
//           width: scrollX.interpolate({
//             inputRange: [0, (slides.length - 1) * width],
//             outputRange: ['0%', '100%'],
//             extrapolate: 'clamp',
//           }),
//         },
//       ]}
//     />
//   </View>
// );

// const DashesIndicator = ({ slides, scrollX, width, isAndroidRTL }: IndicatorProps) => (
//   <View style={[styles.dashesWarp, isAndroidRTL && styles.rtlReverse]}>
//     {slides.map((_, i) => {
//       const inputRange = [(i - 1) * width, i * width, (i + 1) * width];
//       const dashWidth = scrollX.interpolate({
//         inputRange,
//         outputRange: [25, 100, 25],
//         extrapolate: 'clamp',
//       });
//       const opacity = scrollX.interpolate({
//         inputRange,
//         outputRange: [0.4, 1, 0.4],
//         extrapolate: 'clamp',
//       });
//       return (
//         <Animated.View
//           key={`dash_${i}`}
//           style={[styles.dash, { width: dashWidth, opacity }]}
//         />
//       );
//     })}
//   </View>
// );

// const DotsIndicator = ({ slides, scrollX, width, isAndroidRTL }: IndicatorProps) => (
//   <View style={[styles.dotsWrap, isAndroidRTL && styles.rtlReverse]}>
//     {slides.map((_, i) => {
//       const inputRange = [(i - 1) * width, i * width, (i + 1) * width];
//       const scale = scrollX.interpolate({
//         inputRange,
//         outputRange: [1, 1.6, 1],
//         extrapolate: 'clamp',
//       });
//       const opacity = scrollX.interpolate({
//         inputRange,
//         outputRange: [0.4, 1, 0.4],
//         extrapolate: 'clamp',
//       });
//       return (
//         <Animated.View
//           key={`dot_${i}`}
//           style={[styles.dot, { transform: [{ scale }], opacity }]}
//         />
//       );
//     })}
//   </View>
// );

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: Colors.black
//   },
//   bg: {
//      width: '100%',
//   height: '100%',
//   },
//   overlay: {
//     ...StyleSheet.absoluteFillObject,
//     backgroundColor: 'rgba(0,0,0,0.35)'
//   },
//   skip: {
//     position: 'absolute',
//     top: 60,
//     zIndex: 10,
//     backgroundColor: 'rgba(255,255,255,0.15)',
//     paddingHorizontal: 16,
//     paddingVertical: 8,
//     borderRadius: 12,
//   },
//   skipTxt: {
//     color: '#fff',
//     fontSize: 14
//   },
//   textWrap: {
//     position: 'absolute',
//     bottom: 160,
//     left: 24,
//     right: 24,
//   },
//   textAlignStart: {
//     alignSelf: 'flex-start',
//     alignItems: 'flex-start'
//   },
//   title: {
//     color: '#fff',
//     marginBottom: 10,
//     lineHeight: 30
//   },
//   desc: {
//     color: '#ddd',
//     lineHeight: 22
//   },
//   progressTrack: {
//     position: 'absolute',
//     bottom: 110,
//     left: 24,
//     right: 24,
//     height: 4,
//     borderRadius: 2,
//     backgroundColor: 'rgba(255,255,255,0.25)',
//     overflow: 'hidden',
//   },
//   progressFill: {
//     height: '100%',
//     backgroundColor: '#c05f40',
//   },
// dashesWarp: {
//     position: 'absolute',
//     bottom: 135,
//     width: '100%',            // Use 100% of the parent box (480px)
//     flexDirection: 'row',
//     justifyContent: 'center', // 👈 This centers the dashes
//     alignItems: 'center',
//     gap: 8,
//     // REMOVE left and right properties
//   },
//   dotsWrap: {
//     position: 'absolute',
//     bottom: -25,
//     flexDirection: 'row',
//     gap: 8,
//     alignSelf: 'center',
//   },
//   dot: {
//     width: 8,
//     height: 8,
//     borderRadius: 4,
//     backgroundColor: Colors.tabsHeaderBackground,
//   },
//   dash: {
//     height: 4,
//     borderRadius: 2,
//     backgroundColor: Colors.secondary,
//   },
//   navButton: {
//     position: 'absolute',
//     zIndex: 10,
//     bottom: 50,
//     width: '90%',
//     alignSelf: 'center',
//     height: 56
//   },
//   homeBanner: {
//     height: '100%',
//     width: '100%',
//     borderRadius: 20,
//     alignSelf: 'center',
//     overflow: 'hidden',
//   },
// homeBannerContainer: {
//     width: '92%',        // Give it some margin from the screen edges
//     aspectRatio: 16 / 6, // Matches your provided logic
//     borderRadius: 20,
//     overflow: 'hidden',
//     marginTop: 15,
//     alignSelf: 'center',
//   },
//   rtlReverse: {
//     flexDirection: 'row-reverse',
//     justifyContent: 'flex-end'
//   },
//   writingDirection: {
//     writingDirection: I18nManager?.isRTL ? 'rtl' : 'ltr',
//   },
// });

// function onPress(item: Slide): void {
//   console.log('Banner clicked:');
// }
import Colors from "@/themes/colors";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Animated,
  Dimensions,
  I18nManager,
  ImageBackground,
  Linking,
  Platform,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Pressable from "../Pressable";
import Text from "../Text";

const { width } = Dimensions.get("window");

interface Slide {
  id: number;
  image: any;
  title: string;
  description?: string;
  link?: string;
}

interface ImagesSliderProps {
  slides: Slide[];
  onDone?: () => void;
  indecatorType?: "dots" | "progress" | "dashes";
  sliderType?: "intro" | "homeBanner";
  autoPlay?: boolean;
  autoPlayInterval?: number;
}

export default function ImagesSlider({
  slides,
  onDone,
  indecatorType = "dots",
  sliderType = "intro",
  autoPlay = false,
  autoPlayInterval = 3000,
}: ImagesSliderProps) {
  const [index, setIndex] = useState(0);
  const flatRef = useRef<Animated.FlatList<Slide> | null>(null);
  const scrollX = useRef(new Animated.Value(0)).current;
  const autoPlayTimerRef = useRef<NodeJS.Timeout | null>(null);
  const { t } = useTranslation();
  const rtl = I18nManager.isRTL;
  const isAndroidRTL = rtl && Platform.OS === "android";

  const normalizedSlides = useMemo(
    () => slides.map((s) => ({ ...s, description: s.description ?? "" })),
    [slides],
  );

  const viewabilityConfig = useRef({ itemVisiblePercentThreshold: 60 }).current;

  const onViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: any[] }) => {
      if (viewableItems?.length > 0) {
        const firstItem = viewableItems[0];
        if (firstItem && typeof firstItem.index === "number") {
          setIndex(firstItem.index);
        }
      }
    },
  ).current;

  const scrollToIndex = useCallback((targetIndex: number) => {
    flatRef.current?.scrollToIndex({ index: targetIndex, animated: true });
  }, []);

  const goToNext = useCallback(() => {
    if (index < slides.length - 1) scrollToIndex(index + 1);
    else if (autoPlay) scrollToIndex(0);
    else onDone?.();
  }, [index, slides.length, autoPlay, scrollToIndex, onDone]);

  useEffect(() => {
    if (!autoPlay) return;
    autoPlayTimerRef.current = setInterval(goToNext, autoPlayInterval);
    return () => {
      if (autoPlayTimerRef.current) clearInterval(autoPlayTimerRef.current);
    };
  }, [autoPlay, autoPlayInterval, goToNext]);

  const handleManualScroll = useCallback(() => {
    if (autoPlay && autoPlayTimerRef.current) {
      clearInterval(autoPlayTimerRef.current);
      autoPlayTimerRef.current = setInterval(goToNext, autoPlayInterval);
    }
  }, [autoPlay, autoPlayInterval, goToNext]);

  // --- STEP 1: FIXED RENDER ITEM ---
  const renderSlideItem = useCallback(
    ({ item }: { item: Slide }) => {
      const isBanner = sliderType === "homeBanner";

      return (
        <View style={{ width, alignItems: "center" }}>
          <View
            style={
              isBanner ? styles.homeBannerContainer : styles.introContainer
            }
          >
            <ImageBackground
              source={isBanner ? { uri: item.image } : item.image}
              style={styles.fullSize}
              imageStyle={{
                resizeMode: "cover", // Ensures no white gaps
                borderRadius: isBanner ? 20 : 0,
              }}
            >
              {isBanner ? (
                <View style={{ flex: 1 }} />
              ) : (
                <Pressable
                  onPress={async () => {
                    const url = item.link || "https://www.google.com";
                    const supported = await Linking.canOpenURL(url);
                    if (supported) await Linking.openURL(url);
                  }}
                  style={{ flex: 1 }}
                >
                  <IntroSlideContent
                    title={item.title}
                    description={item.description ?? ""}
                  />
                </Pressable>
              )}
            </ImageBackground>
          </View>
        </View>
      );
    },
    [sliderType, width],
  );

  const renderIndicator = useCallback(() => {
    const indicatorProps = { slides, scrollX, width, isAndroidRTL };
    switch (indecatorType) {
      case "progress":
        return <ProgressIndicator {...indicatorProps} />;
      case "dashes":
        return <DashesIndicator {...indicatorProps} />;
      default:
        return <DotsIndicator {...indicatorProps} />;
    }
  }, [indecatorType, slides, scrollX, isAndroidRTL]);

  return (
    <View style={sliderType === "homeBanner" ? { width } : styles.container}>
      {sliderType === "intro" && (
        <SkipButton
          onPress={() => onDone?.()}
          rtl={rtl}
          label={t("intro.skip")}
        />
      )}

      <Animated.FlatList
        ref={flatRef}
        data={normalizedSlides}
        keyExtractor={(_, idx) => `${sliderType}_slide_${idx}`}
        renderItem={renderSlideItem}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { x: scrollX } } }],
          { useNativeDriver: false },
        )}
        onScrollBeginDrag={handleManualScroll}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
      />

      <View style={styles.indicatorWrapper}>{renderIndicator()}</View>

      {sliderType === "intro" && (
        <NavigationButton
          isLastSlide={index === slides.length - 1}
          onPress={goToNext}
          nextLabel={t("intro.next")}
          doneLabel={t("intro.startNow")}
        />
      )}
    </View>
  );
}

// --- SUB COMPONENTS ---

const IntroSlideContent = ({ title, description }: any) => {
  const insets = useSafeAreaInsets();
  return (
    <>
      <View style={styles.overlay} />
      <View
        style={[
          styles.textWrap,
          styles.textAlignStart,
          { bottom: Math.max(160, 110 + insets.bottom) },
        ]}
      >
        <Text type="h2" style={styles.whiteTitle}>
          {title}
        </Text>
        <Text type="p3" style={styles.whiteDesc}>
          {description}
        </Text>
      </View>
    </>
  );
};

const SkipButton = ({ onPress, rtl, label }: any) => {
  const insets = useSafeAreaInsets();
  return (
    <TouchableOpacity
      style={[
        styles.skip,
        { top: Math.max(60, 16 + insets.top) },
        rtl ? { left: 20 } : { right: 20 },
      ]}
      onPress={onPress}
    >
      <Text style={styles.skipTxt}>{label}</Text>
    </TouchableOpacity>
  );
};

const NavigationButton = ({
  isLastSlide,
  onPress,
  nextLabel,
  doneLabel,
}: any) => {
  const insets = useSafeAreaInsets();
  return (
    <Pressable
      text={isLastSlide ? doneLabel : nextLabel}
      textSize="p1"
      textStyle={{ color: Colors.white }}
      backgroundColor={Colors.secondary}
      onPress={onPress}
      rounded={50}
      containerStyle={[styles.navButton, { bottom: Math.max(50, 20 + insets.bottom) }]}
    />
  );
};

const DotsIndicator = ({ slides, scrollX, width, isAndroidRTL }: any) => (
  <View style={[styles.dotsWrap, isAndroidRTL && styles.rtlReverse]}>
    {slides.map((_: any, i: number) => {
      const inputRange = [(i - 1) * width, i * width, (i + 1) * width];
      const scale = scrollX.interpolate({
        inputRange,
        outputRange: [1, 1.6, 1],
        extrapolate: "clamp",
      });
      const opacity = scrollX.interpolate({
        inputRange,
        outputRange: [0.4, 1, 0.4],
        extrapolate: "clamp",
      });
      return (
        <Animated.View
          key={i}
          style={[styles.dot, { transform: [{ scale }], opacity }]}
        />
      );
    })}
  </View>
);

const DashesIndicator = ({ slides, scrollX, width, isAndroidRTL }: any) => (
  <View style={[styles.dashesWarp, isAndroidRTL && styles.rtlReverse]}>
    {slides.map((_: any, i: number) => {
      const inputRange = [(i - 1) * width, i * width, (i + 1) * width];
      const dashWidth = scrollX.interpolate({
        inputRange,
        outputRange: [25, 100, 25],
        extrapolate: "clamp",
      });
      const opacity = scrollX.interpolate({
        inputRange,
        outputRange: [0.4, 1, 0.4],
        extrapolate: "clamp",
      });
      return (
        <Animated.View
          key={i}
          style={[styles.dash, { width: dashWidth, opacity }]}
        />
      );
    })}
  </View>
);

const ProgressIndicator = ({ slides, scrollX, width }: any) => (
  <View style={styles.progressTrack}>
    <Animated.View
      style={[
        styles.progressFill,
        {
          width: scrollX.interpolate({
            inputRange: [0, (slides.length - 1) * width],
            outputRange: ["0%", "100%"],
            extrapolate: "clamp",
          }),
        },
      ]}
    />
  </View>
);

// --- STEP 2: FIXED STYLES ---
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.black },
  introContainer: { width: "100%", height: "100%" },
  homeBannerContainer: {
    width: "92%",
    aspectRatio: 16 / 6, // Prevents vertical stretching
    borderRadius: 20,
    overflow: "hidden",
    marginTop: 5,
    backgroundColor: "#f0f0f0",
  },
  fullSize: { width: "100%", height: "100%" },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.35)",
  },
  skip: {
    position: "absolute",
    zIndex: 10,
    backgroundColor: "rgba(255,255,255,0.15)",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
  },
  skipTxt: { color: "#fff", fontSize: 14 },
  textWrap: { position: "absolute", left: 24, right: 24 },
  textAlignStart: { alignSelf: "flex-start", alignItems: "flex-start" },
  whiteTitle: { color: "#fff", marginBottom: 10, lineHeight: 30 },
  whiteDesc: { color: "#ddd", lineHeight: 22 },
  indicatorWrapper: { alignItems: "center", marginTop: 10 },
  dotsWrap: { flexDirection: "row", gap: 8, alignSelf: "center" },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.tabsHeaderBackground,
  },
  dashesWarp: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  dash: { height: 4, borderRadius: 2, backgroundColor: Colors.secondary },
  progressTrack: {
    height: 4,
    width: width - 48,
    borderRadius: 2,
    backgroundColor: "rgba(255,255,255,0.25)",
    overflow: "hidden",
  },
  progressFill: { height: "100%", backgroundColor: "#c05f40" },
  navButton: {
    position: "absolute",
    zIndex: 10,
    width: "90%",
    alignSelf: "center",
    height: 56,
  },
  rtlReverse: { flexDirection: "row-reverse" },
  writingDirection: { writingDirection: I18nManager.isRTL ? "rtl" : "ltr" },
});
