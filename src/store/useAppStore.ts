import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  AnnotationItem,
  AppView,
  AttachmentItem,
  BoardElement,
  BoardElementInput,
  BoardPage,
  ChatMessage,
  DrawingTool,
  LessonMode,
  LessonSession,
  UserSettings,
} from '../types';
import { normalizeGeminiModel } from '../lib/tutorPrompt.js';

function uid(prefix = 'id') {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}`;
}

const DEFAULT_SETTINGS: UserSettings = {
  provider: 'gemini',
  geminiApiKey: '',
  geminiModel: 'gemini-3.5-flash-lite',
  voiceEnabled: true,
  speechRate: 1.0,
  boardTheme: 'light',
  gridStyle: 'dots',
};

/**
 * Settings persisted by the pre-simplification build may contain removed providers
 * ('openai'/'claude'), removed fields, or missing fields. Normalize to the current
 * { gemini | demo } shape, preserving the user's Gemini key.
 */
function sanitizeSettings(raw: any): UserSettings {
  const s = raw && typeof raw === 'object' ? raw : {};
  return {
    provider: s.provider === 'demo' ? 'demo' : 'gemini',
    geminiApiKey: typeof s.geminiApiKey === 'string' ? s.geminiApiKey : '',
    // Remaps retired models saved by older builds (e.g. gemini-2.5-flash, retired 2026-12-01)
    geminiModel: normalizeGeminiModel(typeof s.geminiModel === 'string' ? s.geminiModel : ''),
    voiceEnabled: typeof s.voiceEnabled === 'boolean' ? s.voiceEnabled : true,
    speechRate: typeof s.speechRate === 'number' ? s.speechRate : 1.0,
    boardTheme: s.boardTheme === 'dark' ? 'dark' : 'light',
    gridStyle: s.gridStyle === 'grid' || s.gridStyle === 'blank' ? s.gridStyle : 'dots',
  };
}

interface UndoEntry {
  pageId: string;
  annotations: AnnotationItem[];
}

interface AppState {
  view: AppView;
  lessons: LessonSession[];
  activeLessonId: string | null;
  settings: UserSettings;
  serverHealth: { hasGemini: boolean };

  // UI & modals
  sidebarOpen: boolean;
  settingsOpen: boolean;
  mobilePanel: 'board' | 'chat';

  // Whiteboard interactive tools
  tool: DrawingTool;
  strokeColor: string;
  strokeWidth: number;
  zoom: number;
  undoStack: UndoEntry[];
  redoStack: UndoEntry[];
  selectedElementId: string | null;
  highlightedElementId: string | null;

  // Actions
  setView: (view: AppView) => void;
  setServerHealth: (health: { hasGemini: boolean }) => void;
  setSidebarOpen: (open: boolean) => void;
  setSettingsOpen: (open: boolean) => void;
  setMobilePanel: (panel: 'board' | 'chat') => void;
  updateSettings: (patch: Partial<UserSettings>) => void;

  // Lessons
  createLesson: (params: {
    title: string;
    subject?: string;
    mode: LessonMode;
    courseId?: string | null;
    attachments?: AttachmentItem[];
    isDemo?: boolean;
  }) => LessonSession;
  openLesson: (id: string, targetView?: AppView) => void;
  deleteLesson: (id: string) => void;
  getActiveLesson: () => LessonSession | undefined;
  updateActiveLesson: (updater: (lesson: LessonSession) => LessonSession) => void;

  // Board mutations
  addBoardPage: (title?: string) => string;
  setActivePage: (pageId: string) => void;
  appendBoardElements: (elements: BoardElementInput[], beatIndex?: number, newPage?: boolean, pageTitle?: string) => string[];
  addAnnotation: (item: AnnotationItem) => void;
  removeAnnotationById: (id: string) => void;
  clearPageAnnotations: () => void;
  undoAnnotation: () => void;
  redoAnnotation: () => void;

  // Messages
  addMessage: (msg: Omit<ChatMessage, 'id' | 'timestamp'>) => ChatMessage;

  // Drawing tool state
  setTool: (tool: DrawingTool) => void;
  setStrokeColor: (color: string) => void;
  setStrokeWidth: (width: number) => void;
  setZoom: (zoom: number) => void;
  setSelectedElementId: (id: string | null) => void;
  setHighlightedElementId: (id: string | null) => void;

  // Timer
  tickLessonTimer: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      view: 'landing',
      lessons: [],
      activeLessonId: null,
      settings: DEFAULT_SETTINGS,
      serverHealth: { hasGemini: false },

      sidebarOpen: true,
      settingsOpen: false,
      mobilePanel: 'board',

      tool: 'select',
      strokeColor: '#1E293B',
      strokeWidth: 3,
      zoom: 1,
      undoStack: [],
      redoStack: [],
      selectedElementId: null,
      highlightedElementId: null,

      setView: (view) => set({ view }),
      setServerHealth: (serverHealth) => set({ serverHealth }),
      setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
      setSettingsOpen: (settingsOpen) => set({ settingsOpen }),
      setMobilePanel: (mobilePanel) => set({ mobilePanel }),
      updateSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),

      createLesson: ({ title, subject = 'General', mode, courseId, attachments = [], isDemo = true }) => {
        const pageId = uid('pg');
        const initialPage: BoardPage = {
          id: pageId,
          title: 'Board 1',
          elements: [],
          annotations: [],
        };
        const now = Date.now();
        const session: LessonSession = {
          id: uid('lsn'),
          title: title.trim() || 'New Whiteboard Lesson',
          subject,
          mode,
          language: 'en' as const,
          courseId: courseId || undefined,
          createdAt: now,
          updatedAt: now,
          durationSec: 0,
          pages: [initialPage],
          activePageId: pageId,
          messages: [],
          attachments,
          suggestedFollowUps: [],
          hintLevel: 1,
          isDemo,
        };

        set((s) => ({
          lessons: [session, ...s.lessons],
          activeLessonId: session.id,
          view: 'studio',
          mobilePanel: 'board',
          undoStack: [],
          redoStack: [],
          selectedElementId: null,
        }));
        return session;
      },

      openLesson: (id, targetView = 'studio') => {
        const lesson = get().lessons.find((l) => l.id === id);
        if (!lesson) return;
        set({
          activeLessonId: id,
          view: targetView,
          undoStack: [],
          redoStack: [],
          selectedElementId: null,
          mobilePanel: 'board',
        });
      },

      deleteLesson: (id) =>
        set((s) => ({
          lessons: s.lessons.filter((l) => l.id !== id),
          activeLessonId: s.activeLessonId === id ? null : s.activeLessonId,
          view: s.activeLessonId === id ? 'dashboard' : s.view,
        })),

      getActiveLesson: () => {
        const { lessons, activeLessonId } = get();
        return lessons.find((l) => l.id === activeLessonId);
      },

      updateActiveLesson: (updater) =>
        set((s) => ({
          lessons: s.lessons.map((l) =>
            l.id === s.activeLessonId ? { ...updater(l), updatedAt: Date.now() } : l
          ),
        })),

      addBoardPage: (title) => {
        const newId = uid('pg');
        get().updateActiveLesson((lesson) => ({
          ...lesson,
          pages: [
            ...lesson.pages,
            {
              id: newId,
              title: title || `Board ${lesson.pages.length + 1}`,
              elements: [],
              annotations: [],
            },
          ],
          activePageId: newId,
        }));
        return newId;
      },

      setActivePage: (pageId) =>
        get().updateActiveLesson((lesson) => ({
          ...lesson,
          activePageId: pageId,
        })),

      appendBoardElements: (elements, beatIndex, newPage, pageTitle) => {
        const addedIds: string[] = [];
        get().updateActiveLesson((lesson) => {
          let pages = [...lesson.pages];
          let activePageId = lesson.activePageId;
          if (newPage) {
            const npId = uid('pg');
            pages.push({
              id: npId,
              title: pageTitle || `Board ${pages.length + 1}`,
              elements: [],
              annotations: [],
            });
            activePageId = npId;
          }
          const withIds = elements.map((el) => {
            const id = uid('el');
            addedIds.push(id);
            return { ...(el as any), id, beatIndex } as BoardElement;
          });
          pages = pages.map((p) =>
            p.id === activePageId ? { ...p, elements: [...p.elements, ...withIds] } : p
          );
          return { ...lesson, pages, activePageId };
        });
        return addedIds;
      },

      addAnnotation: (item) => {
        const lesson = get().getActiveLesson();
        if (!lesson) return;
        const page = lesson.pages.find((p) => p.id === lesson.activePageId);
        if (!page) return;
        set((s) => ({
          undoStack: [...s.undoStack.slice(-40), { pageId: page.id, annotations: page.annotations }],
          redoStack: [],
        }));
        get().updateActiveLesson((l) => ({
          ...l,
          pages: l.pages.map((p) =>
            p.id === l.activePageId ? { ...p, annotations: [...p.annotations, item] } : p
          ),
        }));
      },

      removeAnnotationById: (id) => {
        const lesson = get().getActiveLesson();
        if (!lesson) return;
        const page = lesson.pages.find((p) => p.id === lesson.activePageId);
        if (!page) return;
        set((s) => ({
          undoStack: [...s.undoStack.slice(-40), { pageId: page.id, annotations: page.annotations }],
          redoStack: [],
        }));
        get().updateActiveLesson((l) => ({
          ...l,
          pages: l.pages.map((p) =>
            p.id === l.activePageId ? { ...p, annotations: p.annotations.filter((a) => a.id !== id) } : p
          ),
        }));
      },

      clearPageAnnotations: () => {
        const lesson = get().getActiveLesson();
        if (!lesson) return;
        const page = lesson.pages.find((p) => p.id === lesson.activePageId);
        if (!page || page.annotations.length === 0) return;
        set((s) => ({
          undoStack: [...s.undoStack.slice(-40), { pageId: page.id, annotations: page.annotations }],
          redoStack: [],
        }));
        get().updateActiveLesson((l) => ({
          ...l,
          pages: l.pages.map((p) => (p.id === l.activePageId ? { ...p, annotations: [] } : p)),
        }));
      },

      undoAnnotation: () => {
        const { undoStack } = get();
        if (!undoStack.length) return;
        const lesson = get().getActiveLesson();
        if (!lesson) return;
        const last = undoStack[undoStack.length - 1];
        const currentPage = lesson.pages.find((p) => p.id === last.pageId);
        set((s) => ({
          undoStack: s.undoStack.slice(0, -1),
          redoStack: currentPage
            ? [...s.redoStack, { pageId: last.pageId, annotations: currentPage.annotations }]
            : s.redoStack,
        }));
        get().updateActiveLesson((l) => ({
          ...l,
          pages: l.pages.map((p) => (p.id === last.pageId ? { ...p, annotations: last.annotations } : p)),
        }));
      },

      redoAnnotation: () => {
        const { redoStack } = get();
        if (!redoStack.length) return;
        const lesson = get().getActiveLesson();
        if (!lesson) return;
        const next = redoStack[redoStack.length - 1];
        const currentPage = lesson.pages.find((p) => p.id === next.pageId);
        set((s) => ({
          redoStack: s.redoStack.slice(0, -1),
          undoStack: currentPage
            ? [...s.undoStack, { pageId: next.pageId, annotations: currentPage.annotations }]
            : s.undoStack,
        }));
        get().updateActiveLesson((l) => ({
          ...l,
          pages: l.pages.map((p) => (p.id === next.pageId ? { ...p, annotations: next.annotations } : p)),
        }));
      },

      addMessage: (msg) => {
        const created: ChatMessage = {
          ...msg,
          id: uid('msg'),
          timestamp: Date.now(),
        };
        get().updateActiveLesson((l) => ({
          ...l,
          messages: [...l.messages, created],
        }));
        return created;
      },

      setTool: (tool) => set({ tool }),
      setStrokeColor: (strokeColor) => set({ strokeColor }),
      setStrokeWidth: (strokeWidth) => set({ strokeWidth }),
      setZoom: (zoom) => set({ zoom: Math.max(0.6, Math.min(1.6, zoom)) }),
      setSelectedElementId: (selectedElementId) => set({ selectedElementId }),
      setHighlightedElementId: (highlightedElementId) => set({ highlightedElementId }),

      tickLessonTimer: () => {
        set((s) => ({
          lessons: s.lessons.map((l) =>
            l.id === s.activeLessonId ? { ...l, durationSec: l.durationSec + 1 } : l
          ),
        }));
      },
    }),
    {
      name: 'chalkmind-store-v1',
      version: 1,
      migrate: (persistedState: any) => {
        if (!persistedState || typeof persistedState !== 'object') return persistedState;
        return { ...persistedState, settings: sanitizeSettings(persistedState.settings) };
      },
      merge: (persistedState: any, currentState: any) => ({
        ...currentState,
        ...(persistedState ?? {}),
        settings: sanitizeSettings(persistedState?.settings ?? currentState.settings),
      }),
      partialize: (s: AppState) => ({
        settings: s.settings,
      }),
    } as any
  )
);
