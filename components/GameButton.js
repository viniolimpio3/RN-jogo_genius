import React from 'react';
import { TouchableOpacity, Animated } from 'react-native';

const GameButton = ({ 
  color, 
  activeColor, 
  isActive, 
  onPress, 
  disabled, 
  animation, 
  size 
}) => {
  return (
    <Animated.View style={{ transform: [{ scale: animation }] }}>
      <TouchableOpacity
        style={[
          {
            width: size,
            height: size,
            borderRadius: 20,
            margin: 5,
            elevation: 5,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 5,
            backgroundColor: isActive ? activeColor : color,
            opacity: disabled ? 0.6 : 1,
          }
        ]}
        onPress={onPress}
        disabled={disabled}
        activeOpacity={0.8}
      />
    </Animated.View>
  );
};

export default GameButton;