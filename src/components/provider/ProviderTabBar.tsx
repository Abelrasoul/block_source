import { Text } from '@/comman';
import { useProviderWaitPriceCount } from '@/hooks/Queries/Provider/useProviderWaitPriceCount';
import Colors from '@/themes/colors';
import { Ionicons } from '@expo/vector-icons';
import {
  I18nManager,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// ─── RTL: the row container auto-mirrors, so children declared
// [home, orders, products, settlements, settings] render right→left in RTL
// (home at the far right, settings at the far left). The active indicator is a
// small dot rendered BELOW each tab's icon — no absolute positioning, so it
// needs no RTL math.
const NAVY = Colors.tabsHeaderBackground;
const BAR_HEIGHT = 65;

type TabMeta = {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconActive: keyof typeof Ionicons.glyphMap;
};

// Keyed by the Expo Router route name inside the (tabs) group.
// `notifications` is intentionally absent → it stays registered as a route but
// is hidden from the bar (reached from the header bell icon instead).
const TAB_META: Record<string, TabMeta> = {
  home:        { label: 'الرئيسية', icon: 'home-outline',     iconActive: 'home' },
  index:       { label: 'الطلبات',  icon: 'receipt-outline',  iconActive: 'receipt' },
  products:    { label: 'المنتجات', icon: 'cube-outline',     iconActive: 'cube' },
  settlements: { label: 'التسويات', icon: 'cash-outline',     iconActive: 'cash' },
  settings:    { label: 'الإعدادات', icon: 'settings-outline', iconActive: 'settings' },
};

const ProviderTabBar = ({ state, navigation }: any) => {
  const insets = useSafeAreaInsets();
  const { data: waitPriceCount = 0 } = useProviderWaitPriceCount();

  // Only the known tabs (defensive — ignore notifications / any stray routes).
  const routes = state.routes.filter((r: any) => TAB_META[r.name]);
  const activeRouteName = state.routes[state.index]?.name;

  return (
    <View
      style={[
        styles.wrap,
        { paddingBottom: insets.bottom > 0 ? insets.bottom : 8 },
      ]}
    >
      <View style={styles.row}>
        {routes.map((route: any) => {
          const meta = TAB_META[route.name];
          const focused = route.name === activeRouteName;
          const showBadge = route.name === 'index' && waitPriceCount > 0;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!focused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          return (
            <TouchableOpacity
              key={route.key}
              style={styles.tab}
              onPress={onPress}
              activeOpacity={0.7}
            >
              <View style={styles.iconWrap}>
                <Ionicons
                  name={focused ? meta.iconActive : meta.icon}
                  size={24}
                  color={focused ? Colors.secondary : Colors.lightTextGray}
                />
                {showBadge && (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>
                      {waitPriceCount > 99 ? '99+' : String(waitPriceCount)}
                    </Text>
                  </View>
                )}
              </View>

              {/* Active indicator: small colored dot below the icon
                  (always rendered so the row height never shifts). */}
              <View style={[styles.dot, focused && styles.dotActive]} />

              <Text
                style={[
                  styles.label,
                  focused ? styles.labelActive : styles.labelInactive,
                ]}
                numberOfLines={1}
              >
                {meta.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    right: 16,
    backgroundColor: Colors.white,
    borderRadius: 28,
    paddingTop: 10,
    // pronounced all-around shadow so the bar reads as a floating card
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 6 },
    elevation: 16,
  },
  row: {
    flexDirection: I18nManager.isRTL ? 'row' : 'row-reverse',
    height: BAR_HEIGHT,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  iconWrap: {
    width: 30,
    height: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: Colors.transparent,
  },
  dotActive: {
    backgroundColor: Colors.secondary,
  },
  badge: {
    position: 'absolute',
    top: -6,
    end: -10,           // logical: top-end of the icon (top-left in RTL)
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: Colors.error,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 3,
    borderWidth: 1.5,
    borderColor: Colors.white,
  },
  badgeText: {
    fontSize: 9,
    fontWeight: '700',
    color: Colors.white,
  },
  label: {
    fontSize: 10.5,
  },
  labelActive: {
    color: Colors.secondary,
    fontWeight: '700',
  },
  labelInactive: {
    color: Colors.lightTextGray,
    fontWeight: '500',
  },
});

export default ProviderTabBar;
