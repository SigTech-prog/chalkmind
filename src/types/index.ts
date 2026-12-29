export type LessonMode = 'topic' | 'homework' | 'exam';

export type LanguageCode =
  | 'en'
  | 'zh'
  | 'es'
  | 'fr'
  | 'de'
  | 'it'
  | 'pt'
  | 'ja'
  | 'ko'
  | 'ms';

export type BoardTheme = 'light' | 'dark';
export type GridStyle = 'dots' | 'grid' | 'ruled' | 'blank';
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

export interface GraphFunction {
  expr: string;
  label?: string;
  color?: string;
  dashed?: boolean;
}

export interface GraphPoint {
  x: number;
  y: number;
  label?: string;
  color?: string;
}

export interface GraphShadedArea {
  expr: string;
  from: number;
  to: number;
  color?: string;
}

export interface GraphTangent {
  expr: string;
  x: number;
  label?: string;
  color?: string;
}

export type DiagramType =
  | 'force'
  | 'triangle'
  | 'supply_demand'
  | 'flowchart'
  | 'timeline'
  | 'circle'
  | 'cell'
  | 'molecule'
  | 'svg'
  | 'seesaw'
  | 'secant'
  | 'lab_titration'
  | 'alliance_map';

export interface ImageAnnotationPin {
  x: number; // 0-100 percentage
  y: number; // 0-100 percentage
  label: string;
  color?: string;
}

export interface BaseBoardElement {
  id: string;
  type: 'title' | 'text' | 'equation' | 'step' | 'callout' | 'table' | 'graph' | 'diagram' | 'image';
  beatIndex?: number;
  offsetX?: number;
  offsetY?: number;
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

export interface TableElement extends BaseBoardElement {
  type: 'table';
  title?: string;
  headers: string[];
  rows: string[][];
}

export interface GraphElement extends BaseBoardElement {
  type: 'graph';
  title?: string;
  xMin?: number;
  xMax?: number;
  yMin?: number;
  yMax?: number;
  xLabel?: string;
  yLabel?: string;
  functions: GraphFunction[];
  points?: GraphPoint[];
  shadedArea?: GraphShadedArea;
  tangentAt?: GraphTangent;
}

export interface DiagramElement extends BaseBoardElement {
  type: 'diagram';
  diagramType: DiagramType;
  title?: string;
  spec: Record<string, any>;
}

export interface ImageElement extends BaseBoardElement {
  type: 'image';
  title?: string;
  src?: string;
  prompt?: string;
  alt?: string;
  caption?: string;
  pins?: ImageAnnotationPin[];
}

export type BoardElement =
  | TitleElement
  | TextElement
  | EquationElement
  | StepElement
  | CalloutElement
  | TableElement
  | GraphElement
  | DiagramElement
  | ImageElement;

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
  kind: 'image' | 'pdf' | 'file' | 'url';
  size?: number;
  dataUrl?: string;
  extractedText?: string;
  url?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  language?: LanguageCode;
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

export type AIProvider = 'gemini' | 'openai' | 'claude' | 'demo';

export interface UserSettings {
  provider: AIProvider;
  geminiApiKey: string;
  geminiModel: string;
  openaiApiKey: string;
  openaiModel: string;
  claudeApiKey: string;
  claudeModel: string;
  voiceEnabled: boolean;
  useOpenAITts: boolean;
  openaiVoice: string;
  speechRate: number;
  boardTheme: BoardTheme;
  gridStyle: GridStyle;
  defaultLanguage: LanguageCode;
}

export interface QuotaState {
  plan: 'free' | 'plus';
  billingCycle: 'weekly' | 'quarterly' | 'annual';
  trialRemainingSec: number; // starts at 1800 (30 min)
  dailyDate: string; // YYYY-MM-DD
  dailyLessonsUsed: number; // max 2 per day after trial
  currentLessonSec: number; // max 600s (10 min) per free lesson after trial
}

export type AppView = 'landing' | 'dashboard' | 'studio' | 'recap';
