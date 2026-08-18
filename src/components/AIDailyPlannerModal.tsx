import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Sparkles, 
  Calendar, 
  Clock, 
  Check, 
  RefreshCw, 
  X, 
  Zap, 
  ArrowRight,
  Flame,
  Brain
} from 'lucide-react';
import { AIDailyPlan, Task, CalendarEvent } from '../types';
import { api } from '../services/api';
import { sounds } from '../services/sound';
import { useToast } from './NotificationToast';

interface AIDailyPlannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  tasks: Task[];
  events: CalendarEvent[];
  onStartFocusOnTask?: (taskId: string) => void;
}

export const AIDailyPlannerModal: React.FC<AIDailyPlannerModalProps> = ({
  isOpen,
  onClose,
  tasks,
  events,
  onStartFocusOnTask,
}) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState<AIDailyPlan | null>(null);

  const fetchPlan = async () => {
    setLoading(true);
    sounds.playDrop();
    try {
      const res = await api.planDay();
      setPlan(res.plan);
    } catch (err) {
      console.error(err);
      showToast('Error', 'Could not generate AI schedule. Try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && !plan) {
      fetchPlan();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const getBlockTypeBadge = (type: string) => {
    switch (type) {
      case 'deep_work':
        return <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-black text-white dark:bg-white dark:text-black">⚡ Deep Work</span>;
      case 'meeting':
        return <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200">🗓️ Event</span>;
      case 'review':
        return <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-200">🔍 Review</span>;
      case 'break':
        return <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200">☕ Break</span>;
      default:
        return <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-gray-100 text-gray-800">📌 Task</span>;
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white dark:bg-slate-900 rounded-[36px] shadow-2xl border border-[#EEEEEE] dark:border-slate-800 max-w-2xl w-full overflow-hidden p-6 sm:p-8 space-y-6 max-h-[90vh] flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#F0F0F0] dark:border-slate-800 pb-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-black text-white dark:bg-white dark:text-black flex items-center justify-center shadow-md">
              <Brain className="w-5 h-5 text-[#FF3B30]" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[#888]">
                Intelligent Daily Scheduling
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-[#121212] dark:text-white tracking-tight">
                AI Daily Focus Plan
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={fetchPlan}
              disabled={loading}
              className="p-2.5 rounded-xl bg-[#F5F5F5] dark:bg-slate-800 text-[#888] hover:text-black dark:hover:text-white transition-colors"
              title="Regenerate Plan"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>

            <button
              onClick={onClose}
              className="p-2.5 rounded-xl bg-[#F5F5F5] dark:bg-slate-800 text-[#888] hover:text-black dark:hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="overflow-y-auto space-y-5 pr-1 flex-1">
          {loading ? (
            <div className="py-20 text-center space-y-4">
              <div className="w-12 h-12 border-4 border-black dark:border-white border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-xs font-black uppercase tracking-widest text-[#888]">
                Analyzing workload & generating optimal blocks...
              </p>
            </div>
          ) : plan ? (
            <>
              {/* Strategic Headline Card */}
              <div className="p-5 rounded-3xl bg-[#FAFAFA] dark:bg-slate-800/80 border border-[#EAEAEA] dark:border-slate-700 space-y-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#FF3B30]" />
                  <h3 className="text-sm font-black uppercase tracking-wider text-[#121212] dark:text-white">
                    {plan.headline}
                  </h3>
                </div>
                <p className="text-xs text-[#666] dark:text-slate-300 font-medium leading-relaxed">
                  {plan.rationale}
                </p>
                {plan.topPriorityAdvice && (
                  <div className="pt-2 text-xs font-bold text-[#FF3B30] flex items-center gap-1.5">
                    <Flame className="w-3.5 h-3.5" />
                    <span>Focus Tip: {plan.topPriorityAdvice}</span>
                  </div>
                )}
              </div>

              {/* Blocks Timeline */}
              <div className="space-y-3">
                <div className="text-[11px] font-black uppercase tracking-[0.2em] text-[#888]">
                  Today's Time-Blocked Schedule
                </div>

                <div className="space-y-2.5">
                  {plan.blocks.map((block) => (
                    <div
                      key={block.id}
                      className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-[#EEEEEE] dark:border-slate-800 hover:border-black/30 dark:hover:border-white/30 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-black font-mono text-[#888] flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {block.timeSlot}
                          </span>
                          {getBlockTypeBadge(block.type)}
                          <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-[#F0F0F0] dark:bg-slate-800 text-[#666] dark:text-slate-300">
                            {block.category}
                          </span>
                        </div>

                        <h4 className="text-sm font-black text-[#121212] dark:text-white tracking-tight">
                          {block.title}
                        </h4>
                        {block.notes && (
                          <p className="text-xs text-[#777] dark:text-slate-400 font-medium">
                            {block.notes}
                          </p>
                        )}
                      </div>

                      {block.associatedTaskId && onStartFocusOnTask && (
                        <button
                          onClick={() => {
                            onStartFocusOnTask(block.associatedTaskId!);
                            onClose();
                          }}
                          className="px-3.5 py-1.5 rounded-xl bg-black text-white dark:bg-white dark:text-black text-[11px] font-black uppercase tracking-wider flex items-center gap-1 hover:scale-105 transition-transform shrink-0 self-start sm:self-center"
                        >
                          <Zap className="w-3 h-3 fill-current" />
                          <span>Start Focus</span>
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : null}
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-[#F0F0F0] dark:border-slate-800 flex items-center justify-between shrink-0">
          <span className="text-[11px] text-[#888] font-bold">
            Based on your active tasks and events
          </span>
          <button
            onClick={onClose}
            className="px-6 py-2.5 text-xs font-black uppercase tracking-wider text-white bg-black dark:bg-white dark:text-black rounded-xl"
          >
            Done
          </button>
        </div>
      </motion.div>
    </div>
  );
};
