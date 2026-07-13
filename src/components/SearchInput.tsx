import {
  getGeneralProducts,
  getProviders,
} from "@/features/Providers/requests";
import Colors from "@/themes/colors";
import { SCREENS_PATHS } from "@/utils/screensPaths";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Easing,
  FlatList,
  I18nManager,
  Keyboard,
  KeyboardEvent,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useKeyboardState } from "react-native-keyboard-controller";

const { width, height: screenHeight } = Dimensions.get("window");

type Props = {
  inNavbar?: boolean;
  onFocusChange?: (value: boolean) => void;
};

type Product = {
  resultType: string;
  business_name: string | number | (string | number)[] | null | undefined;
  type: string | number | (string | number)[] | null | undefined;
  id: number;
  name: string;
};

const ExpandingSearch: React.FC<Props> = ({
  inNavbar = false,
  onFocusChange,
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [searchBarBottom, setSearchBarBottom] = useState(120); // fallback estimate

  const collapsedWidth = 30;
  const expandedWidth = width - 32;
  const router = useRouter();
  const animationWidth = useRef(new Animated.Value(collapsedWidth)).current;
  const inputRef = useRef<TextInput>(null);

  const wrapperRef = useRef<View>(null);

  // ── Keyboard height tracking ──────────────────────────────────────────────
  useEffect(() => {
    const showEvent =
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvent =
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

    const showSub = Keyboard.addListener(showEvent, (e: KeyboardEvent) => {
      setKeyboardHeight(e.endCoordinates.height);
    });
    const hideSub = Keyboard.addListener(hideEvent, () => {
      setKeyboardHeight(0);
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  // Measure where the bottom of the search bar sits on screen
  const onWrapperLayout = () => {
    wrapperRef.current?.measureInWindow((_x, y, _w, h) => {
      setSearchBarBottom(y + h);
    });
  };

  // Available height between search bar bottom and keyboard top
  const resultsMaxHeight =
    keyboardHeight > 0
      ? Math.max(100, screenHeight - keyboardHeight - searchBarBottom - 16)
      : 300;

  // ── Animation ─────────────────────────────────────────────────────────────

  const { isVisible: keyboardVisible } = useKeyboardState();
  // In-body search: when the keyboard is up, render results ABOVE the input
  // so they stay above the keyboard. The navbar search is at the top of the
  // screen, so it keeps the normal below-the-input dropdown.
  const dropAbove = !inNavbar && keyboardVisible;

  const handleFocus = () => {
    setIsFocused(true);
    onFocusChange?.(true);
    Animated.timing(animationWidth, {
      toValue: expandedWidth,
      duration: 160,
      easing: Easing.out(Easing.ease),
      useNativeDriver: false,
    }).start();
  };

  const handleBlur = () => {
    setIsFocused(false);
    onFocusChange?.(false);
    Animated.timing(animationWidth, {
      toValue: collapsedWidth,
      duration: 160,
      useNativeDriver: false,
    }).start();
  };

  // ── Search ────────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!searchQuery.trim()) {
      setResults([]);
      return;
    }

    const timeout = setTimeout(async () => {
      try {
        setLoading(true);

        const [productsRes, providersRes] = await Promise.all([
          getGeneralProducts({ search: searchQuery, per_page: 5 }),
          getProviders({ search: searchQuery, per_page: 5 }),
        ]);

        const categories = productsRes.data?.data?.categories || [];
        const products = categories.flatMap((cat: any) =>
          (cat.products || []).map((p: any) => ({ ...p, resultType: "product" }))
        );

        const providers =
          providersRes.data?.data?.providers?.map((p: any) => ({
            ...p,
            resultType: "provider",
          })) || [];

        setResults([...products, ...providers]);
      } catch (err) {
        console.log(err);
      } finally {
        setLoading(false);
      }
    }, 400);

    return () => clearTimeout(timeout);
  }, [searchQuery]);

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <View
      ref={wrapperRef}
      onLayout={onWrapperLayout}
      style={[inNavbar && styles.navbarContainer]}
    >
      {showSearch && (
        <TouchableOpacity
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "transparent",
            zIndex: 1,
          }}
          activeOpacity={1}
          onPress={() => setShowSearch(false)}
        />
      )}

      {/* 🔍 SEARCH BAR */}
      <Animated.View
        style={[
          styles.searchWrapper,
          {
            zIndex: 2,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: showSearch ? "flex-start" : "center",
            width: showSearch ? animationWidth : 55,
            backgroundColor: "transparent",
            paddingHorizontal: showSearch ? 1 : 10,
            borderBottomWidth: showSearch ? 1 : 0,
            borderBottomColor: showSearch ? Colors.lightGray : "transparent",
          },
          inNavbar && styles.navbarWrapper,
        ]}
      >
        <TouchableOpacity
          onPress={() => {
            setShowSearch(true);
            setTimeout(() => inputRef.current?.focus(), 100);
          }}
        >
          <Ionicons
            name="search-outline"
            size={22}
            color={Colors.darkGray}
          />
        </TouchableOpacity>

        {showSearch && (
          <TextInput
            ref={inputRef}
            style={[
              styles.input,
              inNavbar && styles.navbarInput,
              { flex: 1, textAlign: I18nManager.isRTL ? "right" : "left" },
            ]}
            placeholder={showSearch ? "ابحث..." : ""}
            placeholderTextColor="#9CA3AF"
            value={searchQuery}
            onChangeText={setSearchQuery}
            onFocus={handleFocus}
            onBlur={handleBlur}
          />
        )}
      </Animated.View>

      {/* 🔥 RESULTS — height shrinks to stay above keyboard */}
      {isFocused && searchQuery.length > 0 && (
        <View
          style={[
            styles.resultsContainer,
            dropAbove && { top: undefined, bottom: 45 },
          ]}
        >
          {loading ? (
            <Text
              style={[
                styles.resultText,
                { textAlign: I18nManager.isRTL ? "right" : "left" },
              ]}
            >
              Loading...
            </Text>
          ) : results.length === 0 ? (
            <Text style={styles.resultText}>No results</Text>
          ) : (
            <FlatList
              data={results}
              keyExtractor={(item) => item.id.toString()}
              keyboardShouldPersistTaps="handled"
              renderItem={({ item }) => {
                const isProduct = item.resultType === "product";
                return (
                  <TouchableOpacity
                    style={styles.resultItem}
                    onPress={() => {
                      if (isProduct) {
                        router.push({
                          pathname: SCREENS_PATHS.APP.PRODUCT,
                          params: { id: item.id, type: item.type },
                        });
                      } else {
                        router.navigate({
                          pathname: SCREENS_PATHS.APP.FACTORY,
                          params: { id: item?.id, name: item?.business_name },
                        });
                      }
                      setSearchQuery("");
                      setResults([]);
                    }}
                  >
                    <Text
                      style={[
                        styles.resultTitle,
                        { textAlign: I18nManager.isRTL ? "right" : "left" },
                      ]}
                    >
                      {isProduct
                        ? `📦 ${item.name ?? "Unnamed Product"}`
                        : `🏪 ${item.name ?? "Unnamed Provider"}`}
                    </Text>
                  </TouchableOpacity>
                );
              }}
            />
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  navbarContainer: {
    alignItems: "center",
  },
  searchWrapper: {
    height: 38,
    width: 80,
    borderRadius: 50,
    paddingHorizontal: 5,
    shadowColor: "#bababaff",
    shadowOffset: { width: 3, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    marginBottom: 0,
    elevation: 2,
    flexDirection: "row",
    alignItems: "center",
    overflow: "visible",
  },
  navbarWrapper: {
    color: "#572626ff",
    borderColor: "#eee",
    borderBottomWidth: 0.2,
  },
  resultItem: {
    padding: 7,
    borderBottomWidth: 0.3,
    borderBottomColor: "#eee",
  },
  input: {
    flex: 1,
    width: "100%",
    margin: 5,
    padding: 3,
    height: "100%",
    fontSize: 14,
    color: "#374151",
  },
  navbarInput: {
    textAlign: I18nManager.isRTL ? "left" : "right",
  },
  labelContainer: {
    position: "absolute",
    alignSelf: "center",
  },
  labelText: {
    fontSize: 12,
    color: "#909090ff",
  },
  resultsContainer: {
    position: "absolute",
    top: 45,
    left: 0,
    width: "100%",
    backgroundColor: "#fff",
    borderRadius: 6,
    elevation: 10,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    zIndex: 999,
  },
  resultTitle: {
    fontSize: 14,
    color: "#53cb2fff",
  },
  resultText: {
    padding: 12,
    textAlign: I18nManager.isRTL ? "right" : "left",
    color: "#999",
  },
  resultRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  imagePlaceholder: {
    width: 90,
    height: 40,
    borderRadius: 8,
    backgroundColor: "#eee",
  },
  resultPrice: {
    fontSize: 12,
    color: "#2ec4b6",
    marginTop: 2,
  },
});

export default ExpandingSearch;
