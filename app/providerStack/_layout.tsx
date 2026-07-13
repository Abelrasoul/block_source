// import { useAppSelector } from "@/hooks/reduxHooks";
// import { useScreenStatusBar } from '@/hooks/useScreenStatusBar';
// import { Stack } from "expo-router";

// const ProviderLayout = () => {
//   const { isAuthed, user } = useAppSelector(state => state.auth);
//   const userType = user?.userType;
//   useScreenStatusBar({ style: 'dark' });

//   return (
//     <Stack screenOptions={{ headerShown: false }}>
//       <Stack.Protected guard={!isAuthed}>
//         <Stack.Screen name="authStack" />
//       </Stack.Protected>
//       <Stack.Protected guard={isAuthed && userType === 'provider'}>
//         <Stack.Screen name="appStack" />
//       </Stack.Protected>
//     </Stack>
//   )
// }

// export default ProviderLayout;
import { useAppSelector } from "@/hooks/reduxHooks";
import { useScreenStatusBar } from "@/hooks/useScreenStatusBar";
import { Stack } from "expo-router";

const ProviderLayout = () => {
  const { isAuthed, user } = useAppSelector((state) => state.auth);
  const userType = user?.userType;

  useScreenStatusBar({ style: "dark" });

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={!isAuthed || userType !== "provider"}>
        <Stack.Screen name="authStack" />
      </Stack.Protected>
      <Stack.Protected guard={isAuthed && userType === "provider"}>
        <Stack.Screen name="appStack" />
      </Stack.Protected>
    </Stack>
  );
};

export default ProviderLayout;
