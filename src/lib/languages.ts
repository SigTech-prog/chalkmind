import type { LanguageCode } from '../types';

export interface LanguageInfo {
  code: LanguageCode;
  name: string;
  native: string;
  flag: string;
  locale: string;
  greeting: string;
  raiseHandAck: string;
  resumeLabel: string;
  switchNote: string;
  thinkingLabel: string;
  modeLabels: {
    topic: string;
    homework: string;
    exam: string;
  };
  placeholderAsk: string;
}

export const LANGUAGES: LanguageInfo[] = [
  {
    code: 'en',
    name: 'English',
    native: 'English',
    flag: '🇺🇸',
    locale: 'en-US',
    greeting: "Let's walk through this together on the board.",
    raiseHandAck: 'Good question — let me pause right there and clarify!',
    resumeLabel: 'Resume Lesson',
    switchNote: 'Switched to English! I will explain and write on the board in English from here.',
    thinkingLabel: 'Sketching the next step…',
    modeLabels: { topic: 'Topic Mode', homework: 'Homework Mode', exam: 'Exam Prep' },
    placeholderAsk: 'Interrupt, ask "why?", or try the next step…',
  },
  {
    code: 'zh',
    name: 'Chinese',
    native: '中文',
    flag: '🇨🇳',
    locale: 'zh-CN',
    greeting: '我们一起在白板上一步步推导吧。',
    raiseHandAck: '问得好！我先停在这里帮你理清这个细节。',
    resumeLabel: '继续课程',
    switchNote: '已切换为中文！接下来我会用中文讲解并在白板上书写。',
    thinkingLabel: '正在白板上绘制下一步…',
    modeLabels: { topic: '概念学习', homework: '作业辅导', exam: '考前冲刺' },
    placeholderAsk: '随时打断提问“为什么？”或输入你的步骤…',
  },
  {
    code: 'es',
    name: 'Spanish',
    native: 'Español',
    flag: '🇪🇸',
    locale: 'es-ES',
    greeting: 'Veamos esto juntos paso a paso en la pizarra.',
    raiseHandAck: '¡Buena pregunta! Hago una pausa aquí para aclararlo.',
    resumeLabel: 'Reanudar lección',
    switchNote: '¡Cambiado a español! Seguiré explicando y escribiendo en español.',
    thinkingLabel: 'Dibujando el siguiente paso…',
    modeLabels: { topic: 'Tema', homework: 'Tarea', exam: 'Examen' },
    placeholderAsk: 'Interrumpe, pregunta "¿por qué?" o prueba un paso…',
  },
  {
    code: 'fr',
    name: 'French',
    native: 'Français',
    flag: '🇫🇷',
    locale: 'fr-FR',
    greeting: 'Explorons cela ensemble étape par étape au tableau.',
    raiseHandAck: 'Excellente question ! Je fais une pause ici pour clarifier.',
    resumeLabel: 'Reprendre la leçon',
    switchNote: 'Passé en français ! Je continue les explications et le tableau en français.',
    thinkingLabel: 'Tracé de l’étape suivante…',
    modeLabels: { topic: 'Concept', homework: 'Devoirs', exam: 'Révision' },
    placeholderAsk: 'Interrompez, demandez « pourquoi ? » ou proposez une étape…',
  },
  {
    code: 'de',
    name: 'German',
    native: 'Deutsch',
    flag: '🇩🇪',
    locale: 'de-DE',
    greeting: 'Gehen wir das gemeinsam Schritt für Schritt an der Tafel durch.',
    raiseHandAck: 'Gute Frage! Ich halte hier kurz an und erkläre es genauer.',
    resumeLabel: 'Lektion fortsetzen',
    switchNote: 'Auf Deutsch umgestellt! Ab jetzt erkläre und schreibe ich auf Deutsch.',
    thinkingLabel: 'Zeichne den nächsten Schritt…',
    modeLabels: { topic: 'Thema', homework: 'Hausaufgabe', exam: 'Prüfung' },
    placeholderAsk: 'Unterbrechen, „Warum?“ fragen oder Schritt eingeben…',
  },
  {
    code: 'it',
    name: 'Italian',
    native: 'Italiano',
    flag: '🇮🇹',
    locale: 'it-IT',
    greeting: 'Vediamolo insieme passo dopo passo sulla lavagna.',
    raiseHandAck: 'Ottima domanda! Mi fermo qui per chiarirlo subito.',
    resumeLabel: 'Riprendi lezione',
    switchNote: 'Passato all’italiano! Continuerò a spiegare e scrivere in italiano.',
    thinkingLabel: 'Disegno il prossimo passaggio…',
    modeLabels: { topic: 'Argomento', homework: 'Compiti', exam: 'Esame' },
    placeholderAsk: 'Interrompi, chiedi "perché?" o prova un passaggio…',
  },
  {
    code: 'pt',
    name: 'Portuguese',
    native: 'Português',
    flag: '🇧🇷',
    locale: 'pt-BR',
    greeting: 'Vamos resolver isso juntos passo a passo no quadro.',
    raiseHandAck: 'Ótima pergunta! Vou pausar aqui para explicar melhor.',
    resumeLabel: 'Retomar aula',
    switchNote: 'Mudado para português! Vou explicar e escrever no quadro em português.',
    thinkingLabel: 'Desenhando o próximo passo…',
    modeLabels: { topic: 'Tópico', homework: 'Lição', exam: 'Prova' },
    placeholderAsk: 'Interrompa, pergunte "por quê?" ou tente um passo…',
  },
  {
    code: 'ja',
    name: 'Japanese',
    native: '日本語',
    flag: '🇯🇵',
    locale: 'ja-JP',
    greeting: 'ホワイトボードで一緒に一歩ずつ進めていきましょう。',
    raiseHandAck: 'いい質問ですね！ここで一時停止して分かりやすく説明します。',
    resumeLabel: 'レッスンを再開',
    switchNote: '日本語に切り替えました！ここからは日本語で説明し板書します。',
    thinkingLabel: '次のステップを描いています…',
    modeLabels: { topic: 'テーマ学習', homework: '宿題ガイド', exam: '試験対策' },
    placeholderAsk: '途中で質問したり「なぜ？」と聞いてみよう…',
  },
  {
    code: 'ko',
    name: 'Korean',
    native: '한국어',
    flag: '🇰🇷',
    locale: 'ko-KR',
    greeting: '화이트보드에서 함께 한 단계씩 차근차근 알아볼까요?',
    raiseHandAck: '좋은 질문이에요! 여기서 잠시 멈추고 쉽게 설명해 드릴게요.',
    resumeLabel: '수업 계속하기',
    switchNote: '한국어로 전환했어요! 이제 한국어로 설명하고 판서할게요.',
    thinkingLabel: '다음 단계를 그리는 중…',
    modeLabels: { topic: '개념 학습', homework: '숙제 도우미', exam: '시험 대비' },
    placeholderAsk: '언제든 끼어들어 "왜요?"라고 질문해 보세요…',
  },
  {
    code: 'ms',
    name: 'Malay',
    native: 'Bahasa Melayu',
    flag: '🇲🇾',
    locale: 'ms-MY',
    greeting: 'Mari kita pelajari ini bersama-sama langkah demi langkah di papan putih.',
    raiseHandAck: 'Soalan yang bagus! Saya berhenti sebentar di sini untuk jelaskan.',
    resumeLabel: 'Sambung pelajaran',
    switchNote: 'Ditukar ke Bahasa Melayu! Saya akan menerangkan dan menulis dalam Bahasa Melayu.',
    thinkingLabel: 'Melukis langkah seterusnya…',
    modeLabels: { topic: 'Topik', homework: 'Kerja Rumah', exam: 'Persediaan Ujian' },
    placeholderAsk: 'Sampuk, tanya "kenapa?", atau cuba langkah seterusnya…',
  },
];

export function getLanguage(code: LanguageCode): LanguageInfo {
  return LANGUAGES.find((l) => l.code === code) || LANGUAGES[0];
}
