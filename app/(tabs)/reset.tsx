import React, { useState, useCallback } from 'react';
import { StyleSheet, Text, View, ScrollView, Pressable, Platform, TextInput, Modal } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';
import { useData } from '@/lib/data-context';

const C = Colors.light;

const REFLECTION_PROMPTS = [
  'What does your ideal daily routine look like?',
  'What habits are serving you well? Which ones are not?',
  'How has your mindset shifted this week?',
  'What are you most proud of accomplishing?',
  'What boundaries do you need to set or maintain?',
  'How are you nourishing your body and mind?',
  'What would your future self thank you for?',
  'What is one thing you can let go of?',
  'How have your energy levels changed?',
  'What does "that girl" lifestyle mean to you now?',
];

function WeekCard({
  week,
  onUpdate,
  isExpanded,
  onToggle,
}: {
  week: any;
  onUpdate: (updates: any) => void;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  const [wins, setWins] = useState(week.wins);
  const [improvements, setImprovements] = useState(week.improvements);

  const handleSave = () => {
    onUpdate({ wins, improvements });
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  return (
    <View style={styles.weekCard}>
      <Pressable onPress={onToggle} style={styles.weekHeader}>
        <View style={styles.weekNumberBadge}>
          <Text style={styles.weekNumberText}>{week.weekNumber}</Text>
        </View>
        <View style={styles.weekInfo}>
          <Text style={styles.weekTitle}>Week {week.weekNumber}</Text>
          <Text style={styles.weekTheme}>{week.focusTheme}</Text>
        </View>
        <Feather name={isExpanded ? "chevron-up" : "chevron-down"} size={20} color={C.textMuted} />
      </Pressable>

      {isExpanded && (
        <View style={styles.weekExpanded}>
          <View style={styles.promptCard}>
            <Feather name="help-circle" size={16} color={C.accent} />
            <Text style={styles.promptText}>{week.reflectionPrompt}</Text>
          </View>

          <Text style={styles.fieldLabel}>Wins This Week</Text>
          <TextInput
            style={[styles.textArea]}
            value={wins}
            onChangeText={setWins}
            placeholder="What went well?"
            placeholderTextColor={C.textMuted}
            multiline
          />

          <Text style={styles.fieldLabel}>Areas for Improvement</Text>
          <TextInput
            style={[styles.textArea]}
            value={improvements}
            onChangeText={setImprovements}
            placeholder="What could be better?"
            placeholderTextColor={C.textMuted}
            multiline
          />

          <Pressable
            onPress={handleSave}
            style={({ pressed }) => [styles.saveBtn, pressed && { opacity: 0.8 }]}
          >
            <Feather name="check" size={18} color="#fff" />
            <Text style={styles.saveBtnText}>Save Reflection</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

export default function ResetScreen() {
  const insets = useSafeAreaInsets();
  const { weeklyResets, addWeeklyReset, updateWeeklyReset, currentDay } = useData();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [newTheme, setNewTheme] = useState('');

  const currentWeek = Math.ceil(currentDay / 7);

  const handleAdd = useCallback(() => {
    const nextWeek = weeklyResets.length + 1;
    const promptIndex = (nextWeek - 1) % REFLECTION_PROMPTS.length;
    addWeeklyReset({
      weekNumber: nextWeek,
      focusTheme: newTheme.trim() || `Week ${nextWeek} Focus`,
      reflectionPrompt: REFLECTION_PROMPTS[promptIndex],
      wins: '',
      improvements: '',
    });
    setNewTheme('');
    setShowAdd(false);
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, [newTheme, weeklyResets, addWeeklyReset]);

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
            <Text style={styles.subtitle}>Reflect & Grow</Text>
            <Text style={styles.title}>Weekly Reset</Text>
          </View>
          <Pressable
            onPress={() => setShowAdd(true)}
            style={({ pressed }) => [styles.addButton, pressed && { opacity: 0.7 }]}
          >
            <Ionicons name="add" size={24} color={C.card} />
          </Pressable>
        </View>

        <View style={styles.currentWeekCard}>
          <View style={styles.currentWeekLeft}>
            <Text style={styles.currentWeekLabel}>Current Week</Text>
            <Text style={styles.currentWeekNumber}>{currentWeek}</Text>
          </View>
          <View style={styles.currentWeekRight}>
            <View style={styles.weekDots}>
              {[1, 2, 3, 4, 5].map(w => (
                <View
                  key={w}
                  style={[styles.weekDot, w <= currentWeek && styles.weekDotActive]}
                >
                  <Text style={[styles.weekDotText, w <= currentWeek && styles.weekDotTextActive]}>{w}</Text>
                </View>
              ))}
            </View>
            <Text style={styles.currentWeekSub}>of 5 weeks</Text>
          </View>
        </View>

        <View style={styles.tipCard}>
          <Feather name="zap" size={16} color={C.accent} />
          <Text style={styles.tipText}>
            Take time each Sunday to reflect on your week. Celebrate wins and identify areas for growth.
          </Text>
        </View>

        {weeklyResets.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="journal-outline" size={48} color={C.textMuted} />
            <Text style={styles.emptyText}>No weekly resets yet</Text>
            <Text style={styles.emptySubtext}>Add your first weekly reflection</Text>
          </View>
        ) : (
          weeklyResets.map(week => (
            <WeekCard
              key={week.id}
              week={week}
              onUpdate={(updates) => updateWeeklyReset(week.id, updates)}
              isExpanded={expandedId === week.id}
              onToggle={() => setExpandedId(expandedId === week.id ? null : week.id)}
            />
          ))
        )}
      </ScrollView>

      <Modal visible={showAdd} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { paddingBottom: insets.bottom + 20 }]}>
            <View style={styles.modalHandle} />
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>New Week</Text>
              <Pressable onPress={() => setShowAdd(false)}>
                <Feather name="x" size={24} color={C.text} />
              </Pressable>
            </View>

            <Text style={styles.inputLabel}>Focus Theme</Text>
            <TextInput
              style={styles.input}
              value={newTheme}
              onChangeText={setNewTheme}
              placeholder="e.g., Building consistency"
              placeholderTextColor={C.textMuted}
            />

            <Pressable
              onPress={handleAdd}
              style={({ pressed }) => [styles.saveButton, pressed && { opacity: 0.8 }]}
            >
              <Text style={styles.saveButtonText}>Add Week</Text>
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
  currentWeekCard: {
    backgroundColor: C.card,
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: C.cardBorder,
  },
  currentWeekLeft: { marginRight: 20 },
  currentWeekLabel: { fontFamily: 'DMSans_500Medium', fontSize: 12, color: C.textMuted, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 },
  currentWeekNumber: { fontFamily: 'PlayfairDisplay_700Bold', fontSize: 42, color: C.accent },
  currentWeekRight: { flex: 1 },
  weekDots: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  weekDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: C.warmLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekDotActive: { backgroundColor: C.accent },
  weekDotText: { fontFamily: 'DMSans_600SemiBold', fontSize: 13, color: C.textMuted },
  weekDotTextActive: { color: '#fff' },
  currentWeekSub: { fontFamily: 'DMSans_400Regular', fontSize: 13, color: C.textSecondary },
  tipCard: {
    backgroundColor: C.blushLight,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 24,
  },
  tipText: { fontFamily: 'DMSans_400Regular', fontSize: 14, color: C.text, flex: 1, lineHeight: 20 },
  weekCard: {
    backgroundColor: C.card,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: C.cardBorder,
    overflow: 'hidden',
  },
  weekHeader: { flexDirection: 'row', alignItems: 'center', padding: 16 },
  weekNumberBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: C.accentLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  weekNumberText: { fontFamily: 'DMSans_600SemiBold', fontSize: 14, color: C.accent },
  weekInfo: { flex: 1 },
  weekTitle: { fontFamily: 'DMSans_600SemiBold', fontSize: 15, color: C.text },
  weekTheme: { fontFamily: 'DMSans_400Regular', fontSize: 13, color: C.textSecondary, marginTop: 2 },
  weekExpanded: { padding: 16, paddingTop: 0 },
  promptCard: {
    backgroundColor: C.backgroundSecondary,
    borderRadius: 10,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 16,
  },
  promptText: { fontFamily: 'PlayfairDisplay_600SemiBold', fontSize: 15, color: C.text, flex: 1, lineHeight: 22 },
  fieldLabel: { fontFamily: 'DMSans_600SemiBold', fontSize: 12, color: C.textMuted, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 },
  textArea: {
    backgroundColor: C.backgroundSecondary,
    borderRadius: 10,
    padding: 14,
    fontFamily: 'DMSans_400Regular',
    fontSize: 14,
    color: C.text,
    minHeight: 70,
    textAlignVertical: 'top',
    marginBottom: 16,
  },
  saveBtn: {
    backgroundColor: C.accent,
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    alignSelf: 'flex-start',
  },
  saveBtnText: { fontFamily: 'DMSans_600SemiBold', fontSize: 14, color: '#fff' },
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
  saveButton: { backgroundColor: C.accent, borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 24 },
  saveButtonText: { fontFamily: 'DMSans_600SemiBold', fontSize: 16, color: '#fff' },
});
