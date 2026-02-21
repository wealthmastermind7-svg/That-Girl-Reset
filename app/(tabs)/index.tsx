import React, { useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, Pressable, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, withSpring } from 'react-native-reanimated';
import Colors from '@/constants/colors';
import { useData, getStreak } from '@/lib/data-context';

const C = Colors.light;

function ProgressRing({ progress, size = 120 }: { progress: number; size?: number }) {
  const animatedWidth = useSharedValue(0);

  useEffect(() => {
    animatedWidth.value = withTiming(progress, { duration: 1200 });
  }, [progress]);

  const barStyle = useAnimatedStyle(() => ({
    width: `${animatedWidth.value}%` as any,
  }));

  return (
    <View style={styles.progressContainer}>
      <View style={styles.progressHeader}>
        <Text style={styles.progressLabel}>30 Day Progress</Text>
        <Text style={styles.progressPercent}>{progress}%</Text>
      </View>
      <View style={styles.progressBarBg}>
        <Animated.View style={[styles.progressBarFill, barStyle]} />
      </View>
    </View>
  );
}

function QuickStatCard({ icon, label, value, color }: { icon: string; label: string; value: string; color: string }) {
  return (
    <View style={[styles.statCard, { borderLeftColor: color }]}>
      <View style={[styles.statIconBg, { backgroundColor: color + '20' }]}>
        <Ionicons name={icon as any} size={18} color={color} />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function QuickNavButton({ icon, label, onPress }: { icon: string; label: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={() => {
        if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onPress();
      }}
      style={({ pressed }) => [styles.navButton, pressed && { opacity: 0.7, transform: [{ scale: 0.97 }] }]}
    >
      <View style={styles.navIconBg}>
        <Ionicons name={icon as any} size={20} color={C.accent} />
      </View>
      <Text style={styles.navLabel}>{label}</Text>
      <Feather name="chevron-right" size={16} color={C.textMuted} />
    </Pressable>
  );
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { currentDay, overallProgress, todayAffirmation, weeklyFocus, habits, routineTasks, hasSeenOnboarding, isLoading } = useData();

  const today = new Date().toISOString().split('T')[0];
  const dailyHabits = habits.filter(h => h.frequency === 'Daily');
  const completedToday = dailyHabits.filter(h => h.completions[today]).length;
  const routineCompleted = routineTasks.filter(t => t.completions[today]).length;
  const daysRemaining = Math.max(30 - currentDay, 0);

  const topStreak = habits.reduce((max, h) => Math.max(max, getStreak(h.completions)), 0);

  useEffect(() => {
    if (!isLoading && !hasSeenOnboarding) {
      router.replace('/onboarding');
    }
  }, [hasSeenOnboarding, isLoading]);

  const webTopInset = Platform.OS === 'web' ? 67 : 0;

  return (
    <ScrollView
      style={[styles.container]}
      contentContainerStyle={[styles.content, {
        paddingTop: insets.top + 16 + webTopInset,
        paddingBottom: insets.bottom + 100,
      }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.greeting}>Day {currentDay} of 30</Text>
          <Text style={styles.title}>Your Reset Journey</Text>
        </View>
        <Pressable
          onPress={() => router.push('/onboarding')}
          style={({ pressed }) => [styles.infoButton, pressed && { opacity: 0.6 }]}
        >
          <Feather name="info" size={20} color={C.textSecondary} />
        </Pressable>
      </View>

      <ProgressRing progress={overallProgress} />

      <View style={styles.affirmationCard}>
        <Feather name="heart" size={16} color={C.rose} />
        <Text style={styles.affirmationText}>{todayAffirmation}</Text>
      </View>

      <View style={styles.focusCard}>
        <Text style={styles.focusLabel}>This Week's Focus</Text>
        <Text style={styles.focusText}>{weeklyFocus}</Text>
        <View style={styles.focusBadge}>
          <Text style={styles.focusBadgeText}>Week {Math.ceil(currentDay / 7)}</Text>
        </View>
      </View>

      <View style={styles.statsRow}>
        <QuickStatCard icon="flame-outline" label="Top Streak" value={`${topStreak}d`} color={C.categories.health} />
        <QuickStatCard icon="checkmark-done-outline" label="Today" value={`${completedToday}/${dailyHabits.length}`} color={C.accent} />
        <QuickStatCard icon="time-outline" label="Days Left" value={`${daysRemaining}`} color={C.categories.mindset} />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <QuickNavButton icon="checkmark-circle-outline" label="Track Habits" onPress={() => router.push('/(tabs)/habits')} />
        <QuickNavButton icon="sunny-outline" label="Morning Routine" onPress={() => router.push('/(tabs)/routine')} />
        <QuickNavButton icon="sparkles-outline" label="Glow Up Goals" onPress={() => router.push('/(tabs)/glowup')} />
        <QuickNavButton icon="refresh-outline" label="Weekly Reset" onPress={() => router.push('/(tabs)/reset')} />
      </View>

      <View style={styles.countdownCard}>
        <Text style={styles.countdownNumber}>{daysRemaining}</Text>
        <Text style={styles.countdownLabel}>days remaining in your reset</Text>
        <View style={styles.countdownDots}>
          {Array.from({ length: 30 }).map((_, i) => (
            <View
              key={i}
              style={[
                styles.countdownDot,
                i < currentDay && styles.countdownDotActive,
              ]}
            />
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.background },
  content: { paddingHorizontal: 20 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 },
  greeting: { fontFamily: 'DMSans_500Medium', fontSize: 14, color: C.accent, marginBottom: 4 },
  title: { fontFamily: 'PlayfairDisplay_700Bold', fontSize: 28, color: C.text },
  infoButton: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  progressContainer: { backgroundColor: C.card, borderRadius: 16, padding: 20, marginBottom: 16, borderWidth: 1, borderColor: C.cardBorder },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  progressLabel: { fontFamily: 'DMSans_600SemiBold', fontSize: 15, color: C.text },
  progressPercent: { fontFamily: 'PlayfairDisplay_700Bold', fontSize: 24, color: C.accent },
  progressBarBg: { height: 8, backgroundColor: C.warmLight, borderRadius: 4, overflow: 'hidden' },
  progressBarFill: { height: '100%', backgroundColor: C.accent, borderRadius: 4 },
  affirmationCard: {
    backgroundColor: C.blushLight,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  affirmationText: { fontFamily: 'PlayfairDisplay_600SemiBold', fontSize: 16, color: C.text, flex: 1, lineHeight: 24 },
  focusCard: { backgroundColor: C.card, borderRadius: 16, padding: 20, marginBottom: 16, borderWidth: 1, borderColor: C.cardBorder },
  focusLabel: { fontFamily: 'DMSans_500Medium', fontSize: 12, color: C.textMuted, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 },
  focusText: { fontFamily: 'DMSans_600SemiBold', fontSize: 17, color: C.text, marginBottom: 12 },
  focusBadge: { backgroundColor: C.accentLight, alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20 },
  focusBadgeText: { fontFamily: 'DMSans_500Medium', fontSize: 12, color: C.accent },
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 24 },
  statCard: {
    flex: 1,
    backgroundColor: C.card,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: C.cardBorder,
    borderLeftWidth: 3,
    alignItems: 'center',
  },
  statIconBg: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  statValue: { fontFamily: 'PlayfairDisplay_700Bold', fontSize: 20, color: C.text },
  statLabel: { fontFamily: 'DMSans_400Regular', fontSize: 11, color: C.textMuted, marginTop: 2 },
  section: { marginBottom: 24 },
  sectionTitle: { fontFamily: 'PlayfairDisplay_700Bold', fontSize: 20, color: C.text, marginBottom: 12 },
  navButton: {
    backgroundColor: C.card,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    borderWidth: 1,
    borderColor: C.cardBorder,
  },
  navIconBg: { width: 36, height: 36, borderRadius: 18, backgroundColor: C.accentLight, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  navLabel: { fontFamily: 'DMSans_500Medium', fontSize: 15, color: C.text, flex: 1 },
  countdownCard: {
    backgroundColor: C.card,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: C.cardBorder,
    marginBottom: 20,
  },
  countdownNumber: { fontFamily: 'PlayfairDisplay_700Bold', fontSize: 48, color: C.accent },
  countdownLabel: { fontFamily: 'DMSans_400Regular', fontSize: 14, color: C.textSecondary, marginTop: 4, marginBottom: 16 },
  countdownDots: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, justifyContent: 'center', maxWidth: 280 },
  countdownDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: C.warmLight },
  countdownDotActive: { backgroundColor: C.accent },
});
