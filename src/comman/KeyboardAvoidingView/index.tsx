import { cssInterop } from "nativewind";
import React from "react";
import { Platform, StyleProp, ViewStyle } from "react-native";
import { KeyboardAvoidingView as KCKeyboardAvoidingView } from "react-native-keyboard-controller";

/**
 * KeyboardAvoidingView
 * --------------------
 * Centralized keyboard-avoiding container backed by
 * `react-native-keyboard-controller`.
 *
 * Why not the old implementation?
 *   The previous version was a plain <View> that pushed content up via a
 *   redux-driven `paddingBottom`. Combined with the OS resizing the window it
 *   caused double-shifting, layout jumps and per-screen offset hacks.
 *
 * This version uses a single, frame-synced mechanism that behaves
 * consistently on Android (edge-to-edge / ime insets) and iOS. Use it for
 * non-scrolling layouts or layouts with an action pinned to the bottom
 * (e.g. a submit button or a chat input bar). For scrollable forms prefer
 * <KeyboardAwareScrollView>.
 */

// Allow NativeWind `className` on the 3rd-party component.
cssInterop(KCKeyboardAvoidingView, { className: "style" });

interface KeyboardAvoidingViewProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  className?: string;
  /**
   * How the view reacts to the keyboard. Defaults to "padding", which is the
   * stable choice on both platforms — avoid "height" (legacy Android hack).
   */
  behavior?: "padding" | "height" | "position";
  /** Extra gap kept between the keyboard and the content (e.g. for headers). */
  keyboardVerticalOffset?: number;
  /**
   * @deprecated No longer used. Kept so existing call sites keep compiling
   * while they are migrated.
   */
  screenName?: string;
}

const KeyboardAvoidingView: React.FC<KeyboardAvoidingViewProps> = ({
  children,
  style,
  className,
  behavior = Platform.OS === "ios" ? "padding" : "height",
  keyboardVerticalOffset = 0,
}) => {
  return (
    <KCKeyboardAvoidingView
      behavior={behavior}
      keyboardVerticalOffset={keyboardVerticalOffset}
      style={style}
      className={className}
    >
      {children}
    </KCKeyboardAvoidingView>
  );
};

export default KeyboardAvoidingView;
