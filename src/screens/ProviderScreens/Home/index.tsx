import IntroBackground from "@/assets/images/logo.png";
import { BrandIcon, Text } from "@/comman";
import { useProviderMe } from "@/hooks/Queries/Provider/useProviderMe";
import { useProviderProducts } from "@/hooks/Queries/Provider/useProviderProducts";
import useProviderRatings from "@/hooks/Queries/Provider/useProviderRatings";
import useProviderStats from "@/hooks/Queries/Provider/useProviderStats";
import { useProviderWallet } from "@/hooks/Queries/Provider/useProviderWallet";
import Colors from "@/themes/colors";
import { formatMoney } from "@/utils/formatMoney";
import { SCREENS_PATHS } from "@/utils/screensPaths";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import {
  ActivityIndicator,
  Dimensions,
  I18nManager,
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

// ─── RTL: React Native automatically mirrors flexDirection:'row' and
// alignItems:'flex-start' when forceRTL is active. IS_RTL is used ONLY for
// textAlign and directional icon names (not auto-mirrored).
const IS_RTL = I18nManager.isRTL;

const { width: W } = Dimensions.get("window");
const H_PAD = 16;
const GAP = 12;

// CARD_W = (SCREEN_W - 32 - 12) / 2 — floored (not rounded) so 2 cards + gap
// never exceed the row width and wrap to a single column; min 140 guards a
// 0-width first-layout measurement. Shared by stat cards and action tiles.
const CARD_W = Math.max(Math.floor((W - H_PAD * 2 - GAP) / 2), 140); // 2 per row, min 140

// ─── Premium light palette ────────────────────────────────────────────────────
// Clean off-white canvas; white cards are lifted by soft shadows + hairline
// borders (on a light surface the shadow carries depth — the inverse of the dark
// build). Gold stays the single premium highlight; the brand orange is reserved
// strictly for the primary money action so the screen still reads بلك.
const BG = "#F4F6F9"; // app background (soft cool off-white)
const SURFACE = "#FFFFFF"; // standard card
const SURFACE_HI = "#EEF1F5"; // chips / inner-raised / glass buttons
const WALLET_BG = "#FFFFFF"; // hero card base
const BORDER = "rgba(17,24,39,0.07)"; // hairline
const BORDER_HI = "rgba(17,24,39,0.10)"; // emphasized hairline / dividers

const TXT = "#1B2030"; // primary text (near-black, soft)
const TXT_DIM = "#6B7280"; // secondary
const TXT_FAINT = "#9AA3B2"; // tertiary / chevrons

const GOLD = "#C0902E"; // premium accent (deepened for contrast on white)
const GOLD_RING = "rgba(192,144,46,0.55)"; // logo ring / hero top hairline
const ORANGE = Colors.secondary; // brand — primary action ONLY

// Stat / tile accents, tuned for a light canvas. Used on icons + tint glows,
// never as solid fills — the only color variety on an otherwise neutral screen.
const BLUE = "#3B82F6";
const AMBER = "#F59E0B";
const GREEN = "#10B981";

// Soft elevation shared by the light cards (shadow carries depth on white).
const CARD_SHADOW = {
  shadowColor: "#0B1220",
  shadowOpacity: 0.06,
  shadowRadius: 10,
  shadowOffset: { width: 0, height: 4 },
  elevation: 2,
} as const;

const AR_MONTHS = [
  "يناير",
  "فبراير",
  "مارس",
  "أبريل",
  "مايو",
  "يونيو",
  "يوليو",
  "أغسطس",
  "سبتمبر",
  "أكتوبر",
  "نوفمبر",
  "ديسمبر",
];

const getGreeting = (h: number) => {
  if (h >= 6 && h < 12) return "صباح الخير";
  if (h >= 12 && h < 17) return "مساء الخير";
  return "مساء النور";
};

// Pick a clean integer font size from the string length. We DON'T use
// adjustsFontSizeToFit — on iOS it visually distorts/clips heavy numeric glyphs
// (the balance looked broken while the un-fitted stat cards rendered fine).
const moneyFontSize = (s: string, base: number, min: number) => {
  if (s.length <= 6) return base; // "0.00" … "999.00"
  const scaled = base - Math.floor((s.length - 6) / 2) * 3;
  return Math.max(scaled, min);
};

// ─── Section header — small gold tick + title (wayfinding, brand-consistent) ──

const SectionTitle = ({ title }: { title: string }) => (
  <View style={styles.sectionTitleRow}>
    {/* JSX: [marker, title] with 'row' → marker at START (right in RTL) */}
    <View style={styles.sectionMarker} />
    <Text style={styles.sectionTitle}>{title}</Text>
  </View>
);

// ─── Wallet mini-stat ───────────────────────────────────────────────────────────

type WalletStatProps = {
  iconName: keyof typeof Ionicons.glyphMap;
  label: string;
  value: number | string;
};

const WalletStat = ({ iconName, label, value }: WalletStatProps) => {
  const text = formatMoney(value);
  return (
    <View style={styles.walletStat}>
      <Ionicons name={iconName} size={18} color={TXT_DIM} />
      <Text
        style={[
          styles.walletStatValue,
          { fontSize: moneyFontSize(text, 14, 10) },
        ]}
        numberOfLines={1}
      >
        {text}
      </Text>
      <Text style={styles.walletStatLabel} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
};

// ─── Stat grid card ─────────────────────────────────────────────────────────────
// Dark surface + colored icon glow (no accent stripe). Value is off-white for
// restraint; the icon tint is the only color, so the four cards stay quiet.

type StatCardProps = {
  iconName: keyof typeof Ionicons.glyphMap;
  value: number | string;
  label: string;
  color: string;
  delay?: number;
};

const StatCard = ({
  iconName,
  value,
  label,
  color,
  delay = 0,
}: StatCardProps) => (
  <Animated.View
    entering={FadeInUp.duration(400).delay(delay)}
    style={[styles.statCard, { width: CARD_W }]}
  >
    <View style={styles.statCardInner}>
      {/* icon in a 13%-tint circle, top-END corner (top-left in RTL) */}
      <View style={[styles.statIconCircle, { backgroundColor: `${color}22` }]}>
        <Ionicons name={iconName} size={18} color={color} />
      </View>
      <Text style={styles.statValue}>{String(value)}</Text>
      <Text style={styles.statLabel} numberOfLines={1}>
        {label}
      </Text>
    </View>
  </Animated.View>
);

// ─── Quick action tile ────────────────────────────────────────────────────────

type ActionTileProps = {
  iconName: keyof typeof Ionicons.glyphMap;
  label: string;
  color: string;
  onPress: () => void;
  delay?: number;
};

const ActionTile = ({
  iconName,
  label,
  color,
  onPress,
  delay = 0,
}: ActionTileProps) => (
  <Animated.View
    entering={FadeInUp.duration(400).delay(delay)}
    style={{ width: CARD_W }}
  >
    <TouchableOpacity
      style={styles.actionTile}
      onPress={onPress}
      activeOpacity={0.78}
    >
      {/* Vertical layout: icon glow on top, label centered below (no chevron) */}
      <View
        style={[styles.actionIconCircle, { backgroundColor: `${color}22` }]}
      >
        <Ionicons name={iconName} size={22} color={color} />
      </View>
      <Text style={styles.actionLabel} numberOfLines={1}>
        {label}
      </Text>
    </TouchableOpacity>
  </Animated.View>
);

// ─── Main screen ───────────────────────────────────────────────────────────────

const ProviderHome = () => {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const {
    data: providerData,
    isPending,
    isError,
    refetch,
    isRefetching,
  } = useProviderMe();

  const { data: productsData } = useProviderProducts();
  const { data: walletData } = useProviderWallet();

  // Insight previews — glanceable entry points that deep-link into the full
  // Statistics / Ratings screens (data lives there). Safe fallbacks so the
  // dashboard never blanks if a query is pending/errored.
  const ratingsQuery = useProviderRatings();
  const statsQuery = useProviderStats();
  const avgRating = Number(ratingsQuery?.data?.avg_rating ?? 0);
  const reviewsCount = Number(ratingsQuery?.data?.reviews_count ?? 0);
  const netProfit = Number(
    (statsQuery?.data as any)?.financials?.my_profit ?? 0,
  );

  // Wallet fields tolerate /me-embedded or dedicated-endpoint shapes.
  const wallet = walletData ?? providerData?.wallet ?? {};
  const walletStats = {
    balance: wallet?.balance ?? wallet?.available_balance ?? 0,
    totalEarnings: wallet?.total_earnings ?? 0,
    totalWithdrawals: wallet?.total_withdrawals ?? 0,
    pendingSettlement: wallet?.pending_settlement ?? 0,
  };

  const orderStats = {
    total: providerData?.orders?.total ?? 0,
    pending: providerData?.orders?.pending ?? 0,
    completed: providerData?.orders?.completed ?? 0,
  };
  // Unread notifications for the header bell badge. Falls back to 0 (no badge)
  // when the /me payload doesn't carry an unread count.
  const unreadCount =
    providerData?.unread_notifications ??
    providerData?.notifications?.unread ??
    providerData?.notifications_count ??
    0;
  const productsTotal =
    providerData?.products?.total ??
    productsData?.total ??
    productsData?.data?.length ??
    0;
  const businessName = providerData?.business_name ?? providerData?.name ?? "—";

  const now = new Date();
  const greeting = getGreeting(now.getHours());
  const dateStr = `${now.getDate()} ${AR_MONTHS[now.getMonth()]} ${now.getFullYear()}`;
  const providerIdLabel = providerData?.id != null
    ? `ID:${String(providerData.id).padStart(7, "0")}`
    : null;

  if (isPending) {
    return (
      <SafeAreaView style={styles.root}>
        <View style={styles.center}>
          <ActivityIndicator size="large" color={GOLD} />
        </View>
      </SafeAreaView>
    );
  }

  if (isError) {
    return (
      <SafeAreaView style={styles.root}>
        <View style={styles.center}>
          <Ionicons name="cloud-offline-outline" size={56} color={TXT_FAINT} />
          <Text style={styles.errorTitle}>تعذّر تحميل البيانات</Text>
          <Text style={styles.errorSub}>تحقق من اتصالك بالإنترنت</Text>
          <TouchableOpacity
            style={styles.retryBtn}
            onPress={() => refetch()}
            activeOpacity={0.85}
          >
            <Ionicons name="refresh-outline" size={16} color={Colors.white} />
            <Text style={styles.retryText}>إعادة المحاولة</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const goToOrders = () =>
    router.navigate(SCREENS_PATHS.PROVIDER.ORDERS as any);
  const goToProducts = () =>
    router.navigate(SCREENS_PATHS.PROVIDER.PRODUCTS as any);
  const goToWallet = () =>
    router.navigate(SCREENS_PATHS.PROVIDER.WALLET as any);
  const goToNotifications = () =>
    router.navigate(SCREENS_PATHS.PROVIDER.NOTIFICATIONS as any);
  const goToSettings = () =>
    router.navigate(SCREENS_PATHS.PROVIDER.SETTINGS as any);
  const goToSettlements = () =>
    router.navigate(SCREENS_PATHS.PROVIDER.SETTLEMENTS as any);
  const goToStatistics = () =>
    router.navigate(SCREENS_PATHS.PROVIDER.STATISTICS as any);
  const goToRatings = () =>
    router.navigate(SCREENS_PATHS.PROVIDER.RATINGS as any);
  const goToInvoices = () =>
    router.navigate(SCREENS_PATHS.PROVIDER.INVOICES as any);

  return (
    <View style={styles.root}>
      {/* Brand watermark — centered over the whole page (behind header +
          scroll content), not just the header. */}
      <View pointerEvents="none" style={styles.pageWatermarkWrap}>
        <Image
          source={IntroBackground}
          resizeMode="contain"
          style={styles.pageWatermark}
        />
      </View>

      {/* ─── Header ───────────────────────────────────────────────────────
        Flush dark header separated from the body by a hairline (no big radius —
        a rounded edge is invisible dark-on-dark). Kept deliberately quiet: the
        "premium" glow is spent on the wallet hero, not here.
        JSX: [identity, actions] with 'row'
        RTL: identity at START (right), actions ([bell][gear]) at END (left)
      */}
      <View style={[styles.header, { paddingTop: insets.top + 0 }]}>
        <View style={styles.headerTopRow}>
          <View style={styles.identity}>
            {/* JSX: [logo, text] → logo at START (right in RTL) */}
            <TouchableOpacity
              style={styles.logoWrap}
              onPress={goToSettings}
              activeOpacity={0.8}
            >
              {providerData?.logo ? (
                <Image
                  source={{ uri: providerData.logo }}
                  style={styles.logo}
                  resizeMode="cover"
                />
              ) : (
                <View style={[styles.logo, styles.logoFallback]}>
                  <Ionicons name="storefront-outline" size={26} color={GOLD} />
                </View>
              )}
            </TouchableOpacity>
            <View style={styles.identityText}>
              <Text style={styles.bizName} numberOfLines={1}>
                {businessName}
              </Text>
              {/* JSX: [dot, label] → dot at START (right in RTL): "● نشط الآن" */}
              <View style={styles.statusPill}>
                <View style={styles.statusDot} />
                <Text style={styles.statusLabel}>نشط الآن</Text>
              </View>
            </View>
          </View>
          <BrandIcon size={35} />
          {/* Header actions: notifications bell + settings gear, side by side */}
          <View style={styles.headerActions}>
            <TouchableOpacity
              style={styles.bellBtn}
              onPress={goToNotifications}
              activeOpacity={0.7}
            >
              <Ionicons name="notifications-outline" size={21} color={Colors.darkGray} />
              {unreadCount > 0 && (
                <View style={styles.bellBadge}>
                  <Text style={styles.bellBadgeText}>
                    {unreadCount > 99 ? "99+" : String(unreadCount)}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.bellBtn}
              onPress={goToSettings}
              activeOpacity={0.7}
            >
              <Ionicons name="settings-outline" size={21} color={Colors.darkGray} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Quiet greeting + date row — folded into the header */}
        <View style={styles.headerGreetRow}>
          <Text style={styles.headerGreeting} numberOfLines={1}>
            {greeting}
            {providerIdLabel && (
              <Text style={styles.headerIdLabel}>  {providerIdLabel}</Text>
            )}
          </Text>
          <View style={styles.headerDateChip}>
            <Ionicons name="calendar-outline" size={12} color={TXT_DIM} />
            <Text style={styles.headerDateText}>{dateStr}</Text>
          </View>
        </View>
      </View>

      {/* ─── Scrollable body ─────────────────────────────────────────────── */}
      <ScrollView
        style={styles.scrollOuter}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 110 }}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={refetch}
            tintColor={GOLD}
            colors={[GOLD]}
          />
        }
      >
        {/* ─── Motivational banner — only when there are pending orders ──── */}
        {orderStats.pending > 0 && (
          <Animated.View
            entering={FadeInDown.duration(400).delay(80)}
            style={styles.motivationCard}
          >
            {/* JSX: [icon, text] → icon at START (right in RTL) */}
            <View style={styles.motivationIcon}>
              <Ionicons name="time-outline" size={22} color={ORANGE} />
            </View>
            <View style={styles.motivationTextBlock}>
              <Text style={styles.motivationTitle} numberOfLines={1}>
                لديك {orderStats.pending} طلب بانتظار ردك
              </Text>
              <Text style={styles.motivationSub} numberOfLines={1}>
                تفاعل مع الطلبات لرفع تقييمك
              </Text>
            </View>
          </Animated.View>
        )}

        {/* ─── Stats grid 2x2 ───────────────────────────────────────────── */}
        <View style={styles.section}>
          <SectionTitle title="إحصائيات اليوم" />
          <View style={styles.grid}>
            <StatCard
              iconName="receipt-outline"
              value={orderStats.total}
              label="إجمالي الطلبات"
              color={BLUE}
              delay={120}
            />
            <StatCard
              iconName="time-outline"
              value={orderStats.pending}
              label="قيد التنفيذ"
              color={AMBER}
              delay={190}
            />
            <StatCard
              iconName="checkmark-circle-outline"
              value={orderStats.completed}
              label="مكتملة"
              color={GREEN}
              delay={260}
            />
            <StatCard
              iconName="cube-outline"
              value={productsTotal}
              label="منتجاتي"
              color={ORANGE}
              delay={330}
            />
          </View>
        </View>

        {/* ─── Performance overview (insights) — Ratings + Statistics ───── */}
        <View style={styles.section}>
          <SectionTitle title="نظرة عامة على الأداء" />
          <View style={styles.grid}>
            {/* Ratings preview → full Ratings screen (data lives there) */}
            <Animated.View
              entering={FadeInUp.duration(400).delay(390)}
              style={{ width: CARD_W }}
            >
              <TouchableOpacity
                style={styles.insightCard}
                onPress={goToRatings}
                activeOpacity={0.85}
              >
                <View
                  style={[
                    styles.statIconCircle,
                    { backgroundColor: `${GOLD}22` },
                  ]}
                >
                  <Ionicons name="star" size={16} color={GOLD} />
                </View>
                <Text style={styles.insightLabel} numberOfLines={1}>
                  التقييمات
                </Text>
                <View style={styles.insightValueRow}>
                  <Ionicons name="star" size={15} color={GOLD} />
                  <Text style={[styles.insightValue, { color: GOLD }]}>
                    {avgRating.toFixed(1)}
                  </Text>
                </View>
                <Text style={styles.insightSub} numberOfLines={1}>
                  {reviewsCount} تقييم
                </Text>
              </TouchableOpacity>
            </Animated.View>

            {/* Statistics preview → full Statistics screen */}
            <Animated.View
              entering={FadeInUp.duration(400).delay(450)}
              style={{ width: CARD_W }}
            >
              <TouchableOpacity
                style={styles.insightCard}
                onPress={goToStatistics}
                activeOpacity={0.85}
              >
                <View
                  style={[
                    styles.statIconCircle,
                    { backgroundColor: `${BLUE}22` },
                  ]}
                >
                  <Ionicons name="stats-chart" size={16} color={BLUE} />
                </View>
                <Text style={styles.insightLabel} numberOfLines={1}>
                  الإحصائيات
                </Text>
                <Text
                  style={styles.insightValue}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                >
                  {formatMoney(netProfit)}
                </Text>
                <View style={styles.insightLinkRow}>
                  <Text style={styles.insightSub}>صافي الربح</Text>
                  <Ionicons name="chevron-back" size={13} color={TXT_FAINT} />
                </View>
              </TouchableOpacity>
            </Animated.View>
          </View>
        </View>

        {/* ─── Financial overview — the hero of the screen ──────────────── */}
        <View style={styles.section}>
          <SectionTitle title="الملخص المالي" />

          {/* Premium dark card: gold top hairline + two soft glow blobs clipped
              by overflow:hidden. This is where the "boldness" is spent. */}
          <Animated.View
            entering={FadeInDown.duration(450).delay(360)}
            style={styles.walletCard}
          >
            {/* ambient glows (no gradient dependency) */}
            <View pointerEvents="none" style={styles.walletGlowGold} />
            <View pointerEvents="none" style={styles.walletGlowOrange} />

            <View style={styles.walletInner}>
              {/* Top row: title (START/right) + wallet icon (END/left) */}
              <View style={styles.walletTopRow}>
                <Text style={styles.walletTitle}>المحفظة</Text>
                <Ionicons name="wallet-outline" size={22} color={GOLD} />
              </View>

              {/* Balance — label / number / currency on SEPARATE lines (column) */}
              <View style={styles.balanceBlock}>
                <Text style={styles.balanceLabel}>الرصيد المتاح</Text>
                <Text
                  style={styles.balanceAmount}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                >
                  {formatMoney(walletStats.balance)}
                </Text>
                <Text style={styles.balanceCurrency}>ر.س</Text>
              </View>

              {/* Divider */}
              <View style={styles.walletDivider} />

              {/* Bottom row: 3 mini stats */}
              <View style={styles.walletStatsRow}>
                <WalletStat
                  iconName="trending-up-outline"
                  label="إجمالي الأرباح"
                  value={walletStats.totalEarnings}
                />
                <View style={styles.walletStatSep} />
                <WalletStat
                  iconName="arrow-down-outline"
                  label="المسحوبات"
                  value={walletStats.totalWithdrawals}
                />
                <View style={styles.walletStatSep} />
                <WalletStat
                  iconName="time-outline"
                  label="قيد التسوية"
                  value={walletStats.pendingSettlement}
                />
              </View>
            </View>
          </Animated.View>

          {/* Action buttons row */}
          <View style={styles.walletActionsRow}>
            {/* JSX: [withdraw, transactions] with 'row' → withdraw at START (right in RTL).
                سحب الرصيد is the filled PRIMARY money action (brand orange);
                سجل المعاملات is the glass secondary. */}
            <TouchableOpacity
              style={[styles.walletActionBtn, styles.walletActionPrimary]}
              onPress={goToWallet}
              activeOpacity={0.85}
            >
              <Ionicons
                name="arrow-down-circle-outline"
                size={18}
                color={Colors.white}
              />
              <Text style={[styles.walletActionText, { color: Colors.white }]}>
                سحب الرصيد
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.walletActionBtn, styles.walletActionSecondary]}
              onPress={goToWallet}
              activeOpacity={0.85}
            >
              <Ionicons name="list-outline" size={18} color={TXT} />
              <Text style={[styles.walletActionText, { color: TXT }]}>
                سجل المعاملات
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* ─── Quick actions 2x2 ────────────────────────────────────────── */}
        <View style={[styles.section, { marginBottom: 0 }]}>
          <SectionTitle title="إجراءات سريعة" />
          <View style={styles.grid}>
            <ActionTile
              iconName="receipt-outline"
              label="الطلبات"
              color={BLUE}
              onPress={goToOrders}
              delay={460}
            />
            <ActionTile
              iconName="cube-outline"
              label="المنتجات"
              color={ORANGE}
              onPress={goToProducts}
              delay={520}
            />
            <ActionTile
              iconName="cash-outline"
              label="التسويات"
              color={GREEN}
              onPress={goToSettlements}
              delay={580}
            />
            <ActionTile
              iconName="notifications-outline"
              label="الإشعارات"
              color={AMBER}
              onPress={goToNotifications}
              delay={640}
            />
            <ActionTile
              iconName="document-text-outline"
              label="الفواتير"
              color={GOLD}
              onPress={goToInvoices}
              delay={700}
            />
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

// ─── Styles ────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: BG,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 32,
    backgroundColor: BG,
  },

  // ─── Error states ──────────────────────────────────────────────────────────
  errorTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: TXT,
    textAlign: "center",
    marginTop: 4,
  },
  errorSub: {
    fontSize: 13,
    color: TXT_DIM,
    textAlign: "center",
  },
  retryBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: ORANGE,
    borderRadius: 24,
    paddingHorizontal: 20,
    paddingVertical: 10,
    marginTop: 8,
  },
  retryText: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: "600",
  },

  // ─── Header ──────────────────────────────────────────────────────────────────
  header: {
    backgroundColor: Colors.white,
    paddingHorizontal: H_PAD,
    paddingBottom: 16,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    overflow: "hidden",
  },
  pageWatermarkWrap: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  pageWatermark: {
    width: 220,
    height: 300,
    opacity: 0.06,
  },
  headerTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerGreetRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 9,
  },
  headerGreeting: {
    flex: 1,
    color: TXT,
    fontSize: 14,
    fontWeight: "700",
    textAlign: "right",
    writingDirection: "rtl",
  },
  headerIdLabel: {
    color: TXT_DIM,
    fontSize: 12,
    fontWeight: "500",
  },
  headerDateChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: SURFACE_HI,
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 10,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  headerDateText: {
    color: TXT_DIM,
    fontSize: 11,
    fontWeight: "600",
  },
  identity: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  logoWrap: {},
  logo: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 2,
    borderColor: GOLD_RING,
  },
  logoFallback: {
    backgroundColor: SURFACE_HI,
    justifyContent: "center",
    alignItems: "center",
  },
  identityText: {
    alignItems: "flex-start", // maps to RIGHT in RTL
    flex: 1,
  },
  bizName: {
    fontSize: 18,
    fontWeight: "800",
    color: TXT,
    textAlign: IS_RTL ? "right" : "left",
    maxWidth: W * 0.5,
  },
  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 5,
    backgroundColor: "rgba(52,211,153,0.12)",
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: "#10B981",
  },
  statusLabel: {
    fontSize: 11,
    color: "#059669",
    fontWeight: "700",
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  bellBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: SURFACE_HI,
    borderWidth: 1,
    borderColor: BORDER,
    justifyContent: "center",
    alignItems: "center",
  },
  bellBadge: {
    position: "absolute",
    top: -2,
    end: -2, // logical: top-end of bell
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: ORANGE,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 4,
    borderWidth: 1.5,
    borderColor: BG,
  },
  bellBadgeText: {
    fontSize: 9,
    fontWeight: "700",
    color: Colors.white,
  },

  // ─── Scroll ────────────────────────────────────────────────────────────────
  scrollOuter: { flex: 1 },

  // ─── Section ───────────────────────────────────────────────────────────────
  section: {
    marginHorizontal: H_PAD,
    marginTop: 24,
  },
  sectionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 14,
  },
  sectionMarker: {
    width: 3,
    height: 15,
    borderRadius: 2,
    backgroundColor: GOLD,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: TXT,
    textAlign: "right", // app is fully Arabic/RTL — titles stay on the right
    writingDirection: "rtl",
    lineHeight: 22, // avoid the 16px lineHeight inherited from fontCreator()
  },

  // ─── Grid (shared by stat cards + action tiles) ─────────────────────────────
  grid: {
    flexDirection: I18nManager.isRTL ? "row" : "row-reverse",
    flexWrap: "wrap",
    gap: GAP,
  },

  // ─── Stat grid card ────────────────────────────────────────────────────────
  statCard: {
    width: CARD_W, // explicit cell width → 2 fit per row
    backgroundColor: SURFACE,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: BORDER,
    ...CARD_SHADOW,
  },
  statCardInner: {
    minHeight: 96,
    alignItems: "flex-start", // number + label at START (right in RTL)
    justifyContent: "center",
    paddingVertical: 16,
    paddingHorizontal: 16,
    position: "relative",
  },
  statIconCircle: {
    position: "absolute",
    top: 14,
    end: 14, // top-END corner (top-left in RTL)
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  statValue: {
    fontSize: 28,
    lineHeight: 36, // type-less <Text> inherits lineHeight:16 → clip; set explicitly
    fontWeight: "800",
    color: TXT,
    marginBottom: 2,
    textAlign: "right", // RTL
    includeFontPadding: false, // Android: trim extra glyph padding for clean centering
  },
  statLabel: {
    fontSize: 11,
    color: TXT_DIM,
    fontWeight: "500",
    textAlign: IS_RTL ? "right" : "left",
  },

  // ─── Performance insight tiles (Ratings / Statistics previews) ───────────────
  insightCard: {
    width: CARD_W,
    minHeight: 108,
    backgroundColor: SURFACE,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: BORDER,
    paddingVertical: 16,
    paddingHorizontal: 16,
    position: "relative",
    alignItems: "flex-start", // content at START (right in RTL)
    justifyContent: "center",
    ...CARD_SHADOW,
  },
  insightLabel: {
    fontSize: 12,
    color: TXT_DIM,
    fontWeight: "600",
    textAlign: "right",
    writingDirection: "rtl",
    marginBottom: 6,
  },
  insightValueRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  insightValue: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: "800",
    color: TXT,
    textAlign: "right",
    writingDirection: "ltr", // numerals render LTR even in RTL
    includeFontPadding: false,
  },
  insightSub: {
    fontSize: 11,
    color: TXT_FAINT,
    fontWeight: "500",
    textAlign: "right",
    writingDirection: "rtl",
    marginTop: 3,
  },
  insightLinkRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    marginTop: 3,
  },

  // ─── Motivational banner ─────────────────────────────────────────────────────
  motivationCard: {
    backgroundColor: SURFACE,
    marginHorizontal: H_PAD,
    marginTop: 18,
    borderRadius: 18,
    paddingVertical: 14,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderColor: BORDER,
    ...CARD_SHADOW,
  },
  motivationIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: `${ORANGE}22`,
    alignItems: "center",
    justifyContent: "center",
  },
  motivationTextBlock: {
    flex: 1,
    alignItems: "flex-start", // maps to RIGHT in RTL
    gap: 3,
  },
  motivationTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: TXT,
    textAlign: IS_RTL ? "right" : "left",
  },
  motivationSub: {
    fontSize: 12,
    color: TXT_DIM,
    textAlign: IS_RTL ? "right" : "left",
  },

  // ─── Action tile (compact vertical) ─────────────────────────────────────────
  actionTile: {
    width: CARD_W,
    backgroundColor: SURFACE,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: BORDER,
    paddingVertical: 18,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    ...CARD_SHADOW,
  },
  actionIconCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
  },
  actionLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: TXT,
    textAlign: "center",
  },

  // ─── Financial overview (hero) ────────────────────────────────────────────────
  walletCard: {
    backgroundColor: WALLET_BG,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: BORDER_HI,
    borderTopWidth: 1.5,
    borderTopColor: GOLD_RING, // the premium tell: a hairline of gold up top
    overflow: "hidden", // clips the ambient glow blobs
    shadowColor: "#0B1220",
    shadowOpacity: 0.1,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 6,
  },
  // Soft ambient glows — large low-opacity circles bleeding from corners.
  walletGlowGold: {
    position: "absolute",
    top: -70,
    end: -50, // top-END (top-left in RTL)
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: "rgba(230,180,80,0.16)",
  },
  walletGlowOrange: {
    position: "absolute",
    bottom: -80,
    start: -60, // bottom-START (bottom-right in RTL)
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: `${ORANGE}1F`,
  },
  walletInner: {
    padding: 20,
  },
  walletTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  walletTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: TXT,
    textAlign: IS_RTL ? "right" : "left",
  },
  balanceBlock: {
    flexDirection: "column",
    alignItems: "center",
    marginTop: 16,
    marginBottom: 18,
    paddingHorizontal: 20, // enough width for the number to render fully
  },
  balanceLabel: {
    fontSize: 13,
    color: TXT_DIM,
    textAlign: "center",
    marginBottom: 6,
  },
  balanceAmount: {
    fontSize: 34,
    lineHeight: 46, // type-less <Text> inherits lineHeight:16 → vertical clip; set explicitly
    fontWeight: "800",
    color: TXT,
    alignSelf: "stretch", // span the block so adjustsFontSizeToFit has room
    textAlign: "center",
    writingDirection: "ltr", // numbers must render LTR even in RTL (fixes the decimal point)
    includeFontPadding: false, // Android: avoid extra padding skewing vertical centering
  },
  balanceCurrency: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "700",
    color: GOLD, // currency picks up the premium accent
    textAlign: "center",
    marginTop: 4,
  },
  walletDivider: {
    height: 1,
    backgroundColor: BORDER_HI,
    marginBottom: 16,
  },
  walletStatsRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  walletStat: {
    flex: 1,
    alignItems: "center",
    gap: 4,
  },
  walletStatValue: {
    fontSize: 14,
    fontWeight: "800",
    color: TXT,
    alignSelf: "stretch", // bound to the 1/3 cell so the value scales to fit
    textAlign: "center",
    writingDirection: "ltr", // numbers must render LTR even in RTL (fixes the decimal point)
  },
  walletStatLabel: {
    fontSize: 10,
    color: TXT_DIM,
    textAlign: "center",
  },
  walletStatSep: {
    width: 1,
    height: 32,
    backgroundColor: BORDER_HI,
  },
  walletActionsRow: {
    flexDirection: "row",
    gap: GAP,
    marginTop: 12,
  },
  walletActionBtn: {
    flex: 1,
    height: 50,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderRadius: 14,
  },
  walletActionPrimary: {
    backgroundColor: ORANGE, // brand — the one filled CTA
  },
  walletActionSecondary: {
    backgroundColor: SURFACE_HI, // glass
    borderWidth: 1,
    borderColor: BORDER_HI,
  },
  walletActionText: {
    fontSize: 13,
    fontWeight: "700",
  },
});

export default ProviderHome;
