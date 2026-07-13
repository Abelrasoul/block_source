import { FontAwesome } from '@expo/vector-icons';
import React, { useState } from 'react';
import { TouchableOpacity, View } from 'react-native';

interface RateStarsProps {
  maxStars?: number;
  size?: number;
  color?: string;
  initialRating?: number;
  onRate?: (rating: number) => void;
}

const RateStars: React.FC<RateStarsProps> = ({
  maxStars = 5,
  size = 24,
  color = '#FFD700',
  initialRating = 0,
  onRate,
}) => {
  const [rating, setRating] = useState(initialRating);

  const handlePress = (index: number) => {
    setRating(index);
    if (onRate) onRate(index);
  };

  return (
    <View className='flex-row items-center my-1'>
      {Array.from({ length: maxStars }, (_, i) => {
        const starNumber = i + 1;
        return (
          <TouchableOpacity
            key={starNumber}
            onPress={() => handlePress(starNumber)}
            activeOpacity={0.7}
            className='mx-1'
          >
            <FontAwesome
              name={starNumber <= rating ? 'star' : 'star-o'}
              size={size}
              color={color}
            />
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

export default RateStars;
