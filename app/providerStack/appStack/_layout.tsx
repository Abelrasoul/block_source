import Header from '@/comman/Header';
import ContactSupportFab from '@/components/ContactSupportFab';
import { SCREENS, SCREENS_PATHS } from '@/utils/screensPaths';
import { Stack, useRouter } from 'expo-router';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// Matches ProviderTabBar's own math (wrap bottom 16 + paddingTop 10 + 65 bar
// height + its bottom-inset padding) so the FAB clears the floating tab bar
// on every device instead of a fixed offset that only works when the device's
// bottom inset happens to be small.
const TAB_BAR_HEIGHT = 16 + 10 + 65;
const FAB_GAP = 12;

/*
  Outer provider stack.

  - (tabs): the bottom-tab navigator (home / orders / products / notifications).
            Rendered with no header — each tab supplies its own.
  - orderDetails / chat / wallet / contact / ratings / statistics: pushed ON TOP
    of the tabs as full-screen stack screens. They keep the shared stack-style
    Header for back navigation.
  - A floating contact FAB is overlaid on ALL provider screens (support + WhatsApp).
*/
const ProviderAppLayout = () => {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const fabBottom = TAB_BAR_HEIGHT + Math.max(insets.bottom, 8) + FAB_GAP;

  return (
    <View style={{ flex: 1 }}>
      <Stack
        screenOptions={{
          header: (props) => <Header {...props} type="stack" isProvider />,
          headerTransparent: true,
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name={SCREENS.ORDERDETAILS} />
        <Stack.Screen name={SCREENS.CHAT} />
        <Stack.Screen name={SCREENS.WALLET} options={{ headerShown: false }} />
        <Stack.Screen name={SCREENS.INVOICES} />
        <Stack.Screen name={SCREENS.PROVIDER_CONTACT} />
        <Stack.Screen name={SCREENS.PROVIDER_RATINGS} />
        <Stack.Screen name={SCREENS.PROVIDER_STATISTICS} />
        <Stack.Screen name={SCREENS.PROVIDER_CREATE_PRODUCT} options={{ headerShown: false }} />
        <Stack.Screen name={SCREENS.PROVIDER_EDIT_PRODUCT} options={{ headerShown: false }} />
      </Stack>

      <ContactSupportFab
        bottomOffset={fabBottom}
        onContactSupport={() => router.push(SCREENS_PATHS.PROVIDER.CONTACT as any)}
        whatsappNumber="966508860113"
      />
    </View>
  );
};

export default ProviderAppLayout;
