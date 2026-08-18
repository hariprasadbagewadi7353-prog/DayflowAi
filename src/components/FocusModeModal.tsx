import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  X, 
  CheckCircle2, 
  Sparkles, 
  Flame, 
  Volume2, 
  VolumeX, 
  Coffee,
  Zap
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Task } from '../types';
import { sounds } from '../services/sound';
import { useToast } from './NotificationToast';

interface FocusModeModalProps {
  isOpen: boolean;
  onClose: () => void;
  tasks: Task[];
  onCompleteTask?: (task: Task) => void;
}

export const FocusModeModal: React.FC<FocusModeModalProps> = ({
  isOpen,
  onClose,
  tasks,
  onCompleteTask,
}) => {
  const { showToast } = useToast();
  const pendingTasks = tasks.filter(t => !t.completed);

  const [selectedTaskId, setSelectedTaskId] = useState<string>(pendingTasks[0]?.id || '');
  const [mode, setMode] = useState<'focus' | 'break'>('focus');
  const [totalSeconds, setTotalSeconds] = useState(25 * 60);
  const [secondsRemaining, setSecondsRemaining] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const [sessionsCompleted, setSessionsCompleted] = useState(0);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const selectedTask = tasks.find(t => t.id === selectedTaskId);

  // Sync selected task if none set
  useEffect(() => {
    if (!selectedTaskId && pendingTasks.length > 0) {
      setSelectedTaskId(pendingTasks[0].id);
    }
  }, [pendingTasks, selectedTaskId]);

  useEffect(() => {
    if (isActive && secondsRemaining > 0) {
      timerRef.current = setInterval(() => {
        setSecondsRemaining(prev => prev - 1);
      }, 1000);
    } else if (secondsRemaining === 0 && isActive) {
      setIsActive(false);
      if (timerRef.current) clearInterval(timerRef.current);

      if (mode === 'focus') {
        sounds.playSuccess();
        try {
          confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });
        } catch {}
        setSessionsCompleted(prev => prev + 1);
        showToast('Focus Interval Complete!', 'Great work! Take a 5-minute break.', 'success');
        setMode('break');
        setTotalSeconds(5 * 60);
        setSecondsRemaining(5 * 60);
      } else {
        sounds.playSuccess();
        showToast('Break Finished', 'Ready for the next focus sprint?', 'info');
        setMode('focus');
        setTotalSeconds(25 * 60);
        setSecondsRemaining(25 * 60);
      }
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive, secondsRemaining, mode, showToast]);

  if (!isOpen) return null;

  const handleStartPause = () => {
    sounds.playDrop();
    setIsActive(!isActive);
  };

  const handleReset = () => {
    sounds.playDrop();
    setIsActive(false);
    setSecondsRemaining(totalSeconds);
  };

  const handleSelectDuration = (minutes: number) => {
    sounds.playDrop();
    setIsActive(false);
    setTotalSeconds(minutes * 60);
    setSecondsRemaining(minutes * 60);
  };

  const handleFinishTask = () => {
    if (selectedTask && onCompleteTask) {
      onCompleteTask(selectedTask);
      sounds.playTaskComplete();
      try {
        confetti({ particleCount: 60, spread: 70, origin: { y: 0.6 } });
      } catch {}
      showToast('Task Done!', `"${selectedTask.title}" marked as completed.`, 'success');
      onClose();
    }
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const progressPercent = ((totalSeconds - secondsRemaining) / totalSeconds) * 100;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white dark:bg-slate-900 rounded-[36px] shadow-2xl border border-[#222] max-w-lg w-full overflow-hidden p-8 sm:p-10 space-y-8 text-center"
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-black uppercase tracking-[0.25em] px-3 py-1 rounded-full bg-black text-white dark:bg-white dark:text-black">
              {mode === 'focus' ? '🎯 Deep Work Mode' : '☕ Rest Break'}
            </span>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-2xl bg-[#F5F5F5] dark:bg-slate-800 text-[#888] hover:text-black dark:hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Task Selector */}
        {mode === 'focus' && pendingTasks.length > 0 && (
          <div className="space-y-1.5 text-left">
            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-[#888]">
              Current Target Task
            </label>
            <select
              value={selectedTaskId}
              onChange={(e) => setSelectedTaskId(e.target.value)}
              className="w-full text-xs font-bold px-4 py-3 rounded-2xl border border-[#EAEAEA] dark:border-slate-700 bg-[#FAFAFA] dark:bg-slate-800 text-black dark:text-white cursor-pointer"
            >
              {pendingTasks.map(t => (
                <option key={t.id} value={t.id}>
                  {t.title} ({t.category})
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Timer Display */}
        <div className="relative flex flex-col items-center justify-center py-4">
          <div className="text-6xl sm:text-7xl font-black text-[#121212] dark:text-white tracking-tighter font-mono">
            {formatTime(secondsRemaining)}
          </div>

          {/* Minimalist Progress Bar */}
          <div className="w-64 h-2 bg-[#EAEAEA] dark:bg-slate-800 rounded-full mt-6 overflow-hidden">
            <div
              className="h-full bg-black dark:bg-white transition-all duration-1000"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          {sessionsCompleted > 0 && (
            <div className="flex items-center gap-1.5 text-xs font-black text-[#888] mt-3">
              <Flame className="w-4 h-4 text-[#FF3B30]" />
              <span>{sessionsCompleted} focus session{sessionsCompleted > 1 ? 's' : ''} completed today</span>
            </div>
          )}
        </div>

        {/* Duration Quick Presets */}
        <div className="flex items-center justify-center gap-2">
          {[15, 25, 45, 60].map(mins => (
            <button
              key={mins}
              onClick={() => handleSelectDuration(mins)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-black tracking-wider transition-colors ${
                totalSeconds === mins * 60
                  ? 'bg-black text-white dark:bg-white dark:text-black shadow-xs'
                  : 'bg-[#F5F5F5] dark:bg-slate-800 text-[#777] hover:text-black dark:hover:text-white'
              }`}
            >
              {mins}m
            </button>
          ))}
        </div>

        {/* Action Controls */}
        <div className="flex items-center justify-center gap-4 pt-2">
          <button
            onClick={handleReset}
            className="p-4 rounded-2xl bg-[#F5F5F5] dark:bg-slate-800 text-black dark:text-white hover:bg-[#EAEAEA] transition-colors"
            title="Reset Timer"
          >
            <RotateCcw className="w-5 h-5" />
          </button>

          <button
            onClick={handleStartPause}
            className="px-8 py-4 rounded-2xl bg-black text-white dark:bg-white dark:text-black font-black uppercase tracking-wider text-sm shadow-xl flex items-center gap-2 hover:scale-105 transition-all"
          >
            {isActive ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 fill-current" />}
            <span>{isActive ? 'Pause' : 'Start Focus'}</span>
          </button>

          {selectedTask && (
            <button
              onClick={handleFinishTask}
              className="p-4 rounded-2xl bg-emerald-600 text-white hover:bg-emerald-700 transition-colors"
              title="Mark task completed"
            >
              <CheckCircle2 className="w-5 h-5" />
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
};
