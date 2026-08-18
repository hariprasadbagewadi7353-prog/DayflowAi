import React from 'react';
import { motion } from 'motion/react';
import { 
  Sparkles, 
  CheckSquare, 
  FileText, 
  Calendar, 
  Flame, 
  Brain, 
  X, 
  UploadCloud, 
  ArrowRight 
} from 'lucide-react';
import { sounds } from '../services/sound';

interface QuickCaptureModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectAction: (action: 'task' | 'note' | 'event' | 'drop' | 'focus' | 'planner') => void;
}

export const QuickCaptureModal: React.FC<QuickCaptureModalProps> = ({
  isOpen,
  onClose,
  onSelectAction,
}) => {
  if (!isOpen) return null;

  const actions = [
    {
      id: 'drop',
      title: 'Drop Anything (AI OCR)',
      description: 'Screenshots, PDFs, WhatsApp notices, audio memos',
      icon: Sparkles,
      color: 'bg-black text-white dark:bg-white dark:text-black',
      badge: 'Smart Multimodal',
    },
    {
      id: 'task',
      title: 'New Actionable Task',
      description: 'Add homework, project milestone, or deadline',
      icon: CheckSquare,
      color: 'bg-[#F5F5F5] dark:bg-slate-800 text-black dark:text-white',
      badge: 'CRUD + Reminders',
    },
    {
      id: 'note',
      title: 'New Study Note',
      description: 'Scratchpad, lecture formulas, meeting notes',
      icon: FileText,
      color: 'bg-[#F5F5F5] dark:bg-slate-800 text-black dark:text-white',
      badge: 'Knowledge',
    },
    {
      id: 'event',
      title: 'Calendar Event',
      description: 'Class, exam timing, workshop, or meeting',
      icon: Calendar,
      color: 'bg-[#F5F5F5] dark:bg-slate-800 text-black dark:text-white',
      badge: 'Agenda',
    },
    {
      id: 'focus',
      title: '25m Focus Sprint',
      description: 'Start distraction-free Pomodoro session',
      icon: Flame,
      color: 'bg-[#F5F5F5] dark:bg-slate-800 text-black dark:text-white',
      badge: 'Deep Work',
    },
    {
      id: 'planner',
      title: 'AI Daily Schedule',
      description: 'Intelligently time-block your day based on workload',
      icon: Brain,
      color: 'bg-[#F5F5F5] dark:bg-slate-800 text-black dark:text-white',
      badge: 'AI Planner',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white dark:bg-slate-900 rounded-[36px] shadow-2xl border border-[#EEEEEE] dark:border-slate-800 max-w-xl w-full p-6 sm:p-8 space-y-6"
      >
        <div className="flex items-center justify-between border-b border-[#F0F0F0] dark:border-slate-800 pb-4">
          <div>
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[#888]">
              Quick Action Hub
            </span>
            <h2 className="text-2xl font-black text-[#121212] dark:text-white tracking-tight">
              Create & Capture
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-2xl bg-[#F5F5F5] dark:bg-slate-800 text-[#888] hover:text-black dark:hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {actions.map((act) => {
            const Icon = act.icon;
            return (
              <button
                key={act.id}
                onClick={() => {
                  sounds.playDrop();
                  onSelectAction(act.id as any);
                  onClose();
                }}
                className="p-4 rounded-2xl border border-[#EAEAEA] dark:border-slate-800 bg-[#FAFAFA] dark:bg-slate-800/60 hover:bg-white dark:hover:bg-slate-800 hover:border-black/30 dark:hover:border-white/30 text-left transition-all hover:scale-[1.02] flex items-start gap-3.5 group shadow-xs"
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-xs ${act.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="space-y-0.5 flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-black text-[#121212] dark:text-white truncate">
                      {act.title}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#777] dark:text-slate-400 font-medium line-clamp-2 leading-tight">
                    {act.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
};
