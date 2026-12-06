import { GradeId, MisconceptionLogEntry } from './curriculum/types';

export type AuthProvider = 'google' | 'email' | 'guest';

export type AvatarBase =
  | 'boy'
  | 'girl'
  | 'robot'
  | 'alien'
  | 'cat'
  | 'astronaut'
  | 'ninja'
  | 'wizard';

export type AvatarAccent = 'cyan' | 'amber' | 'coral' | 'purple' | 'lime';

export type AvatarAccessory = 'none' | 'crown' | 'headphones' | 'sparkles' | 'halo';

export interface DynamicAvatarConfig {
  base: AvatarBase;
  accent: AvatarAccent;
  accessory: AvatarAccessory;
}

export interface StudentProfile {
  bio: string;
  hobbies: string[];
  favoriteSubject: string;
  avatar: DynamicAvatarConfig;
}

export interface StudentProgress {
  completedNodeIds: string[];
  bestScore: number;
  bestStreak: number;
  problemsSolved: number;
  misconceptions: MisconceptionLogEntry[];
  lastGrade: GradeId;
}

export interface StudentAccount {
  id: string;
  name: string;
  email: string;
  provider: AuthProvider;
  password?: string;
  passcode?: string;
  createdAt: string;
  lastActiveAt: string;
  profile: StudentProfile;
  progress: StudentProgress;
}

const ACCOUNTS_KEY = 'math_rush_student_accounts_v1';
const ACTIVE_ID_KEY = 'math_rush_active_student_id_v1';

export const PRESET_HOBBIES = [
  'Gaming',
  'Soccer',
  'Drawing & Art',
  'Music',
  'Coding',
  'Reading',
  'Basketball',
  'Robotics',
  'Space',
  'Animals',
  'Cooking',
  'Skateboarding',
];

export function defaultProfile(base: AvatarBase = 'boy'): StudentProfile {
  return {
    bio: '',
    hobbies: [],
    favoriteSubject: 'Math Puzzles',
    avatar: {
      base,
      accent: 'cyan',
      accessory: 'none',
    },
  };
}

export function defaultProgress(lastGrade: GradeId = '1'): StudentProgress {
  return {
    completedNodeIds: [],
    bestScore: 0,
    bestStreak: 0,
    problemsSolved: 0,
    misconceptions: [],
    lastGrade,
  };
}

export function loadStudentAccounts(): StudentAccount[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveStudentAccounts(accounts: StudentAccount[]): void {
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadActiveStudentId(): string | null {
  try {
    return localStorage.getItem(ACTIVE_ID_KEY);
  } catch {
    return null;
  }
}

export function saveActiveStudentId(id: string | null): void {
  try {
    if (id) {
      localStorage.setItem(ACTIVE_ID_KEY, id);
    } else {
      localStorage.removeItem(ACTIVE_ID_KEY);
    }
  } catch {
    // Ignore
  }
}

export function validateSimplePassword(password: string): { valid: boolean; message?: string } {
  if (password.length < 6) {
    return { valid: false, message: 'Password must be at least 6 characters.' };
  }
  const hasLetter = /[A-Za-z]/.test(password);
  const hasNumber = /\d/.test(password);
  if (!hasLetter || !hasNumber) {
    return { valid: false, message: 'Password must include a mix of letters and numbers.' };
  }
  return { valid: true };
}

export function createStudentAccount(params: {
  name: string;
  email: string;
  provider: AuthProvider;
  password?: string;
  passcode?: string;
  initialProgress?: Partial<StudentProgress>;
  initialAvatarBase?: AvatarBase;
}): StudentAccount {
  const now = new Date().toISOString();
  const baseProgress = defaultProgress(params.initialProgress?.lastGrade ?? '1');
  return {
    id: `stu_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    name: params.name.trim(),
    email: params.email.trim().toLowerCase(),
    provider: params.provider,
    password: params.password || undefined,
    passcode: params.passcode?.trim() || undefined,
    createdAt: now,
    lastActiveAt: now,
    profile: defaultProfile(params.initialAvatarBase ?? 'boy'),
    progress: {
      ...baseProgress,
      ...params.initialProgress,
    },
  };
}
