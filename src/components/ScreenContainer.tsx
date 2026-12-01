import React from 'react';
import { Platform, StyleSheet, View, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';

interface ScreenContainerProps {
  children: React.ReactNode;
  style?: ViewStyle;
  edges?: ('top' | 'bottom' | 'left' | 'right')[];
}

export function ScreenContainer({
  children,
  style,
  edges = ['top', 'left', 'right'],
}: ScreenContainerProps) {
  const { theme } = useApp();

  if (Platform.OS === 'web') {
    return (
      <View style={[styles.webRoot, { backgroundColor: theme.colors.background }]}>
        <SafeAreaView edges={edges} style={[styles.safe, style]}>
          {children}
        </SafeAreaView>
      </View>
    );
  }

  return (
    <LinearGradient
      colors={theme.gradients.skySoft}
      style={[styles.gradient, { backgroundColor: theme.colors.background }]}
    >
      <SafeAreaView edges={edges} style={[styles.safe, style]}>
        {children}
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  webRoot: {
    flex: 1,
    minHeight: '100%' as unknown as number,
  },
  safe: {
    flex: 1,
  },
});
