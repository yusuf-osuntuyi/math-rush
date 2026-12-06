import React, { useState, useEffect } from 'react';
import { X, Save, Sparkles, Plus, UserCheck, LogIn, Heart, Trash2, Settings } from 'lucide-react';
import {
  DynamicAvatarConfig,
  PRESET_HOBBIES,
  StudentAccount,
  StudentProfile,
} from '../data/studentStore';
import {
  AVATAR_ACCENTS,
  AVATAR_ACCESSORIES,
  AVATAR_BASES,
  PixelAvatar,
} from './PixelAvatar';

interface StudentProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  accounts: StudentAccount[];
  activeStudent: StudentAccount | null;
  guestName: string;
  guestProfile: StudentProfile;
  onSaveProfile: (name: string, profile: StudentProfile) => void;
  onOpenSignIn: () => void;
  onRemoveAccount: (studentId: string) => void;
}

export const StudentProfileModal: React.FC<StudentProfileModalProps> = ({
  isOpen,
  onClose,
  accounts,
  activeStudent,
  guestName,
  guestProfile,
  onSaveProfile,
  onOpenSignIn,
  onRemoveAccount,
}) => {
  const initialName = activeStudent?.name ?? guestName;
  const initialProfile = activeStudent?.profile ?? guestProfile;

  const [name, setName] = useState(initialName);
  const [bio, setBio] = useState(initialProfile.bio);
  const [favoriteSubject, setFavoriteSubject] = useState(initialProfile.favoriteSubject);
  const [hobbies, setHobbies] = useState<string[]>(initialProfile.hobbies);
  const [customHobby, setCustomHobby] = useState('');
  const [avatar, setAvatar] = useState<DynamicAvatarConfig>(initialProfile.avatar);
  const [confirmRemoveId, setConfirmRemoveId] = useState<string | null>(null);
  const [modalTab, setModalTab] = useState<'profile' | 'accounts'>('profile');

  useEffect(() => {
    if (isOpen) {
      const srcProfile = activeStudent?.profile ?? guestProfile;
      setName(activeStudent?.name ?? guestName);
      setBio(srcProfile.bio);
      setFavoriteSubject(srcProfile.favoriteSubject);
      setHobbies(srcProfile.hobbies);
      setAvatar(srcProfile.avatar);
      setCustomHobby('');
      setConfirmRemoveId(null);
      setModalTab('profile');
    }
  }, [isOpen, activeStudent, guestName, guestProfile]);

  if (!isOpen) return null;

  const toggleHobby = (hobby: string) => {
    setHobbies((prev) =>
      prev.includes(hobby) ? prev.filter((h) => h !== hobby) : [...prev, hobby]
    );
  };

  const addCustomHobby = () => {
    const trimmed = customHobby.trim();
    if (!trimmed) return;
    if (!hobbies.includes(trimmed)) {
      setHobbies((prev) => [...prev, trimmed]);
    }
    setCustomHobby('');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile(name.trim() || 'Player 1', {
      bio: bio.trim(),
      hobbies,
      favoriteSubject: favoriteSubject.trim() || 'Math Puzzles',
      avatar,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-3">
      <div className="w-full max-w-xl rounded-2xl border border-cyber-cyan/50 bg-[#0d1424] text-cyber-text shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-cyber-border bg-cyber-panel shrink-0">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-cyber-amber" />
            <h2 className="pixel-header text-xs text-cyber-cyan">STUDENT PROFILE & AVATAR STUDIO</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Student Profile"
            className="p-1 rounded-lg text-cyber-muted hover:text-white hover:bg-cyber-panelAlt"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Tab Switcher */}
        <div className="grid grid-cols-2 gap-2 p-2 border-b border-cyber-border bg-[#090d16] shrink-0">
          <button
            type="button"
            onClick={() => setModalTab('profile')}
            className={`py-1.5 px-3 rounded-lg text-xs font-math font-bold flex items-center justify-center gap-1.5 transition ${
              modalTab === 'profile'
                ? 'bg-cyber-cyan text-[#090d16] shadow-cyanGlow'
                : 'text-cyber-muted hover:text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Profile & Avatar
          </button>
          <button
            type="button"
            onClick={() => setModalTab('accounts')}
            className={`py-1.5 px-3 rounded-lg text-xs font-math font-bold flex items-center justify-center gap-1.5 transition ${
              modalTab === 'accounts'
                ? 'bg-cyber-coral text-[#090d16]'
                : 'text-cyber-muted hover:text-white'
            }`}
          >
            <Settings className="w-3.5 h-3.5" />
            Account Settings ({accounts.length})
          </button>
        </div>

        {modalTab === 'accounts' ? (
          <div className="p-4 space-y-3 overflow-y-auto">
            <div className="text-xs font-math font-bold text-cyber-coral uppercase flex items-center gap-1.5">
              <Settings className="w-4 h-4" />
              Remove Saved Accounts from This Device
            </div>
            <p className="text-xs font-math text-cyber-muted">
              Remove any student account and its saved progress, bio, hobbies, and avatar from this browser.
            </p>
            {accounts.length === 0 ? (
              <div className="p-4 rounded-xl border border-cyber-border bg-[#090d16] text-center space-y-2">
                <div className="text-xs font-math text-cyber-muted">
                  No saved student accounts on this device yet.
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenSignIn();
                  }}
                  className="px-3 py-1.5 rounded-lg border border-cyber-cyan/60 bg-cyber-cyan/15 text-cyber-cyan text-xs font-math font-bold inline-flex items-center gap-1.5"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  Open Sign-In Portal
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                {accounts.map((acc) => {
                  const isCurrent = acc.id === activeStudent?.id;
                  const isConfirming = confirmRemoveId === acc.id;
                  return (
                    <div
                      key={acc.id}
                      className={`p-3 rounded-xl border flex items-center justify-between gap-2 ${
                        isCurrent
                          ? 'border-cyber-cyan/50 bg-cyber-cyan/10'
                          : 'border-cyber-border bg-[#090d16]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <PixelAvatar avatar={acc.profile.avatar} size={32} />
                        <div className="min-w-0">
                          <div className="text-xs font-math font-bold text-white truncate">
                            {acc.name} {isCurrent ? '(Active)' : ''}
                          </div>
                          <div className="text-[11px] font-math text-cyber-muted truncate">
                            {acc.email} · {acc.progress.completedNodeIds.length} lessons
                          </div>
                        </div>
                      </div>
                      {isConfirming ? (
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              onRemoveAccount(acc.id);
                              setConfirmRemoveId(null);
                              if (isCurrent) onClose();
                            }}
                            className="px-2.5 py-1 rounded-lg bg-cyber-coral text-[#090d16] text-xs font-math font-bold"
                          >
                            Confirm Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmRemoveId(null)}
                            className="px-2 py-1 rounded-lg border border-cyber-border text-cyber-muted text-xs font-math"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmRemoveId(acc.id)}
                          className="px-3 py-1.5 rounded-lg border border-cyber-coral/60 text-cyber-coral text-xs font-math font-bold hover:bg-cyber-coral/15 flex items-center gap-1.5 shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Remove Account
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
        <form onSubmit={handleSave} className="p-4 space-y-4 overflow-y-auto">
          {/* Account Status + Live Avatar Preview */}
          <div className="flex flex-col sm:flex-row items-center gap-4 p-3.5 rounded-xl border border-cyber-border bg-[#090d16]">
            <div className="p-3 rounded-2xl border border-cyber-cyan/40 bg-cyber-panelAlt/60 flex flex-col items-center gap-1.5 shrink-0">
              <PixelAvatar avatar={avatar} size={76} animate />
              <span className="text-[10px] font-math text-cyber-cyan uppercase tracking-wider">
                Live Preview
              </span>
            </div>

            <div className="flex-1 w-full space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                {activeStudent ? (
                  <span className="text-[11px] font-math text-cyber-cyan flex items-center gap-1 min-w-0 truncate">
                    <UserCheck className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{activeStudent.email}</span>
                  </span>
                ) : (
                  <span className="text-[11px] font-math text-cyber-amber">
                    Playing as Guest (local only)
                  </span>
                )}
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenSignIn();
                    }}
                    className="px-2.5 py-1 rounded-lg border border-cyber-cyan/50 bg-cyber-cyan/10 text-cyber-cyan text-[11px] font-math font-bold flex items-center gap-1 hover:bg-cyber-cyan/20"
                  >
                    <LogIn className="w-3 h-3" />
                    {activeStudent ? 'Switch Account' : 'Sign In'}
                  </button>
                  {activeStudent ? (
                    confirmRemoveId === activeStudent.id ? (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            onRemoveAccount(activeStudent.id);
                            setConfirmRemoveId(null);
                            onClose();
                          }}
                          className="px-2 py-1 rounded-lg bg-cyber-coral text-[#090d16] text-[11px] font-math font-bold"
                        >
                          Confirm?
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmRemoveId(null)}
                          className="px-2 py-1 rounded-lg border border-cyber-border text-cyber-muted text-[11px] font-math"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmRemoveId(activeStudent.id)}
                        className="px-2.5 py-1 rounded-lg border border-cyber-coral/50 bg-cyber-coral/10 text-cyber-coral text-[11px] font-math font-bold flex items-center gap-1 hover:bg-cyber-coral/20"
                      >
                        <Trash2 className="w-3 h-3" />
                        Remove Account
                      </button>
                    )
                  ) : (
                    <button
                      type="button"
                      onClick={() => setModalTab('accounts')}
                      className="px-2.5 py-1 rounded-lg border border-cyber-coral/50 bg-cyber-coral/10 text-cyber-coral text-[11px] font-math font-bold flex items-center gap-1 hover:bg-cyber-coral/20"
                    >
                      <Trash2 className="w-3 h-3" />
                      Remove Account
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-math text-cyber-muted mb-1">
                  Display Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={28}
                  placeholder="Your Student Name"
                  className="w-full rounded-lg border border-cyber-border bg-cyber-panel px-3 py-1.5 text-sm font-math text-white focus:border-cyber-cyan outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-math text-cyber-muted mb-1">
                  Favorite Math Topic
                </label>
                <input
                  type="text"
                  value={favoriteSubject}
                  onChange={(e) => setFavoriteSubject(e.target.value)}
                  maxLength={40}
                  placeholder="e.g., Fractions, Geometry, Algebra"
                  className="w-full rounded-lg border border-cyber-border bg-cyber-panel px-3 py-1.5 text-xs font-math text-white focus:border-cyber-cyan outline-none"
                />
              </div>
            </div>
          </div>

          {/* Dynamic Avatar Picker */}
          <div className="space-y-2.5 p-3.5 rounded-xl border border-cyber-border bg-[#090d16]">
            <div className="text-xs font-math font-bold text-cyber-amber uppercase">
              1. Pick Your Dynamic Avatar
            </div>
            <div className="grid grid-cols-4 gap-2">
              {AVATAR_BASES.map((b) => {
                const selected = avatar.base === b.id;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setAvatar((prev) => ({ ...prev, base: b.id }))}
                    className={`p-2 rounded-xl border flex flex-col items-center gap-1 transition ${
                      selected
                        ? 'border-cyber-cyan bg-cyber-cyan/15 shadow-cyanGlow'
                        : 'border-cyber-border bg-cyber-panel hover:border-cyber-amber/50'
                    }`}
                  >
                    <PixelAvatar avatar={{ ...avatar, base: b.id }} size={34} />
                    <span className="text-[10px] font-math text-white truncate w-full text-center">
                      {b.label}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <div className="text-[11px] font-math text-cyber-muted mb-1.5">Neon Accent Color</div>
                <div className="flex flex-wrap gap-1.5">
                  {AVATAR_ACCENTS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setAvatar((prev) => ({ ...prev, accent: c.id }))}
                      title={c.label}
                      className={`w-7 h-7 rounded-full border-2 transition ${
                        avatar.accent === c.id ? 'border-white scale-110' : 'border-transparent opacity-75 hover:opacity-100'
                      }`}
                      style={{ backgroundColor: c.hex }}
                    />
                  ))}
                </div>
              </div>

              <div>
                <div className="text-[11px] font-math text-cyber-muted mb-1.5">Accessory</div>
                <div className="flex flex-wrap gap-1.5">
                  {AVATAR_ACCESSORIES.map((acc) => (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => setAvatar((prev) => ({ ...prev, accessory: acc.id }))}
                      className={`px-2 py-1 rounded-lg border text-[11px] font-math font-bold transition ${
                        avatar.accessory === acc.id
                          ? 'border-cyber-amber bg-cyber-amber/20 text-cyber-amber'
                          : 'border-cyber-border bg-cyber-panel text-cyber-muted hover:text-white'
                      }`}
                    >
                      {acc.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Bio */}
          <div>
            <label className="block text-xs font-math font-bold text-cyber-cyan uppercase mb-1">
              2. About Me (Bio)
            </label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={2}
              maxLength={180}
              placeholder="Tell your classmates and tutor a little about yourself, your goals, or a fun fact!"
              className="w-full rounded-xl border border-cyber-border bg-[#090d16] px-3 py-2 text-xs font-math text-white focus:border-cyber-cyan outline-none resize-none"
            />
          </div>

          {/* Hobbies */}
          <div>
            <label className="block text-xs font-math font-bold text-cyber-amber uppercase mb-1.5 flex items-center gap-1.5">
              <Heart className="w-3.5 h-3.5 text-cyber-coral" />
              3. Hobbies & Interests
            </label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {PRESET_HOBBIES.map((hobby) => {
                const active = hobbies.includes(hobby);
                return (
                  <button
                    key={hobby}
                    type="button"
                    onClick={() => toggleHobby(hobby)}
                    className={`px-2.5 py-1 rounded-full border text-[11px] font-math transition ${
                      active
                        ? 'border-cyber-cyan bg-cyber-cyan/20 text-cyber-cyan font-bold'
                        : 'border-cyber-border bg-[#090d16] text-cyber-muted hover:text-white'
                    }`}
                  >
                    {active ? `✓ ${hobby}` : hobby}
                  </button>
                );
              })}
              {hobbies
                .filter((h) => !PRESET_HOBBIES.includes(h))
                .map((custom) => (
                  <button
                    key={custom}
                    type="button"
                    onClick={() => toggleHobby(custom)}
                    className="px-2.5 py-1 rounded-full border border-cyber-amber bg-cyber-amber/20 text-cyber-amber text-[11px] font-math font-bold"
                  >
                    ✓ {custom} ×
                  </button>
                ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={customHobby}
                onChange={(e) => setCustomHobby(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addCustomHobby();
                  }
                }}
                placeholder="Add another hobby (e.g., Chess, Robotics)..."
                maxLength={24}
                className="flex-1 rounded-lg border border-cyber-border bg-[#090d16] px-3 py-1.5 text-xs font-math text-white focus:border-cyber-cyan outline-none"
              />
              <button
                type="button"
                onClick={addCustomHobby}
                className="px-3 py-1.5 rounded-lg border border-cyber-amber/60 bg-cyber-amber/15 text-cyber-amber text-xs font-math font-bold flex items-center gap-1 hover:bg-cyber-amber/25"
              >
                <Plus className="w-3.5 h-3.5" />
                Add
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-cyber-cyan text-[#090d16] font-math font-bold text-sm flex items-center justify-center gap-2 hover:brightness-110 shadow-cyanGlow"
          >
            <Save className="w-4 h-4" />
            Save Student Profile
          </button>
        </form>
        )}
      </div>
    </div>
  );
};
