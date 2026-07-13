import Colors from '@/themes/colors';
import React from 'react';
import {
  ActivityIndicator,
  StyleProp,
  StyleSheet,
  TextStyle,
  TouchableOpacity,
  TouchableOpacityProps,
  View,
  ViewStyle
} from 'react-native';
import Text from '../Text';
import { TextTypes } from '../Text/TextTypes';

type PressableProps = TouchableOpacityProps & {
  onPress: () => void;
  icon?: React.ReactNode;
  text?: string;
  textSize?: TextTypes;
  textStyle?: StyleProp<TextStyle>;
  containerStyle?: StyleProp<ViewStyle>;
  iconPosition?: 'left' | 'right';
  rounded?: number;
  shadow?: boolean;
  backgroundColor?: string;
  className?: string;
  loader?: boolean
};

const Pressable: React.FC<PressableProps> = ({
  onPress,
  icon,
  text,
  textStyle,
  textSize,
  containerStyle,
  iconPosition = 'left',
  rounded,
  shadow,
  backgroundColor,
  className,
  children,
  loader,
  ...props
}) => {
  const renderContent = () => {
    if (iconPosition === 'left') {
      return (
        <>
          {icon && <View style={text ? styles.iconLeft : undefined}>{icon}</View>}
          {text && <Text type={textSize} style={[styles.text, textStyle]}>{text}</Text>}
        </>
      );
    } else {
      return (
        <>
          {text && <Text type={textSize} style={[styles.text, textStyle]}>{text}</Text>}
          {icon && <View style={text ? styles.iconRight : undefined}>{icon}</View>}
        </>
      );
    }
  };

  return (
    <TouchableOpacity
      disabled={loader}
      activeOpacity={0.7}
      onPress={onPress}
      style={[
        styles.button,
        { borderRadius: rounded ?? 8, backgroundColor: backgroundColor ?? '#eee' },
        shadow && styles.shadow,
        containerStyle,
        props?.disabled && { opacity: 0.5 }
      ]}
      className={className}
      {...props}
    >
      {
        loader ? <ActivityIndicator color={Colors.white} /> : (
          <View style={styles.content}>
            {children ?? renderContent()}
          </View>
        )
      }
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    borderRadius: 8,
    backgroundColor: '#eee',
    justifyContent: 'center',
    alignItems: 'center'
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconLeft: {
    marginRight: 6,
  },
  iconRight: {
    marginLeft: 6,
  },
  text: {
    fontSize: 16,
  },
  shadow: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3.84,
    elevation: 5,
  },
});

export default Pressable;