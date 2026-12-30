import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Camera,
  FileText,
  Hand,
  Image as ImageIcon,
  Menu,
  Paperclip,
  Plus,
  Settings,
  Sparkles,
  Target,
  Trash2,
  X,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { DEMO_LESSONS, type DemoLessonTemplate } from '../../lib/demoLessons';
import { processUploadedFile } from '../../lib/fileParser';
import { resolveEffectiveProvider } from '../../lib/tutorClient';
import { CameraModal } from '../modals/CameraModal';
import type { AccentColor, AttachmentItem, LessonMode } from '../../types';

interface Props {
  onStartLesson: (params: {
    prompt: string;
    mode: LessonMode;
    attachments: AttachmentItem[];
    courseId: string | null;
    demoTemplate?: DemoLessonTemplate;
  }) => void;
}

const COLOR_DOT: Record<AccentColor, string> = {
  blue: 'bg-blue-500',
  amber: 'bg-amber-500',
  emerald: 'bg-emerald-500',
  coral: 'bg-rose-500',
  indigo: 'bg-indigo-500',
};

export const DashboardView: React.FC<Props> = ({ onStartLesson }) => {
  const {
    lessons,
    settings,
    serverHealth,
    sidebarOpen,
    setSidebarOpen,
    setView,
    setSettingsOpen,
    openLesson,
    deleteLesson,
    updateSettings,
  } = useAppStore();

  const [prompt, setPrompt] = useState('');
  const [mode, setMode] = useState<LessonMode>('topic');
  const [attachments, setAttachments] = useState<AttachmentItem[]>([]);
  const [uploading, setUploading] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);

  const effectiveProvider = resolveEffectiveProvider(settings, serverHealth);

  const handleFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    try {
      const processed: AttachmentItem[] = [];
      for (const file of Array.from(files).slice(0, 3)) {
        processed.push(await processUploadedFile(file));
      }
      setAttachments((prev) => [...prev, ...processed]);
    } catch (e: any) {
      alert(e?.message || 'Could not process file');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!prompt.trim() && attachments.length === 0) return;
    const text =
      prompt.trim() ||
      (attachments[0]?.kind === 'image'
        ? 'Walk me through this problem photo step by step'
        : 'Teach me the key ideas from my study material');
    onStartLesson({
      prompt: text,
      mode,
      attachments,
      courseId: null,
    });
    setPrompt('');
    setAttachments([]);
  };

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
            onClick={() => setView('landing')}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-bold transition-colors cursor-pointer bg-[#F5F3EC] text-slate-800 hover:bg-slate-200/70"
          >
            <Hand className="w-4 h-4" />
            Home
          </button>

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

          <div className="p-3 border-t border-[#f0ece1]">
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <Settings className="w-4 h-4" />
                AI & Voice Settings
              </span>
              <span className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                effectiveProvider === 'demo' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-700'
              }`}>
                {effectiveProvider}
              </span>
            </button>
          </div>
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
            <h1 className="font-semibold text-sm sm:text-base text-slate-800">Dashboard</h1>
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
          <section className="space-y-5">
            <div className="text-center space-y-2">
              <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-slate-950">
                What do you want to master today?
              </h2>
              <p className="text-sm text-slate-600">
                Type a topic or snap a homework photo. Your tutor explains step-by-step on the whiteboard.
              </p>
            </div>

            <form
              onSubmit={handleSubmit}
              className="rounded-3xl bg-white border-2 border-[#e2ded3] focus-within:border-blue-500 shadow-xl shadow-slate-900/5 p-4 sm:p-5 transition-colors space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex bg-[#F5F3EC] p-1 rounded-xl gap-1">
                  {([
                    { id: 'topic', label: 'Topic Mode', icon: <BookOpen className="w-3.5 h-3.5" /> },
                    { id: 'homework', label: 'Homework Mode', icon: <Target className="w-3.5 h-3.5" /> },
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
                    : `Ask in English — e.g. "Explain derivatives visually", "Forces on an inclined plane"…`
                }
                className="w-full resize-none bg-transparent text-base text-slate-900 placeholder:text-slate-400 outline-none leading-relaxed"
              />

              {attachments.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {attachments.map((att) => (
                    <div
                      key={att.id}
                      className="inline-flex items-center gap-2 pl-2 pr-2.5 py-1.5 rounded-xl bg-blue-50 border border-blue-200 text-xs font-semibold text-blue-900"
                    >
                      {att.kind === 'image' && att.dataUrl ? (
                        <img src={att.dataUrl} alt={att.name} className="w-6 h-6 rounded object-cover" />
                      ) : (
                        <FileText className="w-3.5 h-3.5 text-blue-600" />
                      )}
                      <span className="max-w-[160px] truncate">{att.name}</span>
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
                    accept="image/*"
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

          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm uppercase tracking-wider text-slate-500">
                Try an Interactive Lesson (Zero API Key Needed)
              </h3>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {DEMO_LESSONS.map((demo) => (
                <button
                  key={demo.id}
                  type="button"
                  onClick={() =>
                    onStartLesson({
                      prompt: demo.title,
                      mode: demo.mode,
                      attachments: [],
                      courseId: null,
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

          {lessons.length > 0 && (
            <section className="space-y-4">
              <h3 className="font-bold text-sm uppercase tracking-wider text-slate-500">
                Saved Sessions ({lessons.length})
              </h3>
            </section>
          )}
        </div>
      </main>

      <CameraModal
        open={cameraOpen}
        onClose={() => setCameraOpen(false)}
        onCapture={(item) => setAttachments((prev) => [...prev, item])}
      />
    </div>
  );
};
