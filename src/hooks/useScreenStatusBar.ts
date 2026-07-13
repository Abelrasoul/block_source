import { useIsFocused } from "@react-navigation/native";
import { useEffect } from "react";
import { StatusBar } from "react-native";

export const useScreenStatusBar = ({ style = "dark" }) => {
  const isFocused = useIsFocused();

  useEffect(() => {
    if (!isFocused) return;

    const barStyle = style === "light" ? "light-content" : "dark-content";
    StatusBar.setBarStyle(barStyle, true);
  }, [isFocused, style]);
};
