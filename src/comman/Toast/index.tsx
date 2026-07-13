import { hideToast } from '@/features/toaster';
import { useAppDispatch, useAppSelector } from '@/hooks/reduxHooks';
import React, { useEffect } from 'react';
import { Animated, StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const Toast = () => {
  const dispatch = useAppDispatch();
  const insets = useSafeAreaInsets();
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const animation = React.useRef(new Animated.Value(0)).current;
  const {message, visible} = useAppSelector(state => state.toast);

  useEffect(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    animation.stopAnimation();
    if (visible) {
      Animated.timing(animation, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }).start(() => {
        timerRef.current = setTimeout(() => {
          Animated.timing(animation, {
            toValue: 0,
            duration: 200,
            useNativeDriver: true,
          }).start(() => {
            dispatch(hideToast());
          });
        }, 3000);
      });
    }
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      animation.stopAnimation();
    };
  }, [visible, animation, dispatch]);

  if (!visible) return null;

  return (
    <Animated.View
      style={[
        styles.toastContainer,
        { top: insets.top + 12 },
        {
          opacity: animation,
          transform: [
            {
              translateY: animation.interpolate({
                inputRange: [0, 1],
                outputRange: [-50, 0],
              }),
            },
          ],
        },
      ]}>
      <Text style={styles.toastMessage}>{message}</Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  toastContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.7)',
    padding: 10,
    marginHorizontal: 20,
    borderRadius: 5,
    zIndex: 1000,
  },
  toastMessage: {
    color: '#fff',
    textAlign: 'center',
  },
});

export default Toast;