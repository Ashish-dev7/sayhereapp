import React from 'react';
import { Pressable, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { Radii, Shadows, Spacing } from '../constants/theme';
import { useApp } from '../context/AppContext';
import { WebSafeAnimatedView } from './WebSafeAnimatedView';

interface CardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  delay?: number;
}

export function DearCard({ children, style, onPress, delay = 0 }: CardProps) {
  const { theme } = useApp();

  const content = (
    <WebSafeAnimatedView
      variant="fadeInDown"
      delay={delay}
      style={[
        styles.card,
        {
          backgroundColor: theme.colors.card,
          borderColor: theme.colors.border,
          shadowColor: theme.colors.primary,
        },
        style,
      ]}
    >
      {children}
    </WebSafeAnimatedView>
  );

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [pressed && styles.pressed]}
      >
        {content}
      </Pressable>
    );
  }

  return <View>{content}</View>;
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radii.lg,
    borderWidth: 1,
    padding: Spacing.lg,
    ...Shadows.card,
  },
  pressed: {
    opacity: 0.92,
    transform: [{ scale: 0.99 }],
  },
});
