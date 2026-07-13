import Colors from '@/themes/colors';
import { AntDesign } from '@expo/vector-icons';
import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Dimensions,
  Modal,
  PanResponder,
  StyleSheet,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import ImageWithLoader from '../Loaders';
import Pressable from '../Pressable';

interface ImageViewerProps {
  visible: boolean;
  imageUrl: string;
  onClose: () => void;
}

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

/**
 * Simple ImageViewer that supports smooth pinch-to-zoom and double-tap to toggle zoom.
 * - Keeps implementation minimal and smooth using Animated.
 * - No panning for simplicity (image stays centered while zooming).
 */
const ImageViewer: React.FC<ImageViewerProps> = ({ visible, imageUrl, onClose }) => {
  const scale = useRef(new Animated.Value(1)).current; // animated scale (1 = original)
  const opacity = useRef(new Animated.Value(0)).current;

  const lastScale = useRef(1);
  const initialPinchDistance = useRef(0);
  const initialScale = useRef(1);

  const DOUBLE_TAP_DELAY = 300; // ms
  const lastTap = useRef<number | null>(null);
  const ZOOM_MAX = 3;
  const ZOOM_MIN = 1;
  const DOUBLE_TAP_ZOOM = 2;

  useEffect(() => {
    if (visible) {
      Animated.timing(opacity, {
        toValue: 1,
        duration: 250,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(opacity, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }).start(() => {
        // reset scale when modal closes
        lastScale.current = 1;
        scale.setValue(1);
      });
    }
  }, [visible, opacity, scale]);

  // compute distance between two touches
  const getDistance = (touches: any[]) => {
    if (touches.length < 2) return 0;
    const dx = touches[1].pageX - touches[0].pageX;
    const dy = touches[1].pageY - touches[0].pageY;
    return Math.sqrt(dx * dx + dy * dy);
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, gs) => Math.abs(gs.dx) > 2 || Math.abs(gs.dy) > 2 || lastScale.current !== 1,
      onPanResponderGrant: (evt) => {
        if (evt.nativeEvent.touches.length === 2) {
          initialPinchDistance.current = getDistance(evt.nativeEvent.touches);
          initialScale.current = lastScale.current;
        }
      },
      onPanResponderMove: (evt) => {
        if (evt.nativeEvent.touches.length === 2) {
          const currentDistance = getDistance(evt.nativeEvent.touches);
          if (initialPinchDistance.current > 0) {
            const factor = currentDistance / initialPinchDistance.current;
            let newScale = initialScale.current * factor;
            newScale = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, newScale));
            // set value directly for immediate feel
            scale.setValue(newScale);
          }
        }
      },
      onPanResponderRelease: () => {
        // snap to boundaries with spring for smoothness
        scale.stopAnimation((value: number) => {
          let target = value;
          if (value < ZOOM_MIN) target = ZOOM_MIN;
          if (value > ZOOM_MAX) target = ZOOM_MAX;

          lastScale.current = target;
          Animated.spring(scale, {
            toValue: target,
            useNativeDriver: true,
            tension: 80,
            friction: 12,
          }).start();
        });
        // reset pinch state
        initialPinchDistance.current = 0;
        initialScale.current = lastScale.current;
      },
    })
  ).current;

  const handleTap = () => {
    const now = Date.now();
    if (lastTap.current && now - lastTap.current < DOUBLE_TAP_DELAY) {
      // double tap -> toggle zoom
      const newZoom = lastScale.current > 1 ? 1 : DOUBLE_TAP_ZOOM;
      lastScale.current = newZoom;
      Animated.spring(scale, {
        toValue: newZoom,
        useNativeDriver: true,
        tension: 80,
        friction: 12,
      }).start();
      lastTap.current = null;
    } else {
      lastTap.current = now;
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      statusBarTranslucent
      animationType="none"
      onRequestClose={onClose}
    >
      <Animated.View style={[styles.container, { opacity, backgroundColor: 'rgba(0,0,0,0.9)' }]}>
        <Animated.View
          style={[
            styles.closeButton,
            {
              opacity,
              transform: [
                {
                  translateY: opacity.interpolate({ inputRange: [0, 1], outputRange: [-40, 0] }),
                },
              ],
            },
          ]}
        >
          <Pressable
            onPress={onClose}
            backgroundColor={Colors.secondary}
            className="w-[40] h-[40] justify-center items-center"
            rounded={50}
            icon={<AntDesign name="close" size={20} color={Colors.white} />}
          />
        </Animated.View>

        <View style={styles.imageContainer} {...panResponder.panHandlers}>
          <TouchableWithoutFeedback onPress={handleTap}>
            <Animated.View
              style={{
                transform: [{ scale }],
                width: SCREEN_WIDTH * 0.95,
                height: SCREEN_HEIGHT * 0.8,
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <ImageWithLoader
                source={{ uri: imageUrl }}
                style={styles.image}
                resizeMode="contain"
              />
            </Animated.View>
          </TouchableWithoutFeedback>
        </View>
      </Animated.View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButton: {
    position: 'absolute',
    top: 50,
    right: 20,
    zIndex: 10,
  },
  imageContainer: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
});

export default ImageViewer;