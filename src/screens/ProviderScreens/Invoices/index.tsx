import { Text } from "@/comman";
import { useProviderInvoices } from "@/hooks/Queries/Provider/useProviderInvoices";
import { useBackToProviderHome } from "@/hooks/useBackToProviderHome";
import Colors from "@/themes/colors";
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useRef } from "react";
import {
  Alert,
  Animated,
  FlatList,
  I18nManager,
  Linking,
  RefreshControl,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import { SafeAreaView } from "react-native-safe-area-context";

const IS_RTL = I18nManager.isRTL;
const NAVY = Colors.tabsHeaderBackground;
const GREEN = "#10B981";

const formatOrderNo = (order: any): string => {
  const no = order?.order_number ?? order?.id;
  return String(no).startsWith("#") ? String(no) : `#${no}`;
};

const formatDate = (raw?: string): string => {
  if (!raw) return "";
  const d = new Date(raw);
  return isNaN(d.getTime()) ? raw : d.toLocaleDateString();
};

// ─── Skeleton card ──────────────────────────────────────────────────────────

const SkeletonCard = () => {
  const opacity = useRef(new Animated.Value(0.4)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.4, duration: 700, useNativeDriver: true }),
      ]),
    ).start();
  }, [opacity]);

  return (
    <Animated.View style={[styles.card, { opacity, borderStartColor: Colors.gray }]}>
      <View style={styles.topRow}>
        <View style={[styles.skelLine, { width: 90 }]} />
        <View style={[styles.skelLine, { width: 60 }]} />
      </View>
      <View style={[styles.skelLine, { width: "55%", marginTop: 10 }]} />
      <View style={[styles.skelLine, { width: 120, height: 32, borderRadius: 8, marginTop: 14 }]} />
    </Animated.View>
  );
};

// ─── Invoice card ───────────────────────────────────────────────────────────

const InvoiceCard = ({ order, onOpen }: { order: any; onOpen: () => void }) => (
  <View style={[styles.card, { borderStartColor: GREEN }]}>
    <View style={styles.topRow}>
      <Text style={styles.orderNumber}>{formatOrderNo(order)}</Text>
      <View style={styles.dateChip}>
        <Ionicons name="calendar-outline" size={11} color={Colors.lightTextGray} />
        <Text style={styles.dateText}>{formatDate(order?.delivered_at)}</Text>
      </View>
    </View>

    <Text style={styles.clientName} numberOfLines={1}>
      {order?.user?.name ?? "—"}
    </Text>

    <View style={styles.bottomRow}>
      <Text style={styles.totalText}>
        {order?.pricing?.total} {order?.pricing?.currency}
      </Text>
      <TouchableOpacity style={styles.invoiceBtn} onPress={onOpen} activeOpacity={0.8}>
        <Ionicons name="document-text-outline" size={14} color={Colors.white} />
        <Text style={styles.invoiceBtnText}>عرض الفاتورة</Text>
      </TouchableOpacity>
    </View>
  </View>
);

// ─── Main screen ──────────────────────────────────────────────────────────────

const ProviderInvoices = () => {
  const swipeGesture = useBackToProviderHome();
  const { data: invoices, isPending, isError, refetch, isRefetching } = useProviderInvoices();

  const openInvoice = async (url?: string) => {
    if (!url) return;
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert("تعذّر فتح الفاتورة");
    }
  };

  const renderLoading = () => (
    <View style={styles.list}>
      <SkeletonCard />
      <SkeletonCard />
      <SkeletonCard />
    </View>
  );

  const renderError = () => (
    <View style={styles.center}>
      <View style={styles.stateIconCircle}>
        <Ionicons name="cloud-offline-outline" size={44} color={Colors.lightTextGray} />
      </View>
      <Text style={styles.stateTitle}>تعذّر تحميل الفواتير</Text>
      <Text style={styles.stateSub}>تحقق من اتصالك وأعد المحاولة</Text>
      <TouchableOpacity style={styles.retryBtn} onPress={() => refetch()} activeOpacity={0.8}>
        <Ionicons name="refresh-outline" size={15} color={Colors.white} />
        <Text style={styles.retryText}>إعادة المحاولة</Text>
      </TouchableOpacity>
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.center}>
      <View style={styles.stateIconCircle}>
        <Ionicons name="document-text-outline" size={48} color={Colors.lightTextGray} />
      </View>
      <Text style={styles.stateTitle}>لا توجد فواتير بعد</Text>
      <Text style={styles.stateSub}>ستظهر هنا فواتير الطلبات المكتملة</Text>
    </View>
  );

  return (
    <GestureDetector gesture={swipeGesture}>
      <SafeAreaView style={styles.root} edges={["top", "left", "right"]}>
        <View style={styles.pageHeader}>
          <Text style={styles.pageTitle}>الفواتير</Text>
          {!isPending && invoices?.length ? (
            <View style={styles.countBadge}>
              <Ionicons name="document-text" size={13} color={Colors.white} />
              <Text style={styles.countBadgeText}>{invoices.length}</Text>
            </View>
          ) : null}
        </View>

        {isPending ? (
          renderLoading()
        ) : isError ? (
          renderError()
        ) : !invoices?.length ? (
          renderEmpty()
        ) : (
          <FlatList
            data={invoices}
            keyExtractor={(item) => String(item.id)}
            renderItem={({ item }) => (
              <InvoiceCard order={item} onOpen={() => openInvoice(item?.invoice?.url)} />
            )}
            contentContainerStyle={[styles.list, { paddingBottom: 110 }]}
            showsVerticalScrollIndicator={false}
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
  pageHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: Colors.white,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.gray,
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

  list: {
    paddingHorizontal: 16,
    paddingTop: 14,
  },

  card: {
    backgroundColor: Colors.white,
    borderRadius: 14,
    marginBottom: 12,
    paddingVertical: 14,
    paddingHorizontal: 14,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
    borderStartWidth: 4,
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
  dateChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: Colors.surface,
    borderRadius: 8,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  dateText: {
    fontSize: 11,
    color: Colors.lightTextGray,
  },
  clientName: {
    fontSize: 13,
    color: Colors.textDarkGray,
    fontWeight: "600",
    textAlign: IS_RTL ? "right" : "left",
    marginTop: 6,
  },
  bottomRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 12,
  },
  totalText: {
    fontSize: 14,
    fontWeight: "700",
    color: Colors.secondary,
  },
  invoiceBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: NAVY,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  invoiceBtnText: {
    fontSize: 12,
    fontWeight: "700",
    color: Colors.white,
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
  skelLine: {
    height: 13,
    borderRadius: 6,
    backgroundColor: Colors.gray,
  },
});

export default ProviderInvoices;
