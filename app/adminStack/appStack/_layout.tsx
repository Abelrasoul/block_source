import Header from "@/comman/Header";
import { SCREENS } from "@/utils/screensPaths";
import { Stack } from "expo-router";

const AdminAppLayout = () => {
  return (
    <Stack
      screenOptions={{
        header: (props) => <Header {...props} type="stack" />,
        headerTransparent: true,
        animation: "slide_from_right",
      }}
    >
      <Stack.Screen name="orders" options={{ headerShown: false }} />
      <Stack.Screen name={SCREENS.ORDERDETAILS} />
    </Stack>
  );
};

export default AdminAppLayout;
