import { create } from 'zustand';
import { invoke } from '@tauri-apps/api/core';

// --- Types ---
export type ViewType = 'home' | 'library' | 'editor' | 'goals' | 'calendar';
export type ThemeMode = 'light' | 'dark';
export type EditorPaper = 'white' | 'sepia' | 'cool-grey' | 'oled';
export type GoalStatus = 'todo' | 'in-progress' | 'done';
export type GoalLabel = 'Work' | 'Personal' | string;

export interface Document {
  id: string;
  title: string;
  content: string;
  createdAt: string; 
  updatedAt: string;
  size: number;
}

export interface QuickThought {
  id: string;
  content: string;
  createdAt: string;
}

export interface Goal {
  id: string;
  title: string;
  deadline: string;
  label: GoalLabel;
  status: GoalStatus;
  createdAt: string;
}

export interface CalendarTask {
  id: string;
  date: string;
  title: string;
  goalId?: string;
}

export interface AppState {
  // Navigation & UI
  currentView: ViewType;
  setCurrentView: (view: ViewType) => void;
  themeMode: ThemeMode;
  toggleTheme: () => void;
  setThemeMode: (mode: ThemeMode) => void;
  editorPaper: EditorPaper;
  setEditorPaper: (paper: EditorPaper) => void;

  // Documents
  currentDocument: Document | null;
  setCurrentDocument: (doc: Document | null) => void;
  documents: Document[];
  addDocument: (title: string, content: string) => void;
  updateDocument: (id: string, updates: Partial<Document>) => void;
  deleteDocument: (id: string) => void;

  // Quick Thoughts
  quickThoughts: QuickThought[];
  addQuickThought: (content: string) => void;
  deleteQuickThought: (id: string) => void;
  convertThoughtToDocument: (thoughtId: string) => void;

  // Goals (Kanban)
  goals: Goal[];
  addGoal: (goal: Omit<Goal, 'id' | 'createdAt'>) => void;
  updateGoal: (id: string, updates: Partial<Goal>) => void;
  deleteGoal: (id: string) => void;
  moveGoal: (id: string, newStatus: GoalStatus) => void;

  // Calendar
  calendarTasks: CalendarTask[];
  addCalendarTask: (task: Omit<CalendarTask, 'id'>) => void;
  updateCalendarTask: (id: string, title: string) => void;
  deleteCalendarTask: (id: string) => void;

  // Persistence
  completedTasksToday: number;
  customLabels: string[];
  saveToDisk: () => Promise<void>;
  loadFromDisk: () => Promise<void>;
}

export const useAppStore = create<AppState>((set, get) => ({
  currentView: 'home',
  setCurrentView: (view) => set({ currentView: view }),
  themeMode: 'dark',
  toggleTheme: () => set((state) => ({ themeMode: state.themeMode === 'light' ? 'dark' : 'light' })),
  setThemeMode: (mode) => set({ themeMode: mode }),
  editorPaper: 'white',
  setEditorPaper: (paper) => set({ editorPaper: paper }),

  currentDocument: null,
  setCurrentDocument: (doc) => set({ currentDocument: doc }),
  documents: [],
  quickThoughts: [],
  goals: [],
  calendarTasks: [],
  completedTasksToday: 0,
  customLabels: ['Work', 'Personal'],

  // --- Document Actions ---
  addDocument: (title, content) => {
    const newDoc: Document = {
      id: crypto.randomUUID(),
      title,
      content,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      size: new Blob([content]).size,
    };
    set((state) => ({ documents: [newDoc, ...state.documents], currentDocument: newDoc }));
    get().saveToDisk();
  },

  updateDocument: (id, updates) => {
    set((state) => {
      const updatedDocs = state.documents.map((d) =>
        d.id === id ? { ...d, ...updates, updatedAt: new Date().toISOString() } : d
      );
      const currentDoc = state.currentDocument?.id === id 
        ? updatedDocs.find(d => d.id === id) || null 
        : state.currentDocument;
      return { documents: updatedDocs, currentDocument: currentDoc };
    });
    get().saveToDisk();
  },

  deleteDocument: (id) => {
    set((state) => ({
      documents: state.documents.filter((d) => d.id !== id),
      currentDocument: state.currentDocument?.id === id ? null : state.currentDocument,
    }));
    get().saveToDisk();
  },

  // --- Quick Thought Actions ---
  addQuickThought: (content) => {
    const newThought: QuickThought = {
      id: crypto.randomUUID(),
      content,
      createdAt: new Date().toISOString(),
    };
    set((state) => ({ quickThoughts: [newThought, ...state.quickThoughts] }));
    get().saveToDisk();
  },

  deleteQuickThought: (id) => {
    set((state) => ({ quickThoughts: state.quickThoughts.filter((t) => t.id !== id) }));
    get().saveToDisk();
  },

  convertThoughtToDocument: (thoughtId) => {
    const thought = get().quickThoughts.find((t) => t.id === thoughtId);
    if (thought) {
      get().addDocument(
        thought.content.slice(0, 40) + (thought.content.length > 40 ? "..." : ""),
        thought.content
      );
      get().deleteQuickThought(thoughtId);
    }
  },

  // --- Goal/Kanban Actions ---
  addGoal: (goal) => {
    const newGoal: Goal = {
      ...goal,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    set((state) => ({ goals: [...state.goals, newGoal] }));
    get().saveToDisk();
  },

  updateGoal: (id, updates) => {
    set((state) => ({
      goals: state.goals.map((g) => (g.id === id ? { ...g, ...updates } : g)),
    }));
    get().saveToDisk();
  },

  deleteGoal: (id) => {
    set((state) => ({ goals: state.goals.filter((g) => g.id !== id) }));
    get().saveToDisk();
  },

  moveGoal: (id, newStatus) => {
    set((state) => ({
      goals: state.goals.map((g) => (g.id === id ? { ...g, status: newStatus } : g)),
    }));
    if (newStatus === 'done') {
      set((state) => ({ completedTasksToday: state.completedTasksToday + 1 }));
    }
    get().saveToDisk();
  },

  // --- Calendar Actions ---
  addCalendarTask: (task) => {
    const dateStr = typeof task.date !== 'string' ? (task.date as Date).toISOString() : task.date;
    const newTask: CalendarTask = { ...task, date: dateStr, id: crypto.randomUUID() };
    set((state) => ({ calendarTasks: [...state.calendarTasks, newTask] }));
    get().saveToDisk();
  },

  updateCalendarTask: (id, title) => {
    set((state) => ({
      calendarTasks: state.calendarTasks.map((t) => (t.id === id ? { ...t, title } : t)),
    }));
    get().saveToDisk();
  },

  deleteCalendarTask: (id) => {
    set((state) => ({
      calendarTasks: state.calendarTasks.filter((t) => t.id !== id),
    }));
    get().saveToDisk();
  },

  // --- Persistence Logic (The Bridge) ---
  saveToDisk: async () => {
    const state = get();
    const data = JSON.stringify({
      documents: state.documents,
      quickThoughts: state.quickThoughts,
      goals: state.goals,
      calendarTasks: state.calendarTasks,
      completedTasksToday: state.completedTasksToday,
      customLabels: state.customLabels,
      themeMode: state.themeMode,
      editorPaper: state.editorPaper
    });
    try {
      await invoke('save_data', { content: data });
    } catch {
      console.error("Failed to save KarNa data to disk.");
    }
  },

  loadFromDisk: async () => {
    try {
      const dataString: string = await invoke('load_data');
      const parsed = JSON.parse(dataString);
      set({
        documents: parsed.documents || [],
        quickThoughts: parsed.quickThoughts || [],
        goals: parsed.goals || [],
        calendarTasks: parsed.calendarTasks || [],
        completedTasksToday: parsed.completedTasksToday || 0,
        customLabels: parsed.customLabels || ['Work', 'Personal'],
        themeMode: parsed.themeMode || 'dark',
        editorPaper: parsed.editorPaper || 'oled'
      });
    } catch {
      console.warn("No existing KarNa database found. Starting fresh.");
    }
  },
}));