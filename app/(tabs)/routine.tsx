import React, { useState, useCallback } from 'react';
import { StyleSheet, Text, View, ScrollView, Pressable, Platform, TextInput, Modal } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';
import { useData, Priority } from '@/lib/data-context';

const C = Colors.light;

const PRIORITY_COLORS: Record<Priority, string> = {
  High: C.error,
  Medium: C.warning,
  Low: C.categories.social,
};

function TaskItem({ task, onToggle, onDelete }: { task: any; onToggle: () => void; onDelete: () => void }) {
  const today = new Date().toISOString().split('T')[0];
  const isCompleted = task.completions[today];
  const priorityColor = PRIORITY_COLORS[task.priority as Priority];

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
      style={({ pressed }) => [styles.taskItem, pressed && { opacity: 0.8 }]}
    >
      <View style={styles.timeColumn}>
        <Text style={styles.timeText}>{task.timeBlock}</Text>
        <View style={[styles.timeDot, { backgroundColor: priorityColor }]} />
      </View>
      <View style={styles.taskContent}>
        <Text style={[styles.taskName, isCompleted && styles.taskNameDone]}>{task.task}</Text>
        <View style={styles.taskMeta}>
          <View style={[styles.priorityTag, { backgroundColor: priorityColor + '20' }]}>
            <Text style={[styles.priorityText, { color: priorityColor }]}>{task.priority}</Text>
          </View>
        </View>
      </View>
      <View style={[styles.taskCheck, isCompleted && { backgroundColor: C.success, borderColor: C.success }]}>
        {isCompleted && <Ionicons name="checkmark" size={14} color="#fff" />}
      </View>
    </Pressable>
  );
}

export default function RoutineScreen() {
  const insets = useSafeAreaInsets();
  const { routineTasks, toggleRoutineTask, addRoutineTask, deleteRoutineTask } = useData();
  const [showAdd, setShowAdd] = useState(false);
  const [newTask, setNewTask] = useState('');
  const [newTime, setNewTime] = useState('');
  const [newPriority, setNewPriority] = useState<Priority>('Medium');

  const today = new Date().toISOString().split('T')[0];
  const completed = routineTasks.filter(t => t.completions[today]).length;
  const total = routineTasks.length;
  const progress = total > 0 ? Math.round((completed / total) * 100) : 0;

  const handleAdd = useCallback(() => {
    if (!newTask.trim()) return;
    addRoutineTask({ task: newTask.trim(), timeBlock: newTime || '7:00', priority: newPriority });
    setNewTask('');
    setNewTime('');
    setShowAdd(false);
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, [newTask, newTime, newPriority, addRoutineTask]);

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
            <Text style={styles.subtitle}>Morning Flow</Text>
            <Text style={styles.title}>Routine</Text>
          </View>
          <Pressable
            onPress={() => setShowAdd(true)}
            style={({ pressed }) => [styles.addButton, pressed && { opacity: 0.7 }]}
          >
            <Ionicons name="add" size={24} color={C.card} />
          </Pressable>
        </View>

        <View style={styles.progressCard}>
          <View style={styles.progressCircle}>
            <Text style={styles.progressNumber}>{progress}%</Text>
          </View>
          <View style={styles.progressInfo}>
            <Text style={styles.progressTitle}>Morning Progress</Text>
            <Text style={styles.progressSubtitle}>{completed} of {total} tasks completed</Text>
            <View style={styles.progressBar}>
              <View style={[styles.progressBarFill, { width: `${progress}%` }]} />
            </View>
          </View>
        </View>

        <View style={styles.timelineContainer}>
          {routineTasks.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="sunny-outline" size={48} color={C.textMuted} />
              <Text style={styles.emptyText}>No morning tasks yet</Text>
              <Text style={styles.emptySubtext}>Build your ideal morning routine</Text>
            </View>
          ) : (
            routineTasks.map((task, index) => (
              <View key={task.id}>
                {index > 0 && <View style={styles.timelineLine} />}
                <TaskItem
                  task={task}
                  onToggle={() => toggleRoutineTask(task.id, today)}
                  onDelete={() => deleteRoutineTask(task.id)}
                />
              </View>
            ))
          )}
        </View>
      </ScrollView>

      <Modal visible={showAdd} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { paddingBottom: insets.bottom + 20 }]}>
            <View style={styles.modalHandle} />
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>New Task</Text>
              <Pressable onPress={() => setShowAdd(false)}>
                <Feather name="x" size={24} color={C.text} />
              </Pressable>
            </View>

            <Text style={styles.inputLabel}>Task Name</Text>
            <TextInput
              style={styles.input}
              value={newTask}
              onChangeText={setNewTask}
              placeholder="e.g., Morning yoga"
              placeholderTextColor={C.textMuted}
            />

            <Text style={styles.inputLabel}>Time</Text>
            <TextInput
              style={styles.input}
              value={newTime}
              onChangeText={setNewTime}
              placeholder="e.g., 6:30"
              placeholderTextColor={C.textMuted}
            />

            <Text style={styles.inputLabel}>Priority</Text>
            <View style={styles.optionRow}>
              {(['High', 'Medium', 'Low'] as Priority[]).map(p => (
                <Pressable
                  key={p}
                  onPress={() => setNewPriority(p)}
                  style={[styles.optionChip, newPriority === p && { backgroundColor: PRIORITY_COLORS[p], borderColor: PRIORITY_COLORS[p] }]}
                >
                  <Text style={[styles.optionText, newPriority === p && { color: '#fff' }]}>{p}</Text>
                </Pressable>
              ))}
            </View>

            <Pressable
              onPress={handleAdd}
              style={({ pressed }) => [styles.saveButton, pressed && { opacity: 0.8 }]}
            >
              <Text style={styles.saveButtonText}>Add Task</Text>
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
  progressCard: {
    backgroundColor: C.card,
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    borderWidth: 1,
    borderColor: C.cardBorder,
  },
  progressCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: C.accentLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  progressNumber: { fontFamily: 'PlayfairDisplay_700Bold', fontSize: 18, color: C.accent },
  progressInfo: { flex: 1 },
  progressTitle: { fontFamily: 'DMSans_600SemiBold', fontSize: 15, color: C.text, marginBottom: 4 },
  progressSubtitle: { fontFamily: 'DMSans_400Regular', fontSize: 13, color: C.textSecondary, marginBottom: 8 },
  progressBar: { height: 6, backgroundColor: C.warmLight, borderRadius: 3, overflow: 'hidden' },
  progressBarFill: { height: '100%', backgroundColor: C.success, borderRadius: 3 },
  timelineContainer: { gap: 0 },
  timelineLine: { width: 2, height: 8, backgroundColor: C.warmLight, marginLeft: 35 },
  taskItem: {
    backgroundColor: C.card,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: C.cardBorder,
  },
  timeColumn: { alignItems: 'center', marginRight: 14, width: 50 },
  timeText: { fontFamily: 'DMSans_600SemiBold', fontSize: 13, color: C.textSecondary, marginBottom: 4 },
  timeDot: { width: 8, height: 8, borderRadius: 4 },
  taskContent: { flex: 1 },
  taskName: { fontFamily: 'DMSans_500Medium', fontSize: 15, color: C.text, marginBottom: 6 },
  taskNameDone: { textDecorationLine: 'line-through', color: C.textMuted },
  taskMeta: { flexDirection: 'row', gap: 8 },
  priorityTag: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 },
  priorityText: { fontFamily: 'DMSans_500Medium', fontSize: 11 },
  taskCheck: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: C.warmLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  },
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
  optionRow: { flexDirection: 'row', gap: 8 },
  optionChip: {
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
