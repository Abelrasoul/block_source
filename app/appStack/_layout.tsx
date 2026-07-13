import { Header } from "@/comman";
import { useAppSelector } from '@/hooks/reduxHooks';
import { SCREENS } from "@/utils/screensPaths";
import { Stack } from "expo-router";

const AppStackLayout = () => {
  const { isAuthed } = useAppSelector(state => state.auth);

  return (
    <Stack screenOptions={{
      header: (props) => <Header {...props} type="stack" />,
      headerTransparent: true,
    }}>
      <Stack.Protected guard={!isAuthed}>
        <Stack.Screen options={{ headerShown: false }} name="login" />
      </Stack.Protected>
      <Stack.Screen name={SCREENS.SETTINGS} />
      <Stack.Screen name={SCREENS.PROVIDERS} />
      <Stack.Screen name={SCREENS.PRODUCT} />
      <Stack.Screen name={SCREENS.RATES} />
      <Stack.Screen name={SCREENS.LOCATION} />
      <Stack.Screen name={SCREENS.CONTACTUS} />
      <Stack.Screen name={SCREENS.PREORDER} />
      <Stack.Screen name={SCREENS.INVOICES} />
      <Stack.Screen name={SCREENS.WALLET} />
      <Stack.Screen name={SCREENS.BANK_ACCOUNTS} />
      <Stack.Screen name={SCREENS.ADD_NEW_BANK_ACCOUNT} />
      <Stack.Screen name={SCREENS.EDIT_BANK_ACCOUNT} />
      <Stack.Screen
        name={SCREENS.FACTORY}
        options={({ route }) => ({
          title: (route.params as { name: string })?.name,
        })}
      />
      <Stack.Protected guard={isAuthed}>
        <Stack.Screen name={SCREENS.MYADDRESSES} />
        <Stack.Screen name={SCREENS.PROFILE} />
        <Stack.Screen name={SCREENS.NOTIFICATIONS} />
        <Stack.Screen name={SCREENS.ORDERDETAILS} />
        <Stack.Screen name={SCREENS.CHAT} />
        <Stack.Screen name={SCREENS.MARKETING_CODE} />
        <Stack.Screen name={SCREENS.VERIFY} options={{ headerShown: false }} />
      </Stack.Protected>
    </Stack>
  )
}

export default AppStackLayout;