import { BrandIcon, Text } from "@/comman";
import { showToast } from "@/features/toaster";
import {
  useProviderProducts,
  useToggleAvailability,
  useUpdateStock,
} from "@/hooks/Queries/Provider/useProviderProducts";
import { useAppDispatch } from "@/hooks/reduxHooks";
import { useBackToProviderHome } from "@/hooks/useBackToProviderHome";
import Colors from "@/themes/colors";
import { SCREENS_PATHS } from "@/utils/screensPaths";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  FlatList,
  I18nManager,
  Image,
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Switch,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

// ─── RTL: flexDirection:'row' and alignItems:'flex-start' are auto-mirrored by
// the layout engine. IS_RTL is used ONLY for textAlign and directional icons.
const IS_RTL = I18nManager.isRTL;
const { width: W } = Dimensions.get("window");
const NAVY = Colors.tabsHeaderBackground;
const GREEN = "#10B981";
const AMBER = "#F59E0B";

// ─── Filter chips ──────────────────────────────────────────────────────────────

type FilterKey = "all" | "available" | "unavailable" | "lowStock";

const FILTER_TABS: { key: FilterKey; label: string }[] = [
  { key: "all", label: "الكل" },
  { key: "available", label: "متاح" },
  { key: "unavailable", label: "موقوف" },
  { key: "lowStock", label: "نفاذ المخزون" },
];

// The backend occasionally ships an i18n key with no matching translation
// string — Laravel's __() then returns the raw dotted key (e.g.
// "provider.products.marked_available") instead of Arabic text. Guard the
// toast against ever showing that raw key to a user.
const isUntranslatedKey = (s?: string) =>
  !!s && /^[a-z0-9_]+(\.[a-z0-9_]+)+$/i.test(s);

const safeMessage = (message: string | undefined, fallback: string) =>
  message && !isUntranslatedKey(message) ? message : fallback;

// Stock thresholds (shared by the bar + the lowStock filter)
const stockTier = (stock: number) => {
  if (stock === 0)
    return { color: Colors.error, label: "نفذ المخزون", low: true };
  if (stock <= 50) return { color: AMBER, label: `${stock} وحدة`, low: true };
  return { color: GREEN, label: `${stock} وحدة`, low: false };
};

// ─── Shimmer skeleton ─────────────────────────────────────────────────────────

const SkeletonCard = () => {
  const opacity = useRef(new Animated.Value(0.4)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 700,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.4,
          duration: 700,
          useNativeDriver: true,
        }),
      ]),
    ).start();
  }, [opacity]);

  return (
    <Animated.View
      style={[styles.productCard, { opacity, borderStartColor: Colors.gray }]}
    >
      <View style={styles.cardTop}>
        <View style={[styles.productImage, styles.skeletonBlock]} />
        <View style={styles.cardDetails}>
          <View style={[styles.skelLine, { width: "75%", marginBottom: 8 }]} />
          <View style={[styles.skelLine, { width: "45%", marginBottom: 8 }]} />
          <View style={[styles.skelLine, { width: "30%" }]} />
        </View>
      </View>
      <View
        style={[
          styles.skelLine,
          { width: "100%", height: 1, marginVertical: 10 },
        ]}
      />
      <View style={styles.skelStockRow}>
        <View style={[styles.skelLine, { width: "20%", height: 10 }]} />
        <View style={[styles.skelLine, { flex: 1, height: 8 }]} />
      </View>
    </Animated.View>
  );
};

// ─── Animated stock bar ────────────────────────────────────────────────────────

const StockBar = ({ stock }: { stock: number }) => {
  const anim = useRef(new Animated.Value(0)).current;
  const tier = stockTier(stock);
  const pct = Math.min(Math.max(stock, 0) / 100, 1);

  useEffect(() => {
    Animated.timing(anim, {
      toValue: pct,
      duration: 600,
      useNativeDriver: false, // width is a layout prop
    }).start();
  }, [anim, pct]);

  const widthInterpolated = anim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0%", "100%"],
  });

  return (
    <View style={styles.stockSection}>
      <View style={styles.stockHeader}>
        <Text style={styles.stockSectionLabel}>المخزون</Text>
        <View
          style={[styles.stockChip, { backgroundColor: `${tier.color}1A` }]}
        >
          {tier.low ? (
            <Ionicons
              name={stock === 0 ? "alert-circle" : "warning-outline"}
              size={12}
              color={tier.color}
            />
          ) : null}
          <Text style={[styles.stockChipText, { color: tier.color }]}>
            {tier.label}
          </Text>
        </View>
      </View>
      <View style={styles.stockBarBg}>
        <Animated.View
          style={[
            styles.stockBarFill,
            { width: widthInterpolated, backgroundColor: tier.color },
          ]}
        />
      </View>
    </View>
  );
};

// ─── Main screen ─────────────────────────────────────────────────────────────

const ProviderProducts = () => {
  const dispatch = useAppDispatch();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const swipeGesture = useBackToProviderHome();

  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<FilterKey>("all");
  const [editTarget, setEditTarget] = useState<{
    id: number;
    current: number;
  } | null>(null);
  const [newQty, setNewQty] = useState("");

  const {
    data: productsData,
    isPending,
    isError,
    refetch,
    isRefetching,
  } = useProviderProducts();

  const { mutate: toggleAvailability } = useToggleAvailability();
  const { mutate: updateStock, isPending: isUpdatingStock } = useUpdateStock();

  const allProducts: any[] = useMemo(
    () =>
      productsData?.data ?? (Array.isArray(productsData) ? productsData : []),
    [productsData],
  );

  const searchResult = useMemo(
    () =>
      searchQuery.trim()
        ? allProducts.filter((p: any) =>
            p.name?.toLowerCase().includes(searchQuery.toLowerCase()),
          )
        : allProducts,
    [allProducts, searchQuery],
  );

  const filtered = useMemo(() => {
    switch (activeFilter) {
      case "available":
        return searchResult.filter((p) => p.is_available === true);
      case "unavailable":
        return searchResult.filter((p) => p.is_available !== true);
      case "lowStock":
        return searchResult.filter((p) => (p.stock_quantity ?? 0) <= 50);
      default:
        return searchResult;
    }
  }, [searchResult, activeFilter]);

  const filterCounts = useMemo(
    () => ({
      all: searchResult.length,
      available: searchResult.filter((p) => p.is_available === true).length,
      unavailable: searchResult.filter((p) => p.is_available !== true).length,
      lowStock: searchResult.filter((p) => (p.stock_quantity ?? 0) <= 50)
        .length,
    }),
    [searchResult],
  );

  const openEditModal = (id: number, current: number) => {
    setEditTarget({ id, current });
    setNewQty(String(current));
  };

  const handleUpdateStock = () => {
    if (!editTarget) return;
    const qty = parseInt(newQty, 10);
    if (isNaN(qty) || qty < 0) return;
    updateStock(
      { id: editTarget.id, stock_quantity: qty },
      {
        onSuccess: (res: any) => {
          dispatch(showToast(safeMessage(res?.message, "تم تحديث الكمية")));
          setEditTarget(null);
        },
      },
    );
  };

  const handleToggle = (id: number) => {
    toggleAvailability(id, {
      onSuccess: (res: any) => {
        dispatch(showToast(safeMessage(res?.message, "تم تحديث الحالة")));
      },
    });
  };

  // ─── Product card ──────────────────────────────────────────────────────────

  const renderProduct = ({ item }: { item: any }) => {
    const stock: number = item.stock_quantity ?? 0;
    const available: boolean = item.is_available ?? false;
    const hasPrice = item.price && Number(item.price) > 0;
    const borderColor = available ? GREEN : Colors.lightTextGray;

    return (
      <View style={[styles.productCard, { borderStartColor: borderColor }]}>
        {/* Edit-product button (top-left) — opens the full product editor */}
        <TouchableOpacity
          style={styles.editIconBtn}
          activeOpacity={0.75}
          onPress={() =>
            router.push({
              pathname: SCREENS_PATHS.PROVIDER.EDIT_PRODUCT as any,
              params: { id: item.id },
            })
          }
        >
          <Ionicons
            name="create-outline"
            size={18}
            color={Colors.tabsHeaderBackground}
          />
        </TouchableOpacity>

        {/* Top row: image (START/right) + details */}
        <View style={styles.cardTop}>
          <View style={styles.imageWrap}>
            {item.image ? (
              <Image
                source={{ uri: item.image }}
                style={styles.productImage}
                resizeMode="cover"
              />
            ) : (
              <View style={[styles.productImage, styles.imageFallback]}>
                <Ionicons
                  name="image-outline"
                  size={26}
                  color={Colors.lightTextGray}
                />
              </View>
            )}
            <View style={[styles.availDot, { backgroundColor: borderColor }]} />
          </View>

          <View style={styles.cardDetails}>
            <Text style={styles.productName} numberOfLines={2}>
              {item.name}
            </Text>

            {item.sku ? (
              <Text style={styles.skuText}>كود: {item.sku}</Text>
            ) : null}

            <View style={styles.chipRow}>
              {item.category?.name ? (
                <View style={styles.categoryChip}>
                  <Text style={styles.categoryChipText}>
                    {item.category.name}
                  </Text>
                </View>
              ) : null}
              {item.dimensions?.label ? (
                <View style={styles.dimChip}>
                  <Text style={styles.dimChipText}>
                    {item.dimensions.label}
                    {item.dimensions.unit ?? ""}
                  </Text>
                </View>
              ) : null}
            </View>

            {hasPrice ? (
              <Text style={styles.priceText}>السعر: {item.price} ر.س</Text>
            ) : (
              <Text style={styles.noPriceText}>السعر غير محدد</Text>
            )}
          </View>
        </View>

        {item.description ? (
          <Text style={styles.descText} numberOfLines={2}>
            {item.description}
          </Text>
        ) : null}

        {/* Animated stock bar */}
        <StockBar stock={stock} />

        {/* Bottom row: edit (START/right) + toggle (END/left) */}
        <View style={styles.cardBottom}>
          <TouchableOpacity
            style={styles.editBtn}
            onPress={() => openEditModal(item.id, stock)}
            activeOpacity={0.75}
          >
            <Ionicons name="create-outline" size={13} color={NAVY} />
            <Text style={styles.editBtnText}>تعديل الكمية</Text>
          </TouchableOpacity>

          <View style={styles.toggleRow}>
            <Text
              style={[
                styles.toggleLabel,
                { color: available ? GREEN : Colors.lightTextGray },
              ]}
            >
              {available ? "إظهار" : "إخفاء"}
            </Text>
            <Switch
              value={available}
              onValueChange={() => handleToggle(item.id)}
              trackColor={{ false: Colors.gray, true: "#BBF7D0" }}
              thumbColor={available ? GREEN : Colors.lightTextGray}
              ios_backgroundColor={Colors.gray}
            />
          </View>
        </View>
      </View>
    );
  };

  // ─── States ────────────────────────────────────────────────────────────────

  const renderLoading = () => (
    <View style={styles.skeletonList}>
      <SkeletonCard />
      <SkeletonCard />
      <SkeletonCard />
    </View>
  );

  const renderError = () => (
    <View style={styles.center}>
      <View style={styles.stateIconCircle}>
        <Ionicons
          name="cloud-offline-outline"
          size={44}
          color={Colors.lightTextGray}
        />
      </View>
      <Text style={styles.stateTitle}>تعذّر تحميل المنتجات</Text>
      <Text style={styles.stateSub}>تحقق من اتصالك وأعد المحاولة</Text>
      <TouchableOpacity
        style={styles.retryBtn}
        onPress={() => refetch()}
        activeOpacity={0.8}
      >
        <Ionicons name="refresh-outline" size={15} color={Colors.white} />
        <Text style={styles.retryText}>إعادة المحاولة</Text>
      </TouchableOpacity>
    </View>
  );

  const renderEmpty = () => {
    const isSearchEmpty = !!searchQuery.trim();
    const isFilterEmpty = activeFilter !== "all";
    return (
      <View style={styles.center}>
        <View style={styles.stateIconCircle}>
          <Ionicons
            name={isSearchEmpty ? "search-outline" : "cube-outline"}
            size={48}
            color={Colors.lightTextGray}
          />
        </View>
        <Text style={styles.stateTitle}>
          {isSearchEmpty
            ? "لا توجد نتائج"
            : isFilterEmpty
              ? "لا يوجد منتجات في هذه الفئة"
              : "لا توجد منتجات بعد"}
        </Text>
        <Text style={styles.stateSub}>
          {isSearchEmpty
            ? "جرّب كلمة بحث مختلفة"
            : isFilterEmpty
              ? "جرّب تغيير الفلتر"
              : "ستظهر منتجاتك هنا بمجرد إضافتها"}
        </Text>
        {isSearchEmpty ? (
          <TouchableOpacity
            style={styles.retryBtn}
            onPress={() => setSearchQuery("")}
            activeOpacity={0.8}
          >
            <Text style={styles.retryText}>مسح البحث</Text>
          </TouchableOpacity>
        ) : isFilterEmpty ? (
          <TouchableOpacity
            style={styles.retryBtn}
            onPress={() => setActiveFilter("all")}
            activeOpacity={0.8}
          >
            <Text style={styles.retryText}>عرض الكل</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    );
  };

  // ─── Render ────────────────────────────────────────────────────────────────

  return (
    <GestureDetector gesture={swipeGesture}>
      <SafeAreaView style={styles.root} edges={["top", "left", "right"]}>
        {/* Header: title (START/right) + total count badge (END/left) */}
        <View style={styles.pageHeader}>
          <BrandIcon size={35} />
          <Text style={styles.pageTitle}>منتجاتي</Text>
          {!isPending && (
            <View style={styles.countBadge}>
              <Ionicons name="cube" size={13} color={Colors.white} />
              <Text style={styles.countBadgeText}>{allProducts.length}</Text>
            </View>
          )}
        </View>

        {/* Search bar (icon at START/right) */}
        <View style={styles.searchWrap}>
          <Ionicons
            name="search-outline"
            size={18}
            color={Colors.lightTextGray}
          />
          <TextInput
            style={styles.searchInput}
            placeholder="ابحث عن منتج..."
            placeholderTextColor={Colors.lightTextGray}
            value={searchQuery}
            onChangeText={setSearchQuery}
            textAlign={IS_RTL ? "right" : "left"}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity
              onPress={() => setSearchQuery("")}
              activeOpacity={0.7}
            >
              <Ionicons
                name="close-circle"
                size={18}
                color={Colors.lightTextGray}
              />
            </TouchableOpacity>
          )}
        </View>

        {/* Filter chips (first chip at reading start) */}
        <View style={styles.tabsBar}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.tabsScroll}
          >
            {FILTER_TABS.map(({ key, label }) => {
              const count = filterCounts[key];
              const selected = activeFilter === key;
              return (
                <TouchableOpacity
                  key={key}
                  onPress={() => setActiveFilter(key)}
                  activeOpacity={0.75}
                  style={[styles.tab, selected && styles.tabSelected]}
                >
                  <Text
                    style={[styles.tabText, selected && styles.tabTextSelected]}
                  >
                    {label}
                  </Text>
                  {!isPending && (
                    <View
                      style={[
                        styles.tabCount,
                        selected && styles.tabCountSelected,
                      ]}
                    >
                      <Text
                        style={[
                          styles.tabCountText,
                          selected && styles.tabCountTextSelected,
                        ]}
                      >
                        {count}
                      </Text>
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Content */}
        {isPending ? (
          renderLoading()
        ) : isError ? (
          renderError()
        ) : filtered.length === 0 ? (
          renderEmpty()
        ) : (
          <FlatList
            data={filtered}
            keyExtractor={(item) => String(item.id)}
            renderItem={renderProduct}
            contentContainerStyle={[
              styles.list,
              { paddingBottom: insets.bottom + 90 },
            ]}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            ListHeaderComponent={
              <View style={styles.listHeader}>
                <Text style={styles.listHeaderText}>
                  {filtered.length} {filtered.length === 1 ? "منتج" : "منتجات"}
                  {searchQuery || activeFilter !== "all"
                    ? ` من أصل ${allProducts.length}`
                    : ""}
                </Text>
              </View>
            }
            refreshControl={
              <RefreshControl
                refreshing={isRefetching}
                onRefresh={refetch}
                tintColor={Colors.secondary}
                colors={[Colors.secondary]}
              />
            }
          />
        )}

        {/* Edit quantity modal */}
        <Modal
          visible={!!editTarget}
          transparent
          animationType="fade"
          onRequestClose={() => setEditTarget(null)}
        >
          <TouchableOpacity
            style={styles.modalOverlay}
            activeOpacity={1}
            onPress={() => setEditTarget(null)}
          >
            <TouchableOpacity activeOpacity={1} style={styles.modalCard}>
              <View style={styles.modalIconWrap}>
                <Ionicons
                  name="layers-outline"
                  size={30}
                  color={Colors.secondary}
                />
              </View>

              <Text style={styles.modalTitle}>تعديل كمية المخزون</Text>
              <Text style={styles.modalCurrent}>
                الكمية الحالية:{" "}
                <Text
                  style={[
                    styles.modalCurrent,
                    { color: NAVY, fontWeight: "700" },
                  ]}
                >
                  {editTarget?.current ?? 0} وحدة
                </Text>
              </Text>

              <TextInput
                value={newQty}
                onChangeText={setNewQty}
                keyboardType="numeric"
                style={styles.modalInput}
                textAlign="center"
                autoFocus
                placeholder="0"
                placeholderTextColor={Colors.lightTextGray}
              />

              {/* JSX: [confirm, cancel] with 'row' → confirm (primary) at START/right */}
              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={styles.modalConfirmBtn}
                  onPress={handleUpdateStock}
                  disabled={isUpdatingStock}
                  activeOpacity={0.8}
                >
                  {isUpdatingStock ? (
                    <ActivityIndicator size="small" color={Colors.white} />
                  ) : (
                    <Text style={styles.modalConfirmText}>تأكيد</Text>
                  )}
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.modalCancelBtn}
                  onPress={() => setEditTarget(null)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.modalCancelText}>إلغاء</Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          </TouchableOpacity>
        </Modal>

        {/* Create-product FAB (bottom-right) */}
        <TouchableOpacity
          style={styles.createFab}
          activeOpacity={0.85}
          onPress={() =>
            router.navigate(SCREENS_PATHS.PROVIDER.CREATE_PRODUCT as any)
          }
        >
          <Ionicons name="add-outline" size={22} color={Colors.white} />
        </TouchableOpacity>
      </SafeAreaView>
    </GestureDetector>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.screenBG,
  },

  // ─── Header ────────────────────────────────────────────────────────────────
  pageHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: Colors.white,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  pageTitle: {
    fontSize: 19,
    fontWeight: "800",
    color: Colors.darkGray,
    textAlign: IS_RTL ? "right" : "left",
  },
  countBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    minWidth: 40,
    height: 30,
    borderRadius: 15,
    backgroundColor: NAVY,
    justifyContent: "center",
    paddingHorizontal: 12,
  },
  countBadgeText: {
    fontSize: 13,
    fontWeight: "700",
    color: Colors.white,
  },

  // ─── Search ──────────────────────────────────────────────────────────────────
  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.white,
    marginHorizontal: 16,
    marginTop: 14,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 11,
    gap: 8,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: Colors.darkGray,
  },

  // ─── Filter chips ────────────────────────────────────────────────────────────
  tabsBar: {
    backgroundColor: Colors.white,
    paddingVertical: 10,
    marginTop: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.gray,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  tabsScroll: {
    paddingHorizontal: 16,
    gap: 8,
    flexDirection: "row",
  },
  tab: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.gray,
  },
  tabSelected: {
    backgroundColor: Colors.secondary,
    borderColor: Colors.secondary,
  },
  tabText: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.darkGray,
  },
  tabTextSelected: {
    color: Colors.white,
  },
  tabCount: {
    minWidth: 20,
    height: 18,
    borderRadius: 9,
    backgroundColor: Colors.gray,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 5,
  },
  tabCountSelected: {
    backgroundColor: "rgba(255,255,255,0.3)",
  },
  tabCountText: {
    fontSize: 10,
    fontWeight: "700",
    color: Colors.lightTextGray,
  },
  tabCountTextSelected: {
    color: Colors.white,
  },

  // ─── List meta ────────────────────────────────────────────────────────────────
  listHeader: {
    paddingHorizontal: 4,
    paddingBottom: 6,
    paddingTop: 2,
    alignItems: "flex-start",
  },
  listHeaderText: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.lightTextGray,
    textAlign: IS_RTL ? "right" : "left",
  },
  list: {
    paddingHorizontal: 16,
    paddingTop: 12,
  },

  // ─── Product card ─────────────────────────────────────────────────────────────
  productCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    marginBottom: 14,
    padding: 14,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
    borderStartWidth: 4,
    overflow: "hidden",
  },
  cardTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    marginBottom: 12,
  },
  imageWrap: {
    position: "relative",
  },
  productImage: {
    width: 80,
    height: 80,
    borderRadius: 12,
  },
  imageFallback: {
    backgroundColor: Colors.surface,
    justifyContent: "center",
    alignItems: "center",
  },
  availDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    position: "absolute",
    bottom: 2,
    end: 2,
    borderWidth: 2,
    borderColor: Colors.white,
  },
  cardDetails: {
    flex: 1,
    alignItems: "flex-start",
    gap: 5,
  },
  productName: {
    fontSize: 15,
    fontWeight: "700",
    color: Colors.darkGray,
    textAlign: IS_RTL ? "right" : "left",
    lineHeight: 21,
  },
  skuText: {
    fontSize: 11,
    color: Colors.lightTextGray,
    textAlign: IS_RTL ? "right" : "left",
    fontWeight: "500",
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 5,
    alignItems: "flex-start",
  },
  categoryChip: {
    backgroundColor: Colors.lightBlueGray,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  categoryChipText: {
    fontSize: 11,
    color: Colors.textDarkGray,
    fontWeight: "500",
  },
  dimChip: {
    backgroundColor: Colors.surface,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  dimChipText: {
    fontSize: 11,
    color: Colors.lightTextGray,
    fontWeight: "500",
  },
  priceText: {
    fontSize: 14,
    fontWeight: "700",
    color: Colors.secondary,
    textAlign: IS_RTL ? "right" : "left",
    marginTop: 2,
  },
  noPriceText: {
    fontSize: 12,
    color: Colors.lightTextGray,
    textAlign: IS_RTL ? "right" : "left",
    fontStyle: "italic",
    marginTop: 2,
  },
  descText: {
    fontSize: 12,
    color: Colors.textDarkGray,
    textAlign: IS_RTL ? "right" : "left",
    lineHeight: 17,
    marginBottom: 12,
  },

  // ─── Stock bar ─────────────────────────────────────────────────────────────
  stockSection: {
    marginBottom: 12,
    gap: 6,
  },
  stockHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  stockSectionLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: Colors.lightTextGray,
    textAlign: IS_RTL ? "right" : "left",
  },
  stockChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  stockChipText: {
    fontSize: 11,
    fontWeight: "700",
  },
  stockBarBg: {
    height: 8,
    backgroundColor: Colors.gray,
    borderRadius: 4,
    overflow: "hidden",
  },
  stockBarFill: {
    height: "100%",
    borderRadius: 4,
  },

  // ─── Card bottom ─────────────────────────────────────────────────────────────
  cardBottom: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.gray,
    paddingTop: 10,
  },
  editBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderWidth: 1,
    borderColor: NAVY,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  editBtnText: {
    fontSize: 11,
    color: NAVY,
    fontWeight: "600",
  },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  toggleLabel: {
    fontSize: 12,
    fontWeight: "600",
  },

  // ─── States ───────────────────────────────────────────────────────────────────
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 32,
  },
  stateIconCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: Colors.surface,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 4,
  },
  stateTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: Colors.darkGray,
    textAlign: "center",
  },
  stateSub: {
    fontSize: 13,
    color: Colors.lightTextGray,
    textAlign: "center",
    lineHeight: 20,
  },
  retryBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Colors.secondary,
    borderRadius: 24,
    paddingHorizontal: 20,
    paddingVertical: 10,
    marginTop: 6,
  },
  retryText: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: "600",
  },

  // ─── Skeleton ─────────────────────────────────────────────────────────────────
  skeletonList: {
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  skeletonBlock: {
    backgroundColor: Colors.gray,
  },
  skelLine: {
    height: 13,
    borderRadius: 7,
    backgroundColor: Colors.gray,
    alignSelf: "flex-start",
  },
  skelStockRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  // ─── Modal ────────────────────────────────────────────────────────────────────
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalCard: {
    width: W * 0.85,
    backgroundColor: Colors.white,
    borderRadius: 20,
    padding: 24,
    alignItems: "center",
  },
  modalIconWrap: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.warmPastel,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.darkGray,
    textAlign: "center",
    marginBottom: 4,
  },
  modalCurrent: {
    fontSize: 13,
    color: Colors.lightTextGray,
    textAlign: "center",
    marginBottom: 18,
  },
  modalInput: {
    width: "100%",
    borderWidth: 1.5,
    borderColor: Colors.secondary,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 28,
    color: Colors.darkGray,
    marginBottom: 20,
    fontWeight: "800",
    textAlign: "center",
    backgroundColor: Colors.surface,
  },
  modalButtons: {
    flexDirection: "row",
    gap: 10,
    width: "100%",
  },
  modalConfirmBtn: {
    flex: 1,
    backgroundColor: Colors.secondary,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
  },
  modalConfirmText: {
    color: Colors.white,
    fontSize: 15,
    fontWeight: "700",
  },
  modalCancelBtn: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.gray,
  },
  modalCancelText: {
    color: Colors.darkGray,
    fontSize: 15,
    fontWeight: "600",
  },

  // ─── Edit-product icon (on each card) ──────────────────────────────────────────
  editIconBtn: {
    position: "absolute",
    top: 8,
    left: 8,
    zIndex: 5,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.white,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },

  // ─── Create-product FAB ────────────────────────────────────────────────────────
  createFab: {
    position: "absolute",
    bottom: 110,
    right: 16,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.secondary,
    alignItems: "center",
    justifyContent: "center",
    elevation: 8,
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
});

export default ProviderProducts;
