import React, { useState, useCallback } from 'react';
import { StyleSheet, Text, View, ScrollView, Pressable, Platform, TextInput, Modal } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';
import { useData, getStreak, getCompletionRate, HabitCategory, Frequency } from '@/lib/data-context';

const C = Colors.light;

const CATEGORIES: HabitCategory[] = ['Health', 'Mindset', 'Beauty', 'Productivity', 'Social'];
const CATEGORY_COLORS: Record<HabitCategory, string> = {
  Health: C.categories.health,
  Mindset: C.categories.mindset,
  Beauty: C.categories.beauty,
  Productivity: C.categories.productivity,
  Social: C.categories.social,
};

const CATEGORY_ICONS: Record<HabitCategory, string> = {
  Health: 'heart-outline',
  Mindset: 'bulb-outline',
  Beauty: 'flower-outline',
  Productivity: 'flash-outline',
  Social: 'people-outline',
};

function HabitItem({ habit, onToggle, onDelete }: { habit: any; onToggle: () => void; onDelete: () => void }) {
  const today = new Date().toISOString().split('T')[0];
  const isCompleted = habit.completions[today];
  const streak = getStreak(habit.completions);
  const startDate = new Date(habit.createdAt);
  const now = new Date(today);
  const daysSince = Math.max(Math.floor((now.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1, 1);
  const rate = getCompletionRate(habit.completions, daysSince);
  const color = CATEGORY_COLORS[habit.category as HabitCategory];

  return (
    <Pressable
      onPress={() => {
        if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onToggle();
      }}
      onLongPress={() => {
        if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        onDelete();
      }}
      style={({ pressed }) => [styles.habitItem, pressed && { opacity: 0.8 }]}
    >
      <View style={[styles.habitCheck, isCompleted && { backgroundColor: color, borderColor: color }]}>
        {isCompleted && <Ionicons name="checkmark" size={14} color="#fff" />}
      </View>
      <View style={styles.habitInfo}>
        <Text style={[styles.habitName, isCompleted && styles.habitNameDone]}>{habit.name}</Text>
        <View style={styles.habitMeta}>
          <View style={[styles.categoryTag, { backgroundColor: color + '20' }]}>
            <Text style={[styles.categoryTagText, { color }]}>{habit.category}</Text>
          </View>
          {streak > 0 && (
            <View style={styles.streakBadge}>
              <Ionicons name="flame" size={12} color={C.warning} />
              <Text style={styles.streakText}>{streak}d</Text>
            </View>
          )}
        </View>
      </View>
      <View style={styles.habitRight}>
        <Text style={styles.rateText}>{rate}%</Text>
        <View style={styles.miniBar}>
          <View style={[styles.miniBarFill, { width: `${rate}%`, backgroundColor: color }]} />
        </View>
      </View>
    </Pressable>
  );
}

export default function HabitsScreen() {
  const insets = useSafeAreaInsets();
  const { habits, toggleHabit, addHabit, deleteHabit } = useData();
  const [filter, setFilter] = useState<HabitCategory | 'All'>('All');
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<HabitCategory>('Health');
  const [newFrequency, setNewFrequency] = useState<Frequency>('Daily');

  const today = new Date().toISOString().split('T')[0];

  const filteredHabits = filter === 'All' ? habits : habits.filter(h => h.category === filter);
  const dailyHabits = habits.filter(h => h.frequency === 'Daily');
  const completedToday = dailyHabits.filter(h => h.completions[today]).length;

  const handleAdd = useCallback(() => {
    if (!newName.trim()) return;
    addHabit({ name: newName.trim(), category: newCategory, frequency: newFrequency });
    setNewName('');
    setShowAdd(false);
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, [newName, newCategory, newFrequency, addHabit]);

  const handleDelete = useCallback((id: string) => {
    deleteHabit(id);
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
  }, [deleteHabit]);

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
            <Text style={styles.subtitle}>Daily Tracker</Text>
            <Text style={styles.title}>Habits</Text>
          </View>
          <Pressable
            onPress={() => setShowAdd(true)}
            style={({ pressed }) => [styles.addButton, pressed && { opacity: 0.7 }]}
          >
            <Ionicons name="add" size={24} color={C.card} />
          </Pressable>
        </View>

        <View style={styles.summaryCard}>
          <View style={styles.summaryLeft}>
            <Text style={styles.summaryNumber}>{completedToday}</Text>
            <Text style={styles.summaryOf}>/ {dailyHabits.length}</Text>
          </View>
          <View style={styles.summaryRight}>
            <Text style={styles.summaryLabel}>completed today</Text>
            <View style={styles.summaryBar}>
              <View style={[styles.summaryBarFill, { width: `${dailyHabits.length > 0 ? (completedToday / dailyHabits.length) * 100 : 0}%` }]} />
            </View>
          </View>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow} contentContainerStyle={styles.filterContent}>
          <Pressable
            onPress={() => setFilter('All')}
            style={[styles.filterChip, filter === 'All' && styles.filterChipActive]}
          >
            <Text style={[styles.filterText, filter === 'All' && styles.filterTextActive]}>All</Text>
          </Pressable>
          {CATEGORIES.map(cat => (
            <Pressable
              key={cat}
              onPress={() => setFilter(cat)}
              style={[styles.filterChip, filter === cat && { backgroundColor: CATEGORY_COLORS[cat] }]}
            >
              <Ionicons name={CATEGORY_ICONS[cat] as any} size={14} color={filter === cat ? '#fff' : C.textSecondary} />
              <Text style={[styles.filterText, filter === cat && { color: '#fff' }]}>{cat}</Text>
            </Pressable>
          ))}
        </ScrollView>

        {filteredHabits.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="leaf-outline" size={48} color={C.textMuted} />
            <Text style={styles.emptyText}>No habits in this category</Text>
            <Text style={styles.emptySubtext}>Tap + to add a new habit</Text>
          </View>
        ) : (
          filteredHabits.map(habit => (
            <HabitItem
              key={habit.id}
              habit={habit}
              onToggle={() => toggleHabit(habit.id, today)}
              onDelete={() => handleDelete(habit.id)}
            />
          ))
        )}
      </ScrollView>

      <Modal visible={showAdd} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { paddingBottom: insets.bottom + 20 }]}>
            <View style={styles.modalHandle} />
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>New Habit</Text>
              <Pressable onPress={() => setShowAdd(false)}>
                <Feather name="x" size={24} color={C.text} />
              </Pressable>
            </View>

            <Text style={styles.inputLabel}>Habit Name</Text>
            <TextInput
              style={styles.input}
              value={newName}
              onChangeText={setNewName}
              placeholder="e.g., Morning meditation"
              placeholderTextColor={C.textMuted}
            />

            <Text style={styles.inputLabel}>Category</Text>
            <View style={styles.optionRow}>
              {CATEGORIES.map(cat => (
                <Pressable
                  key={cat}
                  onPress={() => setNewCategory(cat)}
                  style={[styles.optionChip, newCategory === cat && { backgroundColor: CATEGORY_COLORS[cat] }]}
                >
                  <Text style={[styles.optionText, newCategory === cat && { color: '#fff' }]}>{cat}</Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.inputLabel}>Frequency</Text>
            <View style={styles.optionRow}>
              {(['Daily', 'Weekly'] as Frequency[]).map(freq => (
                <Pressable
                  key={freq}
                  onPress={() => setNewFrequency(freq)}
                  style={[styles.optionChip, newFrequency === freq && styles.optionChipActive]}
                >
                  <Text style={[styles.optionText, newFrequency === freq && styles.optionTextActive]}>{freq}</Text>
                </Pressable>
              ))}
            </View>

            <Pressable
              onPress={handleAdd}
              style={({ pressed }) => [styles.saveButton, pressed && { opacity: 0.8 }]}
            >
              <Text style={styles.saveButtonText}>Add Habit</Text>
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
  summaryCard: {
    backgroundColor: C.card,
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: C.cardBorder,
  },
  summaryLeft: { flexDirection: 'row', alignItems: 'baseline', marginRight: 16 },
  summaryNumber: { fontFamily: 'PlayfairDisplay_700Bold', fontSize: 36, color: C.accent },
  summaryOf: { fontFamily: 'DMSans_400Regular', fontSize: 16, color: C.textMuted, marginLeft: 4 },
  summaryRight: { flex: 1 },
  summaryLabel: { fontFamily: 'DMSans_400Regular', fontSize: 13, color: C.textSecondary, marginBottom: 8 },
  summaryBar: { height: 6, backgroundColor: C.warmLight, borderRadius: 3, overflow: 'hidden' },
  summaryBarFill: { height: '100%', backgroundColor: C.accent, borderRadius: 3 },
  filterRow: { marginBottom: 16, maxHeight: 40 },
  filterContent: { gap: 8, paddingRight: 20 },
  filterChip: {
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
  filterChipActive: { backgroundColor: C.accent, borderColor: C.accent },
  filterText: { fontFamily: 'DMSans_500Medium', fontSize: 13, color: C.textSecondary },
  filterTextActive: { color: '#fff' },
  habitItem: {
    backgroundColor: C.card,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    borderWidth: 1,
    borderColor: C.cardBorder,
  },
  habitCheck: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: C.warmLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  habitInfo: { flex: 1 },
  habitName: { fontFamily: 'DMSans_500Medium', fontSize: 15, color: C.text, marginBottom: 6 },
  habitNameDone: { textDecorationLine: 'line-through', color: C.textMuted },
  habitMeta: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  categoryTag: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 },
  categoryTagText: { fontFamily: 'DMSans_500Medium', fontSize: 11 },
  streakBadge: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  streakText: { fontFamily: 'DMSans_500Medium', fontSize: 11, color: C.warning },
  habitRight: { alignItems: 'flex-end', marginLeft: 12 },
  rateText: { fontFamily: 'DMSans_600SemiBold', fontSize: 13, color: C.textSecondary, marginBottom: 4 },
  miniBar: { width: 40, height: 4, backgroundColor: C.warmLight, borderRadius: 2, overflow: 'hidden' },
  miniBarFill: { height: '100%', borderRadius: 2 },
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
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.cardBorder,
  },
  optionChipActive: { backgroundColor: C.accent, borderColor: C.accent },
  optionText: { fontFamily: 'DMSans_500Medium', fontSize: 13, color: C.textSecondary },
  optionTextActive: { color: '#fff' },
  saveButton: {
    backgroundColor: C.accent,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 24,
  },
  saveButtonText: { fontFamily: 'DMSans_600SemiBold', fontSize: 16, color: '#fff' },
});
