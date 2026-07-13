import Colors from '@/themes/colors';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  Linking,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

// Animated FAB so it can fade/scale in on mount (subtle entrance).
const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

type ContactSupportFabProps = {
  // Distance from the screen's bottom edge that already clears the host
  // stack's own floating tab bar — computed by the caller, since each tab
  // bar (provider vs customer) has different height/lift math.
  bottomOffset: number;
  onContactSupport: () => void;
  whatsappNumber?: string;
};

// Floating contact FAB (support + WhatsApp) shown on every screen of a stack.
const ContactSupportFab = ({
  bottomOffset,
  onContactSupport,
  whatsappNumber,
}: ContactSupportFabProps) => {
  const [contactOpen, setContactOpen] = useState(false);

  const openSupport = () => {
    setContactOpen(false);
    onContactSupport();
  };

  const openWhatsapp = () => {
    setContactOpen(false);
    if (!whatsappNumber) return;
    // openURL rejects if no app/browser can handle the link — swallow it so
    // it doesn't surface as an unhandled promise rejection.
    Linking.openURL(`https://wa.me/${whatsappNumber}`).catch(() => {});
  };

  return (
    <>
      <AnimatedTouchable
        entering={FadeIn.duration(400).delay(300)}
        style={[styles.fab, { bottom: bottomOffset }]}
        activeOpacity={0.85}
        onPress={() => setContactOpen(true)}
      >
        <Ionicons name="chatbubble-ellipses-outline" size={20} color={Colors.white} />
      </AnimatedTouchable>

      <Modal
        visible={contactOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setContactOpen(false)}
      >
        <Pressable style={styles.backdrop} onPress={() => setContactOpen(false)}>
          {/* Card captures its own taps so they don't dismiss the popup */}
          <Pressable style={[styles.popup, { bottom: bottomOffset + 44 + 10 }]} onPress={() => {}}>
            <TouchableOpacity style={styles.option} activeOpacity={0.7} onPress={openSupport}>
              <View style={[styles.optionIcon, { backgroundColor: '#17183f1A' }]}>
                <Ionicons name="headset-outline" size={20} color={Colors.tabsHeaderBackground} />
              </View>
              <Text style={styles.optionLabel}>تواصل مع الدعم</Text>
            </TouchableOpacity>

            <View style={styles.optionDivider} />

            <TouchableOpacity style={styles.option} activeOpacity={0.7} onPress={openWhatsapp}>
              <View style={[styles.optionIcon, { backgroundColor: '#25D3661A' }]}>
                <Ionicons name="logo-whatsapp" size={20} color="#25D366" />
              </View>
              <Text style={styles.optionLabel}>تواصل واتساب</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    left: 16,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  popup: {
    position: 'absolute',
    left: 16,
    backgroundColor: Colors.white,
    borderRadius: 16,
    paddingVertical: 6,
    minWidth: 220,
    elevation: 10,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  optionIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.darkGray,
  },
  optionDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.gray,
    marginHorizontal: 12,
  },
});

export default ContactSupportFab;
