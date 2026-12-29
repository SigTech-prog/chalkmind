import type {
  CheckQuestion,
  LanguageCode,
  LessonMode,
  RecapData,
  TutorBeat,
} from '../types';
import { getLanguage } from './languages';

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
          {
            type: 'diagram',
            diagramType: 'secant',
            title: 'Visual Evolution: Secant Line Pivoting into a Tangent',
            spec: {},
          },
        ],
      },
      {
        id: 'b2',
        spoken:
          'Look at the parabola f of x equals x squared on the board. Notice the red tangent line kissing the curve right at the point one, one. Its exact slope is two—meaning right there, the curve climbs two units up for every one unit right.',
        elements: [
          {
            type: 'graph',
            title: 'Computed Graph: f(x) = x² and Tangent at x = 1',
            xMin: -3.5,
            xMax: 3.5,
            yMin: -1.5,
            yMax: 10,
            xLabel: 'x',
            yLabel: 'f(x)',
            functions: [{ expr: 'x^2', label: 'f(x) = x²', color: '#2563EB' }],
            points: [{ x: 1, y: 1, label: '(1, 1)', color: '#D97706' }],
            tangentAt: { expr: 'x^2', x: 1, label: 'tangent slope = 2', color: '#E11D48' },
          },
        ],
      },
      {
        id: 'b3',
        spoken:
          'To compute that slope without guessing, we pick a nearby point at x plus h, calculate rise over run, and take the limit as h shrinks toward zero.',
        elements: [
          {
            type: 'equation',
            latex: "f'(x) = \\lim_{h \\to 0} \\frac{f(x+h) - f(x)}{h}",
            label: 'Limit Definition of the Derivative',
            highlight: true,
          },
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
          type: 'mcq',
          prompt: 'Geometrically, $f\'(2) = -4$ means the graph at $x = 2$ is:',
          options: ['Below the x-axis', 'Steeply falling downward', 'Flat / horizontal', 'At a vertical asymptote'],
          answerIndex: 1,
          explanation: 'A negative slope of $-4$ means the curve drops 4 units vertically for each 1 unit move right.',
        },
        {
          id: 'q3',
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
            type: 'graph',
            title: 'Visual Anchor: Where Does f(x) = 2x² − 8x + 6 Cross y = 0?',
            xMin: -0.5,
            xMax: 4.5,
            yMin: -3,
            yMax: 7,
            xLabel: 'x',
            yLabel: 'y',
            functions: [{ expr: '2*x^2 - 8*x + 6', label: 'f(x) = 2x² − 8x + 6', color: '#D97706' }],
            points: [{ x: 2, y: -2, label: 'vertex (2, -2)', color: '#2563EB' }],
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
        { name: 'Axis of Symmetry', latex: 'x = -\\frac{b}{2a}', note: 'Gives the vertex x-coordinate' },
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
        {
          id: 'hq2',
          type: 'mcq',
          prompt: 'What are the final roots of $2x^2 - 8x + 6 = 0$?',
          options: ['$x = -1, -3$', '$x = 1, 3$', '$x = 2, 6$', '$x = 0, 4$'],
          answerIndex: 1,
          explanation: 'Setting $(x-1)(x-3) = 0$ yields $x = 1$ and $x = 3$.',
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
            type: 'diagram',
            diagramType: 'force',
            title: 'Free-Body Diagram (θ = 30°)',
            spec: {
              angleDeg: 30,
              surface: 'incline',
              massLabel: 'm = 5 kg',
              vectors: [
                { name: 'N', label: 'Normal N', dir: 'normal', color: '#2563EB', value: '42.4 N' },
                { name: 'f', label: 'Friction f', dir: 'incline_up', color: '#059669', value: 'static/kin' },
                { name: 'mg', label: 'Weight mg', dir: 'down', color: '#E11D48', value: '49 N' },
              ],
            },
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
        {
          id: 'pq2',
          type: 'mcq',
          prompt: 'As a ramp becomes steeper (larger $\\theta$), the normal force $N$:',
          options: ['Increases', 'Decreases', 'Stays equal to $mg$', 'Doubles'],
          answerIndex: 1,
          explanation: 'Since $N = mg\\cos\\theta$ and $\\cos\\theta$ shrinks from $1$ to $0$ as $\\theta$ grows to $90^\\circ$, normal force decreases.',
        },
      ],
    },
  },
  {
    id: 'chem-titration',
    matchKeywords: ['chemistry', 'acid', 'base', 'ph', 'titration', 'neutralization', 'molecule', 'buffer', 'water'],
    title: 'Acid–Base Neutralization & pH Curves',
    subject: 'Chemistry',
    mode: 'topic',
    emoji: '🧪',
    accent: 'emerald',
    tagline: 'Watch the dramatic S-curve spike at the equivalence point.',
    durationLabel: '5 min',
    suggestedFollowUps: [
      'Why is pH = 7 at equivalence only for strong-strong titrations?',
      'Show the water molecule hydrogen bond polarity',
      'Quiz me on choosing an indicator',
    ],
    checkQuestion: {
      prompt: 'For a strong acid titrated with a strong base, what is the pH at the equivalence point?',
      options: ['pH = 1', 'pH = 4.5', 'pH = 7', 'pH = 11'],
      answerIndex: 2,
      explanation: 'Strong acid and strong base neutralize completely into a neutral salt and water, leaving pH = 7 at 25°C.',
      hint: 'Neither conjugate ion reacts with water when both acid and base are strong.',
    },
    beats: [
      {
        id: 'c1',
        spoken:
          'When an acid meets a base, hydrogen ions and hydroxide ions snap together to form water. First, let us sketch the real lab titration setup so you can picture every drop hitting the flask!',
        elements: [
          { type: 'title', text: 'Acid–Base Neutralization & pH Curves', accent: 'emerald' },
          {
            type: 'diagram',
            diagramType: 'lab_titration',
            title: 'Lab Setup: Burette Dripping Base into Acid + Indicator',
            spec: {},
          },
          {
            type: 'equation',
            latex: '\\text{pH} = -\\log_{10}[\\text{H}^+] \\qquad \\text{H}^+ + \\text{OH}^- \\longrightarrow \\text{H}_2\\text{O}',
            label: 'pH scale definition & net ionic neutralization',
            highlight: true,
          },
        ],
      },
      {
        id: 'c2',
        spoken:
          'Here is the water molecule formed in neutralization—polar, bent, and the hero of acid-base chemistry. Now watch how pH changes as we drip strong base into strong acid.',
        elements: [
          {
            type: 'diagram',
            diagramType: 'molecule',
            title: 'Product: Polar Water Molecule (H₂O, bent 104.5°)',
            spec: {
              atoms: [
                { id: 'o', symbol: 'O (δ−)', x: 50, y: 34, color: '#E11D48' },
                { id: 'h1', symbol: 'H (δ+)', x: 26, y: 70, color: '#2563EB' },
                { id: 'h2', symbol: 'H (δ+)', x: 74, y: 70, color: '#2563EB' },
              ],
              bonds: [
                { from: 'o', to: 'h1', order: 1 },
                { from: 'o', to: 'h2', order: 1 },
              ],
            },
          },
          {
            type: 'graph',
            title: 'Computed Titration Curve (Equivalence at V = 25 mL)',
            xMin: 0,
            xMax: 50,
            yMin: 0,
            yMax: 14,
            xLabel: 'Volume Base Added (mL)',
            yLabel: 'pH',
            functions: [{ expr: '1.5 + 11 / (1 + exp(-0.55 * (x - 25)))', label: 'pH(V)', color: '#059669' }],
            points: [{ x: 25, y: 7, label: 'Equivalence (25 mL, pH 7)', color: '#E11D48' }],
          },
        ],
      },
      {
        id: 'c3',
        spoken:
          'See that vertical cliff right at twenty-five milliliters? One single drop of base leaps the pH by over six units! That vertical wall is why colorimetric indicators change color almost instantaneously.',
        elements: [
          {
            type: 'callout',
            tone: 'trap',
            title: 'Exam Trap: Weak Acid ≠ pH 7 at Equivalence!',
            text: 'A weak acid titrated with a strong base produces a **basic conjugate ion**, so its equivalence point is **above pH 7** (often pH 8–9).',
          },
        ],
      },
    ],
    recap: {
      title: 'Acid–Base Titrations — Recap',
      summary:
        'Titration curves track pH against added titrant volume. The equivalence point occurs where moles of acid equal moles of base, marked by the steepest vertical inflection.',
      keyTakeaways: [
        'pH is logarithmic: a 1-unit drop means 10× more $\\text{H}^+$ ions.',
        'Strong + strong equivalence point = pH 7.',
        'Weak acid + strong base equivalence point > pH 7.',
      ],
      formulas: [
        { name: 'pH Definition', latex: '\\text{pH} = -\\log[\\text{H}^+]', note: 'Lower pH = more acidic' },
        { name: 'Dilution / Equivalence', latex: 'M_1 V_1 = M_2 V_2', note: 'For 1:1 monoprotic acid-base reactions' },
      ],
      commonTraps: ['Assuming every equivalence point occurs at pH 7.'],
      quiz: [
        {
          id: 'cq1',
          type: 'mcq',
          prompt: 'How many times more acidic is a solution at pH 2 compared to pH 4?',
          options: ['2×', '20×', '100×', '1000×'],
          answerIndex: 2,
          explanation: 'Each pH unit represents a factor of 10 in $[\\text{H}^+]$, so 2 units = $10^2 = 100\\times$.',
        },
      ],
    },
  },
  {
    id: 'bio-respiration',
    matchKeywords: ['biology', 'cell', 'atp', 'respiration', 'glucose', 'mitochondria', 'krebs', 'glycolysis'],
    title: 'Cellular Respiration: Glucose → ATP',
    subject: 'Biology',
    mode: 'topic',
    emoji: '🧬',
    accent: 'emerald',
    tagline: 'Trace every ATP molecule from cytoplasm to mitochondria.',
    durationLabel: '5 min',
    suggestedFollowUps: [
      'What happens when there is NO oxygen (fermentation)?',
      'Which stage produces the most CO₂?',
      'Quiz me on where each stage takes place',
    ],
    checkQuestion: {
      prompt: 'Which stage of cellular respiration produces the **most ATP**?',
      options: ['Glycolysis', 'Krebs (Citric Acid) Cycle', 'Electron Transport Chain', 'Fermentation'],
      answerIndex: 2,
      explanation: 'Oxidative phosphorylation / the Electron Transport Chain produces roughly 26–28 (up to 34 in older textbooks) ATP per glucose!',
      hint: 'It happens across the inner mitochondrial membrane using the proton gradient.',
    },
    beats: [
      {
        id: 'bio1',
        spoken:
          'Think of glucose as a hundred-dollar bill—too big for a cell’s vending machines. First let us look inside a eukaryotic cell to spot the mitochondria power plants where most ATP is minted!',
        elements: [
          { type: 'title', text: 'Cellular Respiration: Glucose to ATP', accent: 'emerald' },
          {
            type: 'diagram',
            diagramType: 'cell',
            title: 'Inside the Cell: Where Respiration Happens',
            spec: { cellType: 'animal', highlights: ['Cytoplasm (Glycolysis)', 'Mitochondria (Krebs & ETC)'] },
          },
          {
            type: 'equation',
            latex: '\\text{C}_6\\text{H}_{12}\\text{O}_6 + 6\\text{O}_2 \\longrightarrow 6\\text{CO}_2 + 6\\text{H}_2\\text{O} + \\text{ATP}',
            label: 'Overall Aerobic Respiration Equation',
            highlight: true,
          },
        ],
      },
      {
        id: 'bio2',
        spoken:
          'Follow the flowchart left to right: Glycolysis splits glucose in the cytoplasm with no oxygen required. Then pyruvate enters the mitochondria for the Krebs cycle, and finally the Electron Transport Chain cashes in NADH and FADH2 for a massive ATP jackpot.',
        elements: [
          {
            type: 'diagram',
            diagramType: 'flowchart',
            title: '3-Stage Energy Pipeline',
            spec: {
              direction: 'LR',
              nodes: [
                { id: '1', label: 'Glycolysis', sub: 'Cytoplasm · 2 ATP', color: 'amber' },
                { id: '2', label: 'Krebs Cycle', sub: 'Matrix · 2 ATP + CO₂', color: 'blue' },
                { id: '3', label: 'ETC / Ox-Phos', sub: 'Inner Membrane · ~28 ATP', color: 'emerald' },
              ],
              edges: [
                { from: '1', to: '2', label: 'Pyruvate' },
                { from: '2', to: '3', label: 'NADH/FADH₂' },
              ],
            },
          },
        ],
      },
      {
        id: 'bio3',
        spoken:
          'Here is a crisp comparison table to lock in locations, oxygen requirements, and ATP yield right before any exam.',
        elements: [
          {
            type: 'table',
            title: 'At-a-Glance Exam Cheat Sheet',
            headers: ['Stage', 'Location', 'Needs O₂?', 'Net ATP'],
            rows: [
              ['Glycolysis', 'Cytoplasm', 'No', '2 ATP'],
              ['Krebs Cycle', 'Mitochondrial matrix', 'Indirectly', '2 ATP'],
              ['Electron Transport Chain', 'Inner membrane (cristae)', 'Yes (final acceptor)', '26–28 ATP'],
            ],
          },
        ],
      },
    ],
    recap: {
      title: 'Cellular Respiration — Recap',
      summary:
        'Aerobic respiration harvests chemical energy from glucose across three stages—glycolysis, the Krebs cycle, and the electron transport chain—yielding ~30–32 ATP per glucose molecule.',
      keyTakeaways: [
        'Glycolysis is anaerobic and happens in the cytoplasm.',
        'Oxygen acts as the final electron acceptor at the end of the ETC, forming water.',
        'Most ATP comes from oxidative phosphorylation via the proton gradient.',
      ],
      formulas: [
        { name: 'Net Reaction', latex: '\\text{C}_6\\text{H}_{12}\\text{O}_6 + 6\\text{O}_2 \\to 6\\text{CO}_2 + 6\\text{H}_2\\text{O} + \\text{ATP}' },
      ],
      commonTraps: ['Thinking oxygen is directly used in glycolysis — it is only required at the end of the ETC.'],
      quiz: [
        {
          id: 'bq1',
          type: 'mcq',
          prompt: 'Where does glycolysis take place?',
          options: ['Mitochondrial matrix', 'Cytoplasm (cytosol)', 'Nucleus', 'Inner membrane'],
          answerIndex: 1,
          explanation: 'Glycolysis occurs in the cytoplasm of both prokaryotic and eukaryotic cells.',
        },
      ],
    },
  },
  {
    id: 'econ-supply-demand',
    matchKeywords: ['economics', 'supply', 'demand', 'equilibrium', 'price', 'market', 'shift', 'macro', 'micro'],
    title: 'Supply, Demand & Equilibrium Shifts',
    subject: 'Economics',
    mode: 'exam',
    emoji: '📈',
    accent: 'indigo',
    tagline: 'Exam Prep: nail curve shifts vs. movements along the curve.',
    durationLabel: '4 min',
    suggestedFollowUps: [
      'Give me a classic double-shift exam trap question',
      'What happens when a price ceiling is set below equilibrium?',
      'Draw a leftward supply shift (oil shock)',
    ],
    checkQuestion: {
      prompt: 'If consumer income rises (for a normal good), what happens to equilibrium **price (P*)** and **quantity (Q*)**?',
      options: ['P↑ and Q↑', 'P↓ and Q↓', 'P↑ and Q↓', 'P↓ and Q↑'],
      answerIndex: 0,
      explanation: 'Higher income shifts the demand curve RIGHT, creating a temporary shortage at the old price until both P* and Q* rise to the new intersection.',
      hint: 'Visualize shifting the blue Demand line to the right on the graph!',
    },
    beats: [
      {
        id: 'e1',
        spoken:
          'Exam Prep mode! Supply and demand questions love tricking students into mixing up a shift of a curve with a movement along it. Let us draw the market equilibrium and a rightward demand shift right on the board.',
        elements: [
          { type: 'title', text: 'Exam Prep: Supply & Demand Shifts', accent: 'indigo' },
          {
            type: 'diagram',
            diagramType: 'supply_demand',
            title: 'Rightward Demand Shift (Income ↑ or Trends ↑)',
            spec: {
              eqLabel: 'E₁ → E₂',
              shiftDemand: 'right',
              shiftSupply: 'none',
              xLabel: 'Quantity (Q)',
              yLabel: 'Price (P)',
              note: 'Demand shifts RIGHT → higher equilibrium Price & Quantity',
            },
          },
        ],
      },
      {
        id: 'e2',
        spoken:
          'Memorize this single rule to dodge the number-one exam trap: a change in the good’s own price NEVER shifts the curve—it only slides along the line. Only outside factors like income, input costs, taxes, or technology shift the whole line.',
        elements: [
          {
            type: 'callout',
            tone: 'trap',
            title: 'Classic Exam Trap: Price ≠ Shift!',
            text: '**Own price changes** → movement *along* the curve (change in **quantity** demanded). **Non-price factors** (income, tastes, input costs, tech) → *shift* of the entire curve.',
          },
        ],
      },
    ],
    recap: {
      title: 'Supply & Demand — Exam Cheat Sheet',
      summary:
        'Equilibrium sits where Quantity Demanded equals Quantity Supplied. Non-price determinants shift the entire curve; own-price changes only move along an existing curve.',
      keyTakeaways: [
        'Demand ↑ (right) → P*↑, Q*↑.',
        'Supply ↑ (right) → P*↓, Q*↑.',
        'Own-price changes move *along* the curve; external factors *shift* it.',
      ],
      formulas: [{ name: 'Equilibrium Condition', latex: 'Q_d(P^*) = Q_s(P^*)' }],
      commonTraps: ['Claiming a lower price "increases demand" instead of "increases quantity demanded".'],
      quiz: [
        {
          id: 'eq1',
          type: 'mcq',
          prompt: 'A breakthrough microchip factory halves production costs. What happens to supply, P*, and Q*?',
          options: ['S shifts right; P↓, Q↑', 'S shifts left; P↑, Q↓', 'D shifts right; P↑, Q↑', 'No shift occurs'],
          answerIndex: 0,
          explanation: 'Lower input cost shifts Supply right, raising quantity and lowering equilibrium price.',
        },
      ],
    },
  },
  {
    id: 'history-wwi',
    matchKeywords: ['history', 'wwi', 'world war', 'timeline', 'main', 'treaty', '1914', 'franz'],
    title: 'Causes of World War I (M.A.I.N.)',
    subject: 'History',
    mode: 'topic',
    emoji: '🏛',
    accent: 'amber',
    tagline: 'From a powder-keg alliance web to the July Crisis timeline.',
    durationLabel: '4 min',
    suggestedFollowUps: [
      'How did the Schlieffen Plan pull Britain into the war?',
      'Explain the long-term vs short-term trigger distinction',
      'Give me an essay thesis statement on WWI causes',
    ],
    checkQuestion: {
      prompt: 'Which event served as the immediate **spark** triggering the July Crisis of 1914?',
      options: ['Sinking of the Lusitania', 'Assassination of Archduke Franz Ferdinand', 'Russian Revolution', 'Treaty of Versailles'],
      answerIndex: 1,
      explanation: 'Franz Ferdinand’s assassination in Sarajevo on June 28, 1914 ignited the alliance chain reaction across Europe.',
      hint: 'Think of the spark that lit the European powder keg in June 1914.',
    },
    beats: [
      {
        id: 'h1',
        spoken:
          'Historians call Europe in nineteen fourteen a powder keg—years of tension stacked up until a single spark lit it. Remember the acronym M A I N: Militarism, Alliances, Imperialism, and Nationalism.',
        elements: [
          { type: 'title', text: 'Causes of World War I (M.A.I.N.)', accent: 'amber' },
          {
            type: 'diagram',
            diagramType: 'timeline',
            title: 'The Escalation Chain (1914)',
            spec: {
              events: [
                { date: '1882–1907', title: 'Alliance Blocs', detail: 'Triple Alliance vs. Triple Entente lock Europe in', color: 'indigo' },
                { date: 'Jun 28', title: 'Sarajevo Spark', detail: 'Archduke Franz Ferdinand assassinated', color: 'coral' },
                { date: 'Jul 28', title: 'War Declared', detail: 'Austria-Hungary attacks Serbia → domino effect', color: 'amber' },
                { date: 'Aug 4', title: 'Global War', detail: 'Germany invades Belgium → Britain joins', color: 'blue' },
              ],
            },
          },
        ],
      },
      {
        id: 'h2',
        spoken:
          'Look at the alliance web map right here—treaties linked rival blocs so tightly that one bullet in Sarajevo triggered Russia, Germany, France, and Britain like falling dominoes within five short weeks.',
        elements: [
          {
            type: 'diagram',
            diagramType: 'alliance_map',
            title: 'The European Alliance Domino Web (1914)',
            spec: {},
          },
          {
            type: 'table',
            title: 'The M.A.I.N. Framework',
            headers: ['Letter', 'Force', 'How It Built Tension'],
            rows: [
              ['M', 'Militarism', 'Arms races & naval buildup (Britain vs. Germany)'],
              ['A', 'Alliances', 'Mutual defense treaties dragged rivals in automatically'],
              ['I', 'Imperialism', 'Competition for colonies across Africa & Asia'],
              ['N', 'Nationalism', 'Rival identities, especially in the Balkans'],
            ],
          },
        ],
      },
    ],
    recap: {
      title: 'Causes of WWI — Recap',
      summary: 'Long-term structural tensions (M.A.I.N.) primed Europe so that a single spark—the Sarajevo assassination—triggered an alliance chain reaction in summer 1914.',
      keyTakeaways: ['M.A.I.N. = Militarism, Alliances, Imperialism, Nationalism.', 'Separate long-term causes from the short-term spark (June 28, 1914).'],
      formulas: [],
      commonTraps: ['Claiming the assassination alone caused WWI without explaining the underlying alliance web.'],
      quiz: [
        {
          id: 'hqw1',
          type: 'mcq',
          prompt: 'Which two rival alliance systems dominated Europe in 1914?',
          options: ['NATO & Warsaw Pact', 'Triple Entente & Triple Alliance', 'Axis & Allies', 'League of Nations & UN'],
          answerIndex: 1,
          explanation: 'Britain, France, and Russia formed the Triple Entente; Germany, Austria-Hungary, and Italy formed the Triple Alliance.',
        },
      ],
    },
  },
  {
    id: 'nursing-abg',
    matchKeywords: ['nursing', 'abg', 'blood gas', 'acidosis', 'alkalosis', 'ph 7.35', 'hco3', 'paco2', 'rome'],
    title: 'ABG Interpretation (ROME Method)',
    subject: 'Nursing',
    mode: 'exam',
    emoji: '🩺',
    accent: 'coral',
    tagline: 'NCLEX rapid-fire guide to pH, PaCO₂, and HCO₃⁻ imbalances.',
    durationLabel: '4 min',
    suggestedFollowUps: [
      'Walk me through a patient with pH 7.30, PaCO₂ 52, HCO₃⁻ 24',
      'How do I tell partial vs full compensation?',
      'Quiz me with 3 NCLEX ABG cases',
    ],
    checkQuestion: {
      prompt: 'A patient has **pH 7.28**, **PaCO₂ 55 mmHg**, **HCO₃⁻ 24 mEq/L**. What is the ABG?',
      options: ['Respiratory Acidosis (uncompensated)', 'Metabolic Acidosis', 'Respiratory Alkalosis', 'Metabolic Alkalosis'],
      answerIndex: 0,
      explanation: 'pH is low (< 7.35 = acidosis), PaCO₂ is HIGH (> 45 = opposite direction → Respiratory!), and HCO₃⁻ is normal (24 = uncompensated).',
      hint: 'Compare the arrow for pH (↓) with PaCO₂ (↑): Opposite means Respiratory!',
    },
    beats: [
      {
        id: 'n1',
        spoken:
          'Nursing students—this is one of the highest-yield skills on the NCLEX! Picture blood pH as a seesaw between your lungs on the left and your kidneys on the right. With the R O M E mnemonic, you can read any Arterial Blood Gas in under ten seconds.',
        elements: [
          { type: 'title', text: 'ABG Interpretation: The ROME Method', accent: 'coral' },
          {
            type: 'diagram',
            diagramType: 'seesaw',
            title: 'Acid–Base Seesaw: Lungs (CO₂) vs. Kidneys (HCO₃⁻)',
            spec: {},
          },
          {
            type: 'table',
            title: 'Normal Reference Ranges',
            headers: ['Lab Value', 'Normal Range', 'Acid Side', 'Base (Alkaline) Side'],
            rows: [
              ['pH', '7.35 – 7.45', '< 7.35 (Acidosis)', '> 7.45 (Alkalosis)'],
              ['PaCO₂ (Lungs)', '35 – 45 mmHg', '> 45 (Acidic)', '< 35 (Alkaline)'],
              ['HCO₃⁻ (Kidneys)', '22 – 26 mEq/L', '< 22 (Acidic)', '> 26 (Alkaline)'],
            ],
          },
        ],
      },
      {
        id: 'n2',
        spoken:
          'Here is the magic shortcut: Respiratory Opposite, Metabolic Equal. If pH and carbon dioxide move in opposite arrows, it is respiratory. If pH and bicarbonate move in the same direction, it is metabolic!',
        elements: [
          {
            type: 'callout',
            tone: 'insight',
            title: 'R · O · M · E Shortcut',
            text: '**R**espiratory **O**pposite (pH↓ + PaCO₂↑ = Resp. Acidosis)  ·  **M**etabolic **E**qual (pH↓ + HCO₃⁻↓ = Metab. Acidosis)',
          },
          {
            type: 'diagram',
            diagramType: 'flowchart',
            title: '3-Step Clinical Decision Tree',
            spec: {
              direction: 'LR',
              nodes: [
                { id: '1', label: '1. Check pH', sub: '<7.35 Acid · >7.45 Alk', color: 'coral' },
                { id: '2', label: '2. Match Arrow', sub: 'ROME rule', color: 'blue' },
                { id: '3', label: '3. Compensation?', sub: 'None / Partial / Full', color: 'emerald' },
              ],
              edges: [
                { from: '1', to: '2' },
                { from: '2', to: '3' },
              ],
            },
          },
        ],
      },
    ],
    recap: {
      title: 'ABG Interpretation — NCLEX Recap',
      summary:
        'Evaluate pH first, match the driving system using ROME (Respiratory Opposite, Metabolic Equal), then check whether the opposing organ is compensating.',
      keyTakeaways: ['Normal pH: 7.35–7.45 · PaCO₂: 35–45 · HCO₃⁻: 22–26.', 'Opposite arrows = Respiratory; Equal arrows = Metabolic.'],
      formulas: [],
      commonTraps: ['In full compensation, pH returns to normal (7.35–7.45) — look at which side of 7.40 it leans toward!'],
      quiz: [
        {
          id: 'nq1',
          type: 'mcq',
          prompt: 'Patient presents with pH 7.50, PaCO₂ 28, HCO₃⁻ 24 (panic attack hyperventilation). Identify:',
          options: ['Metabolic Acidosis', 'Respiratory Alkalosis (uncompensated)', 'Respiratory Acidosis', 'Metabolic Alkalosis'],
          answerIndex: 1,
          explanation: 'pH↑ (alkalosis) and PaCO₂↓ (opposite!) with normal HCO₃⁻ = uncompensated respiratory alkalosis.',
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

/**
 * Generates an intelligent contextual response in Demo Mode (no API key required)
 * for custom prompts, mid-sentence interrupts, homework steps, and language switches.
 */
export function buildDemoResponse(params: {
  prompt: string;
  mode: LessonMode;
  language: LanguageCode;
  isInterrupt?: boolean;
  hintLevel?: number;
  activeTitle?: string;
  hasAttachments?: boolean;
}): TutorApiResponse {
  const { prompt, mode, language, isInterrupt, hintLevel = 1, activeTitle, hasAttachments } = params;
  const lang = getLanguage(language);
  const lower = prompt.toLowerCase();

  // If this is a brand-new lesson request matching one of our rich demo lessons
  if (!isInterrupt && !activeTitle) {
    const matched = matchDemoLesson(prompt, mode);
    if (matched) {
      const langPrefix = language !== 'en' ? `${lang.greeting} ` : '';
      return {
        lessonTitle: matched.title,
        subject: matched.subject,
        beats: matched.beats.map((b, i) => ({
          ...b,
          id: makeBeatId(),
          spoken: i === 0 && langPrefix ? langPrefix + b.spoken : b.spoken,
        })),
        suggestedFollowUps: matched.suggestedFollowUps,
        checkQuestion: matched.checkQuestion,
        nextHintLevel: hintLevel,
        isDemo: true,
      };
    }
  }

  // Handle Homework Mode hints smoothly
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
            {
              type: 'graph',
              title: 'Verified Roots on the Curve',
              xMin: -0.5,
              xMax: 4.5,
              yMin: -3,
              yMax: 7,
              xLabel: 'x',
              yLabel: 'y',
              functions: [{ expr: '2*x^2 - 8*x + 6', label: 'f(x) = 2x² − 8x + 6', color: '#059669' }],
              points: [
                { x: 1, y: 0, label: 'Root (1, 0)', color: '#E11D48' },
                { x: 3, y: 0, label: 'Root (3, 0)', color: '#E11D48' },
                { x: 2, y: -2, label: 'Vertex (2, -2)', color: '#2563EB' },
              ],
            },
          ],
        },
      ],
      suggestedFollowUps: ['Try another quadratic problem', 'Explain vertex form instead'],
      nextHintLevel: 4,
      isDemo: true,
    };
  }

  // Mid-sentence interruption / "Why?" / "Simpler"
  if (isInterrupt || /why\?|simpler|confused|lost|explain again|don't get/i.test(lower)) {
    return {
      lessonTitle: activeTitle || 'Clarification',
      subject: 'General',
      beats: [
        {
          id: makeBeatId(),
          spoken: `${lang.raiseHandAck} Think of it with a tiny concrete picture: instead of jumping straight to symbols, plug in a simple number you already trust and watch how both sides stay balanced.`,
          elements: [
            {
              type: 'callout',
              tone: 'insight',
              title: `Quick Pause — Clarifying "${prompt.slice(0, 44)}${prompt.length > 44 ? '…' : ''}"`,
              text: 'In Demo Mode I provide general visual intuition. Add a **Gemini** or **OpenAI** API key in **Settings** for deep custom explanations tailored to every single line on your board!',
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

  // Generic custom topic fallback (clearly invites API key for unlimited live AI)
  const cleanTopic = prompt.trim().slice(0, 56) || 'Your Study Topic';
  return {
    lessonTitle: cleanTopic,
    subject: 'General',
    beats: [
      {
        id: makeBeatId(),
        spoken: `${lang.greeting} I have set up a structured whiteboard framework for ${cleanTopic}. Right now you are previewing Demo Mode—add a Gemini or OpenAI API key in Settings to unlock live AI tutoring, photo solving, and custom graphs for any question on earth!`,
        elements: [
          { type: 'title', text: cleanTopic, accent: 'blue' },
          ...(hasAttachments
            ? [
                {
                  type: 'callout' as const,
                  tone: 'tip' as const,
                  title: 'Study Material Attached!',
                  text: 'Your photo/document is ready in the lesson context. Connect a **Gemini** or **OpenAI** API key in **Settings** to analyze it with full multimodal vision!',
                },
              ]
            : []),
          {
            type: 'diagram',
            diagramType: 'flowchart',
            title: `${mode === 'exam' ? 'Exam Prep' : mode === 'homework' ? 'Guided Problem' : 'Concept'} Blueprint`,
            spec: {
              direction: 'LR',
              nodes: [
                { id: '1', label: '1. Core Idea', sub: 'Visual intuition', color: 'blue' },
                { id: '2', label: '2. Mechanics', sub: 'Equations & steps', color: 'amber' },
                { id: '3', label: '3. Apply & Test', sub: 'Quiz & traps', color: 'emerald' },
              ],
              edges: [
                { from: '1', to: '2' },
                { from: '2', to: '3' },
              ],
            },
          },
          {
            type: 'callout',
            tone: 'definition',
            title: 'Unlock Full Live AI Tutoring',
            text: 'You are currently in **Demo Mode**. Try one of our 7 complete built-in lessons (**Derivatives**, **Quadratic Homework**, **Inclined Plane**, **pH Titration**, **Cellular Respiration**, **Supply & Demand**, **WWI**, **ABG Nursing**), or paste a free Gemini / OpenAI key in **Settings** to teach *anything* live.',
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
