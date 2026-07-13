import Header from '@/comman/Header';
import ProviderTabBar from '@/components/provider/ProviderTabBar';
import { SCREENS } from '@/utils/screensPaths';
import { Tabs } from 'expo-router';

/*
  Provider bottom-tab navigator.

  Declaration order sets state.routes order → [home, index(orders), products,
  settlements, settings, notifications]. The custom tab bar maps the first five
  (TAB_META keys); in RTL the layout engine mirrors the row so الرئيسية (home)
  lands at the far right and الإعدادات (settings) at the far left.

  home / orders / products / settlements / settings render their own in-screen
  headers (headerShown:false). notifications stays REGISTERED but is hidden from
  the bar (not in TAB_META) — it is reached from the header bell icon instead,
  and keeps the shared tabs-style Header.
*/
const ProviderTabsLayout = () => {
  return (
    <Tabs
      initialRouteName={SCREENS.PROVIDER_HOME_SCREEN}
      tabBar={(props) => <ProviderTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen name={SCREENS.PROVIDER_HOME_SCREEN} />
      <Tabs.Screen name={SCREENS.PROVIDER_HOME} />
      <Tabs.Screen name={SCREENS.PROVIDER_PRODUCTS} />
      <Tabs.Screen name={SCREENS.PROVIDER_SETTLEMENTS} />
      <Tabs.Screen name={SCREENS.PROVIDER_SETTINGS} />
      <Tabs.Screen
        name={SCREENS.NOTIFICATIONS}
        options={{
          headerShown: true,
          headerTransparent: true,
          header: (props) => <Header {...props} type="tabs" isProvider />,
        }}
      />
    </Tabs>
  );
};

export default ProviderTabsLayout;
