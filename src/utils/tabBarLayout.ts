import { Platform } from "react-native";

// The customer floating tab bar (app/(tabs)/_layout.tsx) lifts itself off the
// screen edge by this many px on devices with a small/no safe-area inset.
export const TAB_BAR_BASE_LIFT = Platform.OS === "ios" ? 30 : 50;
export const TAB_BAR_HEIGHT = 70;

// Extra breathing room above the device's actual safe-area inset, used when
// the inset is large enough to need more lift than TAB_BAR_BASE_LIFT gives.
const INSET_GAP = Platform.OS === "ios" ? 10 : 16;

// How far the tab bar's bottom edge sits above the screen's bottom edge.
// Never less than the existing default (so devices that already look right
// don't change) — only grows on devices whose inset needs more clearance.
export const tabBarBottomOffset = (insetsBottom: number) =>
  Math.max(TAB_BAR_BASE_LIFT, insetsBottom + INSET_GAP);

// How far a floating element's bottom edge must sit to clear the tab bar.
export const tabBarClearance = (insetsBottom: number, gap = 12) =>
  tabBarBottomOffset(insetsBottom) + TAB_BAR_HEIGHT + gap;
