import { BrandIcon, Text } from "@/comman";
import { useOrderStatuses, useOrders } from "@/hooks/Queries";
import { usePendingOrdersFallback } from "@/hooks/Queries/Provider/usePendingOrdersFallback";
import { useBackToProviderHome } from "@/hooks/useBackToProviderHome";
import Colors from "@/themes/colors";
import { SCREENS_PATHS } from "@/utils/screensPaths";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Animated,
  FlatList,
  I18nManager,
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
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
const NAVY = Colors.tabsHeaderBackground;

// ─── Status → colour mapping (Phase 4 spec) ─────────────────────────────────────
// pending/waiting → amber · processing → blue · shipped → purple
// delivered/completed → green · cancelled/rejected → red

const AMBER = "#F59E0B";
const BLUE = "#3B82F6";
const PURPLE = "#8B5CF6";
const GREEN = "#10B981";
const RED = "#EF4444";

const STATUS_COLOR: Record<string, string> = {
  pending: AMBER,
  pending_provider_wait_price: AMBER,
  pending_waiting_price: AMBER,
  pending_provider_wait_accept: AMBER,
  pending_waiting_accept: AMBER,
  processing: BLUE,
  outForDelivery: PURPLE,
  out_for_delivery: PURPLE,
  shipped: PURPLE,
  delivered: GREEN,
  completed: GREEN,
  cancelled: RED,
  rejected: RED,
};

const getStatusColor = (status?: string): string =>
  (status ? STATUS_COLOR[status] : undefined) ?? NAVY;

// ─── Relative Arabic time ───────────────────────────────────────────────────────
// If created_at is an ISO date, format it relatively; if the backend already
// returns a formatted string, show it as-is.

const relativeTime = (raw?: string): string => {
  if (!raw) return "";
  const d = new Date(raw);
  if (isNaN(d.getTime())) return raw;
  const min = Math.floor((Date.now() - d.getTime()) / 60000);
  if (min < 1) return "الآن";
  if (min < 60) return `منذ ${min} دقيقة`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `منذ ${hr} ساعة`;
  const days = Math.floor(hr / 24);
  if (days < 30) return `منذ ${days} يوم`;
  return raw;
};

const formatOrderNo = (order: any): string => {
  const no = order?.order_number ?? order?.number ?? `B-${order?.id}`;
  return String(no).startsWith("#") ? String(no) : `#${no}`;
};

// ─── Skeleton card ──────────────────────────────────────────────────────────────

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
      style={[styles.orderCard, { opacity, borderStartColor: Colors.gray }]}
    >
      <View style={styles.skelAvatar} />
      <View style={styles.cardContent}>
        <View style={styles.topRow}>
          <View style={[styles.skelLine, { width: 80 }]} />
          <View style={[styles.skelLine, { width: 50 }]} />
        </View>
        <View style={[styles.skelLine, { width: "55%", marginTop: 10 }]} />
        <View style={[styles.skelLine, { width: 100, marginTop: 12 }]} />
      </View>
    </Animated.View>
  );
};

// ─── Status tab ───────────────────────────────────────────────────────────────

type TabProps = {
  label: string;
  selected: boolean;
  count: number | null;
  onPress: () => void;
};

const StatusTab = ({ label, selected, count, onPress }: TabProps) => (
  <TouchableOpacity
    onPress={onPress}
    activeOpacity={0.75}
    style={[styles.tab, selected && styles.tabSelected]}
  >
    <Text style={[styles.tabText, selected && styles.tabTextSelected]}>
      {label}
    </Text>
    {selected && count !== null ? (
      <View style={styles.tabCount}>
        <Text style={styles.tabCountText}>{count}</Text>
      </View>
    ) : null}
  </TouchableOpacity>
);

// ─── Order card ───────────────────────────────────────────────────────────────

type OrderCardProps = { order: any; onPress: () => void };

const OrderCard = ({ order, onPress }: OrderCardProps) => {
  const color = getStatusColor(order?.status);
  const hasAvatar = !!order?.user?.avatar;

  return (
    <TouchableOpacity
      style={[styles.orderCard, { borderStartColor: color }]}
      onPress={onPress}
      activeOpacity={0.78}
    >
      {/* Avatar — at START (right in RTL) */}
      <View style={styles.avatarWrap}>
        {hasAvatar ? (
          <Image
            source={{ uri: order.user.avatar }}
            style={styles.avatar}
            resizeMode="cover"
          />
        ) : (
          <View style={[styles.avatar, styles.avatarFallback]}>
            <Ionicons
              name="person-outline"
              size={22}
              color={Colors.lightTextGray}
            />
          </View>
        )}
        <View style={[styles.statusDot, { backgroundColor: color }]} />
      </View>

      {/* Content beside the avatar */}
      <View style={styles.cardContent}>
        {/* Row 1: order number + relative time */}
        <View style={styles.topRow}>
          <Text style={styles.orderNumber}>{formatOrderNo(order)}</Text>
          <View style={styles.timeChip}>
            <Ionicons
              name="time-outline"
              size={11}
              color={Colors.lightTextGray}
            />
            <Text style={styles.orderTime}>
              {relativeTime(order?.created_at)}
            </Text>
          </View>
        </View>

        {/* Row 2: client name */}
        <Text style={styles.clientName} numberOfLines={1}>
          {order?.user?.name ?? "—"}
        </Text>

        {/* Row 3: status chip (colored bg, white text) + details link */}
        <View style={styles.bottomRow}>
          <View style={[styles.statusChip, { backgroundColor: color }]}>
            <Text style={styles.statusChipText}>{order?.status_label}</Text>
          </View>
          <View style={styles.detailsLink}>
            <Text style={styles.detailsLinkText}>عرض التفاصيل</Text>
            <Ionicons
              name={IS_RTL ? "chevron-back" : "chevron-forward"}
              size={14}
              color={Colors.secondary}
            />
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

// ─── Main screen ──────────────────────────────────────────────────────────────

const Orders = () => {
  const { data: orderStatuses } = useOrderStatuses();
  const [selectedStatus, setSelectedStatus] = useState<string | null>(null);
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const swipeGesture = useBackToProviderHome();

  const {
    data: orders,
    isPending,
    isError,
    refetch,
    isRefetching,
  } = useOrders(selectedStatus, true);

  useEffect(() => {
    if (orderStatuses) {
      setSelectedStatus(orderStatuses?.statuses_group?.[0] ?? null);
    }
  }, [orderStatuses]);

  const goToOrderDetails = (id: number) =>
    router.navigate({
      pathname: SCREENS_PATHS.PROVIDER.ORDERDETAILS,
      params: { id },
    });

  // The pending group 500s on the backend ("property 'id' on null" — corrupt
  // order relation in that group's serializer). Provider-only fallback: when
  // the shared query fails on THIS tab, fetch the unfiltered provider orders
  // list (which the backend serves fine) and filter pending client-side.
  // Other tabs are untouched and keep the normal retryable error UI.
  const isPendingTab = (selectedStatus ?? "").toLowerCase().includes("pending");
  const fallbackEnabled = isPendingTab && isError;
  const {
    data: fallbackOrders,
    isPending: isFallbackPending,
    isRefetching: isFallbackRefetching,
    refetch: refetchFallback,
  } = usePendingOrdersFallback(fallbackEnabled);

  // What the list actually renders: fallback data on a failed pending tab,
  // the shared query's data everywhere else. `null` = still loading.
  const displayOrders: any[] | null = fallbackEnabled
    ? isFallbackPending
      ? null
      : (fallbackOrders ?? [])
    : Array.isArray(orders)
      ? orders
      : null;
  const orderCount = displayOrders ? displayOrders.length : null;

  // ─── States ──────────────────────────────────────────────────────────────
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
      <Text style={styles.stateTitle}>تعذّر تحميل الطلبات</Text>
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

  const renderEmpty = () => (
    <View style={styles.center}>
      <View style={styles.stateIconCircle}>
        <Ionicons
          name="receipt-outline"
          size={48}
          color={Colors.lightTextGray}
        />
      </View>
      <Text style={styles.stateTitle}>لا توجد طلبات</Text>
      <Text style={styles.stateSub}>لا توجد طلبات في هذه الفئة حالياً</Text>
    </View>
  );

  return (
    <GestureDetector gesture={swipeGesture}>
      <SafeAreaView style={styles.root} edges={["top", "left", "right"]}>
        {/* Header: title (START/right) + count badge (END/left) */}
        <View style={styles.pageHeader}>
          <BrandIcon size={35} />
          <Text style={styles.pageTitle}>الطلبات</Text>
          {orderCount !== null && (
            <View style={styles.countBadge}>
              <Ionicons name="receipt" size={13} color={Colors.white} />
              <Text style={styles.countBadgeText}>{orderCount}</Text>
            </View>
          )}
        </View>

        {/* Status filter tabs */}
        <View style={styles.tabsBar}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.tabsScroll}
          >
            {orderStatuses?.statuses_group?.map((status: string, i: number) => (
              <StatusTab
                key={i}
                label={t(`orders.${status}`)}
                selected={selectedStatus === status}
                count={selectedStatus === status ? orderCount : null}
                onPress={() => setSelectedStatus(status)}
              />
            ))}
          </ScrollView>
        </View>

        {/* Content */}
        {isPending || (fallbackEnabled && isFallbackPending) ? (
          renderLoading()
        ) : isError && !isPendingTab ? (
          // Non-pending tabs keep the normal retryable error UI.
          renderError()
        ) : !displayOrders?.length ? (
          // Pending tab with a failed shared query lands here only after the
          // fallback also returned nothing → clean empty state, no error.
          renderEmpty()
        ) : (
          <FlatList
            data={displayOrders}
            keyExtractor={(item) => String(item.id)}
            renderItem={({ item }) => (
              <OrderCard
                order={item}
                onPress={() => goToOrderDetails(item.id)}
              />
            )}
            contentContainerStyle={[styles.list, { paddingBottom: 110 }]}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={isRefetching || isFallbackRefetching}
                onRefresh={() => {
                  refetch();
                  if (fallbackEnabled) refetchFallback();
                }}
                tintColor={Colors.secondary}
                colors={[Colors.secondary]}
              />
            }
          />
        )}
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

  // ─── Status tabs ──────────────────────────────────────────────────────────
  tabsBar: {
    backgroundColor: Colors.white,
    paddingVertical: 10,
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
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: Colors.surface,
  },
  tabSelected: {
    backgroundColor: NAVY,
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
    backgroundColor: "rgba(255,255,255,0.3)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 5,
  },
  tabCountText: {
    fontSize: 10,
    fontWeight: "700",
    color: Colors.white,
  },

  // ─── Order list ───────────────────────────────────────────────────────────
  list: {
    paddingHorizontal: 16,
    paddingTop: 14,
  },

  // ─── Order card ───────────────────────────────────────────────────────────
  orderCard: {
    flexDirection: "row",
    backgroundColor: Colors.white,
    borderRadius: 14,
    marginBottom: 12,
    paddingVertical: 14,
    paddingHorizontal: 14,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
    gap: 14,
    borderStartWidth: 4,
  },
  avatarWrap: {
    position: "relative",
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
  },
  avatarFallback: {
    backgroundColor: Colors.surface,
    justifyContent: "center",
    alignItems: "center",
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    position: "absolute",
    bottom: 1,
    end: 1,
    borderWidth: 2,
    borderColor: Colors.white,
  },
  cardContent: {
    flex: 1,
    gap: 6,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  orderNumber: {
    fontSize: 15,
    fontWeight: "800",
    color: Colors.darkGray,
  },
  timeChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: Colors.surface,
    borderRadius: 8,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  orderTime: {
    fontSize: 11,
    color: Colors.lightTextGray,
  },
  clientName: {
    fontSize: 13,
    color: Colors.textDarkGray,
    fontWeight: "600",
    textAlign: IS_RTL ? "right" : "left",
  },
  bottomRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  statusChip: {
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  statusChipText: {
    fontSize: 11,
    fontWeight: "700",
    color: Colors.white,
  },
  detailsLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  detailsLinkText: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.secondary,
  },

  // ─── States ───────────────────────────────────────────────────────────────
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

  // ─── Skeleton ─────────────────────────────────────────────────────────────
  skeletonList: {
    paddingHorizontal: 16,
    paddingTop: 14,
  },
  skelAvatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Colors.gray,
  },
  skelLine: {
    height: 13,
    borderRadius: 6,
    backgroundColor: Colors.gray,
  },
});

export default Orders;
