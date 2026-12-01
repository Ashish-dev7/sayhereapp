import React from 'react';
import { Platform, View, ViewStyle, StyleProp } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeInUp } from 'react-native-reanimated';

type FadeVariant = 'fadeIn' | 'fadeInDown' | 'fadeInUp';

interface WebSafeAnimatedViewProps {
  variant?: FadeVariant;
  delay?: number;
  duration?: number;
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
}

/**
 * Shows a smooth fade animation on native.
 * On web, renders immediately without entering prop to avoid
 * Reanimated 4.x opacity:0 / no-trigger bug on web.
 */
export function WebSafeAnimatedView({
  variant = 'fadeInDown',
  delay = 0,
  duration = 340,
  style,
  children,
}: WebSafeAnimatedViewProps) {
  if (Platform.OS === 'web') {
    return <View style={style}>{children}</View>;
  }

  const animation =
    variant === 'fadeIn'
      ? FadeIn.duration(duration).delay(delay)
      : variant === 'fadeInUp'
        ? FadeInUp.duration(duration).delay(delay)
        : FadeInDown.duration(duration).delay(delay);

  return (
    <Animated.View entering={animation} style={style}>
      {children}
    </Animated.View>
  );
}
