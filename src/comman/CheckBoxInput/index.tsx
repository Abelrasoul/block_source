import Colors from '@/themes/colors';
import AntDesign from '@expo/vector-icons/AntDesign';
import React, { useCallback, useEffect, useState } from 'react';
import { Animated, TouchableOpacity } from 'react-native';
import Text from '../Text';

interface CheckBoxInputProps {
  label?: string;
  checked?: boolean;
  onChange?: (checked: boolean) => void;
}

const CheckBoxInput: React.FC<CheckBoxInputProps> = ({ label, checked = false, onChange }) => {
  const [isChecked, setIsChecked] = useState(checked);

  const scaleAnim = React.useRef(new Animated.Value(1)).current;

  const animateCheck = (checked: boolean) => {
    Animated.sequence([
      Animated.spring(scaleAnim, {
        toValue: 1.2,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 4,
        useNativeDriver: true,
      }),
    ]).start();
  };

  useEffect(() => {
    animateCheck(isChecked);
  }, [isChecked]);

  const toggleCheck = useCallback(() => {
    const newValue = !isChecked;
    setIsChecked(newValue);
    onChange?.(newValue);
  }, [isChecked, onChange]);

  useEffect(() => {
    setIsChecked(checked);
  }, [checked]);

  return (
    <TouchableOpacity
      onPress={toggleCheck}
      activeOpacity={0.8}
      className='flex-row items-center space-x-2'
    >
      <Animated.View
        style={{
          width: 22,
          height: 22,
          borderWidth: 1.5,
          borderColor: isChecked ? Colors.background : Colors.lightGray,
          borderRadius: 4,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: isChecked ? Colors.secondary : 'transparent',
          transform: [{ scale: scaleAnim }],
        }}
      >
        {isChecked && <AntDesign name="check" size={15} color={Colors.background} />}
      </Animated.View>
      { label &&  <Text type='p3' className='mx-2'>{label}</Text>}
    </TouchableOpacity>
  );
};

export default CheckBoxInput;
