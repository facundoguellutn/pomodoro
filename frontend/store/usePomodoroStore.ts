import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type PomodoroMode = 'work' | 'shortBreak' | 'longBreak';

export interface Task {
  id: string;
  text: string;
  completed: boolean;
}

export interface DailyStats {
  date: string;
  pomodorosCompleted: number;
  minutesFocused: number;
}

interface PomodoroState {
  // Timer Settings
  workDuration: number;
  shortBreakDuration: number;
  longBreakDuration: number;
  pomodorosUntilLongBreak: number;
  
  // Current Session State
  mode: PomodoroMode;
  timeLeft: number;
  isRunning: boolean;
  pomodorosCompletedToday: number;
  
  // Gamification
  xp: number;
  level: number;
  
  // Tasks
  tasks: Task[];
  activeTaskId: string | null;
  
  // Stats
  history: DailyStats[];
  
  // Actions
  setMode: (mode: PomodoroMode) => void;
  setTimeLeft: (time: number) => void;
  toggleTimer: () => void;
  resetTimer: () => void;
  updateSettings: (settings: Partial<Pick<PomodoroState, 'workDuration' | 'shortBreakDuration' | 'longBreakDuration' | 'pomodorosUntilLongBreak'>>) => void;
  
  // Session completion logic
  completeSession: () => void;
  
  // Task Actions
  addTask: (text: string) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;
  setActiveTask: (id: string | null) => void;
}

const calculateLevel = (xp: number) => Math.floor(Math.sqrt(xp / 100)) + 1;
const XP_PER_POMODORO = 50;

export const usePomodoroStore = create<PomodoroState>()(
  persist(
    (set, get) => ({
      // Default Settings
      workDuration: 25 * 60,
      shortBreakDuration: 5 * 60,
      longBreakDuration: 15 * 60,
      pomodorosUntilLongBreak: 4,
      
      // Initial State
      mode: 'work',
      timeLeft: 25 * 60,
      isRunning: false,
      pomodorosCompletedToday: 0,
      
      xp: 0,
      level: 1,
      
      tasks: [],
      activeTaskId: null,
      
      history: [],
      
      setMode: (mode) => set((state) => {
        let newTimeLeft = state.workDuration;
        if (mode === 'shortBreak') newTimeLeft = state.shortBreakDuration;
        if (mode === 'longBreak') newTimeLeft = state.longBreakDuration;
        
        return { mode, timeLeft: newTimeLeft, isRunning: false };
      }),
      
      setTimeLeft: (time) => set({ timeLeft: time }),
      
      toggleTimer: () => set((state) => ({ isRunning: !state.isRunning })),
      
      resetTimer: () => set((state) => {
        let newTimeLeft = state.workDuration;
        if (state.mode === 'shortBreak') newTimeLeft = state.shortBreakDuration;
        if (state.mode === 'longBreak') newTimeLeft = state.longBreakDuration;
        return { timeLeft: newTimeLeft, isRunning: false };
      }),
      
      updateSettings: (settings) => set((state) => {
        const newState = { ...state, ...settings };
        // Si no está corriendo y cambiamos el tiempo del modo actual, actualizamos timeLeft
        if (!state.isRunning) {
           if (state.mode === 'work' && settings.workDuration) newState.timeLeft = settings.workDuration;
           if (state.mode === 'shortBreak' && settings.shortBreakDuration) newState.timeLeft = settings.shortBreakDuration;
           if (state.mode === 'longBreak' && settings.longBreakDuration) newState.timeLeft = settings.longBreakDuration;
        }
        return newState;
      }),
      
      completeSession: () => set((state) => {
        if (state.mode !== 'work') {
          // Si terminamos un descanso, volvemos a trabajar
          return {
            mode: 'work',
            timeLeft: state.workDuration,
            isRunning: false,
          };
        }
        
        // Completamos un Pomodoro de trabajo
        const newPomodoros = state.pomodorosCompletedToday + 1;
        const newXp = state.xp + XP_PER_POMODORO;
        const newLevel = calculateLevel(newXp);
        
        // Lógica de historial diario
        const today = new Date().toISOString().split('T')[0];
        const history = [...state.history];
        const todayStatsIndex = history.findIndex(h => h.date === today);
        
        if (todayStatsIndex >= 0) {
          history[todayStatsIndex] = {
            ...history[todayStatsIndex],
            pomodorosCompleted: history[todayStatsIndex].pomodorosCompleted + 1,
            minutesFocused: history[todayStatsIndex].minutesFocused + Math.floor(state.workDuration / 60)
          };
        } else {
          history.push({
            date: today,
            pomodorosCompleted: 1,
            minutesFocused: Math.floor(state.workDuration / 60)
          });
        }
        
        // Decidir próximo modo
        const isLongBreak = newPomodoros % state.pomodorosUntilLongBreak === 0;
        const nextMode = isLongBreak ? 'longBreak' : 'shortBreak';
        const nextTimeLeft = isLongBreak ? state.longBreakDuration : state.shortBreakDuration;
        
        return {
          pomodorosCompletedToday: newPomodoros,
          xp: newXp,
          level: newLevel,
          history,
          mode: nextMode,
          timeLeft: nextTimeLeft,
          isRunning: false,
        };
      }),
      
      addTask: (text) => set((state) => ({
        tasks: [...state.tasks, { id: crypto.randomUUID(), text, completed: false }]
      })),
      
      toggleTask: (id) => set((state) => ({
        tasks: state.tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t)
      })),
      
      deleteTask: (id) => set((state) => ({
        tasks: state.tasks.filter(t => t.id !== id),
        activeTaskId: state.activeTaskId === id ? null : state.activeTaskId
      })),
      
      setActiveTask: (id) => set({ activeTaskId: id }),
    }),
    {
      name: 'pomodoro-storage',
    }
  )
);
