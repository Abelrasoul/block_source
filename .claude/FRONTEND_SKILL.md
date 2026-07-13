# Frontend Design Skill — Balak App

## Colors (src/themes/colors.ts)
Always use Colors from @/themes/colors — never hardcode hex values.
Key tokens: Colors.primary, Colors.secondary, Colors.background,
Colors.white, Colors.darkGray, Colors.lightTextGray, Colors.surface,
Colors.screenBG, Colors.tabsHeaderBackground

## Typography
Use the shared <Text> component from @/comman
Types: h1-h4, p1-p4

## Layout Rules
- RTL: always use I18nManager.isRTL for flex direction
- All Arabic text: textAlign: 'right'
- Safe area: use SafeAreaView from react-native-safe-area-context
- Padding: standard 16px horizontal

## Cards
- borderRadius: 14-16
- shadow: shadowOpacity 0.06, shadowRadius 8, elevation 3
- background: Colors.white

## Icons
Use Ionicons from @expo/vector-icons only

## No external libraries
Only use what is already installed in the project
