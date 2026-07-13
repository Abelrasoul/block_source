import Colors from '@/themes/colors';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';


interface LinearGradientViewProps {
  children: React.ReactNode;
  colors?: string[];
}

const LinearGradientView = ({ children, colors }: LinearGradientViewProps) => {
  return (
    <LinearGradient
      colors={colors as any ?? [Colors.warmPastel, Colors.linen]}
      locations={[0, 0.2]}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={{ flex: 1 }}
    >
      {children}
    </LinearGradient>
  );
};

export default LinearGradientView;
