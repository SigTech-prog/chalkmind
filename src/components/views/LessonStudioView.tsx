import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  ChevronRight,
  Clock,
  Hand,
  Image as ImageIcon,
  MessageSquare,
  Mic,
  MicOff,
  Paperclip,
  Pause,
  Play,
  Send,
  Settings,
  SkipForward,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { requestTutorTurn } from '../../lib/tutorClient';
import {
  isSpeechRecognitionSupported,
  speakText,
  startSpeechRecognition,
  stopAllSpeech,
  type SpeechRecognitionHandle,
} from '../../lib/speech';
import { CameraModal } from '../modals/CameraModal';
import { WhiteboardCanvas } from '../whiteboard/WhiteboardCanvas';
import { MixedText } from '../whiteboard/MathText';
import type { AttachmentItem, BoardElement, CheckQuestion, LessonMode, TutorBeat } from '../../types';

interface Props {
  pendingStart?: {
    prompt: string;
    beats?: TutorBeat[];
    suggestedFollowUps?: string[];
    checkQuestion?: CheckQuestion | null;
    isDemo?: boolean;
  } | null;
  onConsumePendingStart: () => void;
}

function fmtTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export const LessonStudioView: React.FC<Props> = ({ pendingStart, onConsumePendingStart }) => {
  const {
    settings,
    serverHealth,
    mobilePanel,
    setMobilePanel,
    setView,
    setSettingsOpen,
    updateSettings,
    getActiveLesson,
    updateActiveLesson,
    appendBoardElements,
    addMessage,
    tickLessonTimer,
    setHighlightedElementId,
  } = useAppStore();

  const lesson = getActiveLesson();
  const exportRef = useRef<HTMLDivElement | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const recognitionRef = useRef<SpeechRecognitionHandle | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const midFileRef = useRef<HTMLInputElement | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);

  // Playback engine state
  const [beatQueue, setBeatQueue] = useState<TutorBeat[]>([]);
  const [queueIndex, setQueueIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isInterrupted, setIsInterrupted] = useState(false);
  const [currentSubtitle, setCurrentSubtitle] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Saved interrupted main queue so student can "Resume Lesson"
  const savedQueueRef = useRef<{ queue: TutorBeat[]; index: number } | null>(null);
  const [canResume, setCanResume] = useState(false);

  // Input & modals
  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [selectedCheckOption, setSelectedCheckOption] = useState<Record<string, number>>({});
  const [showHintFor, setShowHintFor] = useState<Record<string, boolean>>({});
  const [interruptContext, setInterruptContext] = useState('');

  // Lesson active timer
  useEffect(() => {
    const id = setInterval(() => {
      tickLessonTimer();
    }, 1000);
    return () => clearInterval(id);
  }, [tickLessonTimer]);

  // Cleanup speech on unmount
  useEffect(() => {
    return () => {
      stopAllSpeech();
      recognitionRef.current?.stop();
    };
  }, []);

  // Scroll chat to bottom when messages arrive
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [lesson?.messages.length, isThinking]);

  const activePage =
    lesson?.pages.find((p) => p.id === lesson.activePageId) || lesson?.pages[0];

  // Core beat playback loop
  useEffect(() => {
    if (!isPlaying || isInterrupted || beatQueue.length === 0) return;
    if (queueIndex >= beatQueue.length) {
      setIsPlaying(false);
      setIsSpeaking(false);
      return;
    }

    const beat = beatQueue[queueIndex];
    let cancelled = false;

    const runBeat = async () => {
      setCurrentSubtitle(beat.spoken);
      if (beat.elements && beat.elements.length > 0) {
        const staggerMs = Math.min(750, Math.max(380, Math.floor((beat.spoken.length * 36) / (beat.elements.length + 1))));
        beat.elements.forEach((el, idx) => {
          setTimeout(() => {
            if (cancelled) return;
            const addedIds = appendBoardElements(
              [el],
              queueIndex,
              idx === 0 ? beat.newPage : false,
              idx === 0 ? beat.pageTitle : undefined
            );
            if (addedIds.length > 0) {
              setHighlightedElementId(addedIds[addedIds.length - 1]);
              setTimeout(() => {
                if (!cancelled) setHighlightedElementId(null);
              }, 1900);
            }
          }, idx * staggerMs);
        });
      }

      addMessage({
        role: 'assistant',
        content: beat.spoken,
      });

      await speakText({
        text: beat.spoken,
        language: lesson?.language || 'en',
        rate: settings.speechRate,
        enabled: settings.voiceEnabled,
        onStart: () => {
          if (!cancelled) setIsSpeaking(true);
        },
        onEnd: () => {
          if (!cancelled) setIsSpeaking(false);
        },
      });

      if (!cancelled) {
        setQueueIndex((idx) => idx + 1);
      }
    };

    runBeat();

    return () => {
      cancelled = true;
    };
  }, [isPlaying, isInterrupted, queueIndex, beatQueue]);

  // Consume initial lesson start trigger
  useEffect(() => {
    if (!pendingStart || !lesson) return;
    const payload = pendingStart;
    onConsumePendingStart();

    if (payload.beats && payload.beats.length > 0) {
      addMessage({
        role: 'user',
        content: payload.prompt,
        attachments: lesson.attachments,
      });
      updateActiveLesson((l) => ({
        ...l,
        suggestedFollowUps: payload.suggestedFollowUps || [],
        isDemo: true,
      }));
      setBeatQueue(payload.beats);
      setQueueIndex(0);
      setIsInterrupted(false);
      setIsPlaying(true);
      if (payload.checkQuestion) {
        setTimeout(() => {
          addMessage({
            role: 'assistant',
            content: 'Quick checkpoint — test yourself right here:',
            checkQuestion: payload.checkQuestion,
          });
        }, 1200);
      }
    } else {
      sendStudentTurn(payload.prompt, false);
    }
  }, [pendingStart, lesson?.id]);

  // Interrupt ("Raise Hand") handler
  const handleRaiseHand = useCallback(() => {
    stopAllSpeech();
    setIsSpeaking(false);
    setIsPlaying(false);
    setIsInterrupted(true);
    if (beatQueue.length > 0 && queueIndex < beatQueue.length) {
      savedQueueRef.current = { queue: beatQueue, index: queueIndex };
      setCanResume(true);
    }
    setInterruptContext(currentSubtitle);
    inputRef.current?.focus();
    setMobilePanel('chat');
  }, [beatQueue, queueIndex, currentSubtitle, setMobilePanel]);

  const handleResumeLesson = () => {
    if (savedQueueRef.current) {
      const { queue, index } = savedQueueRef.current;
      savedQueueRef.current = null;
      setCanResume(false);
      setBeatQueue(queue);
      setQueueIndex(index);
    }
    setIsInterrupted(false);
    setInterruptContext('');
    setIsPlaying(true);
  };

  // Spacebar shortcut to Raise Hand / Pause when not typing
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.code === 'Space' && isPlaying) {
        e.preventDefault();
        handleRaiseHand();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isPlaying, handleRaiseHand]);

  const sendStudentTurn = async (text: string, isCutIn = isInterrupted, explicitCtx?: string) => {
    if (!lesson || !text.trim()) return;

    stopAllSpeech();
    setErrorMsg(null);
    setIsSpeaking(false);
    setIsPlaying(false);

    // Save remaining beats if cutting in mid-playback
    if (isCutIn && beatQueue.length > 0 && queueIndex < beatQueue.length && !savedQueueRef.current) {
      savedQueueRef.current = { queue: beatQueue, index: queueIndex };
      setCanResume(true);
    }

    addMessage({
      role: 'user',
      content: text.trim(),
      isInterrupt: isCutIn,
    });

    setIsThinking(true);
    setInputText('');

    try {
      const res = await requestTutorTurn({
        settings,
        serverHealth,
        mode: lesson.mode,
        subject: lesson.subject,
        prompt: text.trim(),
        history: lesson.messages,
        attachments: lesson.attachments,
        pages: lesson.pages,
        isInterrupt: isCutIn,
        interruptedContext: explicitCtx || interruptContext || currentSubtitle,
        hintLevel: lesson.hintLevel,
        activeTitle: lesson.messages.length > 1 ? lesson.title : undefined,
      });

      updateActiveLesson((l) => ({
        ...l,
        title: l.messages.length <= 1 && res.lessonTitle ? res.lessonTitle : l.title,
        subject: res.subject || l.subject,
        suggestedFollowUps: res.suggestedFollowUps.length ? res.suggestedFollowUps : l.suggestedFollowUps,
        hintLevel: res.nextHintLevel ?? l.hintLevel,
        isDemo: res.isDemo,
      }));

      setBeatQueue(res.beats);
      setQueueIndex(0);
      setIsInterrupted(false);
      setInterruptContext('');
      setIsPlaying(true);

      if (res.checkQuestion) {
        setTimeout(() => {
          addMessage({
            role: 'assistant',
            content: 'Quick check before we move on:',
            checkQuestion: res.checkQuestion,
          });
        }, 900);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Could not reach AI tutor.');
    } finally {
      setIsThinking(false);
    }
  };

  const handleAskAboutElement = (el: BoardElement) => {
    handleRaiseHand();
    const label =
      el.type === 'title'
        ? el.text
        : el.type === 'equation'
        ? `the equation ${el.latex}`
        : el.type === 'step'
        ? `Step ${el.number}: ${el.title}`
        : el.type === 'callout'
        ? el.title
        : 'this part of the board';
    setHighlightedElementId(el.id);
    setInputText(`Wait, can you explain ${label} more simply?`);
    setInterruptContext(`Pointing at ${label}`);
    inputRef.current?.focus();
  };

  const toggleMic = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }
    if (!isSpeechRecognitionSupported()) {
      setErrorMsg('Voice recognition is not available in this browser — type your question below.');
      return;
    }
    handleRaiseHand();
    setIsListening(true);
    recognitionRef.current = startSpeechRecognition({
      language: 'en',
      onResult: (transcript, isFinal) => {
        setInputText(transcript);
        if (isFinal && transcript) {
          setIsListening(false);
          sendStudentTurn(transcript, true);
        }
      },
      onError: (msg) => {
        setIsListening(false);
        setErrorMsg(`Mic: ${msg}`);
      },
      onEnd: () => setIsListening(false),
    });
  };

  const handleMidLessonFiles = async (files: FileList | null) => {
    if (!files?.length || !lesson) return;
    try {
      const processed: AttachmentItem[] = [];
      for (const f of Array.from(files).slice(0, 3)) {
        processed.push(await import('../../lib/fileParser').then((m) => m.processUploadedFile(f)));
      }
      updateActiveLesson((l) => ({ ...l, attachments: [...l.attachments, ...processed] }));
      if (!inputText.trim()) {
        setInputText(
          processed[0].kind === 'image'
            ? `Look at the photo "${processed[0].name}" I just uploaded and explain it step by step`
            : `Use "${processed[0].name}" to explain the next step`
        );
      }
      inputRef.current?.focus();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Could not attach file.');
    }
  };

  const handleMidLessonCapture = (item: AttachmentItem) => {
    updateActiveLesson((l) => ({ ...l, attachments: [...l.attachments, item] }));
    setInputText('Look at this photo I just snapped and help me solve it step by step');
    inputRef.current?.focus();
  };

  if (!lesson || !activePage) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF9F5]">
        <button
          type="button"
          onClick={() => setView('dashboard')}
          className="px-5 py-2.5 rounded-xl bg-slate-900 text-white font-bold cursor-pointer"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-[#FAF9F5] overflow-hidden">
      {/* Studio Top Header */}
      <header className="h-14 px-3 sm:px-4 bg-white border-b border-[#e6e2d8] flex items-center justify-between gap-2 shrink-0 z-40">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => {
              stopAllSpeech();
              setView('dashboard');
            }}
            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer shrink-0"
            title="Back to Dashboard"
          >
            <ArrowLeft className="w-4.5 h-4.5" />
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="font-bold text-sm text-slate-900 truncate max-w-[160px] sm:max-w-[260px]">
                {lesson.title}
              </h1>
              <span className="hidden sm:inline-flex text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 shrink-0">
                {lesson.subject}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-mono-code font-semibold bg-slate-100 text-slate-700">
            <Clock className="w-3 h-3" />
            {fmtTime(lesson.durationSec)}
          </span>

          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
            title="AI & Voice Settings"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Mobile Board / Tutor Tab Bar */}
      <div className="lg:hidden flex border-b border-[#e6e2d8] bg-white shrink-0">
        <button
          type="button"
          onClick={() => setMobilePanel('board')}
          className={`flex-1 py-2 text-xs font-bold cursor-pointer border-b-2 ${
            mobilePanel === 'board' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500'
          }`}
        >
          Whiteboard
        </button>
        <button
          type="button"
          onClick={() => setMobilePanel('chat')}
          className={`flex-1 py-2 text-xs font-bold cursor-pointer border-b-2 inline-flex items-center justify-center gap-1.5 ${
            mobilePanel === 'chat' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500'
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5" />
          Tutor ({lesson.messages.length})
        </button>
      </div>

      {/* Main Split Workspace */}
      <div className="flex-1 flex min-h-0 overflow-hidden relative">
        {/* Left: Whiteboard Canvas */}
        <div className={`${mobilePanel === 'board' ? 'flex' : 'hidden'} lg:flex flex-col flex-1 min-w-0 relative`}>
          <WhiteboardCanvas
            page={activePage}
            pages={lesson.pages}
            isThinking={isThinking}
            onAskAboutElement={handleAskAboutElement}
            exportRef={exportRef}
          />

          {/* Live Subtitle Overlay on Board */}
          {currentSubtitle && (isSpeaking || isPlaying) && (
            <div className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 z-30 max-w-[92%] sm:max-w-xl">
              <div className="rounded-2xl bg-slate-900/90 text-white px-4 py-2 text-xs sm:text-sm leading-snug shadow-xl backdrop-blur-md text-center border border-white/10">
                {currentSubtitle}
              </div>
            </div>
          )}
        </div>

        {/* Right: Tutor Dialogue Panel */}
        <aside
          className={`${
            mobilePanel === 'chat' ? 'flex' : 'hidden'
          } lg:flex flex-col w-full lg:w-[370px] xl:w-[400px] shrink-0 bg-white border-l border-[#e6e2d8] min-h-0`}
        >
          {/* Tutor Presence Header */}
          <div className="px-4 py-3 border-b border-[#f0ece1] flex items-center justify-between gap-2 bg-[#FAF9F5]">
            <div className="flex items-center gap-2.5">
              <div className="relative">
                {isSpeaking && (
                  <span className="absolute inset-0 rounded-full bg-blue-500/40 animate-pulse-ring" />
                )}
                <div className="relative w-9 h-9 rounded-full bg-slate-900 text-white flex items-center justify-center font-display font-bold text-sm">
                  C
                </div>
              </div>
              <div>
                <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                  Chalkmind Tutor
                  {lesson.isDemo && (
                    <span className="text-[9px] uppercase px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">Demo</span>
                  )}
                </div>
                <div className="text-[11px] text-slate-500">
                  {isInterrupted
                    ? '✋ Paused — listening to you'
                    : isSpeaking
                    ? 'Speaking & drawing live…'
                    : isThinking
                    ? 'Sketching the next step…'
                    : `English · ${lesson.mode === 'homework' ? 'Homework Mode' : 'Topic Mode'}`}
                </div>
              </div>
            </div>

            {canResume && (
              <button
                type="button"
                onClick={handleResumeLesson}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-600 text-white text-[11px] font-bold hover:bg-blue-700 cursor-pointer"
              >
                <Play className="w-3 h-3 fill-current" />
                Resume Lesson
              </button>
            )}
          </div>

          {/* Attachments pill strip */}
          {lesson.attachments.length > 0 && (
            <div className="px-3 py-2 border-b border-[#f0ece1] flex gap-1.5 overflow-x-auto bg-blue-50/40">
              {lesson.attachments.map((att) => (
                <span key={att.id} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-blue-200 text-[11px] font-semibold text-blue-900 shrink-0">
                  {att.kind === 'image' && att.dataUrl ? (
                    <img src={att.dataUrl} alt="" className="w-4 h-4 rounded object-cover" />
                  ) : (
                    <ImageIcon className="w-3 h-3 text-blue-600" />
                  )}
                  <span className="max-w-[120px] truncate">{att.name}</span>
                </span>
              ))}
            </div>
          )}

          {/* Dialogue Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
            {lesson.messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[92%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? msg.isInterrupt
                        ? 'bg-amber-500 text-white rounded-br-sm'
                        : 'bg-blue-600 text-white rounded-br-sm'
                      : 'bg-[#F5F3EC] text-slate-800 border border-[#ebe7dd] rounded-bl-sm'
                  }`}
                >
                  {msg.isInterrupt && (
                    <div className="text-[10px] font-bold uppercase tracking-wide opacity-90 mb-0.5 flex items-center gap-1">
                      <Hand className="w-3 h-3" /> Raised Hand
                    </div>
                  )}
                  <MixedText text={msg.content} />
                </div>

                {/* Inline Interactive Check Question */}
                {msg.checkQuestion && (
                  <div className="mt-2 w-full rounded-2xl bg-indigo-50/70 border border-indigo-200 p-3.5 space-y-2.5">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-indigo-700">
                      <Sparkles className="w-3.5 h-3.5" />
                      Check Your Understanding
                    </div>
                    <p className="text-xs sm:text-sm font-semibold text-slate-900">
                      <MixedText text={msg.checkQuestion.prompt} />
                    </p>
                    {msg.checkQuestion.options && (
                      <div className="grid gap-1.5">
                        {msg.checkQuestion.options.map((opt, idx) => {
                          const picked = selectedCheckOption[msg.id];
                          const answered = picked !== undefined;
                          const isCorrect = idx === msg.checkQuestion!.answerIndex;
                          const isPicked = picked === idx;
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => setSelectedCheckOption((prev) => ({ ...prev, [msg.id]: idx }))}
                              className={`text-left px-3 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                                answered
                                  ? isCorrect
                                    ? 'bg-emerald-100 border-emerald-500 text-emerald-900'
                                    : isPicked
                                    ? 'bg-rose-100 border-rose-400 text-rose-900'
                                    : 'bg-white/60 border-slate-200 text-slate-500'
                                  : 'bg-white border-indigo-200 text-slate-800 hover:border-indigo-500'
                              }`}
                            >
                              <MixedText text={opt} />
                            </button>
                          );
                        })}
                      </div>
                    )}
                    {selectedCheckOption[msg.id] !== undefined && msg.checkQuestion.explanation && (
                      <p className="text-xs text-slate-700 bg-white rounded-xl p-2.5 border border-indigo-100">
                        <MixedText text={msg.checkQuestion.explanation} />
                      </p>
                    )}
                    {selectedCheckOption[msg.id] === undefined && msg.checkQuestion.hint && (
                      <button
                        type="button"
                        onClick={() => setShowHintFor((p) => ({ ...p, [msg.id]: !p[msg.id] }))}
                        className="text-[11px] font-bold text-indigo-600 hover:underline cursor-pointer"
                      >
                        {showHintFor[msg.id] ? `Hint: ${msg.checkQuestion.hint}` : 'Need a hint?'}
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}

            {isThinking && (
              <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-[#F5F3EC] text-xs font-semibold text-slate-500">
                <span className="w-2 h-2 rounded-full bg-blue-600 animate-ping" />
                Sketching the next step…
              </div>
            )}

            {errorMsg && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700 flex items-start justify-between gap-2">
                <span>{errorMsg}</span>
                <button type="button" onClick={() => setErrorMsg(null)} className="cursor-pointer">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>

          {/* Suggested Follow-up Chips */}
          {lesson.suggestedFollowUps.length > 0 && (
            <div className="px-3 py-2 border-t border-[#f0ece1] flex gap-1.5 overflow-x-auto bg-[#fcfbf8]">
              {lesson.suggestedFollowUps.map((f, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => sendStudentTurn(f, isInterrupted)}
                  className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-[#e2ded3] text-[11px] font-semibold text-slate-700 hover:border-blue-500 hover:text-blue-700 transition-colors cursor-pointer"
                >
                  {f}
                  <ChevronRight className="w-3 h-3 opacity-60" />
                </button>
              ))}
            </div>
          )}

          {/* Voice Playback Control Strip + Composer */}
          <div className="p-3 border-t border-[#e6e2d8] bg-white space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    if (isPlaying) {
                      stopAllSpeech();
                      setIsPlaying(false);
                      setIsSpeaking(false);
                    } else if (queueIndex < beatQueue.length) {
                      setIsInterrupted(false);
                      setIsPlaying(true);
                    }
                  }}
                  className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 cursor-pointer"
                  title={isPlaying ? 'Pause' : 'Play'}
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  disabled={queueIndex >= beatQueue.length - 1}
                  onClick={() => {
                    stopAllSpeech();
                    setQueueIndex((i) => Math.min(beatQueue.length, i + 1));
                  }}
                  className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 disabled:opacity-35 cursor-pointer"
                  title="Skip to next step"
                >
                  <SkipForward className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const next = !settings.voiceEnabled;
                    updateSettings({ voiceEnabled: next });
                    if (!next) stopAllSpeech();
                  }}
                  className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 cursor-pointer"
                  title={settings.voiceEnabled ? 'Mute voice' : 'Unmute voice'}
                >
                  {settings.voiceEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5 text-rose-500" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const rates = [0.85, 1, 1.25, 1.5];
                    const next = rates[(rates.indexOf(settings.speechRate) + 1) % rates.length];
                    updateSettings({ speechRate: next });
                  }}
                  className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[11px] font-mono-code font-bold text-slate-700 cursor-pointer"
                  title="Change speaking speed"
                >
                  {settings.speechRate}×
                </button>
              </div>

              {/* Raise Hand Interrupt Button */}
              <button
                type="button"
                onClick={handleRaiseHand}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  isInterrupted
                    ? 'bg-amber-500 text-white shadow-md shadow-amber-500/30'
                    : 'bg-amber-100 text-amber-900 hover:bg-amber-200'
                }`}
                title="Interrupt mid-sentence (Shortcut: Space)"
              >
                <Hand className="w-3.5 h-3.5" />
                Raise Hand
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendStudentTurn(inputText, isInterrupted);
              }}
              className="flex items-center gap-1.5"
            >
              <input
                ref={midFileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleMidLessonFiles(e.target.files)}
              />
              <button
                type="button"
                onClick={() => setCameraOpen(true)}
                className="p-2 rounded-xl bg-[#F5F3EC] text-slate-600 hover:bg-slate-200 shrink-0 cursor-pointer"
                title="Snap a photo mid-lesson"
              >
                <Camera className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => midFileRef.current?.click()}
                className="p-2 rounded-xl bg-[#F5F3EC] text-slate-600 hover:bg-slate-200 shrink-0 cursor-pointer"
                title="Attach image mid-lesson"
              >
                <Paperclip className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={toggleMic}
                className={`p-2.5 rounded-xl shrink-0 transition-all cursor-pointer ${
                  isListening
                    ? 'bg-rose-600 text-white animate-pulse shadow-md'
                    : 'bg-[#F5F3EC] text-slate-700 hover:bg-slate-200'
                }`}
                title="Speak to tutor"
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>

              <input
                ref={inputRef}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={isListening ? 'Listening… speak now' : 'Interrupt, ask "why?", or try the next step…'}
                className="flex-1 min-w-0 px-3 py-2.5 rounded-xl bg-[#FAF9F5] border border-[#e2ded3] focus:border-blue-500 text-sm outline-none"
              />

              <button
                type="submit"
                disabled={!inputText.trim() || isThinking}
                className="p-2.5 rounded-xl bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-40 shrink-0 cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </aside>
      </div>

      <CameraModal
        open={cameraOpen}
        onClose={() => setCameraOpen(false)}
        onCapture={handleMidLessonCapture}
      />
    </div>
  );
};
