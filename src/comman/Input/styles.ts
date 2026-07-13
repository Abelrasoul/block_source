import Colors from "@/themes/colors";
import { I18nManager, StyleSheet } from "react-native";

export default StyleSheet.create({
  label: {
    marginBottom: 10,
    writingDirection: I18nManager?.isRTL ? "rtl" : "ltr",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    height: 56,
    paddingHorizontal: 10,
    borderColor: Colors.gray,
    borderWidth: 1,
    backgroundColor: Colors.background,
    borderRadius: 10,
  },
  input: {
    color: Colors.darkGray,
    fontSize: 16,
    fontFamily: "Azer_Regular",
    flex: 1,
    marginHorizontal: 5,
    height: "100%",
  },
  writingDirection: {
    writingDirection: I18nManager?.isRTL ? "rtl" : "ltr",
  },
});
