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
  CourseSpace,
  DrawingTool,
  LanguageCode,
  LessonMode,
  LessonSession,
  QuotaState,
  RecapData,
  UserSettings,
} from '../types';

function uid(prefix = 'id') {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}`;
}

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

const DEFAULT_COURSES: CourseSpace[] = [
  { id: 'c_calc', name: 'Calculus I', color: 'blue', emoji: '∫', createdAt: Date.now() - 86400000 * 5 },
  { id: 'c_phys', name: 'AP Physics', color: 'coral', emoji: '⚡', createdAt: Date.now() - 86400000 * 3 },
  { id: 'c_nurs', name: 'Med-Surg Nursing', color: 'emerald', emoji: '🩺', createdAt: Date.now() - 86400000 * 2 },
  { id: 'c_econ', name: 'Macroeconomics', color: 'indigo', emoji: '📈', createdAt: Date.now() - 86400000 },
];

const DEFAULT_SETTINGS: UserSettings = {
  provider: 'gemini',
  geminiApiKey: '',
  geminiModel: 'gemini-2.5-flash',
  openaiApiKey: '',
  openaiModel: 'gpt-4o-mini',
  claudeApiKey: '',
  claudeModel: 'claude-3-5-sonnet-20241022',
  voiceEnabled: true,
  useOpenAITts: false,
  openaiVoice: 'alloy',
  speechRate: 1.0,
  boardTheme: 'light',
  gridStyle: 'dots',
  defaultLanguage: 'en',
};

const DEFAULT_QUOTA: QuotaState = {
  plan: 'free',
  billingCycle: 'quarterly',
  trialRemainingSec: 1800, // 30-min free trial
  dailyDate: todayStr(),
  dailyLessonsUsed: 0,
  currentLessonSec: 0,
};

interface UndoEntry {
  pageId: string;
  annotations: AnnotationItem[];
}

interface AppState {
  view: AppView;
  courses: CourseSpace[];
  selectedCourseId: string | null;
  lessons: LessonSession[];
  activeLessonId: string | null;
  settings: UserSettings;
  quota: QuotaState;
  serverHealth: { hasGemini: boolean; hasOpenAI: boolean; hasClaude: boolean };

  // UI & modals
  sidebarOpen: boolean;
  settingsOpen: boolean;
  pricingOpen: boolean;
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
  setServerHealth: (health: { hasGemini: boolean; hasOpenAI: boolean; hasClaude: boolean }) => void;
  setSidebarOpen: (open: boolean) => void;
  setSettingsOpen: (open: boolean) => void;
  setPricingOpen: (open: boolean) => void;
  setMobilePanel: (panel: 'board' | 'chat') => void;
  updateSettings: (patch: Partial<UserSettings>) => void;

  // Courses
  addCourse: (name: string, emoji: string, color: CourseSpace['color']) => void;
  deleteCourse: (id: string) => void;
  selectCourse: (id: string | null) => void;

  // Lessons
  createLesson: (params: {
    title: string;
    subject?: string;
    mode: LessonMode;
    language: LanguageCode;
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

  // Messages & recap
  addMessage: (msg: Omit<ChatMessage, 'id' | 'timestamp'>) => ChatMessage;
  setRecap: (recap: RecapData) => void;

  // Drawing tool state
  setTool: (tool: DrawingTool) => void;
  setStrokeColor: (color: string) => void;
  setStrokeWidth: (width: number) => void;
  setZoom: (zoom: number) => void;
  setSelectedElementId: (id: string | null) => void;
  setHighlightedElementId: (id: string | null) => void;

  // Quota
  tickLessonTimer: () => void;
  setPlan: (plan: 'free' | 'plus', cycle?: QuotaState['billingCycle']) => void;
  resetQuotaDemo: () => void;
  canStartFreeLesson: () => boolean;
  isCurrentLessonTimeUp: () => boolean;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      view: 'landing',
      courses: DEFAULT_COURSES,
      selectedCourseId: null,
      lessons: [],
      activeLessonId: null,
      settings: DEFAULT_SETTINGS,
      quota: DEFAULT_QUOTA,
      serverHealth: { hasGemini: false, hasOpenAI: false, hasClaude: false },

      sidebarOpen: true,
      settingsOpen: false,
      pricingOpen: false,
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
      setPricingOpen: (pricingOpen) => set({ pricingOpen }),
      setMobilePanel: (mobilePanel) => set({ mobilePanel }),
      updateSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),

      addCourse: (name, emoji, color) => {
        const course: CourseSpace = { id: uid('c'), name: name.trim(), emoji, color, createdAt: Date.now() };
        set((s) => ({ courses: [...s.courses, course] }));
      },
      deleteCourse: (id) =>
        set((s) => ({
          courses: s.courses.filter((c) => c.id !== id),
          selectedCourseId: s.selectedCourseId === id ? null : s.selectedCourseId,
          lessons: s.lessons.map((l) => (l.courseId === id ? { ...l, courseId: undefined } : l)),
        })),
      selectCourse: (selectedCourseId) => set({ selectedCourseId }),

      createLesson: ({ title, subject = 'General', mode, language, courseId, attachments = [], isDemo = true }) => {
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
          language,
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

        // Track daily allowance if trial exhausted and on free plan
        const q = get().quota;
        const today = todayStr();
        const dailyUsed = q.dailyDate === today ? q.dailyLessonsUsed : 0;
        const nextDailyUsed = q.plan === 'free' && q.trialRemainingSec <= 0 ? dailyUsed + 1 : dailyUsed;

        set((s) => ({
          lessons: [session, ...s.lessons],
          activeLessonId: session.id,
          view: 'studio',
          mobilePanel: 'board',
          undoStack: [],
          redoStack: [],
          selectedElementId: null,
          quota: {
            ...s.quota,
            dailyDate: today,
            dailyLessonsUsed: nextDailyUsed,
            currentLessonSec: 0,
          },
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

      setRecap: (recap) =>
        get().updateActiveLesson((l) => ({
          ...l,
          recap,
        })),

      setTool: (tool) => set({ tool }),
      setStrokeColor: (strokeColor) => set({ strokeColor }),
      setStrokeWidth: (strokeWidth) => set({ strokeWidth }),
      setZoom: (zoom) => set({ zoom: Math.max(0.6, Math.min(1.6, zoom)) }),
      setSelectedElementId: (selectedElementId) => set({ selectedElementId }),
      setHighlightedElementId: (highlightedElementId) => set({ highlightedElementId }),

      tickLessonTimer: () => {
        set((s) => {
          const today = todayStr();
          const dailyDate = s.quota.dailyDate === today ? today : today;
          const dailyLessonsUsed = s.quota.dailyDate === today ? s.quota.dailyLessonsUsed : 0;
          const trialRemainingSec =
            s.quota.plan === 'free' && s.quota.trialRemainingSec > 0
              ? s.quota.trialRemainingSec - 1
              : s.quota.trialRemainingSec;
          const currentLessonSec = s.quota.currentLessonSec + 1;
          const lessons = s.lessons.map((l) =>
            l.id === s.activeLessonId ? { ...l, durationSec: l.durationSec + 1 } : l
          );
          return {
            lessons,
            quota: { ...s.quota, dailyDate, dailyLessonsUsed, trialRemainingSec, currentLessonSec },
          };
        });
      },

      setPlan: (plan, cycle) =>
        set((s) => ({
          quota: { ...s.quota, plan, billingCycle: cycle || s.quota.billingCycle },
        })),

      resetQuotaDemo: () =>
        set({
          quota: { ...DEFAULT_QUOTA, dailyDate: todayStr() },
        }),

      canStartFreeLesson: () => {
        const q = get().quota;
        if (q.plan === 'plus') return true;
        if (q.trialRemainingSec > 0) return true;
        const today = todayStr();
        const used = q.dailyDate === today ? q.dailyLessonsUsed : 0;
        return used < 2;
      },

      isCurrentLessonTimeUp: () => {
        const q = get().quota;
        if (q.plan === 'plus') return false;
        if (q.trialRemainingSec > 0) return false;
        return q.currentLessonSec >= 600;
      },
    }),
    {
      name: 'chalkmind-store-v1',
      partialize: (s) => ({
        courses: s.courses,
        lessons: s.lessons,
        settings: s.settings,
        quota: s.quota,
      }),
    }
  )
);
