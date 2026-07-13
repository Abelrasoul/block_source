import { fontCreator } from '@/themes/font';
import React, { ReactNode } from 'react';
import { I18nManager, Text as RNText, TextProps } from 'react-native';
import { TextTypes } from './TextTypes';

interface TextAdditionalProps {
  type?: TextTypes;
  children: ReactNode;
}

const Text: React.FC<TextProps & TextAdditionalProps> = props => {
  const {type, children} = props;
  const rtl = I18nManager?.isRTL

  return (
    <RNText
      {...props}
      style={[fontCreator(type), { writingDirection: rtl ? "rtl" : "ltr" }, props.style]}>
      {children}
    </RNText>
  );
};

export default Text;