import { cssInterop } from "nativewind";
import React, { forwardRef } from "react";
import { ScrollView } from "react-native";
import {
  KeyboardAwareScrollView as KCKeyboardAwareScrollView,
  KeyboardAwareScrollViewProps,
} from "react-native-keyboard-controller";

/**
 * KeyboardAwareScrollView
 * -----------------------
 * The standard container for scrollable forms. Automatically scrolls the
 * focused input into view above the keyboard — no manual offsets, no
 * KeyboardAvoidingView wrapper, no per-screen hacks.
 *
 * Sensible defaults are applied:
 *   - bottomOffset: gap kept between the focused input and the keyboard.
 *   - keyboardShouldPersistTaps="handled": taps on buttons work while the
 *     keyboard is open without an extra dismiss tap.
 *   - keyboardDismissMode="interactive": natural drag-to-dismiss on iOS.
 *
 * All props can be overridden per call site.
 */

// Enable NativeWind `className` / `contentContainerClassName`.
cssInterop(KCKeyboardAwareScrollView, {
  className: "style",
  contentContainerClassName: "contentContainerStyle",
});

type Props = KeyboardAwareScrollViewProps & {
  className?: string;
  contentContainerClassName?: string;
};

const KeyboardAwareScrollView = forwardRef<ScrollView, Props>((props, ref) => {
  return (
    <KCKeyboardAwareScrollView
      ref={ref as any}
      bottomOffset={24}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="interactive"
      showsVerticalScrollIndicator={false}
      {...props}
    />
  );
});

KeyboardAwareScrollView.displayName = "KeyboardAwareScrollView";

export default KeyboardAwareScrollView;
