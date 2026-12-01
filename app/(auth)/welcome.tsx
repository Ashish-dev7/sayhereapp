import React, { useState } from 'react';
import { Image, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Gradients, Radii, Shadows, Spacing, Typography } from '@/src/constants/theme';
import { useApp } from '@/src/context/AppContext';
import { WebSafeAnimatedView } from '@/src/components/WebSafeAnimatedView';

const SLIDES = [
  {
    icon: 'book-outline' as const,
    title: 'A quiet home for your thoughts',
    body: 'Write freely every day. All your diary entries, mood check-ins, and photos stay completely private by default.',
  },
  {
    icon: 'lock-closed-outline' as const,
    title: 'Private first, always',
    body: 'Save entries offline with automatic local drafts. Nothing is ever shared unless you explicitly choose to publish.',
  },
  {
    icon: 'sparkles-outline' as const,
    title: 'Gentle community storytelling',
    body: 'When you feel ready, share a story under a username or anonymously, and read reflections from others.',
  },
];

export default function WelcomeScreen() {
  const [step, setStep] = useState(0);
  const { completeOnboarding } = useApp();
  const router = useRouter();

  const slide = SLIDES[step];
  const isLast = step === SLIDES.length - 1;

  const handleNext = async () => {
    if (!isLast) {
      setStep((s) => s + 1);
      return;
    }
    await completeOnboarding();
    router.replace('/(auth)/login');
  };

  const handleSkip = async () => {
    await completeOnboarding();
    router.replace('/(auth)/login');
  };

  const isWeb = Platform.OS === 'web';

  return (
    <View
      style={[
        styles.container,
        isWeb && ({ minHeight: '100vh', backgroundImage: `linear-gradient(to bottom, ${Colors.secondary}, #EDF4FD, ${Colors.background})` } as never),
      ]}
    >
      {!isWeb && (
        <LinearGradient colors={Gradients.welcomeHero} style={StyleSheet.absoluteFill} />
      )}
      <SafeAreaView style={styles.safe}>
        <View style={styles.topRow}>
          <View style={styles.brandRow}>
            <Image
              source={require('../../assets/images/sayhere-logo.png')}
              style={styles.brandLogo}
            />
            <Text style={styles.brand}>sayhere</Text>
          </View>
          <Pressable onPress={handleSkip} hitSlop={10}>
            <Text style={styles.skipText}>Skip</Text>
          </Pressable>
        </View>

        <View style={styles.center}>
          <WebSafeAnimatedView
            key={`icon-${step}`}
            variant="fadeIn"
            duration={350}
            style={styles.iconWrapper}
          >
            <View style={styles.iconCircle}>
              <Ionicons name={slide.icon} size={44} color={Colors.primaryDark} />
            </View>
          </WebSafeAnimatedView>

          <WebSafeAnimatedView
            key={`text-${step}`}
            variant="fadeInUp"
            duration={380}
            style={styles.textBlock}
          >
            <Text style={styles.title}>{slide.title}</Text>
            <Text style={styles.body}>{slide.body}</Text>
          </WebSafeAnimatedView>
        </View>

        <View style={styles.bottom}>
          <View style={styles.dots}>
            {SLIDES.map((_, idx) => (
              <View
                key={idx}
                style={[styles.dot, idx === step && styles.dotActive]}
              />
            ))}
          </View>

          <Pressable onPress={handleNext} style={styles.primaryBtn}>
            <LinearGradient
              colors={Gradients.primaryButton}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.btnGradient}
            >
              <Text style={styles.btnText}>
                {isLast ? 'Begin Your Journal' : 'Continue'}
              </Text>
              <Ionicons name="arrow-forward" size={18} color={Colors.white} />
            </LinearGradient>
          </Pressable>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  safe: {
    flex: 1,
    paddingHorizontal: Spacing.xxl,
    justifyContent: 'space-between',
    paddingVertical: Spacing.xl,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  brandLogo: {
    width: 34,
    height: 34,
    borderRadius: 10,
  },
  brand: {
    fontFamily: Typography.serif,
    fontSize: 22,
    fontWeight: '600',
    color: Colors.text,
  },
  skipText: {
    fontFamily: Typography.sans,
    fontSize: 15,
    color: Colors.mutedText,
    fontWeight: '500',
  },
  center: {
    alignItems: 'center',
    paddingHorizontal: Spacing.sm,
  },
  iconWrapper: {
    marginBottom: Spacing.xxl,
  },
  iconCircle: {
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.card,
  },
  textBlock: {
    alignItems: 'center',
  },
  title: {
    fontFamily: Typography.serif,
    fontSize: 28,
    fontWeight: '600',
    color: Colors.text,
    textAlign: 'center',
    marginBottom: Spacing.md,
    lineHeight: 36,
  },
  body: {
    fontFamily: Typography.sans,
    fontSize: 16,
    color: Colors.mutedText,
    textAlign: 'center',
    lineHeight: 24,
  },
  bottom: {
    gap: Spacing.xl,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.accent,
    opacity: 0.5,
  },
  dotActive: {
    width: 24,
    backgroundColor: Colors.primary,
    opacity: 1,
  },
  primaryBtn: {
    borderRadius: Radii.lg,
    overflow: 'hidden',
    ...Shadows.card,
  },
  btnGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingVertical: 16,
  },
  btnText: {
    fontFamily: Typography.sans,
    fontSize: 16,
    fontWeight: '600',
    color: Colors.white,
  },
});
