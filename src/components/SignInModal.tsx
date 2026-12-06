import React, { useState } from 'react';
import { X, Mail, LogIn, UserPlus, Sparkles, CheckCircle2, ShieldCheck } from 'lucide-react';
import { AuthProvider, StudentAccount } from '../data/studentStore';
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
    passcode?: string;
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
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedEmail = email.trim().toLowerCase();
    const trimmedName = name.trim();

    if (!trimmedEmail || !trimmedEmail.includes('@') || !trimmedEmail.includes('.')) {
      setError('Please enter a valid email address.');
      return;
    }

    if (tab === 'google' && !trimmedEmail.endsWith('@gmail.com') && !trimmedEmail.includes('.edu')) {
      // Allow Google Workspace / school domains too, just require a valid email
    }

    const existing = accounts.find((a) => a.email === trimmedEmail);
    if (!existing && !trimmedName) {
      setError('Please enter your display name so we can set up your profile!');
      return;
    }

    const result = onSignIn({
      name: trimmedName || existing?.name || trimmedEmail.split('@')[0],
      email: trimmedEmail,
      provider: tab,
      passcode: passcode.trim() || undefined,
    });

    if (!result.ok) {
      setError(result.error ?? 'Unable to sign in. Please check your details.');
      return;
    }

    setName('');
    setEmail('');
    setPasscode('');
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

        <div className="p-4 space-y-4 max-h-[82vh] overflow-y-auto">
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

          {/* Sign-In Form */}
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="block text-[11px] font-math text-cyber-muted mb-1">
                {tab === 'google' ? 'Google / School Email' : 'Personal Email Address'}
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={tab === 'google' ? 'student@gmail.com' : 'you@example.com'}
                className="w-full rounded-lg border border-cyber-border bg-[#090d16] px-3 py-2 text-sm font-math text-white focus:border-cyber-cyan outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-[11px] font-math text-cyber-muted mb-1">
                Student Name (for new accounts)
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

            {tab === 'email' && (
              <div>
                <label className="block text-[11px] font-math text-cyber-muted mb-1">
                  Optional 4-Digit Student PIN (for shared devices)
                </label>
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Optional PIN (e.g. 1234)"
                  className="w-full rounded-lg border border-cyber-border bg-[#090d16] px-3 py-2 text-sm font-math text-white focus:border-cyber-cyan outline-none"
                />
              </div>
            )}

            {error && (
              <div className="p-2.5 rounded-lg border border-cyber-coral/60 bg-cyber-coral/15 text-cyber-coral text-xs font-math">
                {error}
              </div>
            )}

            <button
              type="submit"
              className={`w-full py-2.5 rounded-xl font-math font-bold text-sm flex items-center justify-center gap-2 transition ${
                tab === 'google'
                  ? 'bg-white text-[#090d16] hover:bg-slate-100'
                  : 'bg-cyber-cyan text-[#090d16] hover:brightness-110 shadow-cyanGlow'
              }`}
            >
              {tab === 'google' ? <LogIn className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
              {tab === 'google' ? 'Continue with Google Account' : 'Sign In / Create Account'}
            </button>

            <p className="text-[10px] font-math text-cyber-muted flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-cyber-cyan shrink-0" />
              Each student’s avatar, bio, hobbies, and K–8 mastery progress are saved separately.
            </p>
          </form>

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
