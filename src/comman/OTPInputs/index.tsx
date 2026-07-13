import Colors from "@/themes/colors";
import { useCallback, useRef, useState } from "react";
import {
  LayoutChangeEvent,
  NativeSyntheticEvent,
  StyleSheet,
  TextInput,
  TextInputKeyPressEventData,
  useWindowDimensions,
  View,
} from "react-native";

type OTPInputsProps = {
  length: number;
  otp: string;
  setOtp: (otp: string) => void;
  rtl?: boolean;
  autoFocus?: boolean;
  className?: string;
};

const MAX_CELL_WIDTH = 58;
const MAX_CELL_HEIGHT = 60;
const MAX_GAP = 12;
const MAX_FONT_SIZE = 22;
const MAX_BORDER_RADIUS = 16;

/**
 * OTPInputs
 * ---------
 * One controlled <TextInput> per digit. The component never appends — every
 * keystroke writes a SINGLE sanitized digit to a precise index in an array
 * derived from `otp`, then commits the rejoined string. This eliminates the
 * character-duplication / double-render bug:
 *
 *  - `maxLength={1}` + `selectTextOnFocus` => retyping a filled box replaces
 *    its char instead of producing "old+new".
 *  - `slice(-1)` => even if the platform delivers more than one char for a
 *    single box, only the last digit is kept at that index.
 *  - A genuine multi-char delivery (paste / SMS autofill) is distributed
 *    across the boxes rather than duplicated.
 *  - Focus advances explicitly via refs after the state is derived, so a
 *    digit can't race into two consecutive boxes.
 *
 * Cell size scales down to fit `length` boxes inside the measured container
 * width — at the default size, 6 boxes (email OTP) don't fit on a phone
 * screen the way 4 boxes (phone OTP) do, so the whole cell (width, height,
 * gap, font, radius) is scaled by a single factor instead of overflowing.
 */
const OTPInputs = ({
  length = 4,
  otp,
  setOtp,
  autoFocus = true,
  rtl = true,
  className,
}: OTPInputsProps) => {
  const inputRefs = useRef<(TextInput | null)[]>([]);
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);
  const { width: windowWidth } = useWindowDimensions();
  const [containerWidth, setContainerWidth] = useState(windowWidth);

  const onLayout = useCallback((e: LayoutChangeEvent) => {
    setContainerWidth(e.nativeEvent.layout.width);
  }, []);

  const naturalWidth = length * MAX_CELL_WIDTH + (length - 1) * MAX_GAP;
  const scale = Math.min(1, containerWidth / naturalWidth);
  const cellWidth = MAX_CELL_WIDTH * scale;
  const cellHeight = MAX_CELL_HEIGHT * scale;
  const gap = MAX_GAP * scale;
  const fontSize = MAX_FONT_SIZE * scale;
  const borderRadius = MAX_BORDER_RADIUS * scale;

  // Single source of truth: the per-cell chars are always derived from `otp`.
  const chars = Array.from({ length }, (_, i) => otp[i] ?? "");

  const commit = (next: string[]) =>
    setOtp(next.join("").replace(/\D/g, "").slice(0, length));

  const focusAt = (index: number) => {
    if (index >= 0 && index < length) inputRefs.current[index]?.focus();
  };

  const handleChange = (index: number, text: string) => {
    const digits = text.replace(/\D/g, "");

    // Cleared box.
    if (digits.length === 0) {
      const next = [...chars];
      next[index] = "";
      commit(next);
      return;
    }

    // Paste / SMS autofill: spread the digits across the boxes from here.
    if (digits.length > 1) {
      const next = [...chars];
      let cursor = index;
      for (const digit of digits.split("")) {
        if (cursor >= length) break;
        next[cursor] = digit;
        cursor += 1;
      }
      commit(next);
      focusAt(Math.min(cursor, length - 1));
      return;
    }

    // Single digit -> capture exactly one char at this exact index.
    const next = [...chars];
    next[index] = digits.slice(-1);
    commit(next);
    focusAt(index + 1);
  };

  const handleKeyPress = (
    index: number,
    e: NativeSyntheticEvent<TextInputKeyPressEventData>,
  ) => {
    if (e.nativeEvent.key !== "Backspace") return;
    const next = [...chars];
    if (chars[index]) {
      next[index] = "";
      commit(next);
    } else if (index > 0) {
      next[index - 1] = "";
      commit(next);
      focusAt(index - 1);
    }
  };

  return (
    <View
      onLayout={onLayout}
      style={[styles.container, rtl && styles.rtlContainer, { gap }]}
      className={className}
    >
      {Array.from({ length }).map((_, i) => {
        const char = chars[i];
        const isFocused = focusedIndex === i;
        return (
          <TextInput
            key={i}
            ref={(el) => {
              inputRefs.current[i] = el;
            }}
            value={char}
            onChangeText={(text) => handleChange(i, text)}
            onKeyPress={(e) => handleKeyPress(i, e)}
            onFocus={() => setFocusedIndex(i)}
            onBlur={() => setFocusedIndex((prev) => (prev === i ? null : prev))}
            keyboardType="number-pad"
            inputMode="numeric"
            returnKeyType="done"
            textContentType="oneTimeCode"
            autoComplete="one-time-code"
            autoCorrect={false}
            autoCapitalize="none"
            autoFocus={autoFocus && i === 0}
            selectTextOnFocus
            blurOnSubmit={false}
            maxLength={length}
            style={[
              styles.cell,
              {
                width: cellWidth,
                height: cellHeight,
                fontSize,
                borderRadius,
              },
              char ? styles.activeCell : styles.inactiveCell,
              isFocused && styles.focusedCell,
            ]}
          />
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  rtlContainer: {
    flexDirection: "row-reverse",
  },
  cell: {
    textAlign: "center",
    fontWeight: "600",
    color: Colors.secondary,
    borderWidth: 1,
    borderColor: "#F2EDEA",
    backgroundColor: "#FFFFFF",
    padding: 0,
  },
  activeCell: {
    backgroundColor: "#F9F6F4",
  },
  inactiveCell: {
    backgroundColor: "#FFFFFF",
  },
  focusedCell: {
    borderColor: Colors.secondary,
    borderWidth: 2,
  },
});

export default OTPInputs;
