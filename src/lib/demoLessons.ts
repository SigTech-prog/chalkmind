import type {
  CheckQuestion,
  LessonMode,
  RecapData,
  TutorBeat,
  BoardElementInput,
} from '../types';

export interface DemoLessonTemplate {
  id: string;
  matchKeywords: string[];
  title: string;
  subject: string;
  mode: LessonMode;
  emoji: string;
  accent: 'blue' | 'amber' | 'emerald' | 'coral' | 'indigo';
  tagline: string;
  durationLabel: string;
  beats: TutorBeat[];
  suggestedFollowUps: string[];
  checkQuestion: CheckQuestion;
  recap: RecapData;
}

export const DEMO_LESSONS: DemoLessonTemplate[] = [
  {
    id: 'calc-derivatives',
    matchKeywords: ['derivative', 'calculus', 'tangent', 'slope', 'limit', 'x^2', 'power rule', 'diff'],
    title: 'Derivatives & Tangent Lines',
    subject: 'Math',
    mode: 'topic',
    emoji: '∫',
    accent: 'blue',
    tagline: 'See how a secant line melts into an instant slope on f(x) = x².',
    durationLabel: '5 min',
    suggestedFollowUps: [
      'Why does h approach 0 instead of equaling 0?',
      'Apply the power rule to 3x⁴ − 5x',
      'Give me a real-world velocity example',
    ],
    checkQuestion: {
      prompt: 'For $f(x) = x^2$, what is the slope of the tangent line at $x = 3$?',
      options: ['3', '6', '9', '12'],
      answerIndex: 1,
      explanation: 'Since $f\'(x) = 2x$, plugging in $x = 3$ gives $f\'(3) = 2(3) = 6$.',
      hint: 'Use the derivative formula $f\'(x) = 2x$ we derived on the board!',
    },
    beats: [
      {
        id: 'b1',
        spoken:
          'Welcome! Today we are unlocking one of the most beautiful ideas in math: the derivative. Forget memorizing rules for a moment—just think of a derivative as the exact steepness of a curve at one single point.',
        elements: [
          { type: 'title', text: 'Derivatives: Slope at a Single Instant', accent: 'blue' },
          {
            type: 'text',
            text: 'Core intuition: **average speed** over a trip becomes **instantaneous speed** when the time window shrinks to zero.',
            style: 'lead',
          },
        ],
      },
      {
        id: 'b2',
        spoken:
          'Look at the parabola f of x equals x squared on the board. Notice the tangent line kissing the curve right at the point one, one. Its exact slope is two—meaning right there, the curve climbs two units up for every one unit right.',
        elements: [
          {
            type: 'equation',
            latex: "f'(x) = \\lim_{h \\to 0} \\frac{f(x+h) - f(x)}{h}",
            label: 'Limit Definition of the Derivative',
            highlight: true,
          },
        ],
      },
      {
        id: 'b3',
        spoken:
          'To compute that slope without guessing, we pick a nearby point at x plus h, calculate rise over run, and take the limit as h shrinks toward zero.',
        elements: [
          {
            type: 'step',
            number: 1,
            title: 'Expand (x + h)² and cancel x²',
            latex: '\\frac{(x^2 + 2xh + h^2) - x^2}{h} = \\frac{2xh + h^2}{h}',
            status: 'done',
          },
          {
            type: 'step',
            number: 2,
            title: 'Divide by h, then let h → 0',
            latex: '\\lim_{h \\to 0} (2x + h) = 2x',
            status: 'active',
          },
        ],
      },
      {
        id: 'b4',
        spoken:
          'That gives us the famous power rule shortcut! Bring the exponent down in front and subtract one from it. Watch out for one classic exam trap though: the derivative of a constant like five is always zero, because a flat line has zero slope.',
        elements: [
          {
            type: 'equation',
            latex: '\\frac{d}{dx}\\left(x^n\\right) = n\\,x^{n-1}',
            label: 'The Power Rule',
          },
          {
            type: 'callout',
            tone: 'trap',
            title: 'Common Trap: Constants Vanish',
            text: '$\\frac{d}{dx}(x^2 + 5) = 2x$, NOT $2x + 5$. Adding a constant shifts the curve vertically without changing its slope!',
          },
        ],
      },
    ],
    recap: {
      title: 'Derivatives & Tangent Lines — Recap',
      summary:
        'A derivative measures the instantaneous rate of change (slope of the tangent line) of a function at any point. Using the limit definition yields the power rule shortcut for polynomial terms.',
      keyTakeaways: [
        'Geometric meaning: $f\'(a)$ is the slope of the tangent line at $(a, f(a))$.',
        'Shrinking $h \\to 0$ turns a two-point secant slope into an exact tangent slope.',
        'Power rule: bring down the exponent and subtract 1.',
        'The derivative of any constant is $0$.',
      ],
      formulas: [
        { name: 'Limit Definition', latex: "f'(x) = \\lim_{h \\to 0} \\frac{f(x+h)-f(x)}{h}", note: 'Always works when the limit exists' },
        { name: 'Power Rule', latex: '\\frac{d}{dx}(x^n) = nx^{n-1}', note: 'For any real exponent $n$' },
      ],
      commonTraps: [
        'Plugging $h = 0$ before canceling $h$ in the denominator (creates $0/0$).',
        'Forgetting that the derivative of a constant term is $0$.',
        'Confusing $f\'(x)$ (slope formula) with the value $f\'(a)$ (a single number).',
      ],
      quiz: [
        {
          id: 'q1',
          type: 'mcq',
          prompt: 'What is the derivative of $f(x) = x^3 + 7$?',
          options: ['$3x^2 + 7$', '$3x^2$', '$x^2$', '$3x^3$'],
          answerIndex: 1,
          explanation: 'By the power rule, $x^3 \\to 3x^2$, and the constant $7$ differentiates to $0$.',
        },
        {
          id: 'q2',
          type: 'short',
          prompt: 'In your own words, why do we take $\\lim_{h \\to 0}$ instead of setting $h = 0$ immediately?',
          sampleAnswer: 'Setting h = 0 immediately makes us divide by zero (0/0), which is undefined. Taking the limit lets us simplify and cancel h while h is still nonzero.',
          explanation: 'Look for mentioning division by zero / algebraic cancellation of $h$ before evaluating the limit.',
        },
      ],
    },
  },
  {
    id: 'math-quadratic-hw',
    matchKeywords: ['quadratic', 'homework', 'solve', 'factor', 'vertex', '2x^2', 'roots', 'parabola'],
    title: 'Solve 2x² − 8x + 6 = 0 (Guided)',
    subject: 'Math',
    mode: 'homework',
    emoji: '📐',
    accent: 'amber',
    tagline: 'Step-by-step Socratic hints — no spoilers, you solve the final roots.',
    durationLabel: '4 min',
    suggestedFollowUps: [
      'Factor out the 2 first → x² − 4x + 3 = 0',
      'Give me Hint 2 — how do I factor it?',
      'Reveal the full worked solution',
    ],
    checkQuestion: {
      prompt: 'After dividing the equation $2x^2 - 8x + 6 = 0$ by $2$, what simpler equation do you get?',
      options: ['$x^2 - 4x + 3 = 0$', '$x^2 - 8x + 6 = 0$', '$x^2 - 4x + 6 = 0$', '$2x^2 - 4x + 3 = 0$'],
      answerIndex: 0,
      explanation: 'Every single term divides cleanly by 2: $2x^2/2 = x^2$, $-8x/2 = -4x$, and $6/2 = 3$.',
      hint: 'Divide ALL three terms on the left side by 2!',
    },
    beats: [
      {
        id: 'q1',
        spoken:
          'Hey, nice problem! Because we are in Homework Mode, I am not going to blurt out the final answer. Instead, I will set up the board and nudge you step by step so you crack it yourself.',
        elements: [
          { type: 'title', text: 'Guided Problem: Solve 2x² − 8x + 6 = 0', accent: 'amber' },
          {
            type: 'equation',
            latex: '2x^2 - 8x + 6 = 0',
            label: 'Find the values of x where the curve crosses the x-axis',
            highlight: true,
          },
        ],
      },
      {
        id: 'q2',
        spoken:
          'First, let us see what the question is really asking. Solving this equation means finding the two spots where this parabola touches y equals zero.',
        elements: [
          {
            type: 'text',
            text: 'The graph crosses the x-axis at the two solutions we are looking for.',
            style: 'handwritten',
          },
        ],
      },
      {
        id: 'q3',
        spoken:
          'Here is Hint number one. Notice the coefficients two, negative eight, and six—they all share a common factor! Try dividing the entire equation by two, then type your simplified equation below so I can check your work.',
        elements: [
          {
            type: 'step',
            number: 1,
            title: 'Hint 1: Factor out the GCF',
            text: 'What number divides evenly into $2$, $-8$, and $6$? Divide both sides by it!',
            status: 'hint',
          },
          {
            type: 'callout',
            tone: 'tip',
            title: 'Your Turn!',
            text: 'Type your next step in the chat bar below (or tap "Hint 2") — I will check your logic without spoiling the answer.',
          },
        ],
      },
    ],
    recap: {
      title: 'Solving Quadratics — Recap',
      summary:
        'Factoring out a greatest common factor (GCF) first makes quadratic equations dramatically simpler. Once simplified to $x^2 - 4x + 3 = 0$, finding two numbers that multiply to $+3$ and add to $-4$ quickly reveals the roots.',
      keyTakeaways: [
        'Always check for a GCF across all coefficients first.',
        'The solutions of $f(x) = 0$ are the x-intercepts (roots) of the parabola.',
        'Zero Product Property: if $(x - a)(x - b) = 0$, then $x = a$ or $x = b$.',
      ],
      formulas: [
        { name: 'Factored Form', latex: '2(x - 1)(x - 3) = 0', note: 'Roots at $x = 1$ and $x = 3$' },
      ],
      commonTraps: [
        'Forgetting to divide ALL terms (including the constant) by the GCF.',
        'Mixing up signs when applying the Zero Product Property ($x - 3 = 0 \\implies x = +3$, not $-3$).',
      ],
      quiz: [
        {
          id: 'hq1',
          type: 'mcq',
          prompt: 'Which two numbers multiply to $+3$ and add to $-4$?',
          options: ['$1$ and $3$', '$-1$ and $-3$', '$-1$ and $3$', '$1$ and $-3$'],
          answerIndex: 1,
          explanation: '$(-1)(-3) = +3$ and $(-1) + (-3) = -4$.',
        },
      ],
    },
  },
  {
    id: 'physics-incline',
    matchKeywords: ['physics', 'incline', 'force', 'ramp', 'friction', 'normal', 'gravity', 'newton', 'free body'],
    title: 'Forces on an Inclined Plane',
    subject: 'Physics',
    mode: 'topic',
    emoji: '⚡',
    accent: 'coral',
    tagline: 'Break gravity into clean components with a live free-body diagram.',
    durationLabel: '5 min',
    suggestedFollowUps: [
      'Why is the parallel component sin θ instead of cos θ?',
      'What happens if we add kinetic friction μ = 0.2?',
      'Calculate acceleration when m = 5 kg and θ = 30°',
    ],
    checkQuestion: {
      prompt: 'Which component of gravity pulls a block **down the slope** along an incline of angle $\\theta$?',
      options: ['$mg\\cos\\theta$', '$mg\\sin\\theta$', '$mg\\tan\\theta$', '$mg$'],
      answerIndex: 1,
      explanation: 'The component parallel to the ramp sits opposite angle $\\theta$, so it equals $mg\\sin\\theta$.',
      hint: 'Check what happens as $\\theta \\to 0^\\circ$ (flat ground): sliding force must vanish, just like $\\sin(0^\\circ) = 0$.',
    },
    beats: [
      {
        id: 'p1',
        spoken:
          'Whenever a physics exam throws a block on a ramp at you, there is one golden trick that solves ninety percent of problems: tilt your axes to match the ramp! Let us draw the free-body diagram right now.',
        elements: [
          { type: 'title', text: 'Forces on an Inclined Plane', accent: 'coral' },
          {
            type: 'text',
            text: 'Tilt your axes so the ramp is flat — then gravity splits into two clean pieces.',
            style: 'lead',
          },
        ],
      },
      {
        id: 'p2',
        spoken:
          'Gravity always points straight toward the center of the Earth. Because our axes are tilted by theta, we split mg into two perpendicular pieces: mg sine theta slides the block down the ramp, while mg cosine theta presses it into the ramp.',
        elements: [
          {
            type: 'equation',
            latex: 'F_{\\parallel} = mg\\sin\\theta \\qquad\\qquad F_{\\perp} = mg\\cos\\theta',
            label: 'Parallel (along ramp) vs. Perpendicular (into ramp)',
            highlight: true,
          },
          {
            type: 'callout',
            tone: 'insight',
            title: 'Sanity-Check Shortcut (θ = 0°)',
            text: 'On flat ground ($\\theta = 0^\\circ$), a block shouldn’t slide — and $\\sin(0^\\circ) = 0$! Meanwhile the floor supports full weight since $\\cos(0^\\circ) = 1$.',
          },
        ],
      },
      {
        id: 'p3',
        spoken:
          'With no friction, Newton’s second law along the ramp cancels the mass completely! The block accelerates down the ramp at g times sine theta—whether it is a pebble or a bowling ball.',
        elements: [
          {
            type: 'step',
            number: 1,
            title: 'Apply Newton’s 2nd Law along the slope',
            latex: 'mg\\sin\\theta = ma \\implies a = g\\sin\\theta',
            text: 'For $\\theta = 30^\\circ$: $a = 9.8 \\times 0.5 = 4.9\\text{ m/s}^2$.',
            status: 'done',
          },
        ],
      },
    ],
    recap: {
      title: 'Inclined Plane Forces — Recap',
      summary:
        'Tilt your coordinate axes along the ramp so only weight ($mg$) needs splitting. Parallel force $mg\\sin\\theta$ drives sliding; perpendicular force $mg\\cos\\theta$ balances the normal force $N$.',
      keyTakeaways: [
        'Always align the x-axis parallel to the inclined surface.',
        'Normal force $N = mg\\cos\\theta$ (when no extra vertical push exists).',
        'Without friction, acceleration $a = g\\sin\\theta$ is independent of mass.',
      ],
      formulas: [
        { name: 'Down-slope Component', latex: 'F_{\\parallel} = mg\\sin\\theta', note: 'Drives motion along the ramp' },
        { name: 'Normal Force', latex: 'N = mg\\cos\\theta', note: 'Balances perpendicular gravity' },
        { name: 'Frictionless Acceleration', latex: 'a = g\\sin\\theta', note: 'Mass cancels out!' },
      ],
      commonTraps: [
        'Writing $N = mg$ on a ramp (incorrect — it is reduced to $mg\\cos\\theta$!).',
        'Swapping $\\sin\\theta$ and $\\cos\\theta$ — always run the $\\theta = 0^\\circ$ sanity check.',
      ],
      quiz: [
        {
          id: 'pq1',
          type: 'mcq',
          prompt: 'A $10\\text{ kg}$ crate sits on a frictionless $30^\\circ$ ramp ($g \\approx 10\\text{ m/s}^2$). What is its acceleration?',
          options: ['$10\\text{ m/s}^2$', '$5\\text{ m/s}^2$', '$8.7\\text{ m/s}^2$', '$50\\text{ m/s}^2$'],
          answerIndex: 1,
          explanation: '$a = g\\sin 30^\\circ = 10 \\times 0.5 = 5\\text{ m/s}^2$. Mass cancels!',
        },
      ],
    },
  },
];

export function matchDemoLesson(prompt: string, mode?: LessonMode): DemoLessonTemplate | undefined {
  const lower = prompt.toLowerCase();
  if (mode === 'homework' && /quadratic|2x|vertex|factor|solve/.test(lower)) {
    return DEMO_LESSONS.find((l) => l.id === 'math-quadratic-hw');
  }
  let best: { lesson: DemoLessonTemplate; score: number } | null = null;
  for (const lesson of DEMO_LESSONS) {
    let score = 0;
    for (const kw of lesson.matchKeywords) {
      if (lower.includes(kw)) score += kw.length > 5 ? 3 : 2;
    }
    if (mode && lesson.mode === mode) score += 1;
    if (score > 0 && (!best || score > best.score)) {
      best = { lesson, score };
    }
  }
  return best?.lesson;
}

export interface TutorApiResponse {
  lessonTitle: string;
  subject: string;
  beats: TutorBeat[];
  suggestedFollowUps: string[];
  checkQuestion?: CheckQuestion | null;
  nextHintLevel?: number;
  isDemo: boolean;
}

function makeBeatId() {
  return `b_${Math.random().toString(36).slice(2, 8)}`;
}

export function buildDemoResponse(params: {
  prompt: string;
  mode: LessonMode;
  isInterrupt?: boolean;
  hintLevel?: number;
  activeTitle?: string;
  hasAttachments?: boolean;
}): TutorApiResponse {
  const { prompt, mode, isInterrupt, hintLevel = 1, activeTitle, hasAttachments } = params;
  const lower = prompt.toLowerCase();

  if (!isInterrupt && !activeTitle) {
    const matched = matchDemoLesson(prompt, mode);
    if (matched) {
      return {
        lessonTitle: matched.title,
        subject: matched.subject,
        beats: matched.beats.map((b, i) => ({
          ...b,
          id: makeBeatId(),
        })),
        suggestedFollowUps: matched.suggestedFollowUps,
        checkQuestion: matched.checkQuestion,
        nextHintLevel: hintLevel,
        isDemo: true,
      };
    }
  }

  if (mode === 'homework' && /hint\s*2|factor|how do i/i.test(lower)) {
    return {
      lessonTitle: activeTitle || 'Homework Walkthrough',
      subject: 'Math',
      beats: [
        {
          id: makeBeatId(),
          spoken:
            'Awesome—here is Hint number two! After pulling out the two, you have x squared minus four x plus three. Ask yourself: which two integers multiply to positive three and add to negative four?',
          elements: [
            {
              type: 'step',
              number: 2,
              title: 'Hint 2: Split the Middle Term',
              latex: '2(x^2 - 4x + 3) = 0',
              text: 'Find two numbers whose product is $+3$ and sum is $-4$.',
              status: 'hint',
            },
          ],
        },
      ],
      suggestedFollowUps: ['(-1) and (-3)!', 'Reveal the full worked solution'],
      nextHintLevel: 3,
      isDemo: true,
    };
  }

  if (mode === 'homework' && /reveal|full solution|answer|(-1).*(-3)|x\s*=\s*1/i.test(lower)) {
    return {
      lessonTitle: activeTitle || 'Homework Solution',
      subject: 'Math',
      beats: [
        {
          id: makeBeatId(),
          spoken:
            'Spot on! Negative one and negative three multiply to positive three and add to negative four. Factoring gives two times x minus one times x minus three equals zero—so the roots are x equals one and x equals three!',
          elements: [
            {
              type: 'step',
              number: 3,
              title: 'Complete Factorization & Roots',
              latex: '2(x - 1)(x - 3) = 0 \\implies x = 1 \\text{ or } x = 3',
              status: 'done',
            },
          ],
        },
      ],
      suggestedFollowUps: ['Try another quadratic problem', 'Explain vertex form instead'],
      nextHintLevel: 4,
      isDemo: true,
    };
  }

  if (isInterrupt || /why\?|simpler|confused|lost|explain again|don't get/i.test(lower)) {
    return {
      lessonTitle: activeTitle || 'Clarification',
      subject: 'General',
      beats: [
        {
          id: makeBeatId(),
          spoken: `Great question — let me pause right there and clarify! Think of it with a tiny concrete picture: instead of jumping straight to symbols, plug in a simple number you already trust and watch how both sides stay balanced.`,
          elements: [
            {
              type: 'callout',
              tone: 'insight',
              title: `Quick Pause — Clarifying "${prompt.slice(0, 44)}${prompt.length > 44 ? '…' : ''}"`,
              text: 'In Demo Mode I provide general visual intuition. Add a **Gemini** API key in **Settings** for deep custom explanations tailored to every single line on your board!',
            },
            {
              type: 'text',
              text: 'Rule of thumb: whenever a step feels sudden, ask **(1)** what stayed equal, **(2)** what changed, and **(3)** what happens at a simple test value like $0$ or $1$.',
              style: 'handwritten',
            },
          ],
        },
      ],
      suggestedFollowUps: ['Give me a numerical example', 'Resume the main lesson'],
      nextHintLevel: hintLevel,
      isDemo: true,
    };
  }

  const cleanTopic = prompt.trim().slice(0, 56) || 'Your Study Topic';
  return {
    lessonTitle: cleanTopic,
    subject: 'General',
    beats: [
      {
        id: makeBeatId(),
        spoken: `I have set up a structured whiteboard framework for ${cleanTopic}. Right now you are previewing Demo Mode—add a Gemini API key in Settings to unlock live AI tutoring for any question!`,
        elements: [
          { type: 'title', text: cleanTopic, accent: 'blue' },
          ...(hasAttachments
            ? [
                {
                  type: 'callout',
                  tone: 'tip',
                  title: 'Study Material Attached!',
                  text: 'Your photo/document is ready in the lesson context. Connect a **Gemini** API key in **Settings** to analyze it with full vision!',
                } as const,
              ]
            : []),
          {
            type: 'text',
            text: `${mode === 'homework' ? 'Guided Problem' : 'Concept'} Blueprint: visual intuition → mechanics → apply & test`,
            style: 'handwritten',
          },
        ],
      },
    ],
    suggestedFollowUps: [
      'Teach Derivatives & Tangent Lines',
      'Solve 2x² − 8x + 6 = 0 (Homework Mode)',
      'Forces on an Inclined Plane',
    ],
    nextHintLevel: hintLevel,
    isDemo: true,
  };
}
