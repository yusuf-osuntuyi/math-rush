import { GradeCurriculum, CurriculumNode, DetourNode } from './types';
import { randInt, pickRandom, buildNumericChoices, uid } from './generators';

const slopeInterceptDetour: DetourNode = {
  id: 'g8-detour-slope',
  misconceptionId: 'swapped-slope-and-intercept',
  title: 'Detour: Slope (m) vs. y-Intercept (b)',
  misconceptionLabel: 'Swapped rate of change (m) with starting value (b) in y = mx + b',
  description: 'm is what multiplies x (rate of change per step); b is the starting value when x = 0.',
  standardCode: '8.F.4',
  generateProblem: () => {
    const m = randInt(3, 8);
    const b = randInt(10, 25);
    return {
      id: uid('prob'),
      standardCode: '8.F.4',
      prompt: `In y = ${m}x + ${b}, which number is the RATE OF CHANGE (slope m)?`,
      expression: `y = ${m}x + ${b} → m = ?`,
      answer: String(m),
      choices: [String(m), String(b), String(m + b), String(b - m)],
      inputMode: 'choice',
      visualModel: 'balance-scale',
      alternateVisuals: ['balance-scale'],
      visualData: { comparisonItems: { leftLabel: `m = ${m}`, leftVal: m, rightLabel: `b = ${b}`, rightVal: b } },
      nextStepPrompt: 'm is always the coefficient attached to x!',
      hint: `m = ${m} (rate per x), b = ${b} (start at x = 0).`,
      strategies: {
        SPLIT: { label: 'y = mx + b', explanation: 'm multiplies x; b is added.', transformedExpression: `m = ${m}` },
        MAKE_10: { label: 'Test x = 0', explanation: `At x = 0, y = ${b} (start).`, transformedExpression: String(m) },
        FRIENDLY_CHUNKS: { label: 'Slope m', explanation: String(m), transformedExpression: String(m) },
      },
    };
  },
};

const g8EeFNodes: CurriculumNode[] = [
  {
    id: 'g8-ee-1',
    title: 'Integer Exponent Laws',
    shortLabel: 'Exp Laws',
    standardCode: '8.EE.1',
    description: 'Apply properties of integer exponents (a^m × a^n = a^(m+n)) to generate equivalent expressions.',
    tutorTip: 'When multiplying the SAME base, ADD the exponents!',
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
        nextStepPrompt: `${m} factors of ${base} times ${n} more factors of ${base} = how many total?`,
        hint: `${base}^${m} × ${base}^${n} = ${base}^(${m}+${n}) = ${base}^${sum}.`,
        strategies: {
          SPLIT: { label: 'Count Factors', explanation: `${m} + ${n} = ${sum} factors of ${base}.`, transformedExpression: `${base}^${sum}` },
          MAKE_10: { label: 'Product Rule', explanation: 'Same base → add exponents.', transformedExpression: String(sum) },
          FRIENDLY_CHUNKS: { label: 'Exponent Sum', explanation: String(sum), transformedExpression: String(sum) },
        },
        diagnoseMisconception: () => 'multiplied-exponents-instead-of-adding',
      };
    },
    detours: [slopeInterceptDetour],
  },
  {
    id: 'g8-ee-2',
    title: 'Square & Cube Roots',
    shortLabel: 'Roots √ / ∛',
    standardCode: '8.EE.2',
    description: 'Evaluate square roots of small perfect squares and cube roots of small perfect cubes.',
    tutorTip: '√n asks: "What positive number times ITSELF equals n?"',
    generateProblem: () => {
      const x = randInt(4, 12);
      const sq = x * x;
      return {
        id: uid('prob'),
        standardCode: '8.EE.2',
        prompt: `Solve x^2 = ${sq} (find the positive square root √${sq}):`,
        expression: `√${sq} = ?`,
        answer: String(x),
        choices: buildNumericChoices(x, [sq / 2, x + 1, x - 1], 2),
        inputMode: 'number',
        visualModel: 'array-grid',
        alternateVisuals: ['array-grid'],
        visualData: { rows: x, cols: x },
        nextStepPrompt: `What side length makes a ${sq}-square-unit square?`,
        hint: `${x} × ${x} = ${sq}, so √${sq} = ${x}.`,
        strategies: {
          SPLIT: { label: 'Square Side', explanation: `Side × Side = ${sq}.`, transformedExpression: String(x) },
          MAKE_10: { label: '10×10 = 100', explanation: `Compare ${sq} to 100.`, transformedExpression: String(x) },
          FRIENDLY_CHUNKS: { label: 'Perfect Square', explanation: String(x), transformedExpression: String(x) },
        },
        diagnoseMisconception: () => 'divided-by-2-instead-of-square-root',
      };
    },
    detours: [],
  },
  {
    id: 'g8-ee-3',
    title: 'Slope Between Two Points',
    shortLabel: 'Slope (m)',
    standardCode: '8.EE.5 / 8.EE.6',
    description: 'Compute slope m = (y2 - y1) / (x2 - x1) as vertical rise over horizontal run.',
    tutorTip: 'Slope = Rise (change in y) ÷ Run (change in x)!',
    generateProblem: () => {
      const x1 = randInt(1, 3);
      const run = randInt(2, 4);
      const m = randInt(2, 5);
      const y1 = randInt(2, 6);
      const x2 = x1 + run;
      const y2 = y1 + m * run;
      return {
        id: uid('prob'),
        standardCode: '8.EE.6',
        prompt: `Find the slope (Rise / Run) between (${x1}, ${y1}) and (${x2}, ${y2}):`,
        expression: `m = (${y2} - ${y1}) / (${x2} - ${x1}) = ?`,
        answer: String(m),
        choices: buildNumericChoices(m, [y2 - y1, run, m + 1], 1),
        inputMode: 'number',
        visualModel: 'number-line',
        alternateVisuals: ['number-line'],
        visualData: { min: 0, max: y2 + 2, start: y1, jumps: [y2 - y1] },
        nextStepPrompt: `Rise = ${y2 - y1}, Run = ${run}. Divide Rise ÷ Run!`,
        hint: `${y2 - y1} ÷ ${run} = ${m}.`,
        strategies: {
          SPLIT: { label: 'Rise & Run', explanation: `Rise = ${y2 - y1}, Run = ${run}.`, transformedExpression: `${y2 - y1} ÷ ${run}` },
          MAKE_10: { label: 'Unit Change', explanation: `y grows by ${m} per 1 x.`, transformedExpression: String(m) },
          FRIENDLY_CHUNKS: { label: 'Slope m', explanation: String(m), transformedExpression: String(m) },
        },
        diagnoseMisconception: () => 'swapped-slope-and-intercept',
      };
    },
    detours: [slopeInterceptDetour],
  },
  {
    id: 'g8-ee-4',
    title: 'Multi-Step Equations (Vars Both Sides)',
    shortLabel: 'Vars Both Sides',
    standardCode: '8.EE.7',
    description: 'Solve linear equations with variables on both sides (e.g., 5x + 2 = 3x + 10).',
    tutorTip: 'Move the smaller x-term across to keep coefficients positive!',
    generateProblem: () => {
      const x = randInt(2, 6);
      const m2 = randInt(2, 3);
      const diffM = randInt(2, 3);
      const m1 = m2 + diffM;
      const b1 = randInt(1, 5);
      const b2 = diffM * x + b1;
      return {
        id: uid('prob'),
        standardCode: '8.EE.7b',
        prompt: `Solve for x with variables on both sides: ${m1}x + ${b1} = ${m2}x + ${b2}`,
        expression: `${m1}x + ${b1} = ${m2}x + ${b2} → x = ?`,
        answer: String(x),
        choices: buildNumericChoices(x, [b2 - b1, x + 1, x - 1], 1),
        inputMode: 'number',
        visualModel: 'balance-scale',
        alternateVisuals: ['balance-scale'],
        visualData: { comparisonItems: { leftLabel: `${m1}x+${b1}`, leftVal: m1 * x + b1, rightLabel: `${m2}x+${b2}`, rightVal: m2 * x + b2 } },
        nextStepPrompt: `Subtract ${m2}x from both sides → ${diffM}x + ${b1} = ${b2}.`,
        hint: `${diffM}x = ${b2 - b1}, so x = ${x}.`,
        strategies: {
          SPLIT: { label: 'Remove Smaller x', explanation: `Subtract ${m2}x from both sides.`, transformedExpression: `${diffM}x + ${b1} = ${b2}` },
          MAKE_10: { label: 'Isolate x', explanation: `${diffM}x = ${diffM * x}.`, transformedExpression: String(x) },
          FRIENDLY_CHUNKS: { label: 'Solve', explanation: String(x), transformedExpression: String(x) },
        },
        diagnoseMisconception: () => 'swapped-slope-and-intercept',
      };
    },
    detours: [slopeInterceptDetour],
  },
  {
    id: 'g8-f-1',
    title: 'Linear Functions (y = mx + b)',
    shortLabel: 'y = mx + b',
    standardCode: '8.F.3 / 8.F.4',
    description: 'Construct and evaluate linear functions y = mx + b from initial value and rate of change.',
    tutorTip: 'b is where you start (x = 0); m is how much you add each step!',
    generateProblem: () => {
      const m = randInt(4, 9);
      const b = randInt(10, 20);
      const x = randInt(3, 6);
      const y = m * x + b;
      return {
        id: uid('prob'),
        standardCode: '8.F.4',
        prompt: `A gym charges \$${b} to join plus \$${m} per visit (y = ${m}x + ${b}). Total cost for ${x} visits?`,
        expression: `y = ${m}(${x}) + ${b} = ?`,
        answer: String(y),
        choices: buildNumericChoices(y, [b * x + m, m * x, y + m], 10),
        inputMode: 'number',
        visualModel: 'number-line',
        alternateVisuals: ['number-line'],
        visualData: { min: 0, max: y + 5, start: b, jumps: Array(x).fill(m) },
        nextStepPrompt: `Start at ${b} and add ${x} jumps of ${m}.`,
        hint: `${m} × ${x} = ${m * x}, plus ${b} = \$${y}.`,
        strategies: {
          SPLIT: { label: 'Rate + Start', explanation: `(${m}×${x}) + ${b}.`, transformedExpression: `${m * x} + ${b}` },
          MAKE_10: { label: 'Multiply First', explanation: `${m * x} + ${b} = ${y}.`, transformedExpression: String(y) },
          FRIENDLY_CHUNKS: { label: 'Evaluate y', explanation: String(y), transformedExpression: String(y) },
        },
        diagnoseMisconception: () => 'swapped-slope-and-intercept',
      };
    },
    detours: [slopeInterceptDetour],
  },
  {
    id: 'g8-f-2',
    title: 'Systems of Linear Equations',
    shortLabel: 'Systems',
    standardCode: '8.EE.8',
    description: 'Solve systems of two linear equations (e.g., y = 2x and x + y = 12) by substitution.',
    tutorTip: 'Replace y in the second equation with what y equals in the first!',
    generateProblem: () => {
      const k = pickRandom([2, 3]);
      const x = randInt(2, 5);
      const total = (k + 1) * x;
      return {
        id: uid('prob'),
        standardCode: '8.EE.8b',
        prompt: `Solve the system by substitution: y = ${k}x and x + y = ${total}. Find x:`,
        expression: `x + (${k}x) = ${total} → x = ?`,
        answer: String(x),
        choices: buildNumericChoices(x, [total / k, x + 1, x * k], 1),
        inputMode: 'number',
        visualModel: 'balance-scale',
        alternateVisuals: ['balance-scale'],
        visualData: { comparisonItems: { leftLabel: `${k + 1}x`, leftVal: total, rightLabel: String(total), rightVal: total } },
        nextStepPrompt: `Combine x + ${k}x = ${k + 1}x = ${total}.`,
        hint: `${k + 1}x = ${total}, so x = ${x}.`,
        strategies: {
          SPLIT: { label: 'Substitute y', explanation: `x + ${k}x = ${k + 1}x.`, transformedExpression: `${k + 1}x = ${total}` },
          MAKE_10: { label: `Divide by ${k + 1}`, explanation: `${total} ÷ ${k + 1} = ${x}.`, transformedExpression: String(x) },
          FRIENDLY_CHUNKS: { label: 'Check y', explanation: `y = ${k * x}, ${x}+${k * x}=${total}.`, transformedExpression: String(x) },
        },
        diagnoseMisconception: () => 'swapped-slope-and-intercept',
      };
    },
    detours: [slopeInterceptDetour],
  },
];

const g8GNodes: CurriculumNode[] = [
  {
    id: 'g8-g-1',
    title: 'Pythagorean Theorem (Find Hypotenuse)',
    shortLabel: 'a² + b² = c²',
    standardCode: '8.G.7',
    description: 'Apply a² + b² = c² to find the hypotenuse of a right triangle.',
    tutorTip: 'Square each leg, add the squares, then take the square root!',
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
        prompt: `Right triangle has legs a = ${t.a} and b = ${t.b}. Find hypotenuse c using a² + b² = c²:`,
        expression: `${t.a}² + ${t.b}² = c² → c = ?`,
        answer: String(t.c),
        choices: buildNumericChoices(t.c, [t.a + t.b, t.c * t.c, t.c + 1], 3),
        inputMode: 'number',
        visualModel: 'number-bond',
        alternateVisuals: ['number-bond'],
        visualData: { whole: t.c * t.c, partA: t.a * t.a, partB: t.b * t.b },
        nextStepPrompt: `${t.a * t.a} + ${t.b * t.b} = ${t.c * t.c}. Now take √${t.c * t.c}!`,
        hint: `c² = ${t.c * t.c}, so c = √${t.c * t.c} = ${t.c}.`,
        strategies: {
          SPLIT: { label: 'Square Legs', explanation: `${t.a}²=${t.a * t.a}, ${t.b}²=${t.b * t.b}.`, transformedExpression: `${t.a * t.a} + ${t.b * t.b} = ${t.c * t.c}` },
          MAKE_10: { label: 'Take √', explanation: `√${t.c * t.c} = ${t.c}.`, transformedExpression: String(t.c) },
          FRIENDLY_CHUNKS: { label: 'Pythagorean Triple', explanation: `${t.a}-${t.b}-${t.c}`, transformedExpression: String(t.c) },
        },
        diagnoseMisconception: () => 'forgot-square-root-at-end',
      };
    },
    detours: [],
  },
  {
    id: 'g8-g-2',
    title: 'Pythagorean Theorem (Missing Leg)',
    shortLabel: 'Find Leg b',
    standardCode: '8.G.7',
    description: 'Find an unknown leg of a right triangle when the hypotenuse c and one leg are given.',
    tutorTip: 'When finding a LEG (not c), SUBTRACT: b² = c² - a²!',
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
        prompt: `Hypotenuse c = ${t.c} and leg a = ${t.a}. Find missing leg b:`,
        expression: `${t.a}² + b² = ${t.c}² → b = ?`,
        answer: String(t.b),
        choices: buildNumericChoices(t.b, [t.c - t.a, t.b * t.b, t.c + t.a], 2),
        inputMode: 'number',
        visualModel: 'number-bond',
        alternateVisuals: ['number-bond'],
        visualData: { whole: t.c * t.c, partA: t.a * t.a, partB: t.b * t.b },
        nextStepPrompt: `${t.c * t.c} - ${t.a * t.a} = ${t.b * t.b}. Take √${t.b * t.b}!`,
        hint: `b² = ${t.c * t.c} - ${t.a * t.a} = ${t.b * t.b}, so b = ${t.b}.`,
        strategies: {
          SPLIT: { label: 'c² - a²', explanation: `${t.c * t.c} - ${t.a * t.a} = ${t.b * t.b}.`, transformedExpression: `b² = ${t.b * t.b}` },
          MAKE_10: { label: 'Take √', explanation: `√${t.b * t.b} = ${t.b}.`, transformedExpression: String(t.b) },
          FRIENDLY_CHUNKS: { label: 'Triple', explanation: `${t.a}-${t.b}-${t.c}`, transformedExpression: String(t.b) },
        },
        diagnoseMisconception: () => 'added-c-squared-and-a-squared',
      };
    },
    detours: [],
  },
  {
    id: 'g8-g-3',
    title: 'Distance on Coordinate Plane',
    shortLabel: 'Coord Dist',
    standardCode: '8.G.8',
    description: 'Apply the Pythagorean Theorem to find the distance between two points in a coordinate system.',
    tutorTip: 'Build a right triangle between the two points: Δx = leg a, Δy = leg b!',
    generateProblem: () => {
      return {
        id: uid('prob'),
        standardCode: '8.G.8',
        prompt: 'Find the straight-line distance between (1, 2) and (4, 6) using Δx = 3 and Δy = 4:',
        expression: `d = √(3² + 4²) = ?`,
        answer: '5',
        choices: ['5', '7', '25', '12'],
        inputMode: 'choice',
        visualModel: 'number-bond',
        alternateVisuals: ['number-bond'],
        visualData: { whole: 25, partA: 9, partB: 16 },
        nextStepPrompt: '3² + 4² = 9 + 16 = 25. Take √25!',
        hint: '√25 = 5.',
        strategies: {
          SPLIT: { label: 'Δx & Δy', explanation: 'Δx = 4-1 = 3, Δy = 6-2 = 4.', transformedExpression: '3² + 4² = 25' },
          MAKE_10: { label: 'Take √', explanation: '√25 = 5.', transformedExpression: '5' },
          FRIENDLY_CHUNKS: { label: '3-4-5', explanation: '5', transformedExpression: '5' },
        },
        diagnoseMisconception: () => 'forgot-square-root-at-end',
      };
    },
    detours: [],
  },
  {
    id: 'g8-g-4',
    title: 'Triangle Angle Sum (180°)',
    shortLabel: 'Triangle 180°',
    standardCode: '8.G.5',
    description: 'Use the fact that the sum of interior angles in any triangle equals 180°.',
    tutorTip: 'Add the two known angles, then subtract from 180°!',
    generateProblem: () => {
      const a = randInt(35, 65);
      const b = randInt(40, 75);
      const c = 180 - a - b;
      return {
        id: uid('prob'),
        standardCode: '8.G.5',
        prompt: `A triangle has angles ${a}° and ${b}°. Find the third angle:`,
        expression: `${a}° + ${b}° + ?° = 180°`,
        answer: String(c),
        choices: buildNumericChoices(c, [a + b, 90 - a, c + 10], 5),
        inputMode: 'number',
        visualModel: 'number-bond',
        alternateVisuals: ['number-bond'],
        visualData: { whole: 180, partA: a + b, partB: c },
        nextStepPrompt: `${a} + ${b} = ${a + b}. Subtract ${a + b} from 180!`,
        hint: `180 - ${a + b} = ${c}°.`,
        strategies: {
          SPLIT: { label: 'Sum Known', explanation: `${a} + ${b} = ${a + b}.`, transformedExpression: `180 - ${a + b}` },
          MAKE_10: { label: 'Bridge to 180', explanation: `${a + b} + ${c} = 180.`, transformedExpression: String(c) },
          FRIENDLY_CHUNKS: { label: '3rd Angle', explanation: `${c}°`, transformedExpression: String(c) },
        },
        diagnoseMisconception: () => 'added-c-squared-and-a-squared',
      };
    },
    detours: [],
  },
  {
    id: 'g8-g-5',
    title: 'Transformations & Congruence',
    shortLabel: 'Transforms',
    standardCode: '8.G.1 / 8.G.3',
    description: 'Understand translations, rotations, reflections (congruent) vs. dilations (similar).',
    tutorTip: 'Rigid motions (slide, flip, turn) preserve size; dilations scale size by factor k!',
    generateProblem: () => {
      const k = randInt(2, 4);
      const x = randInt(2, 5);
      const y = randInt(3, 6);
      return {
        id: uid('prob'),
        standardCode: '8.G.3',
        prompt: `Dilate point (${x}, ${y}) from the origin by scale factor k = ${k}. What are the new coordinates?`,
        expression: `${k} × (${x}, ${y}) = ?`,
        answer: `(${k * x}, ${k * y})`,
        choices: [`(${k * x}, ${k * y})`, `(${x + k}, ${y + k})`, `(${k * x}, ${y})`, `(${x}, ${k * y})`],
        inputMode: 'choice',
        visualModel: 'balance-scale',
        alternateVisuals: ['balance-scale'],
        visualData: { comparisonItems: { leftLabel: `x:${x}→${k * x}`, leftVal: k * x, rightLabel: `y:${y}→${k * y}`, rightVal: k * y } },
        nextStepPrompt: `Multiply BOTH x and y by ${k}!`,
        hint: `(${k}×${x}, ${k}×${y}) = (${k * x}, ${k * y}).`,
        strategies: {
          SPLIT: { label: `Scale Both ×${k}`, explanation: `(${k}×${x}, ${k}×${y}).`, transformedExpression: `(${k * x}, ${k * y})` },
          MAKE_10: { label: 'Not Addition', explanation: 'Dilation multiplies, never adds.', transformedExpression: `(${k * x}, ${k * y})` },
          FRIENDLY_CHUNKS: { label: 'Image Point', explanation: `(${k * x}, ${k * y})`, transformedExpression: `(${k * x}, ${k * y})` },
        },
        diagnoseMisconception: () => 'added-scale-factor-instead-of-multiplying',
      };
    },
    detours: [],
  },
  {
    id: 'g8-g-6',
    title: 'Volume of Cylinders & Cones',
    shortLabel: 'Cylinders/Cones',
    standardCode: '8.G.9',
    description: 'Relate cylinder volume (V = πr²h) and cone volume (1/3 of a cylinder with same r and h).',
    tutorTip: 'A cone holds EXACTLY 1/3 the volume of a cylinder with the same base and height!',
    generateProblem: () => {
      const cylVol = randInt(4, 12) * 3;
      const coneVol = cylVol / 3;
      return {
        id: uid('prob'),
        standardCode: '8.G.9',
        prompt: `A cylinder has volume ${cylVol}π cu cm. What is the volume of a CONE with the same radius and height?`,
        expression: `1/3 of ${cylVol}π = ?π`,
        answer: `${coneVol}π`,
        choices: [`${coneVol}π`, `${cylVol * 3}π`, `${cylVol / 2}π`, `${cylVol}π`],
        inputMode: 'choice',
        visualModel: 'fraction-bar',
        alternateVisuals: ['fraction-bar'],
        visualData: { numerator: 1, denominator: 3, shape: 'rectangle' },
        nextStepPrompt: `Divide ${cylVol} by 3!`,
        hint: `Cone = 1/3 Cylinder = ${cylVol}π ÷ 3 = ${coneVol}π.`,
        strategies: {
          SPLIT: { label: '1/3 Ratio', explanation: `${cylVol} ÷ 3 = ${coneVol}.`, transformedExpression: `${coneVol}π` },
          MAKE_10: { label: '3 Cones = 1 Cyl', explanation: `3 × ${coneVol}π = ${cylVol}π.`, transformedExpression: `${coneVol}π` },
          FRIENDLY_CHUNKS: { label: 'Cone Volume', explanation: `${coneVol}π`, transformedExpression: `${coneVol}π` },
        },
        diagnoseMisconception: () => 'forgot-one-third-for-cone',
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
  statusNote: 'Active — MDE 8.EE, 8.F, 8.G',
  domains: [
    {
      id: '8.EE_F',
      code: '8.EE / 8.F',
      name: 'Exponents, Slope & Linear Functions',
      description: 'Exponent laws, square roots, slope, multi-step equations, y = mx + b, and systems.',
      nodes: g8EeFNodes,
    },
    {
      id: '8.G',
      code: '8.G',
      name: 'Pythagorean Theorem, Angles & Volume',
      description: 'Pythagorean theorem (a²+b²=c²), coordinate distance, 180° triangles, dilations, and cones/cylinders.',
      nodes: g8GNodes,
    },
  ],
};
