import React, { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, Pressable, Platform, Dimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import Animated, { FadeIn } from 'react-native-reanimated';
import Colors from '@/constants/colors';
import { useData } from '@/lib/data-context';

const C = Colors.light;

const STEPS = [
  {
    icon: 'sparkles-outline' as const,
    title: 'Welcome to Your Reset',
    description: 'This 30-day system is designed to help you become the best version of yourself. Track habits, build routines, and transform your life.',
    color: C.accent,
  },
  {
    icon: 'checkmark-circle-outline' as const,
    title: 'Track Daily Habits',
    description: 'Your habit tracker includes 10 pre-loaded habits across Health, Mindset, Beauty, Productivity, and Social categories. Tap to mark them complete each day.',
    color: C.categories.health,
  },
  {
    icon: 'sunny-outline' as const,
    title: 'Morning Routine',
    description: 'Follow the time-blocked morning routine to start each day with intention. Customize tasks and priorities to match your lifestyle.',
    color: C.warning,
  },
  {
    icon: 'trending-up-outline' as const,
    title: 'Glow Up Goals',
    description: 'Set transformation goals across Fitness, Skincare, Style, and Mental categories. Track progress and document your before & after journey.',
    color: C.categories.fitness,
  },
  {
    icon: 'refresh-outline' as const,
    title: 'Weekly Reflections',
    description: 'Every Sunday, use the Weekly Reset to reflect on your wins, identify improvements, and set your focus theme for the week ahead.',
    color: C.categories.mindset,
  },
  {
    icon: 'heart-outline' as const,
    title: 'You Are Ready',
    description: 'Your 30-day journey starts now. Remember: progress over perfection. Every small step counts toward becoming that girl.',
    color: C.rose,
  },
];

export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { setOnboardingSeen } = useData();
  const [currentStep, setCurrentStep] = useState(0);

  const handleNext = () => {
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (currentStep < STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      setOnboardingSeen();
      router.replace('/(tabs)');
    }
  };

  const handleSkip = () => {
    setOnboardingSeen();
    router.replace('/(tabs)');
  };

  const step = STEPS[currentStep];
  const isLast = currentStep === STEPS.length - 1;
  const webTopInset = Platform.OS === 'web' ? 67 : 0;

  return (
    <View style={[styles.container, { paddingTop: insets.top + 20 + webTopInset, paddingBottom: insets.bottom + (Platform.OS === 'web' ? 34 : 20) }]}>
      <View style={styles.header}>
        <Pressable onPress={handleSkip} style={({ pressed }) => [pressed && { opacity: 0.6 }]}>
          <Text style={styles.skipText}>Skip</Text>
        </Pressable>
        <View style={styles.dots}>
          {STEPS.map((_, i) => (
            <View key={i} style={[styles.dot, i === currentStep && styles.dotActive]} />
          ))}
        </View>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.centerContent}>
        <Animated.View key={currentStep} entering={FadeIn.duration(400)} style={styles.stepContent}>
          <View style={[styles.iconCircle, { backgroundColor: step.color + '20' }]}>
            <Ionicons name={step.icon} size={48} color={step.color} />
          </View>

          <Text style={styles.stepTitle}>{step.title}</Text>
          <Text style={styles.stepDescription}>{step.description}</Text>

          <View style={styles.stepIndicator}>
            <Text style={styles.stepCount}>{currentStep + 1} / {STEPS.length}</Text>
          </View>
        </Animated.View>
      </View>

      <View style={styles.footer}>
        {currentStep > 0 && (
          <Pressable
            onPress={() => setCurrentStep(currentStep - 1)}
            style={({ pressed }) => [styles.backButton, pressed && { opacity: 0.6 }]}
          >
            <Feather name="arrow-left" size={20} color={C.textSecondary} />
          </Pressable>
        )}
        <Pressable
          onPress={handleNext}
          style={({ pressed }) => [styles.nextButton, pressed && { opacity: 0.8, transform: [{ scale: 0.98 }] }]}
        >
          <Text style={styles.nextButtonText}>{isLast ? "Let's Begin" : 'Next'}</Text>
          {!isLast && <Feather name="arrow-right" size={18} color="#fff" />}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.background, paddingHorizontal: 24 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 40 },
  skipText: { fontFamily: 'DMSans_500Medium', fontSize: 15, color: C.textMuted },
  dots: { flexDirection: 'row', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: C.warmLight },
  dotActive: { backgroundColor: C.accent, width: 24 },
  centerContent: { flex: 1, justifyContent: 'center' },
  stepContent: { alignItems: 'center', paddingHorizontal: 10 },
  iconCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
  },
  stepTitle: { fontFamily: 'PlayfairDisplay_700Bold', fontSize: 26, color: C.text, textAlign: 'center', marginBottom: 16 },
  stepDescription: { fontFamily: 'DMSans_400Regular', fontSize: 16, color: C.textSecondary, textAlign: 'center', lineHeight: 24, maxWidth: 320 },
  stepIndicator: { marginTop: 32 },
  stepCount: { fontFamily: 'DMSans_500Medium', fontSize: 13, color: C.textMuted },
  footer: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 16 },
  backButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: C.card,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: C.cardBorder,
  },
  nextButton: {
    flex: 1,
    backgroundColor: C.accent,
    borderRadius: 16,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  nextButtonText: { fontFamily: 'DMSans_600SemiBold', fontSize: 16, color: '#fff' },
});
