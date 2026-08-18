import React, { useState } from 'react';
import { 
  Settings as SettingsIcon, 
  Volume2, 
  VolumeX, 
  GraduationCap, 
  Sparkles, 
  RotateCcw, 
  Download, 
  Zap,
  Check,
  User as UserIcon,
  Sun,
  Moon,
  Trash2,
  HelpCircle,
  Clock,
  ShieldCheck,
  Brain
} from 'lucide-react';
import { UserSettings, UserProfile } from '../types';
import { sounds } from '../services/sound';
import { useToast } from './NotificationToast';

interface SettingsViewProps {
  settings: UserSettings;
  profile?: UserProfile | null;
  onUpdateSettings: (updates: Partial<UserSettings>) => void;
  onUpdateProfile?: (profile: UserProfile) => void;
  onOpenOnboarding?: () => void;
  onResetData: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  profile,
  onUpdateSettings,
  onUpdateProfile,
  onOpenOnboarding,
  onResetData,
}) => {
  const { showToast } = useToast();
  const [name, setName] = useState(profile?.name || settings.name);
  const [university, setUniversity] = useState(profile?.university || settings.university);
  const [major, setMajor] = useState(profile?.major || settings.major);
  const [graduationYear, setGraduationYear] = useState(profile?.graduationYear || '2027');
  const [studyGoal, setStudyGoal] = useState(profile?.studyGoal || 'Ace exams and manage deadlines without burnout');
  const [dailyBriefingTime, setDailyBriefingTime] = useState(settings.dailyBriefingTime);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSettings({
      name,
      university,
      major,
      dailyBriefingTime,
    });
    if (onUpdateProfile && profile) {
      onUpdateProfile({
        ...profile,
        name,
        university,
        major,
        graduationYear,
        studyGoal,
      });
    }
    sounds.playTaskComplete();
    showToast('Profile Updated', 'Your student profile has been saved.', 'success');
  };

  const handleExportData = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(
      JSON.stringify(
        {
          exportedAt: new Date().toISOString(),
          settings,
          profile,
          app: 'DayFlow AI',
        },
        null,
        2
      )
    );
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `DayFlow_backup_${new Date().toISOString().slice(0,10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showToast('Export Ready', 'Downloaded DayFlow backup JSON.', 'success');
  };

  return (
    <div className="space-y-8 pb-16 max-w-4xl">
      {/* Header */}
      <div className="border-b border-[#EAEAEA] dark:border-slate-800 pb-6">
        <div className="text-xs font-black uppercase tracking-[0.2em] text-[#888] dark:text-slate-400 mb-1">
          Preferences
        </div>
        <h1 className="text-4xl sm:text-5xl font-black text-[#121212] dark:text-white tracking-[-0.05em]">
          Settings
        </h1>
        <p className="text-sm text-[#888] dark:text-slate-400 font-medium mt-1">
          Personalize your student identity, audio cues, and Gemini AI parsing preferences.
        </p>
      </div>

      {/* Student Profile Section */}
      <form onSubmit={handleSaveProfile} className="p-8 rounded-[32px] bg-white dark:bg-slate-900 border border-[#EEEEEE] dark:border-slate-800 shadow-sm space-y-6">
        <div className="flex items-center justify-between border-b border-[#F0F0F0] dark:border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-black text-white dark:bg-white dark:text-black flex items-center justify-center font-black">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-black text-[#121212] dark:text-white tracking-tight">
                Student Profile
              </h2>
              <p className="text-xs text-[#888] font-semibold">Personalizes AI greetings, task context, and study plans.</p>
            </div>
          </div>

          {onOpenOnboarding && (
            <button
              type="button"
              onClick={onOpenOnboarding}
              className="text-xs font-black uppercase tracking-wider text-black dark:text-white hover:underline"
            >
              Re-run Setup Wizard
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-black uppercase tracking-[0.2em] text-[#888] mb-1.5">Your Name</label>
            <input
              type="text"
              value={name}
              placeholder="e.g. Maya Chen"
              onChange={(e) => setName(e.target.value)}
              className="w-full text-sm font-bold px-4 py-3 rounded-2xl border border-[#EAEAEA] dark:border-slate-700 bg-[#FAFAFA] dark:bg-slate-800 text-black dark:text-white outline-none focus:border-black"
            />
          </div>

          <div>
            <label className="block text-xs font-black uppercase tracking-[0.2em] text-[#888] mb-1.5">University / College</label>
            <input
              type="text"
              value={university}
              placeholder="e.g. Stanford University"
              onChange={(e) => setUniversity(e.target.value)}
              className="w-full text-sm font-bold px-4 py-3 rounded-2xl border border-[#EAEAEA] dark:border-slate-700 bg-[#FAFAFA] dark:bg-slate-800 text-black dark:text-white outline-none focus:border-black"
            />
          </div>

          <div>
            <label className="block text-xs font-black uppercase tracking-[0.2em] text-[#888] mb-1.5">Degree / Major</label>
            <input
              type="text"
              value={major}
              placeholder="e.g. Computer Science & AI"
              onChange={(e) => setMajor(e.target.value)}
              className="w-full text-sm font-bold px-4 py-3 rounded-2xl border border-[#EAEAEA] dark:border-slate-700 bg-[#FAFAFA] dark:bg-slate-800 text-black dark:text-white outline-none focus:border-black"
            />
          </div>

          <div>
            <label className="block text-xs font-black uppercase tracking-[0.2em] text-[#888] mb-1.5">Graduation Year</label>
            <input
              type="text"
              value={graduationYear}
              placeholder="e.g. 2027"
              onChange={(e) => setGraduationYear(e.target.value)}
              className="w-full text-sm font-bold px-4 py-3 rounded-2xl border border-[#EAEAEA] dark:border-slate-700 bg-[#FAFAFA] dark:bg-slate-800 text-black dark:text-white outline-none focus:border-black"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-black uppercase tracking-[0.2em] text-[#888] mb-1.5">Primary Study Goal</label>
            <input
              type="text"
              value={studyGoal}
              placeholder="e.g. Maintain a 3.8 GPA while having time for extracurriculars"
              onChange={(e) => setStudyGoal(e.target.value)}
              className="w-full text-sm font-bold px-4 py-3 rounded-2xl border border-[#EAEAEA] dark:border-slate-700 bg-[#FAFAFA] dark:bg-slate-800 text-black dark:text-white outline-none focus:border-black"
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="px-6 py-3 text-xs font-black uppercase tracking-wider text-white bg-black hover:bg-[#222] dark:bg-white dark:text-black rounded-2xl shadow-md transition-all flex items-center gap-1.5"
          >
            <Check className="w-4 h-4 stroke-[3]" />
            <span>Save Profile</span>
          </button>
        </div>
      </form>

      {/* Experience & Audio Feedback */}
      <div className="p-8 rounded-[32px] bg-white dark:bg-slate-900 border border-[#EEEEEE] dark:border-slate-800 shadow-sm space-y-6">
        <h2 className="text-lg font-black text-[#121212] dark:text-white border-b border-[#F0F0F0] dark:border-slate-800 pb-4">
          Experience & Feedback
        </h2>

        <div className="space-y-4">
          {/* Sound toggle */}
          <div className="flex items-center justify-between p-4 rounded-2xl bg-[#FAFAFA] dark:bg-slate-800/60 border border-[#EEEEEE] dark:border-slate-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-black text-white dark:bg-white dark:text-black flex items-center justify-center">
                {settings.soundEffectsEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
              </div>
              <div>
                <p className="text-sm font-bold text-[#121212] dark:text-white">Audio Chimes & Cues</p>
                <p className="text-xs text-[#888] font-medium">Plays gentle acoustic feedback on task completion, timer alarms, and drop extraction</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                const next = !settings.soundEffectsEnabled;
                sounds.setEnabled(next);
                onUpdateSettings({ soundEffectsEnabled: next });
                if (next) sounds.playSuccess();
              }}
              className={`w-12 h-7 rounded-full transition-colors relative cursor-pointer ${
                settings.soundEffectsEnabled ? 'bg-black dark:bg-white' : 'bg-[#DDD] dark:bg-slate-700'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full transition-transform absolute top-1 ${
                  settings.soundEffectsEnabled 
                    ? 'translate-x-6 bg-white dark:bg-black' 
                    : 'translate-x-1 bg-white'
                }`}
              />
            </button>
          </div>

          {/* AI Auto-categorization */}
          <div className="flex items-center justify-between p-4 rounded-2xl bg-[#FAFAFA] dark:bg-slate-800/60 border border-[#EEEEEE] dark:border-slate-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-black text-white dark:bg-white dark:text-black flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-[#FF3B30]" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#121212] dark:text-white">Smart Urgency & Priority Detection</p>
                <p className="text-xs text-[#888] font-medium">Automatically extracts deadlines and determines high vs normal priority</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onUpdateSettings({ autoCategorizeWithAI: !settings.autoCategorizeWithAI })}
              className={`w-12 h-7 rounded-full transition-colors relative cursor-pointer ${
                settings.autoCategorizeWithAI ? 'bg-black dark:bg-white' : 'bg-[#DDD] dark:bg-slate-700'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full transition-transform absolute top-1 ${
                  settings.autoCategorizeWithAI 
                    ? 'translate-x-6 bg-white dark:bg-black' 
                    : 'translate-x-1 bg-white'
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* AI Architecture & Privacy */}
      <div className="p-6 rounded-[32px] bg-black text-white dark:bg-[#18181b] shadow-xl space-y-3 border border-black dark:border-slate-800">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <h3 className="text-xs font-black uppercase tracking-[0.2em]">
              Security & AI Privacy
            </h3>
          </div>
          <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-[#FF3B30] text-white">
            Server-Side Gemini 2.5
          </span>
        </div>
        <p className="text-xs text-[#999] font-medium leading-relaxed">
          All image OCR, PDF syllabus breakdowns, voice transcribing, and smart scheduling are executed strictly through backend proxy endpoints. Your API keys are kept secure and never sent to client browsers.
        </p>
      </div>

      {/* Data Management & Demo Tools */}
      <div className="p-8 rounded-[32px] bg-white dark:bg-slate-900 border border-[#EEEEEE] dark:border-slate-800 shadow-sm space-y-5">
        <h2 className="text-lg font-black text-[#121212] dark:text-white border-b border-[#F0F0F0] dark:border-slate-800 pb-4">
          Data Management
        </h2>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onResetData}
            className="px-5 py-3 text-xs font-black uppercase tracking-wider text-black dark:text-white bg-[#F5F5F5] dark:bg-slate-800 hover:bg-[#EAEAEA] rounded-2xl flex items-center gap-2 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset Demo Workspace</span>
          </button>

          <button
            type="button"
            onClick={handleExportData}
            className="px-5 py-3 text-xs font-black uppercase tracking-wider text-white bg-black hover:bg-[#222] dark:bg-white dark:text-black rounded-2xl flex items-center gap-2 transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Export Backup (JSON)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
