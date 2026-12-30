export type LessonMode = 'topic' | 'homework';

export type LanguageCode = 'en';

export type BoardTheme = 'light' | 'dark';
export type GridStyle = 'dots' | 'grid' | 'blank';
export type DrawingTool =
  | 'select'
  | 'pen'
  | 'highlighter'
  | 'eraser'
  | 'rect'
  | 'circle'
  | 'arrow'
  | 'text'
  | 'laser';

export type AccentColor = 'blue' | 'amber' | 'emerald' | 'coral' | 'indigo';

export interface BaseBoardElement {
  id: string;
  type: 'title' | 'text' | 'equation' | 'step' | 'callout';
  beatIndex?: number;
}

export interface TitleElement extends BaseBoardElement {
  type: 'title';
  text: string;
  accent?: AccentColor;
}

export interface TextElement extends BaseBoardElement {
  type: 'text';
  text: string;
  style?: 'normal' | 'handwritten' | 'lead';
}

export interface EquationElement extends BaseBoardElement {
  type: 'equation';
  latex: string;
  label?: string;
  highlight?: boolean;
}

export interface StepElement extends BaseBoardElement {
  type: 'step';
  number: number;
  title: string;
  latex?: string;
  text?: string;
  status?: 'active' | 'done' | 'hint' | 'trap';
}

export interface CalloutElement extends BaseBoardElement {
  type: 'callout';
  tone?: 'tip' | 'trap' | 'definition' | 'insight';
  title: string;
  text: string;
}

export type BoardElement =
  | TitleElement
  | TextElement
  | EquationElement
  | StepElement
  | CalloutElement;

export type BoardElementInput = BoardElement extends infer T
  ? T extends BoardElement
    ? Omit<T, 'id'>
    : never
  : never;

export interface StrokePoint {
  x: number;
  y: number;
}

export interface AnnotationItem {
  id: string;
  tool: 'pen' | 'highlighter' | 'rect' | 'circle' | 'arrow' | 'text';
  color: string;
  width: number;
  points?: StrokePoint[];
  x1?: number;
  y1?: number;
  x2?: number;
  y2?: number;
  text?: string;
}

export interface BoardPage {
  id: string;
  title: string;
  elements: BoardElement[];
  annotations: AnnotationItem[];
}

export interface CheckQuestion {
  prompt: string;
  options?: string[];
  answerIndex?: number;
  explanation?: string;
  hint?: string;
}

export interface TutorBeat {
  id: string;
  spoken: string;
  elements: BoardElementInput[];
  newPage?: boolean;
  pageTitle?: string;
}

export interface AttachmentItem {
  id: string;
  name: string;
  type: string;
  kind: 'image' | 'file';
  size?: number;
  dataUrl?: string;
  extractedText?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  isInterrupt?: boolean;
  attachments?: AttachmentItem[];
  checkQuestion?: CheckQuestion | null;
}

export interface QuizQuestion {
  id: string;
  type: 'mcq' | 'short';
  prompt: string;
  options?: string[];
  answerIndex?: number;
  sampleAnswer?: string;
  explanation: string;
}

export interface RecapData {
  title: string;
  summary: string;
  keyTakeaways: string[];
  formulas: { name: string; latex: string; note?: string }[];
  commonTraps: string[];
  quiz: QuizQuestion[];
  quizAnswers?: Record<string, number | string>;
  quizScore?: number;
}

export interface CourseSpace {
  id: string;
  name: string;
  color: AccentColor;
  emoji: string;
  createdAt: number;
}

export interface LessonSession {
  id: string;
  title: string;
  subject: string;
  mode: LessonMode;
  language: LanguageCode;
  courseId?: string;
  createdAt: number;
  updatedAt: number;
  durationSec: number;
  pages: BoardPage[];
  activePageId: string;
  messages: ChatMessage[];
  attachments: AttachmentItem[];
  suggestedFollowUps: string[];
  hintLevel: number;
  isDemo: boolean;
  recap?: RecapData;
  lastPlayedBeat?: string;
}

export type AIProvider = 'gemini' | 'demo';

export interface UserSettings {
  provider: AIProvider;
  geminiApiKey: string;
  geminiModel: string;
  voiceEnabled: boolean;
  speechRate: number;
  boardTheme: BoardTheme;
  gridStyle: GridStyle;
}

export type AppView = 'landing' | 'dashboard' | 'studio' | 'recap';
