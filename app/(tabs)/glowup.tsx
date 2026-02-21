import React, { useState, useCallback } from 'react';
import { StyleSheet, Text, View, ScrollView, Pressable, Platform, TextInput, Modal } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';
import { useData, GlowCategory } from '@/lib/data-context';

const C = Colors.light;

const GLOW_CATEGORIES: GlowCategory[] = ['Fitness', 'Skincare', 'Style', 'Mental'];
const GLOW_COLORS: Record<GlowCategory, string> = {
  Fitness: C.categories.fitness,
  Skincare: C.categories.skincare,
  Style: C.categories.style,
  Mental: C.categories.mental,
};
const GLOW_ICONS: Record<GlowCategory, string> = {
  Fitness: 'barbell-outline',
  Skincare: 'water-outline',
  Style: 'shirt-outline',
  Mental: 'bulb-outline',
};

function GoalCard({ goal, onUpdate, onDelete }: { goal: any; onUpdate: (updates: any) => void; onDelete: () => void }) {
  const color = GLOW_COLORS[goal.category as GlowCategory];
  const icon = GLOW_ICONS[goal.category as GlowCategory];
  const [expanded, setExpanded] = useState(false);

  const adjustProgress = (delta: number) => {
    const newProgress = Math.min(100, Math.max(0, goal.progress + delta));
    onUpdate({ progress: newProgress });
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  return (
    <View style={styles.goalCard}>
      <Pressable
        onPress={() => setExpanded(!expanded)}
        onLongPress={() => {
          if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          onDelete();
        }}
        style={styles.goalHeader}
      >
        <View style={[styles.goalIconBg, { backgroundColor: color + '20' }]}>
          <Ionicons name={icon as any} size={20} color={color} />
        </View>
        <View style={styles.goalInfo}>
          <Text style={styles.goalName}>{goal.goal}</Text>
          <View style={[styles.goalCategoryTag, { backgroundColor: color + '20' }]}>
            <Text style={[styles.goalCategoryText, { color }]}>{goal.category}</Text>
          </View>
        </View>
        <View style={styles.goalProgressCircle}>
          <Text style={[styles.goalProgressText, { color }]}>{goal.progress}%</Text>
        </View>
      </Pressable>

      <View style={styles.goalBar}>
        <View style={[styles.goalBarFill, { width: `${goal.progress}%`, backgroundColor: color }]} />
      </View>

      {expanded && (
        <View style={styles.goalExpanded}>
          <View style={styles.progressControls}>
            <Pressable
              onPress={() => adjustProgress(-10)}
              style={({ pressed }) => [styles.progressBtn, pressed && { opacity: 0.6 }]}
            >
              <Feather name="minus" size={18} color={C.textSecondary} />
            </Pressable>
            <Text style={styles.progressValue}>{goal.progress}%</Text>
            <Pressable
              onPress={() => adjustProgress(10)}
              style={({ pressed }) => [styles.progressBtn, pressed && { opacity: 0.6 }]}
            >
              <Feather name="plus" size={18} color={C.textSecondary} />
            </Pressable>
          </View>

          {goal.beforeNotes ? (
            <View style={styles.noteSection}>
              <Text style={styles.noteLabel}>Before</Text>
              <Text style={styles.noteText}>{goal.beforeNotes}</Text>
            </View>
          ) : null}

          {goal.afterNotes ? (
            <View style={styles.noteSection}>
              <Text style={styles.noteLabel}>After</Text>
              <Text style={styles.noteText}>{goal.afterNotes}</Text>
            </View>
          ) : null}
        </View>
      )}
    </View>
  );
}

export default function GlowUpScreen() {
  const insets = useSafeAreaInsets();
  const { glowGoals, addGlowGoal, updateGlowGoal, deleteGlowGoal } = useData();
  const [showAdd, setShowAdd] = useState(false);
  const [newGoal, setNewGoal] = useState('');
  const [newCategory, setNewCategory] = useState<GlowCategory>('Fitness');
  const [newBefore, setNewBefore] = useState('');

  const avgProgress = glowGoals.length > 0
    ? Math.round(glowGoals.reduce((sum, g) => sum + g.progress, 0) / glowGoals.length)
    : 0;

  const handleAdd = useCallback(() => {
    if (!newGoal.trim()) return;
    addGlowGoal({
      category: newCategory,
      goal: newGoal.trim(),
      deadline: '',
      progress: 0,
      beforeNotes: newBefore.trim(),
      afterNotes: '',
    });
    setNewGoal('');
    setNewBefore('');
    setShowAdd(false);
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, [newGoal, newCategory, newBefore, addGlowGoal]);

  const webTopInset = Platform.OS === 'web' ? 67 : 0;

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={[styles.content, {
          paddingTop: insets.top + 16 + webTopInset,
          paddingBottom: insets.bottom + 100,
        }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.subtitle}>Transformation</Text>
            <Text style={styles.title}>Glow Up</Text>
          </View>
          <Pressable
            onPress={() => setShowAdd(true)}
            style={({ pressed }) => [styles.addButton, pressed && { opacity: 0.7 }]}
          >
            <Ionicons name="add" size={24} color={C.card} />
          </Pressable>
        </View>

        <View style={styles.overviewCard}>
          <Text style={styles.overviewLabel}>Overall Glow Up Progress</Text>
          <View style={styles.overviewRow}>
            <Text style={styles.overviewPercent}>{avgProgress}%</Text>
            <View style={styles.overviewBarContainer}>
              <View style={styles.overviewBar}>
                <View style={[styles.overviewBarFill, { width: `${avgProgress}%` }]} />
              </View>
              <Text style={styles.overviewGoals}>{glowGoals.length} active goals</Text>
            </View>
          </View>
        </View>

        <View style={styles.categoryGrid}>
          {GLOW_CATEGORIES.map(cat => {
            const catGoals = glowGoals.filter(g => g.category === cat);
            const catAvg = catGoals.length > 0
              ? Math.round(catGoals.reduce((s, g) => s + g.progress, 0) / catGoals.length)
              : 0;
            return (
              <View key={cat} style={[styles.categoryCard, { borderLeftColor: GLOW_COLORS[cat] }]}>
                <Ionicons name={GLOW_ICONS[cat] as any} size={18} color={GLOW_COLORS[cat]} />
                <Text style={styles.categoryName}>{cat}</Text>
                <Text style={[styles.categoryPercent, { color: GLOW_COLORS[cat] }]}>{catAvg}%</Text>
              </View>
            );
          })}
        </View>

        <Text style={styles.sectionTitle}>Goals</Text>

        {glowGoals.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="sparkles-outline" size={48} color={C.textMuted} />
            <Text style={styles.emptyText}>No glow up goals yet</Text>
            <Text style={styles.emptySubtext}>Start your transformation journey</Text>
          </View>
        ) : (
          glowGoals.map(goal => (
            <GoalCard
              key={goal.id}
              goal={goal}
              onUpdate={(updates) => updateGlowGoal(goal.id, updates)}
              onDelete={() => deleteGlowGoal(goal.id)}
            />
          ))
        )}
      </ScrollView>

      <Modal visible={showAdd} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { paddingBottom: insets.bottom + 20 }]}>
            <View style={styles.modalHandle} />
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>New Goal</Text>
              <Pressable onPress={() => setShowAdd(false)}>
                <Feather name="x" size={24} color={C.text} />
              </Pressable>
            </View>

            <Text style={styles.inputLabel}>Goal</Text>
            <TextInput
              style={styles.input}
              value={newGoal}
              onChangeText={setNewGoal}
              placeholder="e.g., Run 5K without stopping"
              placeholderTextColor={C.textMuted}
            />

            <Text style={styles.inputLabel}>Category</Text>
            <View style={styles.optionRow}>
              {GLOW_CATEGORIES.map(cat => (
                <Pressable
                  key={cat}
                  onPress={() => setNewCategory(cat)}
                  style={[styles.optionChip, newCategory === cat && { backgroundColor: GLOW_COLORS[cat], borderColor: GLOW_COLORS[cat] }]}
                >
                  <Ionicons name={GLOW_ICONS[cat] as any} size={14} color={newCategory === cat ? '#fff' : C.textSecondary} />
                  <Text style={[styles.optionText, newCategory === cat && { color: '#fff' }]}>{cat}</Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.inputLabel}>Starting Point (Before Notes)</Text>
            <TextInput
              style={[styles.input, { height: 80, textAlignVertical: 'top' }]}
              value={newBefore}
              onChangeText={setNewBefore}
              placeholder="Where are you starting from?"
              placeholderTextColor={C.textMuted}
              multiline
            />

            <Pressable
              onPress={handleAdd}
              style={({ pressed }) => [styles.saveButton, pressed && { opacity: 0.8 }]}
            >
              <Text style={styles.saveButtonText}>Add Goal</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.background },
  content: { paddingHorizontal: 20 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 },
  subtitle: { fontFamily: 'DMSans_500Medium', fontSize: 14, color: C.accent, marginBottom: 4 },
  title: { fontFamily: 'PlayfairDisplay_700Bold', fontSize: 28, color: C.text },
  addButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.accent, alignItems: 'center', justifyContent: 'center' },
  overviewCard: {
    backgroundColor: C.card,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: C.cardBorder,
  },
  overviewLabel: { fontFamily: 'DMSans_500Medium', fontSize: 12, color: C.textMuted, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12 },
  overviewRow: { flexDirection: 'row', alignItems: 'center' },
  overviewPercent: { fontFamily: 'PlayfairDisplay_700Bold', fontSize: 36, color: C.accent, marginRight: 16 },
  overviewBarContainer: { flex: 1 },
  overviewBar: { height: 8, backgroundColor: C.warmLight, borderRadius: 4, overflow: 'hidden', marginBottom: 6 },
  overviewBarFill: { height: '100%', backgroundColor: C.accent, borderRadius: 4 },
  overviewGoals: { fontFamily: 'DMSans_400Regular', fontSize: 13, color: C.textSecondary },
  categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 24 },
  categoryCard: {
    width: '48%',
    backgroundColor: C.card,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: C.cardBorder,
    borderLeftWidth: 3,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexGrow: 1,
    flexBasis: '45%',
  },
  categoryName: { fontFamily: 'DMSans_500Medium', fontSize: 13, color: C.text, flex: 1 },
  categoryPercent: { fontFamily: 'DMSans_600SemiBold', fontSize: 14 },
  sectionTitle: { fontFamily: 'PlayfairDisplay_700Bold', fontSize: 20, color: C.text, marginBottom: 12 },
  goalCard: {
    backgroundColor: C.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: C.cardBorder,
  },
  goalHeader: { flexDirection: 'row', alignItems: 'center' },
  goalIconBg: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  goalInfo: { flex: 1 },
  goalName: { fontFamily: 'DMSans_500Medium', fontSize: 15, color: C.text, marginBottom: 4 },
  goalCategoryTag: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 },
  goalCategoryText: { fontFamily: 'DMSans_500Medium', fontSize: 11 },
  goalProgressCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: C.backgroundSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  goalProgressText: { fontFamily: 'DMSans_600SemiBold', fontSize: 13 },
  goalBar: { height: 4, backgroundColor: C.warmLight, borderRadius: 2, overflow: 'hidden', marginTop: 12 },
  goalBarFill: { height: '100%', borderRadius: 2 },
  goalExpanded: { marginTop: 16, paddingTop: 16, borderTopWidth: 1, borderTopColor: C.cardBorder },
  progressControls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 20, marginBottom: 16 },
  progressBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: C.backgroundSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressValue: { fontFamily: 'PlayfairDisplay_700Bold', fontSize: 24, color: C.accent },
  noteSection: { marginBottom: 12 },
  noteLabel: { fontFamily: 'DMSans_600SemiBold', fontSize: 12, color: C.textMuted, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 },
  noteText: { fontFamily: 'DMSans_400Regular', fontSize: 14, color: C.textSecondary, lineHeight: 20 },
  emptyState: { alignItems: 'center', paddingVertical: 60, gap: 8 },
  emptyText: { fontFamily: 'DMSans_500Medium', fontSize: 16, color: C.textSecondary },
  emptySubtext: { fontFamily: 'DMSans_400Regular', fontSize: 14, color: C.textMuted },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: C.background, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24 },
  modalHandle: { width: 40, height: 4, backgroundColor: C.warmLight, borderRadius: 2, alignSelf: 'center', marginBottom: 16 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  modalTitle: { fontFamily: 'PlayfairDisplay_700Bold', fontSize: 22, color: C.text },
  inputLabel: { fontFamily: 'DMSans_600SemiBold', fontSize: 13, color: C.textSecondary, marginBottom: 8, marginTop: 16 },
  input: {
    backgroundColor: C.card,
    borderRadius: 12,
    padding: 14,
    fontFamily: 'DMSans_400Regular',
    fontSize: 15,
    color: C.text,
    borderWidth: 1,
    borderColor: C.cardBorder,
  },
  optionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  optionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.cardBorder,
  },
  optionText: { fontFamily: 'DMSans_500Medium', fontSize: 13, color: C.textSecondary },
  saveButton: { backgroundColor: C.accent, borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 24 },
  saveButtonText: { fontFamily: 'DMSans_600SemiBold', fontSize: 16, color: '#fff' },
});
