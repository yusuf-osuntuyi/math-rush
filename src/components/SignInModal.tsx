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
  Trash2,
} from 'lucide-react';
import { AuthProvider, StudentAccount, validateSimplePassword } from '../data/studentStore';
import { PixelAvatar } from './PixelAvatar';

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
  onRemoveAccount: (studentId: string) => void;
}

export const SignInModal: React.FC<SignInModalProps> = ({
  isOpen,
  onClose,
  accounts,
  activeStudent,
  onSignIn,
  onSwitchAccount,
  onSignOut,
  onRemoveAccount,
}) => {
  const [mode, setMode] = useState<'create' | 'signin'>('create');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [confirmRemoveId, setConfirmRemoveId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const passwordCheck = validateSimplePassword(password);
  const hasMinLen = password.length >= 6;
  const hasLetterAndNumber = /[A-Za-z]/.test(password) && /\d/.test(password);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedEmail = email.trim().toLowerCase();
    const trimmedName = name.trim();

    if (!trimmedEmail || !trimmedEmail.includes('@') || !trimmedEmail.includes('.')) {
      setError('Please enter a valid email address.');
      return;
    }

    const existing = accounts.find((a) => a.email === trimmedEmail);

    if (mode === 'create' && !existing) {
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
                    {activeStudent.email}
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

          {/* Create Account / Sign In Tabs */}
          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#090d16] border border-cyber-border">
            <button
              type="button"
              onClick={() => {
                setMode('create');
                setError(null);
              }}
              className={`py-2 px-3 rounded-lg text-xs font-math font-bold flex items-center justify-center gap-1.5 transition ${
                mode === 'create'
                  ? 'bg-cyber-cyan text-[#090d16] shadow-cyanGlow'
                  : 'text-cyber-muted hover:text-white'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              Create Account
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signin');
                setError(null);
              }}
              className={`py-2 px-3 rounded-lg text-xs font-math font-bold flex items-center justify-center gap-1.5 transition ${
                mode === 'signin'
                  ? 'bg-cyber-amber text-[#090d16] shadow-amberGlow'
                  : 'text-cyber-muted hover:text-white'
              }`}
            >
              <LogIn className="w-3.5 h-3.5" />
              Sign In
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="block text-[11px] font-math text-cyber-muted mb-1 flex items-center gap-1">
                <Mail className="w-3 h-3 text-cyber-cyan" />
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@gmail.com or you@example.com"
                className="w-full rounded-lg border border-cyber-border bg-[#090d16] px-3 py-2 text-sm font-math text-white focus:border-cyber-cyan outline-none"
                required
              />
            </div>

            {mode === 'create' && (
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
                {mode === 'create' ? 'Create Password' : 'Password'}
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

              {mode === 'create' && (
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
              className={`w-full py-2.5 rounded-xl font-math font-bold text-sm flex items-center justify-center gap-2 transition ${
                mode === 'create'
                  ? 'bg-cyber-cyan text-[#090d16] hover:brightness-110 shadow-cyanGlow'
                  : 'bg-cyber-amber text-[#090d16] hover:brightness-110 shadow-amberGlow'
              }`}
            >
              {mode === 'create' ? <UserPlus className="w-4 h-4" /> : <LogIn className="w-4 h-4" />}
              {mode === 'create' ? 'Create Student Account' : 'Sign In'}
            </button>
          </form>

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
                  const isConfirming = confirmRemoveId === acc.id;
                  return (
                    <div
                      key={acc.id}
                      className={`w-full p-2 rounded-xl border flex items-center justify-between gap-2 transition ${
                        isCurrent
                          ? 'border-cyber-cyan bg-cyber-cyan/10'
                          : 'border-cyber-border bg-[#090d16]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          onSwitchAccount(acc.id);
                          onClose();
                        }}
                        className="flex-1 flex items-center gap-2 min-w-0 text-left hover:opacity-90"
                      >
                        <PixelAvatar avatar={acc.profile.avatar} size={28} />
                        <div className="min-w-0">
                          <div className="text-xs font-math font-bold text-white truncate">
                            {acc.name}
                          </div>
                          <div className="text-[10px] font-math text-cyber-muted truncate">
                            {acc.email} · {acc.progress.completedNodeIds.length} lessons
                          </div>
                        </div>
                      </button>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            onSwitchAccount(acc.id);
                            onClose();
                          }}
                          className="text-[10px] font-math font-bold px-2 py-0.5 rounded bg-cyber-panelAlt text-cyber-cyan"
                        >
                          {isCurrent ? 'ACTIVE' : 'SWITCH'}
                        </button>
                        {isConfirming ? (
                          <button
                            type="button"
                            onClick={() => {
                              onRemoveAccount(acc.id);
                              setConfirmRemoveId(null);
                            }}
                            className="text-[10px] font-math font-bold px-2 py-0.5 rounded bg-cyber-coral text-[#090d16]"
                          >
                            Confirm?
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmRemoveId(acc.id)}
                            title={`Remove ${acc.name} from this device`}
                            aria-label={`Remove ${acc.name} from this device`}
                            className="p-1 rounded text-cyber-muted hover:text-cyber-coral hover:bg-cyber-coral/10"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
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
