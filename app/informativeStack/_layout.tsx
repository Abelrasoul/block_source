import { Header } from "@/comman";
import { Stack } from "expo-router";
const InformativeStachLayout = () => {
  return(
    <Stack screenOptions={{ 
      header: (props) => <Header {...props} />,
      headerTransparent: true,
     }}>
      <Stack.Screen name="termsAndConditions" />
      <Stack.Screen name="aboutUs" />
      <Stack.Screen name="policy" />
    </Stack>
  )
}

export default InformativeStachLayout;