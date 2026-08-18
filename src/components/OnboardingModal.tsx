import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Sparkles, GraduationCap, Building2, User as UserIcon, Check, ArrowRight } from 'lucide-react';
import { User } from '../types';
import { sounds } from '../services/sound';

interface OnboardingModalProps {
  isOpen: boolean;
  onComplete: (profile: Partial<User>) => void;
}

const AVATAR_OPTIONS = [
  '🎓', '🚀', '💡', '📚', '⚡', '💻', '🎨', '🔬', '🌟', '🧠'
];

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  isOpen,
  onComplete,
}) => {
  const [name, setName] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState('🎓');
  const [university, setUniversity] = useState('');
  const [major, setMajor] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter your name to personalize your workspace.');
      return;
    }

    sounds.playSuccess();
    onComplete({
      name: name.trim(),
      avatar: selectedAvatar,
      university: university.trim(),
      major: major.trim(),
      role: major.trim() || 'Student',
      onboardingCompleted: true,
    });
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white dark:bg-slate-900 rounded-[36px] shadow-2xl border border-[#EEEEEE] dark:border-slate-800 max-w-lg w-full overflow-hidden p-8 sm:p-10 space-y-6"
      >
        {/* Header Icon & Title */}
        <div className="space-y-3 text-center">
          <div className="w-16 h-16 rounded-3xl bg-black text-white dark:bg-white dark:text-black flex items-center justify-center mx-auto shadow-lg">
            <Sparkles className="w-8 h-8 text-[#FF3B30]" />
          </div>
          <div>
            <span className="text-[11px] font-black uppercase tracking-[0.25em] text-[#888] dark:text-slate-400">
              Welcome to DayFlow AI
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-[#121212] dark:text-white tracking-[-0.04em] mt-1">
              Set Up Your Profile
            </h2>
            <p className="text-xs sm:text-sm text-[#777] dark:text-slate-400 font-medium mt-1 max-w-sm mx-auto">
              Tell DayFlow your name and campus/role so AI can personalize greetings, schedules, and priorities.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Name Field */}
          <div>
            <label className="block text-xs font-black uppercase tracking-[0.2em] text-[#888] dark:text-slate-400 mb-1.5">
              Your Name *
            </label>
            <div className="relative">
              <input
                type="text"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (error) setError('');
                }}
                placeholder="e.g. Jordan Rivera"
                className="w-full text-base font-bold text-[#121212] dark:text-white bg-[#FAFAFA] dark:bg-slate-800 border border-[#EAEAEA] dark:border-slate-700 rounded-2xl px-4 py-3 outline-none focus:border-black dark:focus:border-white transition-colors"
                autoFocus
              />
            </div>
            {error && <p className="text-xs text-[#FF3B30] font-bold mt-1">{error}</p>}
          </div>

          {/* Avatar Icon Selector */}
          <div>
            <label className="block text-xs font-black uppercase tracking-[0.2em] text-[#888] dark:text-slate-400 mb-2">
              Choose Avatar
            </label>
            <div className="flex items-center justify-between gap-1.5 p-2 bg-[#FAFAFA] dark:bg-slate-800/80 rounded-2xl border border-[#EAEAEA] dark:border-slate-700">
              {AVATAR_OPTIONS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => setSelectedAvatar(emoji)}
                  className={`w-9 h-9 rounded-xl flex items-center justify-center text-lg transition-transform ${
                    selectedAvatar === emoji
                      ? 'bg-black text-white dark:bg-white scale-110 shadow-sm'
                      : 'hover:bg-[#EAEAEA] dark:hover:bg-slate-700'
                  }`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          {/* University / Company */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-black uppercase tracking-[0.2em] text-[#888] dark:text-slate-400 mb-1.5">
                University / Organization
              </label>
              <input
                type="text"
                value={university}
                onChange={(e) => setUniversity(e.target.value)}
                placeholder="e.g. UC Berkeley"
                className="w-full text-xs font-bold text-[#121212] dark:text-white bg-[#FAFAFA] dark:bg-slate-800 border border-[#EAEAEA] dark:border-slate-700 rounded-2xl px-4 py-3 outline-none focus:border-black dark:focus:border-white"
              />
            </div>

            {/* Major / Role */}
            <div>
              <label className="block text-xs font-black uppercase tracking-[0.2em] text-[#888] dark:text-slate-400 mb-1.5">
                Degree / Course / Role
              </label>
              <input
                type="text"
                value={major}
                onChange={(e) => setMajor(e.target.value)}
                placeholder="e.g. Computer Science"
                className="w-full text-xs font-bold text-[#121212] dark:text-white bg-[#FAFAFA] dark:bg-slate-800 border border-[#EAEAEA] dark:border-slate-700 rounded-2xl px-4 py-3 outline-none focus:border-black dark:focus:border-white"
              />
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-3">
            <button
              type="submit"
              className="w-full py-4 text-sm font-black uppercase tracking-wider text-white bg-black hover:bg-[#222] dark:bg-white dark:text-black dark:hover:bg-slate-100 rounded-2xl shadow-xl transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2"
            >
              <span>Get Started</span>
              <ArrowRight className="w-4 h-4 stroke-[3]" />
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};
