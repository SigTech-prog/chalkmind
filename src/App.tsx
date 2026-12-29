import React, { useEffect, useState } from 'react';
import { useAppStore } from './store/useAppStore';
import { checkServerHealth } from './lib/tutorClient';
import { type DemoLessonTemplate } from './lib/demoLessons';
import { LandingPage } from './components/views/LandingPage';
import { DashboardView } from './components/views/DashboardView';
import { LessonStudioView } from './components/views/LessonStudioView';
import { RecapView } from './components/views/RecapView';
import { SettingsModal } from './components/modals/SettingsModal';
import { PricingModal } from './components/modals/PricingModal';
import type { AttachmentItem, CheckQuestion, LanguageCode, LessonMode, TutorBeat } from './types';

interface PendingStartPayload {
  prompt: string;
  beats?: TutorBeat[];
  suggestedFollowUps?: string[];
  checkQuestion?: CheckQuestion | null;
  isDemo?: boolean;
}

export function App() {
  const { view, settings, setServerHealth, createLesson } = useAppStore();
  const [pendingStart, setPendingStart] = useState<PendingStartPayload | null>(null);

  useEffect(() => {
    checkServerHealth().then(setServerHealth);
  }, [setServerHealth]);

  const handleLaunchDemo = (demo: DemoLessonTemplate) => {
    createLesson({
      title: demo.title,
      subject: demo.subject,
      mode: demo.mode,
      language: settings.defaultLanguage,
      isDemo: true,
    });
    setPendingStart({
      prompt: `Teach me: ${demo.title}`,
      beats: demo.beats,
      suggestedFollowUps: demo.suggestedFollowUps,
      checkQuestion: demo.checkQuestion,
      isDemo: true,
    });
  };

  const handleStartLesson = (params: {
    prompt: string;
    mode: LessonMode;
    language: LanguageCode;
    attachments: AttachmentItem[];
    courseId: string | null;
    demoTemplate?: DemoLessonTemplate;
  }) => {
    if (params.demoTemplate) {
      createLesson({
        title: params.demoTemplate.title,
        subject: params.demoTemplate.subject,
        mode: params.demoTemplate.mode,
        language: params.language,
        courseId: params.courseId,
        attachments: params.attachments,
        isDemo: true,
      });
      setPendingStart({
        prompt: params.prompt,
        beats: params.demoTemplate.beats,
        suggestedFollowUps: params.demoTemplate.suggestedFollowUps,
        checkQuestion: params.demoTemplate.checkQuestion,
        isDemo: true,
      });
      return;
    }

    createLesson({
      title: params.prompt.slice(0, 56),
      subject: 'General',
      mode: params.mode,
      language: params.language,
      courseId: params.courseId,
      attachments: params.attachments,
      isDemo: false,
    });
    setPendingStart({
      prompt: params.prompt,
    });
  };

  return (
    <>
      {view === 'landing' && <LandingPage onLaunchDemo={handleLaunchDemo} />}
      {view === 'dashboard' && <DashboardView onStartLesson={handleStartLesson} />}
      {view === 'studio' && (
        <LessonStudioView
          pendingStart={pendingStart}
          onConsumePendingStart={() => setPendingStart(null)}
        />
      )}
      {view === 'recap' && <RecapView />}

      <SettingsModal />
      <PricingModal />
    </>
  );
}

export default App;
