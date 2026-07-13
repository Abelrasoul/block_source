import { CartIcon, HomeIcon, MoreIcon, OrdersIcon } from "@/assets";
import { Header, Text } from "@/comman";
import { selectTotalCartItems } from "@/features/Cart";
import { useAppSelector } from "@/hooks/reduxHooks";
import Colors from "@/themes/colors";
import { SCREENS_PATHS } from "@/utils/screensPaths";
import { tabBarBottomOffset } from "@/utils/tabBarLayout";
import { Tabs, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const AppLayout = () => {
  const { t } = useTranslation();
  const { isAuthed } = useAppSelector((state) => state.auth);
  const totalItems = useAppSelector(selectTotalCartItems);
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors.secondary,
        tabBarInactiveTintColor: Colors.textDarkGray,
        header: (props) => <Header type="tabs" {...props} />,
        tabBarLabelStyle: styles.tabBarLabelStyle,
        tabBarStyle: [
          styles.tabBarStyle,
          { bottom: tabBarBottomOffset(insets.bottom) },
        ],
        tabBarItemStyle: {
          height: 50,
        },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          tabBarIcon: ({ color, focused }) => (
            <HomeIcon color={color} focused={focused} />
          ),
          tabBarLabel: ({ color }) => (
            <Text style={[styles.tabBarLabelStyle, { color }]}>
              {t("tabs.home")}
            </Text>
          ),
        }}
      />
      <Tabs.Screen
        name="cart"
        options={{
          tabBarIcon: ({ color, focused }) => (
            <View style={{ width: 24, height: 24 }}>
              {/* Standard icon size container */}
              <CartIcon color={color} focused={focused} />
              {totalItems > 0 && (
                <View
                  style={{
                    position: "absolute",
                    right: -8, // Pinned relative to the icon
                    top: -4, // Pinned relative to the icon
                    backgroundColor: Colors.secondary,
                    minWidth: 16,
                    height: 16,
                    borderRadius: 8,
                    justifyContent: "center",
                    alignItems: "center",
                    paddingHorizontal: 2,
                    zIndex: 10,
                  }}
                >
                  <Text
                    style={{
                      color: Colors.white,
                      fontSize: 10,
                      fontFamily: "Azer_Regular",
                      lineHeight: 12,
                    }}
                  >
                    {totalItems}
                  </Text>
                </View>
              )}
            </View>
          ),
          tabBarLabel: ({ color }) => (
            <Text style={[styles.tabBarLabelStyle, { color }]}>
              {t("tabs.cart")}
            </Text>
          ),
        }}
        listeners={{
          tabPress: (e) => {
            if (!isAuthed) {
              e.preventDefault();
              router.navigate(SCREENS_PATHS.AUTH.LOGIN);
            }
          },
        }}
      />

      <Tabs.Screen
        name="orders"
        options={{
          tabBarIcon: ({ color, focused }) => (
            <OrdersIcon color={color} focused={focused} />
          ),
          tabBarLabel: ({ color }) => (
            <Text style={[styles.tabBarLabelStyle, { color }]}>
              {t("tabs.orders")}
            </Text>
          ),
        }}
        listeners={{
          tabPress: (e) => {
            if (!isAuthed) {
              e.preventDefault();
              router.navigate(SCREENS_PATHS.AUTH.LOGIN);
            }
          },
        }}
      />
      <Tabs.Screen
        name="more"
        options={{
          tabBarIcon: ({ color, focused }) => (
            <MoreIcon color={color} focused={focused} />
          ),
          tabBarLabel: ({ color }) => (
            <Text style={[styles.tabBarLabelStyle, { color }]}>
              {t("tabs.more")}
            </Text>
          ),
        }}
      />
    </Tabs>
  );
};

const styles = StyleSheet.create({
  tabBarStyle: {
    height: 70,
    paddingHorizontal: 20,
    position: "relative",
    paddingTop: 7,
    marginHorizontal: 15,
    backgroundColor: Colors.white,
    borderRadius: 50,
  },
  tabBarLabelStyle: {
    marginTop: 5,
    fontFamily: "Azer_Regular",
    height: 20,
  },
});

export default AppLayout;
