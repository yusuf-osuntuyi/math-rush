import { GradeCurriculum, CurriculumNode, DetourNode } from './types';
import { randInt, pickRandom, buildNumericChoices, uid } from './generators';

const slopeInterceptDetour: DetourNode = {
  id: 'g8-detour-slope',
  misconceptionId: 'swapped-slope-and-intercept',
  title: 'Detour: Slope (m) vs. y-Intercept (b)',
  misconceptionLabel: 'Swapped rate of change (m) with starting value (b) in y = mx + b',
  description: 'm is the rate multiplying x; b is the initial y-value when x = 0.',
  standardCode: '8.F.4',
  generateProblem: () => {
    const m = randInt(3, 8);
    const b = randInt(10, 25);
    return {
      id: uid('prob'),
      standardCode: '8.F.4',
      prompt: `In y = ${m}x + ${b}, which number is the SLOPE m (rate of change)?`,
      expression: `y = ${m}x + ${b} → m = ?`,
      answer: String(m),
      choices: [String(m), String(b), String(m + b), String(b - m)],
      inputMode: 'choice',
      visualModel: 'balance-scale',
      alternateVisuals: ['balance-scale'],
      visualData: { comparisonItems: { leftLabel: `m = ${m}`, leftVal: m, rightLabel: `b = ${b}`, rightVal: b } },
      nextStepPrompt: 'm is always attached to x!',
      hint: `m = ${m} (rate per x), b = ${b} (start at x = 0).`,
      strategies: {
        SPLIT: { label: 'y = mx + b', explanation: 'm multiplies x; b is constant.', transformedExpression: `m = ${m}` },
        MAKE_10: { label: 'Test x = 0', explanation: `At x = 0, y = ${b}.`, transformedExpression: String(m) },
        FRIENDLY_CHUNKS: { label: 'Slope m', explanation: String(m), transformedExpression: String(m) },
      },
    };
  },
};

const pythagoreanDetour: DetourNode = {
  id: 'g8-detour-pythag',
  misconceptionId: 'forgot-square-root-at-end',
  title: 'Detour: Take the Square Root at the End!',
  misconceptionLabel: 'Stopped at c² (or added a + b) instead of taking √(a² + b²)',
  description: 'a² + b² gives the AREA of the square on the hypotenuse (c²). Take √c² to get the side length c!',
  standardCode: '8.G.7',
  generateProblem: () => {
    return {
      id: uid('prob'),
      standardCode: '8.G.7',
      prompt: 'For a 3-4-c right triangle, 3² + 4² = 9 + 16 = 25. Remember: 25 is c²! What is c = √25?',
      expression: `c² = 25 → c = √25 = ?`,
      answer: '5',
      choices: ['5', '25', '7', '12.5'],
      inputMode: 'choice',
      visualModel: 'array-grid',
      alternateVisuals: ['array-grid', 'number-bond'],
      visualData: { rows: 5, cols: 5 },
      nextStepPrompt: 'What side length builds a 25-unit square?',
      hint: '5 × 5 = 25, so c = √25 = 5!',
      strategies: {
        SPLIT: { label: 'Side of Square', explanation: 'Area 25 = 5 × 5.', transformedExpression: '5' },
        MAKE_10: { label: 'Take √', explanation: '√25 = 5.', transformedExpression: '5' },
        FRIENDLY_CHUNKS: { label: '3-4-5 Triple', explanation: '5', transformedExpression: '5' },
      },
    };
  },
};

const g8NsEeNodes: CurriculumNode[] = [
  {
    id: 'g8-ns-1',
    title: 'Estimate Irrational Roots on Number Line',
    shortLabel: '√ Roots Line',
    standardCode: '8.NS.1 / 8.NS.2',
    description: 'Approximate irrational square roots (e.g., √20) between two consecutive integers.',
    tutorTip: 'Bracket √n between the two closest perfect squares (e.g., √16 < √20 < √25 → between 4 and 5)!',
    generateProblem: () => {
      const n = pickRandom([10, 12, 19, 29]);
      const low = Math.floor(Math.sqrt(n));
      const high = low + 1;
      return {
        id: uid('prob'),
        standardCode: '8.NS.2',
        prompt: `Between which two consecutive whole numbers does the irrational number √${n} lie?`,
        expression: `? < √${n} < ?`,
        answer: `${low} and ${high}`,
        choices: [`${low} and ${high}`, `${low - 1} and ${low}`, `${high} and ${high + 1}`, `${n - 1} and ${n + 1}`],
        inputMode: 'choice',
        visualModel: 'number-line',
        alternateVisuals: ['number-line'],
        visualData: { min: low - 1, max: high + 1, start: low, jumps: [0.5] },
        nextStepPrompt: `Check perfect squares: ${low}² = ${low * low} and ${high}² = ${high * high}.`,
        hint: `Since ${low * low} < ${n} < ${high * high}, √${n} is between ${low} and ${high}.`,
        strategies: {
          SPLIT: { label: 'Bracket Squares', explanation: `√${low * low} < √${n} < √${high * high}.`, transformedExpression: `${low} and ${high}` },
          MAKE_10: { label: 'Test Endpoints', explanation: `${low}²=${low * low}, ${high}²=${high * high}.`, transformedExpression: `${low} and ${high}` },
          FRIENDLY_CHUNKS: { label: 'Estimate', explanation: `${low} and ${high}`, transformedExpression: `${low} and ${high}` },
        },
        diagnoseMisconception: () => 'forgot-square-root-at-end',
      };
    },
    detours: [pythagoreanDetour],
  },
  {
    id: 'g8-ee-1',
    title: 'Integer Exponent Laws',
    shortLabel: 'Exp Laws',
    standardCode: '8.EE.1',
    description: 'Apply integer exponent properties (a^m × a^n = a^(m+n) and a^-n = 1/a^n).',
    tutorTip: 'Multiplying same bases → ADD exponents; dividing same bases → SUBTRACT exponents!',
    generateProblem: () => {
      const base = pickRandom([2, 3, 5]);
      const m = randInt(2, 4);
      const n = randInt(2, 5);
      const sum = m + n;
      return {
        id: uid('prob'),
        standardCode: '8.EE.1',
        prompt: `Simplify ${base}^${m} × ${base}^${n} as a single power of ${base}:`,
        expression: `${base}^${m} × ${base}^${n} = ${base}^?`,
        answer: String(sum),
        choices: buildNumericChoices(sum, [m * n, Math.abs(m - n), sum + 1], 1),
        inputMode: 'number',
        visualModel: 'number-bond',
        alternateVisuals: ['number-bond'],
        visualData: { whole: sum, partA: m, partB: n },
        nextStepPrompt: `Add the exponents: ${m} + ${n}.`,
        hint: `${base}^${m} × ${base}^${n} = ${base}^${sum}.`,
        strategies: {
          SPLIT: { label: 'Count Factors', explanation: `${m} + ${n} factors of ${base}.`, transformedExpression: `${base}^${sum}` },
          MAKE_10: { label: 'Product Rule', explanation: 'Same base → add exponents.', transformedExpression: String(sum) },
          FRIENDLY_CHUNKS: { label: 'Sum', explanation: String(sum), transformedExpression: String(sum) },
        },
        diagnoseMisconception: () => 'swapped-slope-and-intercept',
      };
    },
    detours: [slopeInterceptDetour],
  },
  {
    id: 'g8-ee-2',
    title: 'Scientific Notation Operations',
    shortLabel: 'Sci Notation',
    standardCode: '8.EE.3 / 8.EE.4',
    description: 'Multiply and compare numbers expressed in scientific notation (a × 10^n).',
    tutorTip: 'Multiply the front numbers together, and ADD the powers of 10!',
    generateProblem: () => {
      const a = randInt(2, 3);
      const b = randInt(2, 3);
      const e1 = randInt(3, 5);
      const e2 = randInt(2, 4);
      const prod = a * b;
      const expSum = e1 + e2;
      const ans = `${prod} × 10^${expSum}`;
      return {
        id: uid('prob'),
        standardCode: '8.EE.4',
        prompt: `Multiply (${a} × 10^${e1}) × (${b} × 10^${e2}):`,
        expression: `(${a} × 10^${e1}) × (${b} × 10^${e2}) = ?`,
        answer: ans,
        choices: [ans, `${prod} × 10^${e1 * e2}`, `${a + b} × 10^${expSum}`, `${prod} × 10^${e1 - e2}`],
        inputMode: 'choice',
        visualModel: 'number-bond',
        alternateVisuals: ['number-bond'],
        visualData: { whole: expSum, partA: e1, partB: e2 },
        nextStepPrompt: `Front: ${a} × ${b} = ${prod}. Powers: 10^${e1} × 10^${e2} = 10^(${e1}+${e2}).`,
        hint: `${prod} × 10^${expSum}.`,
        strategies: {
          SPLIT: { label: 'Group Front & 10s', explanation: `(${a}×${b}) × (10^${e1}×10^${e2}).`, transformedExpression: ans },
          MAKE_10: { label: 'Add Exponents', explanation: `${e1} + ${e2} = ${expSum}.`, transformedExpression: ans },
          FRIENDLY_CHUNKS: { label: 'Sci Form', explanation: ans, transformedExpression: ans },
        },
        diagnoseMisconception: () => 'swapped-slope-and-intercept',
      };
    },
    detours: [],
  },
  {
    id: 'g8-ee-3',
    title: 'Slope via Similar Triangles (Rise/Run)',
    shortLabel: 'Slope Triangles',
    standardCode: '8.EE.5 / 8.EE.6',
    description: 'Use similar right triangles on a coordinate plane to find slope m = rise / run.',
    tutorTip: 'Slope m = vertical Rise ÷ horizontal Run — it is identical for ANY two points on the line!',
    generateProblem: () => {
      const x1 = 1;
      const run = randInt(2, 3);
      const m = randInt(2, 3);
      const y1 = 1;
      const x2 = x1 + run;
      const y2 = y1 + m * run;
      return {
        id: uid('prob'),
        standardCode: '8.EE.6',
        prompt: `Use the right-triangle grid to find the slope m = Rise / Run from (${x1}, ${y1}) to (${x2}, ${y2}):`,
        expression: `m = (${y2} - ${y1}) / (${x2} - ${x1}) = ?`,
        answer: String(m),
        choices: buildNumericChoices(m, [y2 - y1, run, m + 1], 1),
        inputMode: 'number',
        visualModel: 'coordinate-plane',
        alternateVisuals: ['coordinate-plane'],
        visualData: { points: [{ x: x1, y: y1, label: `(${x1},${y1})` }, { x: x2, y: y2, label: `(${x2},${y2})` }], showRightTriangle: true },
        nextStepPrompt: `Rise = ${y2 - y1}, Run = ${run}. Compute Rise ÷ Run!`,
        hint: `${y2 - y1} ÷ ${run} = ${m}.`,
        strategies: {
          SPLIT: { label: 'Rise & Run', explanation: `Rise=${y2 - y1}, Run=${run}.`, transformedExpression: `${y2 - y1} ÷ ${run}` },
          MAKE_10: { label: 'Unit Step', explanation: `Up ${m} for every 1 right.`, transformedExpression: String(m) },
          FRIENDLY_CHUNKS: { label: 'Slope m', explanation: String(m), transformedExpression: String(m) },
        },
        diagnoseMisconception: () => 'swapped-slope-and-intercept',
      };
    },
    detours: [slopeInterceptDetour],
  },
  {
    id: 'g8-ee-4',
    title: '1, 0, or Infinitely Many Solutions',
    shortLabel: 'Solution Types',
    standardCode: '8.EE.7a',
    description: 'Determine whether a linear equation has 1 solution, no solution (a = b), or infinitely many (a = a).',
    tutorTip: 'If x cancels out: 3 = 3 means INFINITELY MANY; 3 = 7 means NO SOLUTION!',
    generateProblem: () => {
      const type = pickRandom(['NONE', 'INFINITE', 'ONE'] as const);
      const expr =
        type === 'NONE'
          ? '2x + 3 = 2x + 7'
          : type === 'INFINITE'
          ? '3x + 5 = 3x + 5'
          : '4x + 1 = 2x + 9';
      const ans =
        type === 'NONE'
          ? 'No solution'
          : type === 'INFINITE'
          ? 'Infinitely many solutions'
          : 'One unique solution';
      return {
        id: uid('prob'),
        standardCode: '8.EE.7a',
        prompt: `How many solutions does the equation ${expr} have?`,
        expression: expr,
        answer: ans,
        choices: ['One unique solution', 'No solution', 'Infinitely many solutions'],
        inputMode: 'choice',
        visualModel: 'balance-scale',
        alternateVisuals: ['balance-scale'],
        visualData: { comparisonItems: { leftLabel: expr.split('=')[0].trim(), leftVal: type === 'NONE' ? 5 : 10, rightLabel: expr.split('=')[1].trim(), rightVal: type === 'NONE' ? 9 : 10 } },
        nextStepPrompt: 'Compare the x-coefficients and constants on both sides!',
        hint:
          type === 'NONE'
            ? '2x cancels → 3 = 7 (impossible!) → No solution.'
            : type === 'INFINITE'
            ? 'Both sides are identical (5 = 5) → Infinitely many!'
            : 'Different x-coefficients (4x vs 2x) → One unique solution.',
        strategies: {
          SPLIT: { label: 'Compare Slopes', explanation: 'Same x-term? Check constants.', transformedExpression: ans },
          MAKE_10: { label: 'Cancel x', explanation: 'See if statement is true or false.', transformedExpression: ans },
          FRIENDLY_CHUNKS: { label: 'Classify', explanation: ans, transformedExpression: ans },
        },
        diagnoseMisconception: () => 'swapped-slope-and-intercept',
      };
    },
    detours: [],
  },
  {
    id: 'g8-ee-5',
    title: 'Systems of Linear Equations',
    shortLabel: 'Systems (x, y)',
    standardCode: '8.EE.8',
    description: 'Solve systems of two linear equations algebraically by substitution or elimination.',
    tutorTip: 'Substitute the expression for y into the second equation to solve for x!',
    generateProblem: () => {
      const k = pickRandom([2, 3]);
      const x = randInt(2, 5);
      const total = (k + 1) * x;
      return {
        id: uid('prob'),
        standardCode: '8.EE.8b',
        prompt: `Solve the system: y = ${k}x and x + y = ${total}. Find x:`,
        expression: `x + (${k}x) = ${total} → x = ?`,
        answer: String(x),
        choices: buildNumericChoices(x, [total / k, x + 1, x * k], 1),
        inputMode: 'number',
        visualModel: 'tape-diagram',
        alternateVisuals: ['tape-diagram', 'balance-scale'],
        visualData: { tapeA: { label: 'x', parts: 1, partValue: 'x' }, tapeB: { label: `y (${k}x)`, parts: k, partValue: 'x' } },
        nextStepPrompt: `${k + 1} equal parts of x sum to ${total}.`,
        hint: `${k + 1}x = ${total} → x = ${x}.`,
        strategies: {
          SPLIT: { label: 'Substitute y', explanation: `x + ${k}x = ${k + 1}x.`, transformedExpression: `${k + 1}x = ${total}` },
          MAKE_10: { label: `Divide by ${k + 1}`, explanation: `${total} ÷ ${k + 1} = ${x}.`, transformedExpression: String(x) },
          FRIENDLY_CHUNKS: { label: 'Tape Total', explanation: String(x), transformedExpression: String(x) },
        },
        diagnoseMisconception: () => 'swapped-slope-and-intercept',
      };
    },
    detours: [slopeInterceptDetour],
  },
];

const g8FNodes: CurriculumNode[] = [
  {
    id: 'g8-f-1',
    title: 'Function Rule: 1 Output Per Input',
    shortLabel: 'Is It a Function?',
    standardCode: '8.F.1',
    description: 'Understand a function as a rule assigning each input x to EXACTLY one output y.',
    tutorTip: 'If the same x-input gives TWO different y-outputs, it is NOT a function!',
    generateProblem: () => {
      const isFunc = randInt(0, 1) === 1;
      const pairs = isFunc ? '(1, 4), (2, 7), (3, 7)' : '(1, 4), (1, 9), (2, 7)';
      return {
        id: uid('prob'),
        standardCode: '8.F.1',
        prompt: `Does the set of ordered pairs ${pairs} represent a FUNCTION?`,
        expression: pairs,
        answer: isFunc ? 'YES (Function)' : 'NO (Not a Function)',
        choices: ['YES (Function)', 'NO (Not a Function)'],
        inputMode: 'choice',
        visualModel: 'coordinate-plane',
        alternateVisuals: ['coordinate-plane'],
        visualData: { points: isFunc ? [{ x: 1, y: 4 }, { x: 2, y: 7 }, { x: 3, y: 7 }] : [{ x: 1, y: 4 }, { x: 1, y: 8 }, { x: 2, y: 7 }] },
        nextStepPrompt: 'Check if any x-value repeats with a DIFFERENT y-value!',
        hint: isFunc ? 'Every x (1, 2, 3) has exactly one output → YES.' : 'x = 1 maps to both 4 and 9 → NO!',
        strategies: {
          SPLIT: { label: 'Check Inputs x', explanation: '1 input → 1 output.', transformedExpression: isFunc ? 'YES' : 'NO' },
          MAKE_10: { label: 'Vertical Line Test', explanation: 'Two points stacked vertically = NOT a function.', transformedExpression: isFunc ? 'YES' : 'NO' },
          FRIENDLY_CHUNKS: { label: 'Rule Check', explanation: isFunc ? 'Function' : 'Not Function', transformedExpression: isFunc ? 'YES' : 'NO' },
        },
        diagnoseMisconception: () => 'swapped-slope-and-intercept',
      };
    },
    detours: [],
  },
  {
    id: 'g8-f-2',
    title: 'Linear vs. Nonlinear Functions',
    shortLabel: 'Linear vs Non',
    standardCode: '8.F.3',
    description: 'Distinguish linear functions (y = mx + b) from nonlinear functions (y = x², y = 1/x).',
    tutorTip: 'Linear functions have x to the 1st power only—no x², x³, or √x!',
    generateProblem: () => {
      return {
        id: uid('prob'),
        standardCode: '8.F.3',
        prompt: 'Which equation defines a LINEAR function (straight line, constant rate of change)?',
        expression: 'Pick the Linear Function',
        answer: 'y = 3x - 5',
        choices: ['y = 3x - 5', 'y = x² + 1', 'y = 4 / x', 'y = x³'],
        inputMode: 'choice',
        visualModel: 'coordinate-plane',
        alternateVisuals: ['coordinate-plane'],
        visualData: { points: [{ x: 0, y: -5, label: '(0,-5)' }, { x: 2, y: 1, label: '(2,1)' }], showRightTriangle: true },
        nextStepPrompt: 'Look for y = mx + b (no exponents on x, no x in denominator).',
        hint: 'y = 3x - 5 has constant slope 3 → Linear!',
        strategies: {
          SPLIT: { label: 'y = mx + b', explanation: 'Power of x must be 1.', transformedExpression: 'y = 3x - 5' },
          MAKE_10: { label: 'Constant Rate', explanation: 'Equal steps in x give equal steps in y.', transformedExpression: 'y = 3x - 5' },
          FRIENDLY_CHUNKS: { label: 'Linear', explanation: 'y = 3x - 5', transformedExpression: 'y = 3x - 5' },
        },
        diagnoseMisconception: () => 'swapped-slope-and-intercept',
      };
    },
    detours: [],
  },
  {
    id: 'g8-f-3',
    title: 'Derive & Evaluate y = mx + b',
    shortLabel: 'y = mx + b',
    standardCode: '8.F.4',
    description: 'Model linear relationships with y = mx + b from initial value and rate of change.',
    tutorTip: 'Start at b (when x = 0), then add m for each step of x!',
    generateProblem: () => {
      const m = randInt(4, 9);
      const b = randInt(10, 20);
      const x = randInt(3, 6);
      const y = m * x + b;
      return {
        id: uid('prob'),
        standardCode: '8.F.4',
        prompt: `A service charges \$${b} base fee + \$${m}/hr (y = ${m}x + ${b}). Cost for ${x} hours?`,
        expression: `y = ${m}(${x}) + ${b} = ?`,
        answer: String(y),
        choices: buildNumericChoices(y, [b * x + m, m * x, y + m], 10),
        inputMode: 'number',
        visualModel: 'number-line',
        alternateVisuals: ['number-line'],
        visualData: { min: 0, max: y + 5, start: b, jumps: Array(x).fill(m) },
        nextStepPrompt: `${m} × ${x} = ${m * x}, then add ${b}!`,
        hint: `${m * x} + ${b} = \$${y}.`,
        strategies: {
          SPLIT: { label: 'Rate + Start', explanation: `(${m}×${x}) + ${b}.`, transformedExpression: `${m * x} + ${b}` },
          MAKE_10: { label: 'Multiply First', explanation: `${m * x} + ${b} = ${y}.`, transformedExpression: String(y) },
          FRIENDLY_CHUNKS: { label: 'Evaluate', explanation: String(y), transformedExpression: String(y) },
        },
        diagnoseMisconception: () => 'swapped-slope-and-intercept',
      };
    },
    detours: [slopeInterceptDetour],
  },
  {
    id: 'g8-f-4',
    title: 'Compare Two Functions (Table vs Eq)',
    shortLabel: 'Compare Funcs',
    standardCode: '8.F.2',
    description: 'Compare properties (rate of change / initial value) of two functions represented in different ways.',
    tutorTip: 'Find the slope m of both functions to compare which grows faster!',
    generateProblem: () => {
      const m1 = 4;
      const m2 = 6;
      return {
        id: uid('prob'),
        standardCode: '8.F.2',
        prompt: `Function A: y = ${m1}x + 10. Function B increases by ${m2} every time x increases by 1. Which has the GREATER rate of change?`,
        expression: `Rate A (${m1}) vs Rate B (${m2})`,
        answer: 'Function B',
        choices: ['Function B', 'Function A', 'Equal rates'],
        inputMode: 'choice',
        visualModel: 'balance-scale',
        alternateVisuals: ['balance-scale'],
        visualData: { comparisonItems: { leftLabel: `Rate A=${m1}`, leftVal: m1, rightLabel: `Rate B=${m2}`, rightVal: m2 } },
        nextStepPrompt: 'Compare slope m of Function A vs Function B (ignore the +10 start!).',
        hint: `Function B grows at ${m2} per x > Function A (${m1} per x).`,
        strategies: {
          SPLIT: { label: 'Compare Slopes', explanation: `${m2} > ${m1}.`, transformedExpression: 'Function B' },
          MAKE_10: { label: 'Ignore b', explanation: 'Rate of change = m only.', transformedExpression: 'Function B' },
          FRIENDLY_CHUNKS: { label: 'Faster Growth', explanation: 'Function B', transformedExpression: 'Function B' },
        },
        diagnoseMisconception: () => 'swapped-slope-and-intercept',
      };
    },
    detours: [slopeInterceptDetour],
  },
  {
    id: 'g8-f-5',
    title: 'Find Initial Value b from Point & Slope',
    shortLabel: 'Find b',
    standardCode: '8.F.4',
    description: 'Determine the y-intercept b given a point (x, y) and the slope m.',
    tutorTip: 'Plug (x, y) and m into y = mx + b, then solve for b!',
    generateProblem: () => {
      const m = randInt(2, 4);
      const x = randInt(2, 4);
      const b = randInt(3, 9);
      const y = m * x + b;
      return {
        id: uid('prob'),
        standardCode: '8.F.4',
        prompt: `A line with slope m = ${m} passes through (${x}, ${y}). Find the y-intercept b:`,
        expression: `${y} = ${m}(${x}) + b → b = ?`,
        answer: String(b),
        choices: buildNumericChoices(b, [y + m * x, m, x], 1),
        inputMode: 'number',
        visualModel: 'balance-scale',
        alternateVisuals: ['balance-scale'],
        visualData: { comparisonItems: { leftLabel: `${m * x} + b`, leftVal: y, rightLabel: String(y), rightVal: y } },
        nextStepPrompt: `${m} × ${x} = ${m * x}. Subtract ${m * x} from ${y}!`,
        hint: `b = ${y} - ${m * x} = ${b}.`,
        strategies: {
          SPLIT: { label: 'Substitute', explanation: `${y} = ${m * x} + b.`, transformedExpression: `${y} - ${m * x}` },
          MAKE_10: { label: 'Walk Back to x=0', explanation: `Step back ${x} × ${m}.`, transformedExpression: String(b) },
          FRIENDLY_CHUNKS: { label: 'y-Intercept b', explanation: String(b), transformedExpression: String(b) },
        },
        diagnoseMisconception: () => 'swapped-slope-and-intercept',
      };
    },
    detours: [slopeInterceptDetour],
  },
  {
    id: 'g8-f-6',
    title: 'Qualitative Function Graphs',
    shortLabel: 'Graph Stories',
    standardCode: '8.F.5',
    description: 'Describe qualitatively where a function is increasing, decreasing, or constant.',
    tutorTip: 'A horizontal flat segment (slope = 0) means the quantity stays CONSTANT (stopped)!',
    generateProblem: () => {
      return {
        id: uid('prob'),
        standardCode: '8.F.5',
        prompt: 'On a Distance-vs-Time graph, what does a completely FLAT (horizontal) segment mean?',
        expression: 'Flat Horizontal Segment → ?',
        answer: 'Stopped (distance is constant)',
        choices: ['Stopped (distance is constant)', 'Moving at top speed', 'Moving backwards', 'Accelerating'],
        inputMode: 'choice',
        visualModel: 'coordinate-plane',
        alternateVisuals: ['coordinate-plane'],
        visualData: { points: [{ x: 1, y: 4, label: 'Start' }, { x: 5, y: 4, label: 'Flat' }], showRightTriangle: true },
        nextStepPrompt: 'Time increases from 1 to 5, while distance stays at 4!',
        hint: 'Distance does not change as time passes → Stopped (slope = 0).',
        strategies: {
          SPLIT: { label: 'Rise = 0', explanation: 'Δy = 0 → no distance change.', transformedExpression: 'Constant' },
          MAKE_10: { label: 'Slope = 0', explanation: 'Zero speed = stopped.', transformedExpression: 'Stopped' },
          FRIENDLY_CHUNKS: { label: 'Read Axes', explanation: 'Distance stays flat.', transformedExpression: 'Stopped' },
        },
        diagnoseMisconception: () => 'swapped-slope-and-intercept',
      };
    },
    detours: [],
  },
];

const g8GNodes: CurriculumNode[] = [
  {
    id: 'g8-g-1',
    title: 'Rigid Transformations & Dilations',
    shortLabel: 'Transforms',
    standardCode: '8.G.1 / 8.G.3',
    description: 'Apply translations, reflections, rotations, and dilations (scale factor k) on the coordinate plane.',
    tutorTip: 'Dilation multiplies BOTH (x, y) by k; translation adds!',
    generateProblem: () => {
      const k = randInt(2, 3);
      const x = randInt(1, 2);
      const y = randInt(2, 2);
      return {
        id: uid('prob'),
        standardCode: '8.G.3',
        prompt: `Dilate (${x}, ${y}) from the origin by scale factor k = ${k}:`,
        expression: `${k} × (${x}, ${y}) = ?`,
        answer: `(${k * x}, ${k * y})`,
        choices: [`(${k * x}, ${k * y})`, `(${x + k}, ${y + k})`, `(${k * x}, ${y})`, `(${x}, ${k * y})`],
        inputMode: 'choice',
        visualModel: 'coordinate-plane',
        alternateVisuals: ['coordinate-plane'],
        visualData: { points: [{ x, y, label: `(${x},${y})` }, { x: k * x, y: k * y, label: `(${k * x},${k * y})` }] },
        nextStepPrompt: `Multiply both coordinates by ${k}.`,
        hint: `(${k * x}, ${k * y}).`,
        strategies: {
          SPLIT: { label: `Scale ×${k}`, explanation: `(${k}×${x}, ${k}×${y}).`, transformedExpression: `(${k * x}, ${k * y})` },
          MAKE_10: { label: 'Multiply Both', explanation: 'Dilation scales x and y.', transformedExpression: `(${k * x}, ${k * y})` },
          FRIENDLY_CHUNKS: { label: 'Image', explanation: `(${k * x}, ${k * y})`, transformedExpression: `(${k * x}, ${k * y})` },
        },
        diagnoseMisconception: () => 'forgot-square-root-at-end',
      };
    },
    detours: [],
  },
  {
    id: 'g8-g-2',
    title: 'Triangle Angle Sum & Transversals',
    shortLabel: 'Angle Sum 180°',
    standardCode: '8.G.5',
    description: 'Use triangle angle-sum (180°) and parallel lines cut by a transversal to find missing angles.',
    tutorTip: 'All 3 interior angles of any triangle ALWAYS sum to 180°!',
    generateProblem: () => {
      const a = randInt(35, 65);
      const b = randInt(40, 75);
      const c = 180 - a - b;
      return {
        id: uid('prob'),
        standardCode: '8.G.5',
        prompt: `A triangle has angles ${a}° and ${b}°. Find the 3rd angle:`,
        expression: `${a}° + ${b}° + ?° = 180°`,
        answer: String(c),
        choices: buildNumericChoices(c, [a + b, 90 - a, c + 10], 5),
        inputMode: 'number',
        visualModel: 'number-bond',
        alternateVisuals: ['number-bond'],
        visualData: { whole: 180, partA: a + b, partB: c },
        nextStepPrompt: `${a} + ${b} = ${a + b}. Subtract from 180!`,
        hint: `180 - ${a + b} = ${c}°.`,
        strategies: {
          SPLIT: { label: 'Sum Known', explanation: `${a} + ${b} = ${a + b}.`, transformedExpression: `180 - ${a + b}` },
          MAKE_10: { label: 'Bridge 180', explanation: `${a + b} + ${c} = 180.`, transformedExpression: String(c) },
          FRIENDLY_CHUNKS: { label: '3rd Angle', explanation: `${c}°`, transformedExpression: String(c) },
        },
        diagnoseMisconception: () => 'forgot-square-root-at-end',
      };
    },
    detours: [],
  },
  {
    id: 'g8-g-3',
    title: 'Pythagorean Theorem (Hypotenuse c)',
    shortLabel: 'a² + b² = c²',
    standardCode: '8.G.7',
    description: 'Use a² + b² = c² to find the hypotenuse of a right triangle.',
    tutorTip: 'Remember to take √ at the very end!',
    generateProblem: () => {
      const triples = [
        { a: 3, b: 4, c: 5 },
        { a: 6, b: 8, c: 10 },
        { a: 5, b: 12, c: 13 },
      ];
      const t = pickRandom(triples);
      return {
        id: uid('prob'),
        standardCode: '8.G.7',
        prompt: `Right triangle legs a = ${t.a}, b = ${t.b}. Find hypotenuse c:`,
        expression: `${t.a}² + ${t.b}² = c² → c = ?`,
        answer: String(t.c),
        choices: buildNumericChoices(t.c, [t.a + t.b, t.c * t.c, t.c + 1], 3),
        inputMode: 'number',
        visualModel: 'number-bond',
        alternateVisuals: ['number-bond'],
        visualData: { whole: t.c * t.c, partA: t.a * t.a, partB: t.b * t.b },
        nextStepPrompt: `${t.a * t.a} + ${t.b * t.b} = ${t.c * t.c}. Take √${t.c * t.c}!`,
        hint: `c = √${t.c * t.c} = ${t.c}.`,
        strategies: {
          SPLIT: { label: 'Square Legs', explanation: `${t.a * t.a} + ${t.b * t.b} = ${t.c * t.c}.`, transformedExpression: `√${t.c * t.c}` },
          MAKE_10: { label: 'Take √', explanation: `√${t.c * t.c} = ${t.c}.`, transformedExpression: String(t.c) },
          FRIENDLY_CHUNKS: { label: 'Triple', explanation: `${t.a}-${t.b}-${t.c}`, transformedExpression: String(t.c) },
        },
        diagnoseMisconception: () => 'forgot-square-root-at-end',
      };
    },
    detours: [pythagoreanDetour],
  },
  {
    id: 'g8-g-4',
    title: 'Pythagorean Theorem (Missing Leg)',
    shortLabel: 'Find Leg b',
    standardCode: '8.G.7',
    description: 'Solve for an unknown leg using b² = c² - a².',
    tutorTip: 'When the hypotenuse c is given, SUBTRACT a² from c²!',
    generateProblem: () => {
      const triples = [
        { a: 3, b: 4, c: 5 },
        { a: 6, b: 8, c: 10 },
        { a: 5, b: 12, c: 13 },
      ];
      const t = pickRandom(triples);
      return {
        id: uid('prob'),
        standardCode: '8.G.7',
        prompt: `Hypotenuse c = ${t.c}, leg a = ${t.a}. Find missing leg b:`,
        expression: `${t.a}² + b² = ${t.c}² → b = ?`,
        answer: String(t.b),
        choices: buildNumericChoices(t.b, [t.c - t.a, t.b * t.b, t.c + t.a], 2),
        inputMode: 'number',
        visualModel: 'number-bond',
        alternateVisuals: ['number-bond'],
        visualData: { whole: t.c * t.c, partA: t.a * t.a, partB: t.b * t.b },
        nextStepPrompt: `${t.c * t.c} - ${t.a * t.a} = ${t.b * t.b}. Take √${t.b * t.b}!`,
        hint: `b = √${t.b * t.b} = ${t.b}.`,
        strategies: {
          SPLIT: { label: 'c² - a²', explanation: `${t.c * t.c} - ${t.a * t.a} = ${t.b * t.b}.`, transformedExpression: `√${t.b * t.b}` },
          MAKE_10: { label: 'Take √', explanation: `b = ${t.b}.`, transformedExpression: String(t.b) },
          FRIENDLY_CHUNKS: { label: 'Triple', explanation: `${t.a}-${t.b}-${t.c}`, transformedExpression: String(t.b) },
        },
        diagnoseMisconception: () => 'forgot-square-root-at-end',
      };
    },
    detours: [pythagoreanDetour],
  },
  {
    id: 'g8-g-5',
    title: 'Coordinate Distance (Pythagorean)',
    shortLabel: 'Coord Dist',
    standardCode: '8.G.8',
    description: 'Find the distance between two points on a coordinate plane using a right-triangle grid.',
    tutorTip: 'Count horizontal Δx and vertical Δy on the grid, then use √(Δx² + Δy²)!',
    generateProblem: () => {
      return {
        id: uid('prob'),
        standardCode: '8.G.8',
        prompt: 'Find the straight-line distance between (1, 1) and (4, 5) on the right-triangle grid:',
        expression: `d = √(3² + 4²) = ?`,
        answer: '5',
        choices: ['5', '7', '25', '12'],
        inputMode: 'choice',
        visualModel: 'coordinate-plane',
        alternateVisuals: ['coordinate-plane'],
        visualData: { points: [{ x: 1, y: 1, label: '(1,1)' }, { x: 4, y: 5, label: '(4,5)' }], showRightTriangle: true },
        nextStepPrompt: 'Horizontal Δx = 3, Vertical Δy = 4. Compute √(9 + 16)!',
        hint: '√25 = 5.',
        strategies: {
          SPLIT: { label: 'Δx & Δy', explanation: '3² + 4² = 25.', transformedExpression: '√25' },
          MAKE_10: { label: 'Take √', explanation: '√25 = 5.', transformedExpression: '5' },
          FRIENDLY_CHUNKS: { label: '3-4-5', explanation: '5', transformedExpression: '5' },
        },
        diagnoseMisconception: () => 'forgot-square-root-at-end',
      };
    },
    detours: [pythagoreanDetour],
  },
  {
    id: 'g8-g-6',
    title: 'Volume of Cylinders, Cones & Spheres',
    shortLabel: '3D Volumes',
    standardCode: '8.G.9',
    description: 'Relate cylinder, cone (1/3 cylinder), and sphere (4/3 πr³) volumes.',
    tutorTip: 'A cone is 1/3 of a cylinder with the same radius and height!',
    generateProblem: () => {
      const cylVol = randInt(4, 12) * 3;
      const coneVol = cylVol / 3;
      return {
        id: uid('prob'),
        standardCode: '8.G.9',
        prompt: `A cylinder has volume ${cylVol}π cu cm. Volume of a CONE with the same radius and height?`,
        expression: `1/3 of ${cylVol}π = ?π`,
        answer: `${coneVol}π`,
        choices: [`${coneVol}π`, `${cylVol * 3}π`, `${cylVol / 2}π`, `${cylVol}π`],
        inputMode: 'choice',
        visualModel: 'fraction-bar',
        alternateVisuals: ['fraction-bar'],
        visualData: { numerator: 1, denominator: 3, shape: 'rectangle' },
        nextStepPrompt: `${cylVol} ÷ 3 = ?`,
        hint: `${coneVol}π cu cm.`,
        strategies: {
          SPLIT: { label: '1/3 Ratio', explanation: `${cylVol} ÷ 3 = ${coneVol}.`, transformedExpression: `${coneVol}π` },
          MAKE_10: { label: '3 Cones = 1 Cyl', explanation: `3 × ${coneVol}π = ${cylVol}π.`, transformedExpression: `${coneVol}π` },
          FRIENDLY_CHUNKS: { label: 'Cone Vol', explanation: `${coneVol}π`, transformedExpression: `${coneVol}π` },
        },
        diagnoseMisconception: () => 'forgot-square-root-at-end',
      };
    },
    detours: [],
  },
];

const g8SpNodes: CurriculumNode[] = [
  {
    id: 'g8-sp-1',
    title: 'Scatter Plots: Positive vs. Negative Association',
    shortLabel: 'Associations',
    standardCode: '8.SP.1',
    description: 'Interpret scatter plots for clustering, outliers, positive/negative, and linear/nonlinear association.',
    tutorTip: 'Going UP left-to-right = positive; going DOWN = negative!',
    generateProblem: () => {
      const isPos = randInt(0, 1) === 1;
      return {
        id: uid('prob'),
        standardCode: '8.SP.1',
        prompt: `On the scatter plot, as x increases, y ${isPos ? 'INCREASES' : 'DECREASES'}. What type of association is this?`,
        expression: `x ↑, y ${isPos ? '↑' : '↓'} → ?`,
        answer: isPos ? 'Positive linear association' : 'Negative linear association',
        choices: ['Positive linear association', 'Negative linear association', 'No association'],
        inputMode: 'choice',
        visualModel: 'coordinate-plane',
        alternateVisuals: ['coordinate-plane'],
        visualData: {
          points: isPos
            ? [{ x: 1, y: 1 }, { x: 2, y: 3 }, { x: 4, y: 4 }, { x: 6, y: 7 }]
            : [{ x: 1, y: 7 }, { x: 2, y: 5 }, { x: 4, y: 3 }, { x: 6, y: 1 }],
        },
        nextStepPrompt: 'Look at the trend of the dots from left to right.',
        hint: isPos ? 'Slopes upward → Positive association.' : 'Slopes downward → Negative association.',
        strategies: {
          SPLIT: { label: 'Left to Right', explanation: isPos ? 'Rises left to right.' : 'Falls left to right.', transformedExpression: isPos ? 'Positive' : 'Negative' },
          MAKE_10: { label: 'Slope Sign', explanation: isPos ? 'm > 0' : 'm < 0', transformedExpression: isPos ? 'Positive' : 'Negative' },
          FRIENDLY_CHUNKS: { label: 'Trend', explanation: isPos ? 'Positive' : 'Negative', transformedExpression: isPos ? 'Positive' : 'Negative' },
        },
        diagnoseMisconception: () => 'swapped-slope-and-intercept',
      };
    },
    detours: [slopeInterceptDetour],
  },
  {
    id: 'g8-sp-2',
    title: 'Line of Best Fit Predictions',
    shortLabel: 'Best Fit Line',
    standardCode: '8.SP.2 / 8.SP.3',
    description: 'Use the equation of a linear model (y = mx + b) to solve problems in bivariate data.',
    tutorTip: 'Plug the given x-value into the line-of-best-fit equation to predict y!',
    generateProblem: () => {
      const m = randInt(2, 4);
      const b = randInt(50, 65);
      const x = randInt(3, 6);
      const y = m * x + b;
      return {
        id: uid('prob'),
        standardCode: '8.SP.3',
        prompt: `A line of best fit for study hours x vs. test score y is y = ${m}x + ${b}. Predict the score for ${x} hours:`,
        expression: `y = ${m}(${x}) + ${b} = ?`,
        answer: String(y),
        choices: buildNumericChoices(y, [b, m * x, y + 5], 40),
        inputMode: 'number',
        visualModel: 'number-line',
        alternateVisuals: ['number-line'],
        visualData: { min: b - 5, max: y + 5, start: b, jumps: Array(x).fill(m) },
        nextStepPrompt: `${m} × ${x} = ${m * x}, plus ${b}!`,
        hint: `${m * x} + ${b} = ${y}.`,
        strategies: {
          SPLIT: { label: 'Plug In x', explanation: `${m}(${x}) + ${b}.`, transformedExpression: `${m * x} + ${b}` },
          MAKE_10: { label: 'Multiply First', explanation: `${m * x} + ${b} = ${y}.`, transformedExpression: String(y) },
          FRIENDLY_CHUNKS: { label: 'Prediction', explanation: String(y), transformedExpression: String(y) },
        },
        diagnoseMisconception: () => 'swapped-slope-and-intercept',
      };
    },
    detours: [slopeInterceptDetour],
  },
  {
    id: 'g8-sp-3',
    title: 'Interpret Slope in Scatter Plots',
    shortLabel: 'Slope Context',
    standardCode: '8.SP.3',
    description: 'Interpret the slope and y-intercept of a linear model in the context of bivariate data.',
    tutorTip: 'Slope m = how much y changes for EVERY +1 increase in x!',
    generateProblem: () => {
      const m = randInt(3, 7);
      const b = 12;
      return {
        id: uid('prob'),
        standardCode: '8.SP.3',
        prompt: `In y = ${m}x + ${b} (x = age in years, y = height in inches), what does ${m} represent?`,
        expression: `Slope m = ${m} means ?`,
        answer: `Grows ${m} inches per year`,
        choices: [`Grows ${m} inches per year`, `Starting height of ${m} inches`, `Grows ${b} inches per year`, `Total height of ${m + b}`],
        inputMode: 'choice',
        visualModel: 'balance-scale',
        alternateVisuals: ['balance-scale'],
        visualData: { comparisonItems: { leftLabel: `Slope m=${m}`, leftVal: m, rightLabel: `Start b=${b}`, rightVal: b } },
        nextStepPrompt: 'm is the rate per 1 unit of x (1 year).',
        hint: `Slope ${m} = ${m} inches per year; ${b} = starting height.`,
        strategies: {
          SPLIT: { label: 'Rate per 1 x', explanation: 'Slope = change per 1 year.', transformedExpression: `${m} in/yr` },
          MAKE_10: { label: 'Start vs Rate', explanation: `${b} is start; ${m} is rate.`, transformedExpression: `Grows ${m} inches per year` },
          FRIENDLY_CHUNKS: { label: 'Context', explanation: `${m} in/yr`, transformedExpression: `Grows ${m} inches per year` },
        },
        diagnoseMisconception: () => 'swapped-slope-and-intercept',
      };
    },
    detours: [slopeInterceptDetour],
  },
  {
    id: 'g8-sp-4',
    title: 'Identify Outliers on Scatter Plots',
    shortLabel: 'Outliers',
    standardCode: '8.SP.1',
    description: 'Spot outliers that deviate far from the main cluster or line of best fit.',
    tutorTip: 'An outlier sits far away from the main trend line!',
    generateProblem: () => {
      return {
        id: uid('prob'),
        standardCode: '8.SP.1',
        prompt: 'Most points follow y ≈ x: (1,1), (2,2), (3,3), (4,4), plus one point at (2, 8). Which point is the OUTLIER?',
        expression: 'Spot the Outlier',
        answer: '(2, 8)',
        choices: ['(2, 8)', '(1, 1)', '(3, 3)', '(4, 4)'],
        inputMode: 'choice',
        visualModel: 'coordinate-plane',
        alternateVisuals: ['coordinate-plane'],
        visualData: { points: [{ x: 1, y: 1 }, { x: 2, y: 2 }, { x: 3, y: 3 }, { x: 4, y: 4 }, { x: 2, y: 8, label: '(2,8)?' }] },
        nextStepPrompt: 'Look for the point far off the diagonal line.',
        hint: '(2, 8) is far above the y = x pattern → Outlier!',
        strategies: {
          SPLIT: { label: 'Visual Gap', explanation: '(2, 8) sits far from the cluster.', transformedExpression: '(2, 8)' },
          MAKE_10: { label: 'Check Rule', explanation: 'y ≠ x at (2, 8).', transformedExpression: '(2, 8)' },
          FRIENDLY_CHUNKS: { label: 'Outlier', explanation: '(2, 8)', transformedExpression: '(2, 8)' },
        },
        diagnoseMisconception: () => 'swapped-slope-and-intercept',
      };
    },
    detours: [],
  },
  {
    id: 'g8-sp-5',
    title: 'Two-Way Frequency Tables',
    shortLabel: '2-Way Tables',
    standardCode: '8.SP.4',
    description: 'Construct and interpret two-way tables summarizing categorical data.',
    tutorTip: 'Row totals and column totals must both add up to the grand total!',
    generateProblem: () => {
      const a = randInt(12, 18);
      const b = randInt(6, 11);
      const rowTotal = a + b;
      return {
        id: uid('prob'),
        standardCode: '8.SP.4',
        prompt: `In a two-way survey row, ${a} students own a tablet and ${b} do not. What is the ROW TOTAL?`,
        expression: `${a} + ${b} = ?`,
        answer: String(rowTotal),
        choices: buildNumericChoices(rowTotal, [a - b, a, rowTotal + 5], 5),
        inputMode: 'number',
        visualModel: 'number-bond',
        alternateVisuals: ['number-bond'],
        visualData: { whole: rowTotal, partA: a, partB: b },
        nextStepPrompt: `Add both cells in the row: ${a} + ${b}.`,
        hint: `${a} + ${b} = ${rowTotal}.`,
        strategies: {
          SPLIT: { label: 'Tens + Ones', explanation: `Split ${a} and ${b}.`, transformedExpression: String(rowTotal) },
          MAKE_10: { label: 'Make 10', explanation: 'Bridge to next ten.', transformedExpression: String(rowTotal) },
          FRIENDLY_CHUNKS: { label: 'Row Total', explanation: String(rowTotal), transformedExpression: String(rowTotal) },
        },
        diagnoseMisconception: () => 'swapped-slope-and-intercept',
      };
    },
    detours: [],
  },
  {
    id: 'g8-sp-6',
    title: 'Relative Frequencies in 2-Way Tables',
    shortLabel: 'Rel Frequency',
    standardCode: '8.SP.4',
    description: 'Use relative frequencies calculated for rows or columns to describe possible association.',
    tutorTip: 'Relative frequency = (Cell Count) ÷ (Row or Column Total)!',
    generateProblem: () => {
      const part = pickRandom([12, 15, 18]);
      const total = 20;
      const pct = (part / total) * 100;
      return {
        id: uid('prob'),
        standardCode: '8.SP.4',
        prompt: `Out of ${total} 8th graders in a row, ${part} play a sport. What is the relative frequency (%)?`,
        expression: `${part} / ${total} = ?%`,
        answer: String(pct),
        choices: [String(pct), String(part), String(total - part), '50'],
        inputMode: 'choice',
        visualModel: 'fraction-bar',
        alternateVisuals: ['fraction-bar'],
        visualData: { numerator: part / 2, denominator: 10, shape: 'rectangle' },
        nextStepPrompt: `Scale ${part}/${total} to /100 by multiplying top and bottom by 5!`,
        hint: `(${part} × 5) / (${total} × 5) = ${pct}/100 = ${pct}%.`,
        strategies: {
          SPLIT: { label: 'Scale ×5', explanation: `${total} × 5 = 100.`, transformedExpression: `${part * 5}/100` },
          MAKE_10: { label: 'Percent', explanation: `${pct}%`, transformedExpression: String(pct) },
          FRIENDLY_CHUNKS: { label: 'Rel Freq', explanation: `${pct}%`, transformedExpression: String(pct) },
        },
        diagnoseMisconception: () => 'swapped-slope-and-intercept',
      };
    },
    detours: [],
  },
];

export const grade8Curriculum: GradeCurriculum = {
  grade: '8',
  label: 'Grade 8',
  shortLabel: 'G8',
  isActive: true,
  statusNote: 'Active — MDE 8.NS, 8.EE, 8.F, 8.G, 8.SP',
  domains: [
    {
      id: '8.NS_EE',
      code: '8.NS / 8.EE',
      name: 'Irrationals, Exponents, Slope & Systems',
      description: 'Estimating roots, exponent laws, scientific notation, slope triangles, solution types, and systems.',
      nodes: g8NsEeNodes,
    },
    {
      id: '8.F',
      code: '8.F',
      name: 'Functions (y = mx + b)',
      description: 'Function rules, linear vs nonlinear, deriving/evaluating y = mx + b, comparing functions, and qualitative graphs.',
      nodes: g8FNodes,
    },
    {
      id: '8.G',
      code: '8.G',
      name: 'Transformations, Pythagorean & Volume',
      description: 'Dilations, 180° triangles, Pythagorean theorem (a²+b²=c², legs, coord distance), and cones/cylinders.',
      nodes: g8GNodes,
    },
    {
      id: '8.SP',
      code: '8.SP',
      name: 'Bivariate Data & Two-Way Tables',
      description: 'Scatter plots, lines of best fit, slope in context, outliers, two-way tables, and relative frequencies.',
      nodes: g8SpNodes,
    },
  ],
};
