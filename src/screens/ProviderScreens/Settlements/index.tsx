import { BrandIcon, Text } from "@/comman";
import { useProviderSettlements } from "@/hooks/Queries/Provider/useProviderSettlements";
import { useBackToProviderHome } from "@/hooks/useBackToProviderHome";
import Colors from "@/themes/colors";
import { formatMoney } from "@/utils/formatMoney";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const NAVY = Colors.tabsHeaderBackground;

const STATUS_TABS: { key: "pending" | "accepted"; label: string }[] = [
  { key: "pending", label: "قيد الانتظار" },
  { key: "accepted", label: "مُعالجة" },
];

const STATUS_BADGE: Record<
  string,
  { label: string; bg: string; color: string }
> = {
  pending: {
    label: "قيد الانتظار",
    bg: Colors.statusBackground,
    color: Colors.textDarkGray,
  },
  processing: {
    label: "قيد المعالجة",
    bg: Colors.lightBlue,
    color: Colors.tabsHeaderBackground,
  },
  paid: { label: "مدفوعة", bg: Colors.successLight, color: Colors.blue },
  failed: { label: "فاشلة", bg: Colors.lightRed, color: Colors.error },
  cancelled: {
    label: "ملغية",
    bg: Colors.statusBackground,
    color: Colors.textDarkGray,
  },
};

const num = (v: any) => Number(v ?? 0) || 0;

// ─── Summary card ────────────────────────────────────────────────────────────

type Summary = { count: number; commission: number; tax: number; net: number };

const SummaryCard = ({ summary }: { summary: Summary }) => (
  <View style={styles.summaryCard}>
    <View style={styles.summaryRow}>
      <SummaryItem label="الطلبات" value={String(summary.count)} />
      <SummaryItem label="العمولة" value={formatMoney(summary.commission)} />
    </View>
    <View style={styles.summaryDivider} />
    <View style={styles.summaryRow}>
      <SummaryItem label="الضريبة" value={formatMoney(summary.tax)} />
      <SummaryItem
        label="الصافي"
        value={formatMoney(summary.net)}
        valueColor={Colors.secondary}
      />
    </View>
  </View>
);

const SummaryItem = ({
  label,
  value,
  valueColor,
}: {
  label: string;
  value: string;
  valueColor?: string;
}) => (
  <View style={styles.summaryItem}>
    <Text style={styles.summaryLabel}>{label}</Text>
    <Text
      style={[styles.summaryValue, valueColor ? { color: valueColor } : null]}
    >
      {value}
    </Text>
  </View>
);

// ─── Settlement card ─────────────────────────────────────────────────────────

const SettlementCard = ({ item }: { item: any }) => {
  const statusKey = (item?.status ?? "").toLowerCase();
  const badge = STATUS_BADGE[statusKey] ?? STATUS_BADGE.pending;
  const settlementNo =
    item?.settlement_number ??
    `#SETTLE-${String(item?.id ?? "").padStart(5, "0")}`;
  const date = item?.created_at ?? item?.date ?? "";

  return (
    <View style={styles.card}>
      <View style={styles.cardTop}>
        <Text style={styles.settlementNo}>{settlementNo}</Text>
        <View style={[styles.statusBadge, { backgroundColor: badge.bg }]}>
          <Text style={[styles.statusBadgeText, { color: badge.color }]}>
            {badge.label}
          </Text>
        </View>
      </View>

      <View style={styles.grid}>
        <GridCell
          label="رقم الطلب"
          value={String(item?.order_number ?? item?.order_id ?? "—")}
        />
        <GridCell
          label="إجمالي الطلب"
          value={formatMoney(item?.order_total ?? item?.total)}
        />
        <GridCell
          label="العمولة"
          value={formatMoney(item?.commission_amount ?? item?.commission)}
        />
        <GridCell
          label="الصافي"
          value={formatMoney(item?.net ?? item?.net_amount)}
          valueColor={Colors.error}
        />
      </View>

      {date ? (
        <Text style={styles.cardDate}>{String(date).slice(0, 10)}</Text>
      ) : null}
    </View>
  );
};

const GridCell = ({
  label,
  value,
  valueColor,
}: {
  label: string;
  value: string;
  valueColor?: string;
}) => (
  <View style={styles.gridCell}>
    <Text style={styles.gridLabel}>{label}</Text>
    <Text style={[styles.gridValue, valueColor ? { color: valueColor } : null]}>
      {value}
    </Text>
  </View>
);

// ─── Loading skeleton ────────────────────────────────────────────────────────

const Skeleton = () => (
  <View>
    <View style={[styles.summaryCard, styles.skelCard]} />
    {[0, 1, 2].map((i: number) => (
      <View key={i} style={[styles.card, styles.skelCard]}>
        <View style={styles.skelLine} />
        <View style={[styles.skelLine, { width: "60%" }]} />
        <View style={[styles.skelLine, { width: "80%" }]} />
      </View>
    ))}
  </View>
);

// ─── Screen ──────────────────────────────────────────────────────────────────

const ProviderSettlements = () => {
  const insets = useSafeAreaInsets();
  const swipeGesture = useBackToProviderHome();
  const [status, setStatus] = useState<"pending" | "accepted">("pending");

  const { data, isPending, isRefetching, refetch } =
    useProviderSettlements(status);

  const list: any[] = Array.isArray(data) ? data : (data?.settlements ?? []);

  const apiSummary = !Array.isArray(data) ? data?.summary : undefined;
  const summary: Summary = apiSummary
    ? {
        count: num(apiSummary.count ?? list.length),
        commission: num(apiSummary.commission),
        tax: num(apiSummary.tax),
        net: num(apiSummary.net),
      }
    : {
        count: list.length,
        commission: list.reduce(
          (s: number, i: any) => s + num(i?.commission),
          0,
        ),
        tax: list.reduce((s: number, i: any) => s + num(i?.tax), 0),
        net: list.reduce(
          (s: number, i: any) => s + num(i?.net ?? i?.net_amount),
          0,
        ),
      };

  return (
    <GestureDetector gesture={swipeGesture}>
      <View style={styles.root}>
        {/* Header */}
        <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
          <BrandIcon top={insets.top + 20} size={35} />
          <Text style={styles.headerTitle}>التسويات</Text>
          <Ionicons name="cash-outline" size={22} color={Colors.darkGray} />
        </View>

        {/* Status tabs */}
        <View style={styles.tabsBar}>
          {STATUS_TABS.map((tabItem) => {
            const active = tabItem.key === status;
            return (
              <TouchableOpacity
                key={tabItem.key}
                style={[styles.statusTab, active && styles.statusTabActive]}
                onPress={() => setStatus(tabItem.key)}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.statusTabText,
                    active && styles.statusTabTextActive,
                  ]}
                >
                  {tabItem.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {isPending ? (
          <View style={styles.bodyPad}>
            <Skeleton />
          </View>
        ) : (
          <FlatList
            data={list}
            keyExtractor={(item: any, index: number) =>
              String(item?.id ?? index)
            }
            contentContainerStyle={styles.bodyPad}
            showsVerticalScrollIndicator={false}
            ListHeaderComponent={
              list.length > 0 ? <SummaryCard summary={summary} /> : null
            }
            renderItem={({ item }: { item: any }) => (
              <SettlementCard item={item} />
            )}
            refreshControl={
              <RefreshControl
                refreshing={isRefetching}
                onRefresh={refetch}
                tintColor={Colors.secondary}
                colors={[Colors.secondary]}
              />
            }
            ListEmptyComponent={
              <View style={styles.empty}>
                <Ionicons
                  name="receipt-outline"
                  size={52}
                  color={Colors.lightTextGray}
                />
                <Text style={styles.emptyText}>لا توجد تسويات</Text>
                <Text style={styles.emptySub}>
                  {status === "pending"
                    ? "لا توجد تسويات قيد الانتظار"
                    : "لا توجد تسويات مقبولة"}
                </Text>
              </View>
            }
          />
        )}
      </View>
    </GestureDetector>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.screenBG },

  header: {
    backgroundColor: Colors.white,
    paddingHorizontal: 18,
    paddingBottom: 12,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerTitle: { color: Colors.text, fontSize: 19, fontWeight: "800" },

  tabsBar: {
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: Colors.white,
  },
  statusTab: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 14,
    backgroundColor: Colors.surface,
    alignItems: "center",
  },
  statusTabActive: { backgroundColor: Colors.secondary },
  statusTabText: {
    fontSize: 14,
    color: Colors.lightTextGray,
    fontWeight: "600",
  },
  statusTabTextActive: { color: Colors.white, fontWeight: "700" },

  bodyPad: { padding: 16, paddingBottom: 110, flexGrow: 1 },

  // Summary
  summaryCard: {
    backgroundColor: Colors.white,
    borderRadius: 18,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.gray,
  },
  summaryRow: { flexDirection: "row" },
  summaryItem: { flex: 1, alignItems: "center", gap: 6 },
  summaryLabel: {
    fontSize: 12,
    color: Colors.lightTextGray,
    fontWeight: "600",
  },
  summaryValue: { fontSize: 17, color: Colors.text, fontWeight: "800" },
  summaryDivider: {
    height: 1,
    backgroundColor: Colors.gray,
    marginVertical: 16,
  },

  // Settlement card
  card: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.gray,
  },
  cardTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  settlementNo: { fontSize: 15, fontWeight: "800", color: Colors.text },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 10 },
  statusBadgeText: { fontSize: 11, fontWeight: "700" },

  grid: { flexDirection: "row", flexWrap: "wrap" },
  gridCell: { width: "50%", marginBottom: 12, gap: 4 },
  gridLabel: { fontSize: 11, color: Colors.lightTextGray, fontWeight: "600" },
  gridValue: { fontSize: 15, color: Colors.text, fontWeight: "700" },

  cardDate: {
    fontSize: 11,
    color: Colors.lightTextGray,
    textAlign: "right",
    marginTop: 2,
  },

  // Skeleton
  skelCard: { opacity: 0.5, minHeight: 90, justifyContent: "center", gap: 10 },
  skelLine: {
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.gray,
    width: "40%",
  },

  // Empty
  empty: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 70,
    gap: 10,
  },
  emptyText: { fontSize: 16, color: Colors.textDarkGray, fontWeight: "700" },
  emptySub: { fontSize: 13, color: Colors.lightTextGray },
});

export default ProviderSettlements;
