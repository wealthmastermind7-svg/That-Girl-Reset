import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';

export type HabitCategory = 'Health' | 'Mindset' | 'Beauty' | 'Productivity' | 'Social';
export type GlowCategory = 'Fitness' | 'Skincare' | 'Style' | 'Mental';
export type Frequency = 'Daily' | 'Weekly';
export type Priority = 'High' | 'Medium' | 'Low';

export interface Habit {
  id: string;
  name: string;
  category: HabitCategory;
  frequency: Frequency;
  completions: Record<string, boolean>;
  createdAt: string;
}

export interface RoutineTask {
  id: string;
  task: string;
  timeBlock: string;
  priority: Priority;
  completions: Record<string, boolean>;
  linkedHabitId?: string;
}

export interface GlowGoal {
  id: string;
  category: GlowCategory;
  goal: string;
  deadline: string;
  progress: number;
  beforeNotes: string;
  afterNotes: string;
}

export interface WeeklyReset {
  id: string;
  weekNumber: number;
  focusTheme: string;
  reflectionPrompt: string;
  wins: string;
  improvements: string;
}

interface DataContextValue {
  habits: Habit[];
  routineTasks: RoutineTask[];
  glowGoals: GlowGoal[];
  weeklyResets: WeeklyReset[];
  startDate: string;
  hasSeenOnboarding: boolean;
  currentDay: number;
  overallProgress: number;
  todayAffirmation: string;
  weeklyFocus: string;

  addHabit: (h: Omit<Habit, 'id' | 'completions' | 'createdAt'>) => void;
  toggleHabit: (id: string, date: string) => void;
  deleteHabit: (id: string) => void;

  addRoutineTask: (t: Omit<RoutineTask, 'id' | 'completions'>) => void;
  toggleRoutineTask: (id: string, date: string) => void;
  deleteRoutineTask: (id: string) => void;

  addGlowGoal: (g: Omit<GlowGoal, 'id'>) => void;
  updateGlowGoal: (id: string, updates: Partial<GlowGoal>) => void;
  deleteGlowGoal: (id: string) => void;

  addWeeklyReset: (w: Omit<WeeklyReset, 'id'>) => void;
  updateWeeklyReset: (id: string, updates: Partial<WeeklyReset>) => void;

  setOnboardingSeen: () => void;
  resetAll: () => void;
  isLoading: boolean;
}

const DataContext = createContext<DataContextValue | null>(null);

const STORAGE_KEYS = {
  habits: '@reset_habits',
  routine: '@reset_routine',
  glow: '@reset_glow',
  weekly: '@reset_weekly',
  startDate: '@reset_start_date',
  onboarding: '@reset_onboarding',
};

const AFFIRMATIONS = [
  'I am becoming the best version of myself',
  'I radiate confidence and inner peace',
  'Today I choose growth over comfort',
  'I am worthy of the life I desire',
  'My energy is magnetic and powerful',
  'I trust the process of my transformation',
  'Every day I am closer to my goals',
  'I embrace change with grace and strength',
  'My potential is limitless and expanding',
  'I am grateful for this journey of growth',
  'I release what no longer serves me',
  'I am creating a life I love',
  'My habits shape my future self',
  'I honor my body, mind, and spirit',
  'Today is a fresh start full of possibility',
  'I am aligned with my highest purpose',
  'Self-care is not selfish, it is essential',
  'I attract abundance in all areas of my life',
  'I am patient with myself and my progress',
  'Every small step counts toward my glow up',
  'I choose to focus on what I can control',
  'My consistency will lead to results',
  'I deserve to feel beautiful inside and out',
  'I am building habits that last a lifetime',
  'Today I show up for myself fully',
  'I am proud of how far I have come',
  'Growth feels uncomfortable and that is okay',
  'I nourish myself with love and healthy choices',
  'My reset journey is uniquely mine',
  'I am exactly where I need to be right now',
];

const WEEKLY_FOCUSES = [
  'Foundation Week - Building Core Habits',
  'Mindset Shift - Rewiring Your Thoughts',
  'Physical Glow Up - Movement & Nourishment',
  'Digital Detox & Inner Peace',
  'Social Reset & Boundaries',
];

const DEFAULT_HABITS: Omit<Habit, 'id' | 'completions' | 'createdAt'>[] = [
  { name: 'Drink 2L water', category: 'Health', frequency: 'Daily' },
  { name: 'Morning workout', category: 'Health', frequency: 'Daily' },
  { name: '10-min meditation', category: 'Mindset', frequency: 'Daily' },
  { name: 'Journal 3 gratitudes', category: 'Mindset', frequency: 'Daily' },
  { name: 'Skincare routine', category: 'Beauty', frequency: 'Daily' },
  { name: 'Read 20 pages', category: 'Productivity', frequency: 'Daily' },
  { name: 'No phone first hour', category: 'Productivity', frequency: 'Daily' },
  { name: 'Meal prep Sunday', category: 'Health', frequency: 'Weekly' },
  { name: 'Call a friend', category: 'Social', frequency: 'Weekly' },
  { name: 'Deep hair treatment', category: 'Beauty', frequency: 'Weekly' },
];

const DEFAULT_ROUTINE: Omit<RoutineTask, 'id' | 'completions'>[] = [
  { task: 'Wake up at 6:00 AM', timeBlock: '6:00', priority: 'High' },
  { task: 'Hydrate with lemon water', timeBlock: '6:05', priority: 'High' },
  { task: 'Morning stretch or yoga', timeBlock: '6:15', priority: 'Medium' },
  { task: 'Skincare & get ready', timeBlock: '6:45', priority: 'Medium' },
  { task: 'Healthy breakfast', timeBlock: '7:15', priority: 'High' },
  { task: 'Journal & set intentions', timeBlock: '7:45', priority: 'Medium' },
  { task: 'Plan top 3 priorities', timeBlock: '8:00', priority: 'High' },
];

const DEFAULT_GLOW_GOALS: Omit<GlowGoal, 'id'>[] = [
  { category: 'Fitness', goal: 'Complete 30 days of movement', deadline: '', progress: 0, beforeNotes: 'Starting from scratch', afterNotes: '' },
  { category: 'Skincare', goal: 'Consistent AM/PM routine', deadline: '', progress: 0, beforeNotes: 'Inconsistent routine', afterNotes: '' },
  { category: 'Style', goal: 'Build a capsule wardrobe', deadline: '', progress: 0, beforeNotes: 'Closet needs editing', afterNotes: '' },
  { category: 'Mental', goal: 'Daily meditation habit', deadline: '', progress: 0, beforeNotes: 'Feeling scattered', afterNotes: '' },
  { category: 'Fitness', goal: 'Walk 10,000 steps daily', deadline: '', progress: 0, beforeNotes: 'Currently sedentary', afterNotes: '' },
];

const DEFAULT_WEEKLY: Omit<WeeklyReset, 'id'>[] = [
  { weekNumber: 1, focusTheme: 'Foundation Week', reflectionPrompt: 'What does your ideal daily routine look like?', wins: '', improvements: '' },
];

function getToday(): string {
  return new Date().toISOString().split('T')[0];
}

export function DataProvider({ children }: { children: ReactNode }) {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [routineTasks, setRoutineTasks] = useState<RoutineTask[]>([]);
  const [glowGoals, setGlowGoals] = useState<GlowGoal[]>([]);
  const [weeklyResets, setWeeklyResets] = useState<WeeklyReset[]>([]);
  const [startDate, setStartDate] = useState<string>(getToday());
  const [hasSeenOnboarding, setHasSeenOnboarding] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [habitsData, routineData, glowData, weeklyData, start, onboarding] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.habits),
        AsyncStorage.getItem(STORAGE_KEYS.routine),
        AsyncStorage.getItem(STORAGE_KEYS.glow),
        AsyncStorage.getItem(STORAGE_KEYS.weekly),
        AsyncStorage.getItem(STORAGE_KEYS.startDate),
        AsyncStorage.getItem(STORAGE_KEYS.onboarding),
      ]);

      if (habitsData) {
        setHabits(JSON.parse(habitsData));
      } else {
        const defaults = DEFAULT_HABITS.map(h => ({
          ...h,
          id: Crypto.randomUUID(),
          completions: {},
          createdAt: getToday(),
        }));
        setHabits(defaults);
        AsyncStorage.setItem(STORAGE_KEYS.habits, JSON.stringify(defaults));
      }

      if (routineData) {
        setRoutineTasks(JSON.parse(routineData));
      } else {
        const defaults = DEFAULT_ROUTINE.map(t => ({
          ...t,
          id: Crypto.randomUUID(),
          completions: {},
        }));
        setRoutineTasks(defaults);
        AsyncStorage.setItem(STORAGE_KEYS.routine, JSON.stringify(defaults));
      }

      if (glowData) {
        setGlowGoals(JSON.parse(glowData));
      } else {
        const defaults = DEFAULT_GLOW_GOALS.map(g => ({
          ...g,
          id: Crypto.randomUUID(),
        }));
        setGlowGoals(defaults);
        AsyncStorage.setItem(STORAGE_KEYS.glow, JSON.stringify(defaults));
      }

      if (weeklyData) {
        setWeeklyResets(JSON.parse(weeklyData));
      } else {
        const defaults = DEFAULT_WEEKLY.map(w => ({
          ...w,
          id: Crypto.randomUUID(),
        }));
        setWeeklyResets(defaults);
        AsyncStorage.setItem(STORAGE_KEYS.weekly, JSON.stringify(defaults));
      }

      if (start) {
        setStartDate(start);
      } else {
        const today = getToday();
        setStartDate(today);
        AsyncStorage.setItem(STORAGE_KEYS.startDate, today);
      }

      setHasSeenOnboarding(onboarding === 'true');
    } catch (e) {
      console.error('Error loading data:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const saveHabits = useCallback((h: Habit[]) => {
    setHabits(h);
    AsyncStorage.setItem(STORAGE_KEYS.habits, JSON.stringify(h));
  }, []);

  const saveRoutine = useCallback((t: RoutineTask[]) => {
    setRoutineTasks(t);
    AsyncStorage.setItem(STORAGE_KEYS.routine, JSON.stringify(t));
  }, []);

  const saveGlow = useCallback((g: GlowGoal[]) => {
    setGlowGoals(g);
    AsyncStorage.setItem(STORAGE_KEYS.glow, JSON.stringify(g));
  }, []);

  const saveWeekly = useCallback((w: WeeklyReset[]) => {
    setWeeklyResets(w);
    AsyncStorage.setItem(STORAGE_KEYS.weekly, JSON.stringify(w));
  }, []);

  const currentDay = useMemo(() => {
    const start = new Date(startDate);
    const now = new Date(getToday());
    const diff = Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return Math.min(Math.max(diff + 1, 1), 30);
  }, [startDate]);

  const overallProgress = useMemo(() => {
    return Math.round((currentDay / 30) * 100);
  }, [currentDay]);

  const todayAffirmation = useMemo(() => {
    const dayIndex = (currentDay - 1) % AFFIRMATIONS.length;
    return AFFIRMATIONS[dayIndex];
  }, [currentDay]);

  const weeklyFocus = useMemo(() => {
    const weekIndex = Math.min(Math.floor((currentDay - 1) / 7), WEEKLY_FOCUSES.length - 1);
    return WEEKLY_FOCUSES[weekIndex];
  }, [currentDay]);

  const addHabit = useCallback((h: Omit<Habit, 'id' | 'completions' | 'createdAt'>) => {
    const newHabit: Habit = { ...h, id: Crypto.randomUUID(), completions: {}, createdAt: getToday() };
    saveHabits([...habits, newHabit]);
  }, [habits, saveHabits]);

  const toggleHabit = useCallback((id: string, date: string) => {
    saveHabits(habits.map(h => {
      if (h.id !== id) return h;
      const completions = { ...h.completions };
      completions[date] = !completions[date];
      return { ...h, completions };
    }));
  }, [habits, saveHabits]);

  const deleteHabit = useCallback((id: string) => {
    saveHabits(habits.filter(h => h.id !== id));
  }, [habits, saveHabits]);

  const addRoutineTask = useCallback((t: Omit<RoutineTask, 'id' | 'completions'>) => {
    const newTask: RoutineTask = { ...t, id: Crypto.randomUUID(), completions: {} };
    saveRoutine([...routineTasks, newTask]);
  }, [routineTasks, saveRoutine]);

  const toggleRoutineTask = useCallback((id: string, date: string) => {
    saveRoutine(routineTasks.map(t => {
      if (t.id !== id) return t;
      const completions = { ...t.completions };
      completions[date] = !completions[date];
      return { ...t, completions };
    }));
  }, [routineTasks, saveRoutine]);

  const deleteRoutineTask = useCallback((id: string) => {
    saveRoutine(routineTasks.filter(t => t.id !== id));
  }, [routineTasks, saveRoutine]);

  const addGlowGoal = useCallback((g: Omit<GlowGoal, 'id'>) => {
    const newGoal: GlowGoal = { ...g, id: Crypto.randomUUID() };
    saveGlow([...glowGoals, newGoal]);
  }, [glowGoals, saveGlow]);

  const updateGlowGoal = useCallback((id: string, updates: Partial<GlowGoal>) => {
    saveGlow(glowGoals.map(g => g.id === id ? { ...g, ...updates } : g));
  }, [glowGoals, saveGlow]);

  const deleteGlowGoal = useCallback((id: string) => {
    saveGlow(glowGoals.filter(g => g.id !== id));
  }, [glowGoals, saveGlow]);

  const addWeeklyReset = useCallback((w: Omit<WeeklyReset, 'id'>) => {
    const newReset: WeeklyReset = { ...w, id: Crypto.randomUUID() };
    saveWeekly([...weeklyResets, newReset]);
  }, [weeklyResets, saveWeekly]);

  const updateWeeklyReset = useCallback((id: string, updates: Partial<WeeklyReset>) => {
    saveWeekly(weeklyResets.map(w => w.id === id ? { ...w, ...updates } : w));
  }, [weeklyResets, saveWeekly]);

  const setOnboardingSeen = useCallback(() => {
    setHasSeenOnboarding(true);
    AsyncStorage.setItem(STORAGE_KEYS.onboarding, 'true');
  }, []);

  const resetAll = useCallback(async () => {
    await Promise.all(Object.values(STORAGE_KEYS).map(k => AsyncStorage.removeItem(k)));
    loadData();
  }, []);

  const value = useMemo(() => ({
    habits, routineTasks, glowGoals, weeklyResets, startDate,
    hasSeenOnboarding, currentDay, overallProgress, todayAffirmation, weeklyFocus,
    addHabit, toggleHabit, deleteHabit,
    addRoutineTask, toggleRoutineTask, deleteRoutineTask,
    addGlowGoal, updateGlowGoal, deleteGlowGoal,
    addWeeklyReset, updateWeeklyReset,
    setOnboardingSeen, resetAll, isLoading,
  }), [habits, routineTasks, glowGoals, weeklyResets, startDate, hasSeenOnboarding,
    currentDay, overallProgress, todayAffirmation, weeklyFocus,
    addHabit, toggleHabit, deleteHabit,
    addRoutineTask, toggleRoutineTask, deleteRoutineTask,
    addGlowGoal, updateGlowGoal, deleteGlowGoal,
    addWeeklyReset, updateWeeklyReset,
    setOnboardingSeen, resetAll, isLoading]);

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const context = useContext(DataContext);
  if (!context) throw new Error('useData must be used within DataProvider');
  return context;
}

export function getStreak(completions: Record<string, boolean>): number {
  let streak = 0;
  const today = new Date();
  for (let i = 0; i < 30; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().split('T')[0];
    if (completions[key]) {
      streak++;
    } else {
      break;
    }
  }
  return streak;
}

export function getCompletionRate(completions: Record<string, boolean>, daysSinceCreation: number): number {
  const completed = Object.values(completions).filter(Boolean).length;
  const total = Math.max(daysSinceCreation, 1);
  return Math.round((completed / total) * 100);
}
