export function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function pickRandom<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function shuffle<T>(arr: readonly T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function buildNumericChoices(answer: number, distractors: number[], minVal = 0): string[] {
  const set = new Set<number>([answer]);
  for (const d of distractors) {
    if (d >= minVal && d !== answer) {
      set.add(d);
    }
  }
  let offset = 1;
  while (set.size < 4) {
    const cand = answer + (offset % 2 === 0 ? offset : -offset);
    if (cand >= minVal) set.add(cand);
    offset++;
  }
  return shuffle(Array.from(set).slice(0, 4)).map(String);
}

export function uid(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
}
