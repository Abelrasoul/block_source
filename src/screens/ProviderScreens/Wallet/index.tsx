import { Text } from "@/comman";
import { showToast } from "@/features/toaster";
import {
  ProviderPayout,
  ProviderWalletTransaction,
  useProviderPayouts,
  useProviderWallet,
  useProviderWalletTransactions,
  useRequestProviderPayout,
} from "@/hooks/Queries/Provider/useProviderWallet";
import { useAppDispatch } from "@/hooks/reduxHooks";
import { useBackToProviderHome } from "@/hooks/useBackToProviderHome";
import Colors from "@/themes/colors";
import { formatMoney } from "@/utils/formatMoney";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const NAVY = Colors.tabsHeaderBackground;

// ─── Constants ───────────────────────────────────────────────────────────────

const PAYOUT_STATUS: Record<
  string,
  { label: string; bg: string; color: string }
> = {
  pending: { label: "قيد الانتظار", bg: "#dbeafe", color: "#1d4ed8" },
  approved: { label: "معتمد", bg: "#d1fae5", color: "#065f46" },
  processing: { label: "قيد المعالجة", bg: "#fef3c7", color: "#92400e" },
  completed: { label: "مكتمل", bg: "#d1fae5", color: "#065f46" },
  failed: { label: "فاشل", bg: Colors.lightRed, color: Colors.error },
};

const METHOD_LABEL: Record<string, string> = {
  bank_transfer: "تحويل بنكي",
  stc_pay: "STC Pay",
};

// credit types from ProviderWalletService: type = 'settlement'
// debit types: type = 'payout' or 'withdraw'
const isCredit = (type: string) => type === "settlement";

// ─── Sub-components ──────────────────────────────────────────────────────────

const StatCell = ({
  label,
  value,
  light,
}: {
  label: string;
  value: string;
  light?: boolean;
}) => (
  <View style={styles.statCell}>
    <Text
      style={[styles.statLabel, light && { color: "rgba(255,255,255,0.65)" }]}
    >
      {label}
    </Text>
    <Text style={[styles.statValue, light && { color: Colors.white }]}>
      {value}
    </Text>
  </View>
);

const PayoutCard = ({ item }: { item: ProviderPayout }) => {
  const badge = PAYOUT_STATUS[item.status] ?? PAYOUT_STATUS.pending;
  return (
    <View style={styles.card}>
      <View style={styles.cardRow}>
        <Text style={styles.cardNo}>{item.payout_number}</Text>
        <View style={[styles.badge, { backgroundColor: badge.bg }]}>
          <Text style={[styles.badgeText, { color: badge.color }]}>
            {badge.label}
          </Text>
        </View>
      </View>

      <View style={styles.gridWrap}>
        <GridCell
          label="المبلغ"
          value={`${formatMoney(item.amount)} ${item.currency}`}
          valueColor={Colors.secondary}
        />
        <GridCell
          label="طريقة الدفع"
          value={METHOD_LABEL[item.method] ?? item.method}
        />
      </View>

      {item.provider_notes ? (
        <Text style={styles.noteText}>ملاحظة: {item.provider_notes}</Text>
      ) : null}
      {item.admin_notes ? (
        <Text style={[styles.noteText, { color: "#065f46" }]}>
          الإدارة: {item.admin_notes}
        </Text>
      ) : null}

      <Text style={styles.dateText}>{item.created_at?.slice(0, 10)}</Text>
    </View>
  );
};

const TxCard = ({ item }: { item: ProviderWalletTransaction }) => {
  const credit = isCredit(item.type);
  const typeLabel =
    item.type === "settlement"
      ? "إيداع تسوية"
      : item.type === "payout"
        ? "سحب مكتمل"
        : item.type === "withdraw"
          ? "سحب"
          : item.type;

  return (
    <View
      style={[
        styles.txCard,
        { borderStartColor: credit ? "#10b981" : Colors.error },
      ]}
    >
      <View style={{ flex: 1 }}>
        <Text
          style={[styles.txType, { color: credit ? "#10b981" : Colors.error }]}
        >
          {typeLabel}
        </Text>
        <Text style={styles.dateText}>{item.created_at?.slice(0, 10)}</Text>
      </View>
      <View style={{ alignItems: "flex-start", gap: 2 }}>
        <Text
          style={[
            styles.txAmount,
            { color: credit ? "#10b981" : Colors.error },
          ]}
        >
          {credit ? "+" : "-"}
          {formatMoney(item.amount)}
          {" ريال"}
        </Text>
        <Text style={styles.balanceAfter}>
          {"الرصيد: "}
          {formatMoney(item.balance_after)}
        </Text>
      </View>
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
    <Text
      style={[styles.gridValue, valueColor ? { color: valueColor } : undefined]}
    >
      {value}
    </Text>
  </View>
);

const EmptyList = ({ icon, text }: { icon: any; text: string }) => (
  <View style={styles.emptyWrap}>
    <Ionicons name={icon} size={36} color={Colors.lightTextGray} />
    <Text style={styles.emptyText}>{text}</Text>
  </View>
);

// ─── Screen ──────────────────────────────────────────────────────────────────

type Tab = "payouts" | "transactions";

const ProviderWalletScreen = () => {
  const insets = useSafeAreaInsets();
  const swipeGesture = useBackToProviderHome();
  const dispatch = useAppDispatch();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<Tab>("payouts");
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState<"bank_transfer" | "stc_pay">(
    "bank_transfer",
  );
  const [notes, setNotes] = useState("");

  const {
    data: wallet,
    refetch: refetchWallet,
    isRefetching: isRefetchingWallet,
  } = useProviderWallet();

  const {
    data: payouts = [],
    refetch: refetchPayouts,
    isRefetching: isRefetchingPayouts,
    isPending: isPayoutsPending,
  } = useProviderPayouts();

  const {
    data: transactions = [],
    refetch: refetchTx,
    isRefetching: isRefetchingTx,
    isPending: isTxPending,
  } = useProviderWalletTransactions();

  const { mutate: requestPayout, isPending: isRequesting } =
    useRequestProviderPayout();

  const balance = wallet?.balance ?? 0;

  const onRefresh = () => {
    refetchWallet();
    if (activeTab === "payouts") {
      refetchPayouts();
    } else {
      refetchTx();
    }
  };

  const isRefreshing =
    isRefetchingWallet ||
    (activeTab === "payouts" ? isRefetchingPayouts : isRefetchingTx);

  const handleSubmit = () => {
    const amt = parseFloat(amount);
    if (!amount || isNaN(amt) || amt < 1) {
      dispatch(showToast("أدخل مبلغًا صحيحًا (1 ريال على الأقل)"));
      return;
    }
    if (amt > balance) {
      dispatch(showToast("المبلغ أكبر من الرصيد المتاح"));
      return;
    }
    requestPayout(
      { amount: amt, method, provider_notes: notes.trim() || undefined },
      {
        onSuccess: (res) => {
          dispatch(showToast(res?.message ?? "تم إرسال طلب السحب بنجاح"));
          setAmount("");
          setNotes("");
        },
        onError: (err: any) => {
          dispatch(
            showToast(
              err?.response?.data?.message ?? "حدث خطأ. حاول مرة أخرى.",
            ),
          );
        },
      },
    );
  };

  const listData = activeTab === "payouts" ? payouts : transactions;
  const isListPending =
    activeTab === "payouts" ? isPayoutsPending : isTxPending;

  return (
    <GestureDetector gesture={swipeGesture}>
      <View style={styles.root}>
        {/* Header */}
        <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
          <TouchableOpacity
            onPress={() => router.back()}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="chevron-forward" size={24} color={Colors.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>المحفظة</Text>
          <Ionicons name="wallet-outline" size={22} color={Colors.darkGray} />
        </View>

        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <FlatList
            data={listData}
            keyExtractor={(item: any, idx) => String(item?.id ?? idx)}
            refreshControl={
              <RefreshControl
                refreshing={isRefreshing}
                onRefresh={onRefresh}
                tintColor={Colors.secondary}
                colors={[Colors.secondary]}
              />
            }
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.body}
            ListHeaderComponent={
              <>
                {/* ── Balance card ─────────────────────────────── */}
                <View style={styles.balanceCard}>
                  <Text style={styles.balanceLabel}>الرصيد المتاح</Text>
                  <Text
                    style={styles.balanceAmount}
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    minimumFontScale={0.5}
                  >
                    {formatMoney(balance)}{" "}
                    <Text style={styles.balanceCurrency}>ريال</Text>
                  </Text>

                  <View style={styles.statsStrip}>
                    <StatCell
                      label="إجمالي الأرباح"
                      value={`${formatMoney(wallet?.total_earnings ?? 0)} ر`}
                      light
                    />
                    <View style={styles.stripDivider} />
                    <StatCell
                      label="أرباح قيد الانتظار"
                      value={`${formatMoney(wallet?.pending_earnings ?? 0)} ر`}
                      light
                    />
                    <View style={styles.stripDivider} />
                    <StatCell
                      label="إجمالي المسحوبات"
                      value={`${formatMoney(wallet?.total_withdrawals ?? 0)} ر`}
                      light
                    />
                  </View>
                </View>

                {/* ── Payout request form ──────────────────────── */}
                <View style={styles.formCard}>
                  <Text style={styles.formTitle}>طلب سحب</Text>

                  <Text style={styles.fieldLabel}>المبلغ (ريال)</Text>
                  <TextInput
                    style={styles.input}
                    placeholder={`الحد الأقصى ${formatMoney(balance)} ريال`}
                    placeholderTextColor={Colors.lightTextGray}
                    keyboardType="decimal-pad"
                    value={amount}
                    onChangeText={setAmount}
                  />

                  <Text style={styles.fieldLabel}>طريقة الاستلام</Text>
                  <View style={styles.methodRow}>
                    {(["bank_transfer", "stc_pay"] as const).map((m) => (
                      <TouchableOpacity
                        key={m}
                        style={[
                          styles.methodBtn,
                          method === m && styles.methodBtnActive,
                        ]}
                        onPress={() => setMethod(m)}
                        activeOpacity={0.8}
                      >
                        <Text
                          style={[
                            styles.methodBtnText,
                            method === m && styles.methodBtnTextActive,
                          ]}
                        >
                          {METHOD_LABEL[m]}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  <Text style={styles.fieldLabel}>ملاحظات (اختياري)</Text>
                  <TextInput
                    style={[styles.input, styles.inputMulti]}
                    placeholder="أي تفاصيل إضافية…"
                    placeholderTextColor={Colors.lightTextGray}
                    value={notes}
                    onChangeText={setNotes}
                    multiline
                    numberOfLines={3}
                    textAlignVertical="top"
                  />

                  <TouchableOpacity
                    style={[
                      styles.submitBtn,
                      (isRequesting || balance === 0) &&
                        styles.submitBtnDisabled,
                    ]}
                    onPress={handleSubmit}
                    disabled={isRequesting || balance === 0}
                    activeOpacity={0.8}
                  >
                    {isRequesting ? (
                      <ActivityIndicator color={Colors.white} size="small" />
                    ) : (
                      <Text style={styles.submitBtnText}>إرسال طلب السحب</Text>
                    )}
                  </TouchableOpacity>
                </View>

                {/* ── Tab bar ──────────────────────────────────── */}
                <View style={styles.tabBar}>
                  {(
                    [
                      { key: "payouts" as Tab, label: "سجل السحوبات" },
                      { key: "transactions" as Tab, label: "حركات المحفظة" },
                    ] as const
                  ).map((t) => (
                    <TouchableOpacity
                      key={t.key}
                      style={[
                        styles.tabBtn,
                        activeTab === t.key && styles.tabBtnActive,
                      ]}
                      onPress={() => setActiveTab(t.key)}
                      activeOpacity={0.8}
                    >
                      <Text
                        style={[
                          styles.tabBtnText,
                          activeTab === t.key && styles.tabBtnTextActive,
                        ]}
                      >
                        {t.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {isListPending && (
                  <View style={styles.loadingWrap}>
                    <ActivityIndicator color={Colors.secondary} />
                  </View>
                )}
              </>
            }
            renderItem={({ item }: { item: any }) =>
              activeTab === "payouts" ? (
                <PayoutCard item={item as ProviderPayout} />
              ) : (
                <TxCard item={item as ProviderWalletTransaction} />
              )
            }
            ListEmptyComponent={
              !isListPending ? (
                <EmptyList
                  icon={
                    activeTab === "payouts"
                      ? "cash-outline"
                      : "swap-horizontal-outline"
                  }
                  text={
                    activeTab === "payouts"
                      ? "لا توجد سحوبات بعد"
                      : "لا توجد حركات في المحفظة"
                  }
                />
              ) : null
            }
          />
        </KeyboardAvoidingView>
      </View>
    </GestureDetector>
  );
};

// ─── Styles ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.screenBG },

  header: {
    backgroundColor: Colors.white,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerTitle: { fontSize: 18, fontWeight: "800", color: Colors.text },

  body: { padding: 12, paddingTop: 10, paddingBottom: 120 },

  // Balance card
  balanceCard: {
    backgroundColor: NAVY,
    borderRadius: 20,
    padding: 18,
    marginBottom: 12,
    margin: 12,
  },
  balanceLabel: {
    color: "rgba(255,255,255,0.65)",
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 4,

    textAlign: "right",
  },
  balanceAmount: {
    color: Colors.white,
    fontSize: 19,
    fontWeight: "800",
    letterSpacing: -0.5,
    textAlign: "right",
    marginBottom: 16,
  },
  balanceCurrency: {
    color: "rgba(255,255,255,0.75)",
    fontSize: 18,
    fontWeight: "600",
  },
  statsStrip: {
    flexDirection: "row",
    backgroundColor: "rgba(235, 251, 239, 0.1)",
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
  },
  statCell: { flex: 1, alignItems: "center", gap: 4 },
  statLabel: {
    fontSize: 10,
    fontWeight: "600",
    color: "rgba(255,255,255,0.6)",
    textAlign: "center",
  },
  statValue: {
    fontSize: 13,
    fontWeight: "700",
    color: Colors.white,
    textAlign: "center",
  },
  stripDivider: {
    width: 1,
    height: 28,
    backgroundColor: "rgba(255,255,255,0.2)",
    marginHorizontal: 4,
  },

  // Form card
  formCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.gray,
  },
  formTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: Colors.text,
    marginBottom: 14,
    textAlign: "right",
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.lightTextGray,
    marginBottom: 5,
    textAlign: "right",
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.gray,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 15,
    color: Colors.text,
    backgroundColor: Colors.screenBG,
    marginBottom: 12,
    textAlign: "right",
  },
  inputMulti: { height: 68, textAlignVertical: "top" },

  methodRow: { flexDirection: "row", gap: 8, marginBottom: 12 },
  methodBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: Colors.gray,
    alignItems: "center",
    backgroundColor: Colors.screenBG,
  },
  methodBtnActive: {
    borderColor: Colors.secondary,
    backgroundColor: "rgba(240,77,40,0.08)",
  },
  methodBtnText: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.lightTextGray,
  },
  methodBtnTextActive: { color: Colors.secondary, fontWeight: "700" },

  submitBtn: {
    backgroundColor: Colors.secondary,
    borderRadius: 28,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 4,
  },
  submitBtnDisabled: { opacity: 0.5 },
  submitBtnText: { color: Colors.white, fontSize: 15, fontWeight: "700" },

  // Tab bar
  tabBar: { flexDirection: "row", gap: 8, marginBottom: 10 },
  tabBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 14,
    backgroundColor: Colors.surface,
    alignItems: "center",
  },
  tabBtnActive: { backgroundColor: Colors.secondary },
  tabBtnText: { fontSize: 13, color: Colors.lightTextGray, fontWeight: "600" },
  tabBtnTextActive: { color: Colors.white, fontWeight: "700" },

  // Payout card
  card: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: Colors.gray,
  },
  cardRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  cardNo: {
    fontSize: 13,
    fontWeight: "700",
    color: Colors.textDarkGray,
    textAlign: "right",
  },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  badgeText: { fontSize: 11, fontWeight: "700" },
  gridWrap: { flexDirection: "row", flexWrap: "wrap" },
  gridCell: { width: "50%", marginBottom: 8, gap: 3 },
  gridLabel: {
    fontSize: 11,
    color: Colors.lightTextGray,
    fontWeight: "600",
    textAlign: "right",
  },
  gridValue: {
    fontSize: 14,
    color: Colors.text,
    fontWeight: "700",
    textAlign: "right",
  },
  noteText: {
    fontSize: 12,
    color: Colors.textDarkGray,
    marginTop: 6,
    fontStyle: "italic",
    textAlign: "right",
  },
  dateText: {
    fontSize: 11,
    color: Colors.lightTextGray,
    textAlign: "right",
    marginTop: 6,
  },

  // Transaction card
  txCard: {
    backgroundColor: Colors.white,
    borderRadius: 14,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: Colors.gray,
    borderStartWidth: 4,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  txType: {
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 3,
    textAlign: "right",
  },
  txAmount: { fontSize: 15, fontWeight: "800", textAlign: "right" },
  balanceAfter: {
    fontSize: 11,
    color: Colors.lightTextGray,
    textAlign: "right",
  },

  // Loading / empty
  loadingWrap: { paddingVertical: 30, alignItems: "center" },
  emptyWrap: { alignItems: "center", paddingVertical: 40, gap: 10 },
  emptyText: { fontSize: 14, color: Colors.lightTextGray },
});

export default ProviderWalletScreen;
