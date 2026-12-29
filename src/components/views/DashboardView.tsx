import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Camera,
  Clock,
  Crown,
  FileText,
  FolderPlus,
  Image as ImageIcon,
  Link2,
  Menu,
  Paperclip,
  Plus,
  Settings,
  Sparkles,
  Target,
  Trash2,
  Trophy,
  X,
  Zap,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { DEMO_LESSONS, type DemoLessonTemplate } from '../../lib/demoLessons';
import { LANGUAGES, getLanguage } from '../../lib/languages';
import { fetchUrlAttachment, formatBytes, processUploadedFile } from '../../lib/fileParser';
import { resolveEffectiveProvider } from '../../lib/tutorClient';
import { CameraModal } from '../modals/CameraModal';
import type { AccentColor, AttachmentItem, LanguageCode, LessonMode } from '../../types';

interface Props {
  onStartLesson: (params: {
    prompt: string;
    mode: LessonMode;
    language: LanguageCode;
    attachments: AttachmentItem[];
    courseId: string | null;
    demoTemplate?: DemoLessonTemplate;
  }) => void;
}

const COURSE_COLORS: AccentColor[] = ['blue', 'amber', 'emerald', 'coral', 'indigo'];
const COLOR_DOT: Record<AccentColor, string> = {
  blue: 'bg-blue-500',
  amber: 'bg-amber-500',
  emerald: 'bg-emerald-500',
  coral: 'bg-rose-500',
  indigo: 'bg-indigo-500',
};

export const DashboardView: React.FC<Props> = ({ onStartLesson }) => {
  const {
    courses,
    selectedCourseId,
    lessons,
    settings,
    quota,
    serverHealth,
    sidebarOpen,
    setSidebarOpen,
    setView,
    setSettingsOpen,
    setPricingOpen,
    selectCourse,
    addCourse,
    deleteCourse,
    openLesson,
    deleteLesson,
    updateSettings,
    canStartFreeLesson,
  } = useAppStore();

  const [prompt, setPrompt] = useState('');
  const [mode, setMode] = useState<LessonMode>('topic');
  const [language, setLanguage] = useState<LanguageCode>(settings.defaultLanguage);
  const [attachments, setAttachments] = useState<AttachmentItem[]>([]);
  const [uploading, setUploading] = useState(false);
  const [urlModalOpen, setUrlModalOpen] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [urlError, setUrlError] = useState<string | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);

  const [newCourseOpen, setNewCourseOpen] = useState(false);
  const [courseName, setCourseName] = useState('');
  const [courseEmoji, setCourseEmoji] = useState('📚');
  const [courseColor, setCourseColor] = useState<AccentColor>('blue');

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);

  const effectiveProvider = resolveEffectiveProvider(settings, serverHealth);

  const filteredLessons = selectedCourseId
    ? lessons.filter((l) => l.courseId === selectedCourseId)
    : lessons;

  const handleFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    try {
      const processed: AttachmentItem[] = [];
      for (const file of Array.from(files).slice(0, 5)) {
        processed.push(await processUploadedFile(file));
      }
      setAttachments((prev) => [...prev, ...processed]);
    } catch (e: any) {
      alert(e?.message || 'Could not process file');
    } finally {
      setUploading(false);
    }
  };

  const handleAddUrl = async () => {
    if (!urlInput.trim()) return;
    setUrlError(null);
    setUploading(true);
    try {
      const item = await fetchUrlAttachment(urlInput.trim());
      setAttachments((prev) => [...prev, item]);
      setUrlInput('');
      setUrlModalOpen(false);
    } catch (e: any) {
      setUrlError(e?.message || 'Could not fetch URL');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!prompt.trim() && attachments.length === 0) return;
    if (!canStartFreeLesson()) {
      setPricingOpen(true);
      return;
    }
    const text =
      prompt.trim() ||
      (attachments[0]?.kind === 'image'
        ? 'Walk me through this problem photo step by step'
        : `Teach me the key ideas from ${attachments[0]?.name || 'my study material'}`);
    onStartLesson({
      prompt: text,
      mode,
      language,
      attachments,
      courseId: selectedCourseId,
    });
    setPrompt('');
    setAttachments([]);
  };

  const handleCreateCourse = () => {
    if (!courseName.trim()) return;
    addCourse(courseName, courseEmoji, courseColor);
    setCourseName('');
    setNewCourseOpen(false);
  };

  const activeCourse = courses.find((c) => c.id === selectedCourseId);
  const trialMins = Math.ceil(quota.trialRemainingSec / 60);

  return (
    <div className="min-h-screen flex bg-[#FAF9F5] text-[#171923]">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/30 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Left Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 h-screen z-40 w-72 shrink-0 bg-white border-r border-[#e8e4da] flex flex-col transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:hidden'
        }`}
      >
        {/* Brand */}
        <div className="h-16 px-4 flex items-center justify-between border-b border-[#f0ece1]">
          <button type="button" onClick={() => setView('landing')} className="flex items-center gap-2 cursor-pointer">
            <svg viewBox="0 0 36 36" className="w-7 h-7">
              <rect x="2" y="2" width="32" height="32" rx="10" fill="#171923" />
              <path d="M9 24 C 13 11, 18 11, 22 20 S 27 14, 28 11" fill="none" stroke="#60A5FA" strokeWidth="2.8" strokeLinecap="round" />
              <circle cx="24" cy="24" r="3" fill="#FBBF24" />
            </svg>
            <span className="font-display text-lg font-semibold">chalkmind</span>
          </button>
          <button type="button" onClick={() => setSidebarOpen(false)} className="lg:hidden p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-5">
          <button
            type="button"
            onClick={() => selectCourse(null)}
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-bold transition-colors cursor-pointer ${
              selectedCourseId === null ? 'bg-slate-900 text-white' : 'bg-[#F5F3EC] text-slate-800 hover:bg-slate-200/70'
            }`}
          >
            <Plus className="w-4 h-4" />
            All Lessons / New
          </button>

          {/* Course Spaces */}
          <div>
            <div className="flex items-center justify-between px-2 mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Course Spaces</span>
              <button
                type="button"
                onClick={() => setNewCourseOpen((v) => !v)}
                className="p-1 rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                title="Create Course Space"
              >
                <FolderPlus className="w-3.5 h-3.5" />
              </button>
            </div>

            {newCourseOpen && (
              <div className="mb-2 p-2.5 rounded-xl bg-[#FAF9F5] border border-[#e6e2d8] space-y-2">
                <div className="flex gap-1.5">
                  <input
                    value={courseEmoji}
                    onChange={(e) => setCourseEmoji(e.target.value.slice(0, 2))}
                    className="w-10 text-center rounded-lg border border-slate-200 bg-white text-sm"
                  />
                  <input
                    autoFocus
                    value={courseName}
                    onChange={(e) => setCourseName(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleCreateCourse()}
                    placeholder="e.g. Organic Chem"
                    className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs outline-none focus:border-blue-500"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex gap-1.5">
                    {COURSE_COLORS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setCourseColor(c)}
                        className={`w-4 h-4 rounded-full ${COLOR_DOT[c]} ${courseColor === c ? 'ring-2 ring-slate-900 ring-offset-1' : ''} cursor-pointer`}
                      />
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={handleCreateCourse}
                    className="px-2.5 py-1 rounded-lg bg-blue-600 text-white text-[11px] font-bold cursor-pointer"
                  >
                    Add
                  </button>
                </div>
              </div>
            )}

            <div className="space-y-1">
              {courses.map((c) => {
                const count = lessons.filter((l) => l.courseId === c.id).length;
                const active = selectedCourseId === c.id;
                return (
                  <div
                    key={c.id}
                    className={`group flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-sm transition-colors cursor-pointer ${
                      active ? 'bg-blue-50 text-blue-800 font-bold' : 'text-slate-700 hover:bg-slate-100'
                    }`}
                    onClick={() => selectCourse(c.id)}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-base">{c.emoji}</span>
                      <span className="truncate">{c.name}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="text-[11px] text-slate-400 font-semibold">{count}</span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteCourse(c.id);
                        }}
                        className="opacity-0 group-hover:opacity-100 p-0.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recent Lessons */}
          {lessons.length > 0 && (
            <div>
              <div className="px-2 mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Recent Sessions
              </div>
              <div className="space-y-1">
                {lessons.slice(0, 8).map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => openLesson(l.id, 'studio')}
                    className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
                  >
                    <div className="text-xs font-semibold text-slate-800 truncate">{l.title}</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">
                      {l.subject} · {l.mode} · {l.pages.length} board{l.pages.length > 1 ? 's' : ''}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Plan / Quota Footer */}
        <div className="p-3 border-t border-[#f0ece1] space-y-2">
          <div className="rounded-2xl bg-[#FAF9F5] border border-[#e6e2d8] p-3">
            <div className="flex items-center justify-between text-xs font-bold mb-1">
              <span className="inline-flex items-center gap-1.5">
                {quota.plan === 'plus' ? <Crown className="w-3.5 h-3.5 text-amber-500" /> : <Clock className="w-3.5 h-3.5 text-blue-600" />}
                {quota.plan === 'plus' ? 'Chalkmind Plus' : quota.trialRemainingSec > 0 ? 'Free Trial' : 'Daily Free Tier'}
              </span>
              <span className="text-[11px] text-slate-500">
                {quota.plan === 'plus' ? 'Unlimited' : quota.trialRemainingSec > 0 ? `${trialMins}m left` : `${2 - quota.dailyLessonsUsed}/2 today`}
              </span>
            </div>
            {quota.plan === 'free' && (
              <div className="w-full h-1.5 rounded-full bg-slate-200 overflow-hidden mt-2">
                <div
                  className="h-full bg-blue-600 rounded-full transition-all"
                  style={{
                    width: `${quota.trialRemainingSec > 0 ? (quota.trialRemainingSec / 1800) * 100 : ((2 - quota.dailyLessonsUsed) / 2) * 100}%`,
                  }}
                />
              </div>
            )}
            <button
              type="button"
              onClick={() => setPricingOpen(true)}
              className="mt-2.5 w-full py-1.5 rounded-xl bg-slate-900 text-white text-[11px] font-bold hover:bg-amber-500 hover:text-slate-950 transition-colors cursor-pointer"
            >
              {quota.plan === 'plus' ? 'Manage Plan' : 'Upgrade to Plus'}
            </button>
          </div>

          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <span className="inline-flex items-center gap-2">
              <Settings className="w-4 h-4" />
              AI &amp; Voice Settings
            </span>
            <span className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold uppercase ${
              effectiveProvider === 'demo' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-700'
            }`}>
              {effectiveProvider}
            </span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 px-4 sm:px-8 flex items-center justify-between border-b border-[#ece8de] bg-[#FAF9F5]/85 backdrop-blur sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 rounded-xl hover:bg-slate-200/60 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="font-semibold text-sm sm:text-base text-slate-800">
              {activeCourse ? `${activeCourse.emoji} ${activeCourse.name}` : 'Dashboard'}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border cursor-pointer ${
                effectiveProvider === 'demo'
                  ? 'bg-amber-50 border-amber-200 text-amber-800 hover:bg-amber-100'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-700'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              {effectiveProvider === 'demo' ? 'Demo Mode · Add Key' : `${effectiveProvider.toUpperCase()} Live`}
            </button>
          </div>
        </header>

        <div className="max-w-5xl w-full mx-auto px-4 sm:px-8 py-10 space-y-10">
          {/* Welcome + Big Lesson Composer */}
          <section className="space-y-5">
            <div className="text-center space-y-2">
              <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-slate-950">
                What do you want to master today?
              </h2>
              <p className="text-sm text-slate-600">
                Type a topic, snap a homework photo, drop in PDFs/slides, or paste a lecture link.
              </p>
            </div>

            <form
              onSubmit={handleSubmit}
              className="rounded-3xl bg-white border-2 border-[#e2ded3] focus-within:border-blue-500 shadow-xl shadow-slate-900/5 p-4 sm:p-5 transition-colors space-y-4"
            >
              {/* Mode selector pills */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex bg-[#F5F3EC] p-1 rounded-xl gap-1">
                  {([
                    { id: 'topic', label: 'Topic Mode', icon: <BookOpen className="w-3.5 h-3.5" /> },
                    { id: 'homework', label: 'Homework Mode', icon: <Target className="w-3.5 h-3.5" /> },
                    { id: 'exam', label: 'Exam Prep', icon: <Zap className="w-3.5 h-3.5" /> },
                  ] as const).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMode(m.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        mode === m.id ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-600 hover:bg-white'
                      }`}
                    >
                      {m.icon}
                      {m.label}
                    </button>
                  ))}
                </div>

                <select
                  value={language}
                  onChange={(e) => {
                    const code = e.target.value as LanguageCode;
                    setLanguage(code);
                    updateSettings({ defaultLanguage: code });
                  }}
                  className="px-3 py-1.5 rounded-xl bg-[#F5F3EC] border border-[#e6e2d8] text-xs font-bold text-slate-800 outline-none cursor-pointer"
                >
                  {LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.flag} {l.native}
                    </option>
                  ))}
                </select>
              </div>

              <textarea
                rows={3}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSubmit();
                  }
                }}
                placeholder={
                  mode === 'homework'
                    ? 'Paste a homework problem (e.g. "Solve 2x² − 8x + 6 = 0") or snap a photo…'
                    : mode === 'exam'
                    ? 'What exam are you cramming for? Attach notes/slides or paste a link…'
                    : `Ask in ${getLanguage(language).name} — e.g. "Explain derivatives visually", "Forces on an inclined plane"…`
                }
                className="w-full resize-none bg-transparent text-base text-slate-900 placeholder:text-slate-400 outline-none leading-relaxed"
              />

              {/* Attached files chips */}
              {attachments.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {attachments.map((att) => (
                    <div
                      key={att.id}
                      className="inline-flex items-center gap-2 pl-2 pr-2.5 py-1.5 rounded-xl bg-blue-50 border border-blue-200 text-xs font-semibold text-blue-900"
                    >
                      {att.kind === 'image' && att.dataUrl ? (
                        <img src={att.dataUrl} alt={att.name} className="w-6 h-6 rounded object-cover" />
                      ) : att.kind === 'url' ? (
                        <Link2 className="w-3.5 h-3.5 text-blue-600" />
                      ) : (
                        <FileText className="w-3.5 h-3.5 text-blue-600" />
                      )}
                      <span className="max-w-[160px] truncate">{att.name}</span>
                      {att.size && <span className="text-[10px] text-blue-500">{formatBytes(att.size)}</span>}
                      <button
                        type="button"
                        onClick={() => setAttachments((prev) => prev.filter((a) => a.id !== att.id))}
                        className="text-blue-400 hover:text-rose-600 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Bottom Input Actions */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#f1eee5]">
                <div className="flex flex-wrap items-center gap-1.5">
                  <input
                    ref={photoInputRef}
                    type="file"
                    accept="image/*"
                    capture="environment"
                    className="hidden"
                    onChange={(e) => handleFiles(e.target.files)}
                  />
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*,application/pdf,.txt,.md,.csv,.json"
                    multiple
                    className="hidden"
                    onChange={(e) => handleFiles(e.target.files)}
                  />
                  <button
                    type="button"
                    onClick={() => setCameraOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700 bg-[#F5F3EC] hover:bg-slate-200/80 cursor-pointer"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    Snap Photo
                  </button>
                  <button
                    type="button"
                    onClick={() => photoInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700 bg-[#F5F3EC] hover:bg-slate-200/80 cursor-pointer"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    Image
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700 bg-[#F5F3EC] hover:bg-slate-200/80 cursor-pointer"
                  >
                    <Paperclip className="w-3.5 h-3.5" />
                    PDF / Notes
                  </button>
                  <button
                    type="button"
                    onClick={() => setUrlModalOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700 bg-[#F5F3EC] hover:bg-slate-200/80 cursor-pointer"
                  >
                    <Link2 className="w-3.5 h-3.5" />
                    Paste URL
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={uploading || (!prompt.trim() && attachments.length === 0)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-bold shadow-md hover:bg-blue-700 disabled:opacity-40 transition-all cursor-pointer"
                >
                  {uploading ? 'Processing…' : 'Start Live Lesson'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          </section>

          {/* Built-in Interactive Demo Starters */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm uppercase tracking-wider text-slate-500">
                Try an Interactive Lesson (Zero API Key Needed)
              </h3>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {DEMO_LESSONS.map((demo) => (
                <button
                  key={demo.id}
                  type="button"
                  onClick={() =>
                    onStartLesson({
                      prompt: demo.title,
                      mode: demo.mode,
                      language,
                      attachments: [],
                      courseId: selectedCourseId,
                      demoTemplate: demo,
                    })
                  }
                  className="text-left group rounded-2xl bg-white border border-[#e6e2d8] p-4 hover:border-blue-500 hover:shadow-md transition-all cursor-pointer flex flex-col"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xl">{demo.emoji}</span>
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#F5F3EC] text-slate-600">
                      {demo.mode}
                    </span>
                  </div>
                  <div className="font-bold text-sm text-slate-900 group-hover:text-blue-700">{demo.title}</div>
                  <div className="text-[11px] text-slate-500 mt-1 flex-1">{demo.tagline}</div>
                  <div className="mt-3 text-[11px] font-bold text-slate-400 group-hover:text-blue-600">
                    {demo.subject} · {demo.durationLabel} →
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* Saved Lessons Grid */}
          {filteredLessons.length > 0 && (
            <section className="space-y-4">
              <h3 className="font-bold text-sm uppercase tracking-wider text-slate-500">
                {activeCourse ? `${activeCourse.name} History` : 'Saved Sessions'} ({filteredLessons.length})
              </h3>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredLessons.map((lesson) => (
                  <div
                    key={lesson.id}
                    className="rounded-2xl bg-white border border-[#e6e2d8] p-4 hover:shadow-md transition-shadow flex flex-col"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full bg-blue-50 text-blue-700">
                          {lesson.subject} · {lesson.mode}
                        </span>
                        <h4 className="font-bold text-slate-900 mt-2">{lesson.title}</h4>
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteLesson(lesson.id)}
                        className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                        title="Delete session"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="mt-2 text-xs text-slate-500 flex items-center gap-3">
                      <span>{lesson.pages.length} board{lesson.pages.length > 1 ? 's' : ''}</span>
                      <span>{lesson.messages.length} msgs</span>
                      <span>{getLanguage(lesson.language).flag}</span>
                      {typeof lesson.recap?.quizScore === 'number' && (
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-bold">
                          <Trophy className="w-3 h-3" /> {lesson.recap.quizScore}%
                        </span>
                      )}
                    </div>

                    <div className="mt-4 flex gap-2">
                      <button
                        type="button"
                        onClick={() => openLesson(lesson.id, 'studio')}
                        className="flex-1 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-blue-600 cursor-pointer"
                      >
                        Open Board
                      </button>
                      <button
                        type="button"
                        onClick={() => openLesson(lesson.id, 'recap')}
                        className="px-3 py-2 rounded-xl bg-[#F5F3EC] text-slate-700 text-xs font-bold hover:bg-slate-200 cursor-pointer"
                      >
                        Recap
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      {/* Paste URL Modal */}
      {urlModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl border border-[#e6e2d8] space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 flex items-center gap-2">
                <Link2 className="w-4 h-4 text-blue-600" />
                Attach Study Link / Article
              </h3>
              <button type="button" onClick={() => setUrlModalOpen(false)} className="p-1 rounded-lg hover:bg-slate-100 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              autoFocus
              type="url"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddUrl()}
              placeholder="https://en.wikipedia.org/wiki/Cellular_respiration"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-blue-600"
            />
            {urlError && <p className="text-xs text-rose-600 font-medium">{urlError}</p>}
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setUrlModalOpen(false)} className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer">
                Cancel
              </button>
              <button
                type="button"
                disabled={uploading || !urlInput.trim()}
                onClick={handleAddUrl}
                className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 disabled:opacity-40 cursor-pointer"
              >
                {uploading ? 'Fetching…' : 'Attach Page'}
              </button>
            </div>
          </div>
        </div>
      )}

      <CameraModal
        open={cameraOpen}
        onClose={() => setCameraOpen(false)}
        onCapture={(item) => setAttachments((prev) => [...prev, item])}
      />
    </div>
  );
};
