import Colors from '@/themes/colors';
import React, { forwardRef, useCallback, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  ScrollViewProps,
  StyleProp,
  View
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import NoData from '../NoData';

interface ContainerProps extends ScrollViewProps {
  loading?: boolean;
  style?: StyleProp<any>;
  children: React.ReactNode;
  className?: string;
  containerClassName?: string;
  noData?: boolean;
  scrollEnabled?: boolean;
  onRefresh?: () => Promise<void> | void;
  refreshingExternal?: boolean;
  /**
   * Opt-in keyboard-aware scrolling (focused inputs auto-scroll above the
   * keyboard). Off by default so screens that lift their own bottom bars via
   * <KeyboardAvoidingView> are not double-handled.
   */
  keyboardAware?: boolean;
  backgroundOpacity?: number;
}

const Container = forwardRef<ScrollView, ContainerProps>(({
  style,
  children,
  loading,
  containerClassName,
  className,
  noData,
  scrollEnabled = true,
  onRefresh,
  refreshingExternal,
  keyboardAware = false,
  backgroundOpacity = 0.9,
  ...props
}, ref) => {
  const [refreshing, setRefreshing] = useState(false);
  
  const handleRefresh = useCallback(async () => {
    if (!onRefresh) return;
    try {
      setRefreshing(true);
      await onRefresh();
    } finally {
      setRefreshing(false);
    }
  }, [onRefresh]);

  if (loading) {
    return (
      <View className='flex-1 justify-center items-center'>
        <ActivityIndicator color={Colors.secondary} />
      </View>
    );
  }

  if (noData) {
    return <NoData />;
  }

  // When keyboardAware is on, swap the plain ScrollView for the library's
  // KeyboardAwareScrollView so focused inputs auto-scroll above the keyboard.
  const ScrollComponent: any = keyboardAware ? KeyboardAwareScrollView : ScrollView;
  const keyboardAwareProps = keyboardAware
    ? {
        bottomOffset: 120,
        keyboardShouldPersistTaps: 'handled' as const,
        contentContainerStyle: { flexGrow: 1 },
      }
    : {};

  return (
  <View className={`flex-1 ${containerClassName}`} style={{ backgroundColor: `rgba(255,255,255,${backgroundOpacity})` }}>
      <ScrollComponent
        ref={ref}
        className={className}
        style={{ backgroundColor: 'transparent' }} 
        scrollEnabled={scrollEnabled}
        showsVerticalScrollIndicator={false}
        refreshControl={onRefresh ? (
          <RefreshControl
            refreshing={refreshingExternal ?? refreshing}
            onRefresh={handleRefresh}
            tintColor={Colors.secondary}
            colors={[Colors.secondary]}
          />
        ) : undefined}
        {...keyboardAwareProps}
        {...props}
      >
        {children}
      </ScrollComponent>
    </View>
  );
});

Container.displayName = 'Container';

export default Container;