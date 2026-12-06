/// <reference types="vite/client" />
import React, { useState } from 'react';
import {
  X,
  Mail,
  LogIn,
  UserPlus,
  Sparkles,
  CheckCircle2,
  ShieldCheck,
  Eye,
  EyeOff,
  Lock,
  ExternalLink,
} from 'lucide-react';
import { AuthProvider, StudentAccount, validateSimplePassword } from '../data/studentStore';
import { PixelAvatar } from './PixelAvatar';

interface GoogleTokenClient {
  requestAccessToken: (overrideConfig?: { prompt?: string }) => void;
}

declare global {
  interface Window {
    google?: {
      accounts?: {
        oauth2?: {
          initTokenClient: (config: {
            client_id: string;
            scope: string;
            callback: (response: { access_token?: string; error?: string }) => void;
          }) => GoogleTokenClient;
        };
      };
    };
  }
}

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined;

function loadGoogleGsiScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.google?.accounts?.oauth2) {
      resolve();
      return;
    }
    const existing = document.getElementById('google-gsi-client');
    if (existing) {
      existing.addEventListener('load', () => resolve());
      existing.addEventListener('error', () => reject(new Error('Failed to load Google Sign-In script.')));
      return;
    }
    const script = document.createElement('script');
    script.id = 'google-gsi-client';
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Failed to load Google Sign-In script.'));
    document.head.appendChild(script);
  });
}

interface SignInModalProps {
  isOpen: boolean;
  onClose: () => void;
  accounts: StudentAccount[];
  activeStudent: StudentAccount | null;
  onSignIn: (params: {
    name: string;
    email: string;
    provider: AuthProvider;
    password?: string;
  }) => { ok: boolean; error?: string };
  onSwitchAccount: (studentId: string) => void;
  onSignOut: () => void;
}

export const SignInModal: React.FC<SignInModalProps> = ({
  isOpen,
  onClose,
  accounts,
  activeStudent,
  onSignIn,
  onSwitchAccount,
  onSignOut,
}) => {
  const [tab, setTab] = useState<'google' | 'email'>('google');
  const [emailMode, setEmailMode] = useState<'create' | 'signin'>('create');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [showLocalGoogleFallback, setShowLocalGoogleFallback] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const passwordCheck = validateSimplePassword(password);
  const hasMinLen = password.length >= 6;
  const hasLetterAndNumber = /[A-Za-z]/.test(password) && /\d/.test(password);

  const handleGoogleOAuth = async () => {
    setError(null);
    if (!GOOGLE_CLIENT_ID) {
      setShowLocalGoogleFallback(true);
      return;
    }
    try {
      setGoogleLoading(true);
      await loadGoogleGsiScript();
      const oauth2 = window.google?.accounts?.oauth2;
      if (!oauth2) {
        throw new Error('Google Sign-In failed to initialize.');
      }
      const client = oauth2.initTokenClient({
        client_id: GOOGLE_CLIENT_ID,
        scope: 'openid email profile',
        callback: async (tokenResponse) => {
          if (tokenResponse.error || !tokenResponse.access_token) {
            setGoogleLoading(false);
            setError('Google Sign-In was cancelled or failed.');
            return;
          }
          try {
            const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
              headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
            });
            const info = (await res.json()) as { email?: string; name?: string };
            if (!info.email) {
              throw new Error('Could not read Google email.');
            }
            const result = onSignIn({
              name: info.name || info.email.split('@')[0],
              email: info.email,
              provider: 'google',
            });
            setGoogleLoading(false);
            if (!result.ok) {
              setError(result.error ?? 'Google Sign-In failed.');
              return;
            }
            onClose();
          } catch {
            setGoogleLoading(false);
            setError('Could not retrieve your Google profile.');
          }
        },
      });
      client.requestAccessToken({ prompt: 'select_account' });
    } catch (err) {
      setGoogleLoading(false);
      setError(err instanceof Error ? err.message : 'Unable to open Google Sign-In screen.');
    }
  };

  const handleLocalGoogleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedName = name.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@') || !trimmedEmail.includes('.')) {
      setError('Please enter a valid Google email address.');
      return;
    }
    const existing = accounts.find((a) => a.email === trimmedEmail);
    if (!existing && !trimmedName) {
      setError('Please enter your student name.');
      return;
    }
    const result = onSignIn({
      name: trimmedName || existing?.name || trimmedEmail.split('@')[0],
      email: trimmedEmail,
      provider: 'google',
    });
    if (!result.ok) {
      setError(result.error ?? 'Unable to sign in.');
      return;
    }
    setName('');
    setEmail('');
    onClose();
  };

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedEmail = email.trim().toLowerCase();
    const trimmedName = name.trim();

    if (!trimmedEmail || !trimmedEmail.includes('@') || !trimmedEmail.includes('.')) {
      setError('Please enter a valid personal email address.');
      return;
    }

    const existing = accounts.find((a) => a.email === trimmedEmail);

    if (emailMode === 'create' && !existing) {
      if (!trimmedName) {
        setError('Please enter your student name (e.g., Yusuf Osuntuyi).');
        return;
      }
      if (!passwordCheck.valid) {
        setError(passwordCheck.message ?? 'Password must be at least 6 characters with letters and numbers.');
        return;
      }
    } else if (!password) {
      setError('Please enter your password.');
      return;
    }

    const result = onSignIn({
      name: trimmedName || existing?.name || trimmedEmail.split('@')[0],
      email: trimmedEmail,
      provider: 'email',
      password,
    });

    if (!result.ok) {
      setError(result.error ?? 'Incorrect email or password.');
      return;
    }

    setName('');
    setEmail('');
    setPassword('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-3">
      <div className="w-full max-w-md rounded-2xl border border-cyber-cyan/50 bg-[#0d1424] text-cyber-text shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-cyber-border bg-cyber-panel">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-cyber-cyan" />
            <h2 className="pixel-header text-xs text-cyber-cyan">STUDENT SIGN-IN PORTAL</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Sign-In Portal"
            className="p-1 rounded-lg text-cyber-muted hover:text-white hover:bg-cyber-panelAlt"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-4 max-h-[84vh] overflow-y-auto">
          {/* Active Student Banner */}
          {activeStudent && (
            <div className="p-3 rounded-xl border border-cyber-cyan/40 bg-cyber-cyan/10 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <PixelAvatar avatar={activeStudent.profile.avatar} size={36} />
                <div className="min-w-0">
                  <div className="text-xs font-math font-bold text-white truncate flex items-center gap-1">
                    {activeStudent.name}
                    <CheckCircle2 className="w-3.5 h-3.5 text-cyber-cyan shrink-0" />
                  </div>
                  <div className="text-[11px] font-math text-cyber-muted truncate">
                    {activeStudent.email} ({activeStudent.provider === 'google' ? 'Google' : 'Email'})
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  onSignOut();
                  onClose();
                }}
                className="px-2.5 py-1 rounded-lg border border-cyber-coral/60 text-cyber-coral text-[11px] font-math font-bold hover:bg-cyber-coral/15 shrink-0"
              >
                Sign Out
              </button>
            </div>
          )}

          {/* Auth Method Tabs */}
          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#090d16] border border-cyber-border">
            <button
              type="button"
              onClick={() => {
                setTab('google');
                setError(null);
              }}
              className={`py-2 px-3 rounded-lg text-xs font-math font-bold flex items-center justify-center gap-1.5 transition ${
                tab === 'google'
                  ? 'bg-white text-[#090d16] shadow'
                  : 'text-cyber-muted hover:text-white'
              }`}
            >
              <span className="font-bold text-sm">G</span>
              Google Account
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('email');
                setError(null);
              }}
              className={`py-2 px-3 rounded-lg text-xs font-math font-bold flex items-center justify-center gap-1.5 transition ${
                tab === 'email'
                  ? 'bg-cyber-cyan text-[#090d16] shadow-cyanGlow'
                  : 'text-cyber-muted hover:text-white'
              }`}
            >
              <Mail className="w-3.5 h-3.5" />
              Personal Email
            </button>
          </div>

          {/* GOOGLE ACCOUNT TAB */}
          {tab === 'google' && (
            <div className="space-y-3">
              <button
                type="button"
                disabled={googleLoading}
                onClick={handleGoogleOAuth}
                className="w-full py-3 rounded-xl bg-white text-[#090d16] hover:bg-slate-100 font-math font-bold text-sm flex items-center justify-center gap-2.5 shadow transition disabled:opacity-60"
              >
                <span className="w-5 h-5 rounded-full bg-[#4285F4] text-white text-xs font-bold flex items-center justify-center">
                  G
                </span>
                {googleLoading ? 'Opening Google Sign-In...' : 'Sign in with Google'}
                <ExternalLink className="w-3.5 h-3.5 opacity-70" />
              </button>

              {showLocalGoogleFallback && !GOOGLE_CLIENT_ID && (
                <form
                  onSubmit={handleLocalGoogleSubmit}
                  className="p-3 rounded-xl border border-cyber-amber/50 bg-cyber-amber/10 space-y-2.5"
                >
                  <div className="text-[11px] font-math text-cyber-amber leading-snug">
                    Google OAuth Client ID (`VITE_GOOGLE_CLIENT_ID`) is not configured in this build yet, so the live `accounts.google.com` popup is disabled. You can still sign in locally with your Google email below:
                  </div>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@gmail.com"
                    className="w-full rounded-lg border border-cyber-border bg-[#090d16] px-3 py-1.5 text-xs font-math text-white focus:border-cyber-cyan outline-none"
                    required
                  />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Yusuf Osuntuyi"
                    maxLength={28}
                    className="w-full rounded-lg border border-cyber-border bg-[#090d16] px-3 py-1.5 text-xs font-math text-white focus:border-cyber-cyan outline-none"
                  />
                  <button
                    type="submit"
                    className="w-full py-2 rounded-lg bg-cyber-amber text-[#090d16] font-math font-bold text-xs flex items-center justify-center gap-1.5"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    Continue with Local Google Profile
                  </button>
                </form>
              )}

              {error && (
                <div className="p-2.5 rounded-lg border border-cyber-coral/60 bg-cyber-coral/15 text-cyber-coral text-xs font-math">
                  {error}
                </div>
              )}
            </div>
          )}

          {/* PERSONAL EMAIL + PASSWORD TAB */}
          {tab === 'email' && (
            <form onSubmit={handleEmailSubmit} className="space-y-3">
              <div className="flex items-center justify-between text-[11px] font-math">
                <span className="text-cyber-muted">
                  {emailMode === 'create' ? 'New student? Create a password:' : 'Returning student? Sign in:'}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setEmailMode((m) => (m === 'create' ? 'signin' : 'create'));
                    setError(null);
                  }}
                  className="text-cyber-cyan font-bold hover:underline"
                >
                  {emailMode === 'create' ? 'Already have an account?' : 'Create new account'}
                </button>
              </div>

              <div>
                <label className="block text-[11px] font-math text-cyber-muted mb-1">
                  Personal Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-lg border border-cyber-border bg-[#090d16] px-3 py-2 text-sm font-math text-white focus:border-cyber-cyan outline-none"
                  required
                />
              </div>

              {emailMode === 'create' && (
                <div>
                  <label className="block text-[11px] font-math text-cyber-muted mb-1">
                    Student Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Yusuf Osuntuyi"
                    maxLength={28}
                    className="w-full rounded-lg border border-cyber-border bg-[#090d16] px-3 py-2 text-sm font-math text-white focus:border-cyber-cyan outline-none"
                  />
                </div>
              )}

              <div>
                <label className="block text-[11px] font-math text-cyber-muted mb-1 flex items-center gap-1">
                  <Lock className="w-3 h-3 text-cyber-cyan" />
                  {emailMode === 'create' ? 'Create Password' : 'Password'}
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 chars (letters + numbers)"
                    className="w-full rounded-lg border border-cyber-border bg-[#090d16] pl-3 pr-9 py-2 text-sm font-math text-white focus:border-cyber-cyan outline-none"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-cyber-muted hover:text-white"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {emailMode === 'create' && (
                  <div className="mt-1.5 flex flex-wrap gap-3 text-[10px] font-math">
                    <span className={hasMinLen ? 'text-cyber-cyan' : 'text-cyber-muted'}>
                      {hasMinLen ? '✓' : '○'} 6+ characters
                    </span>
                    <span className={hasLetterAndNumber ? 'text-cyber-cyan' : 'text-cyber-muted'}>
                      {hasLetterAndNumber ? '✓' : '○'} Mix of letters & numbers
                    </span>
                  </div>
                )}
              </div>

              {error && (
                <div className="p-2.5 rounded-lg border border-cyber-coral/60 bg-cyber-coral/15 text-cyber-coral text-xs font-math">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-cyber-cyan text-[#090d16] hover:brightness-110 shadow-cyanGlow font-math font-bold text-sm flex items-center justify-center gap-2 transition"
              >
                {emailMode === 'create' ? <UserPlus className="w-4 h-4" /> : <LogIn className="w-4 h-4" />}
                {emailMode === 'create' ? 'Create Student Account' : 'Sign In with Email'}
              </button>
            </form>
          )}

          <p className="text-[10px] font-math text-cyber-muted flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-cyber-cyan shrink-0" />
            Each student’s avatar, bio, hobbies, and K–8 mastery progress are saved separately.
          </p>

          {!activeStudent && (
            <button
              type="button"
              onClick={onClose}
              className="w-full py-2 rounded-xl border border-cyber-border bg-[#090d16] hover:border-cyber-amber/60 text-xs font-math text-cyber-muted hover:text-white transition"
            >
              Continue as Guest (temporary — progress resets when you leave)
            </button>
          )}

          {/* Saved Students Switcher */}
          {accounts.length > 0 && (
            <div className="pt-3 border-t border-cyber-border">
              <div className="text-[11px] font-math font-bold text-cyber-amber uppercase mb-2">
                Saved Students on This Device ({accounts.length})
              </div>
              <div className="space-y-1.5 max-h-36 overflow-y-auto">
                {accounts.map((acc) => {
                  const isCurrent = acc.id === activeStudent?.id;
                  return (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => {
                        onSwitchAccount(acc.id);
                        onClose();
                      }}
                      className={`w-full p-2 rounded-xl border text-left flex items-center justify-between gap-2 transition ${
                        isCurrent
                          ? 'border-cyber-cyan bg-cyber-cyan/10'
                          : 'border-cyber-border bg-[#090d16] hover:border-cyber-amber/60'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <PixelAvatar avatar={acc.profile.avatar} size={28} />
                        <div className="min-w-0">
                          <div className="text-xs font-math font-bold text-white truncate">
                            {acc.name}
                          </div>
                          <div className="text-[10px] font-math text-cyber-muted truncate">
                            {acc.email} · {acc.progress.completedNodeIds.length} lessons
                          </div>
                        </div>
                      </div>
                      <span className="text-[10px] font-math font-bold px-2 py-0.5 rounded bg-cyber-panelAlt text-cyber-cyan shrink-0">
                        {isCurrent ? 'ACTIVE' : 'SWITCH'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
