import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { X, Clock, User, Bell, Check } from 'lucide-react';
import { Task, Priority, Category, ReminderSetting } from '../types';

interface TaskEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  task?: Task | null;
  onSave: (taskData: Partial<Task>) => void;
}

export const TaskEditModal: React.FC<TaskEditModalProps> = ({
  isOpen,
  onClose,
  task,
  onSave,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [deadlineDate, setDeadlineDate] = useState('');
  const [deadlineTime, setDeadlineTime] = useState('17:00');
  const [hasDeadline, setHasDeadline] = useState(true);
  const [priority, setPriority] = useState<Priority>('medium');
  const [category, setCategory] = useState<Category>('College');
  const [peopleMentioned, setPeopleMentioned] = useState('');
  const [actionRequired, setActionRequired] = useState('');
  const [notes, setNotes] = useState('');
  const [selectedReminder, setSelectedReminder] = useState<'10_min' | '30_min' | '1_hour' | '1_day'>('1_hour');

  useEffect(() => {
    if (task) {
      setTitle(task.title || '');
      setDescription(task.description || '');
      if (task.deadline) {
        setHasDeadline(true);
        const [dDate, dTime] = task.deadline.split('T');
        setDeadlineDate(dDate || '');
        setDeadlineTime(dTime ? dTime.substring(0, 5) : '17:00');
      } else {
        setHasDeadline(false);
        setDeadlineDate('2026-08-18');
        setDeadlineTime('17:00');
      }
      setPriority(task.priority || 'medium');
      setCategory(task.category || 'College');
      setPeopleMentioned((task.peopleMentioned || []).join(', '));
      setActionRequired(task.actionRequired || '');
      setNotes(task.notes || '');
    } else {
      setTitle('');
      setDescription('');
      setHasDeadline(true);
      setDeadlineDate('2026-08-18');
      setDeadlineTime('17:00');
      setPriority('medium');
      setCategory('College');
      setPeopleMentioned('');
      setActionRequired('');
      setNotes('');
    }
  }, [task, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    let deadlineIso: string | undefined = undefined;
    if (hasDeadline && deadlineDate) {
      deadlineIso = `${deadlineDate}T${deadlineTime || '00:00'}:00`;
    }

    const reminders: ReminderSetting[] = [
      {
        id: `rem-${Date.now()}`,
        type: selectedReminder,
        label: selectedReminder.replace('_', ' '),
        enabled: true,
      },
    ];

    onSave({
      title: title.trim(),
      description: description.trim(),
      deadline: deadlineIso,
      hasTime: hasDeadline && !!deadlineTime,
      priority,
      category,
      peopleMentioned: peopleMentioned.split(',').map(s => s.trim()).filter(Boolean),
      actionRequired: actionRequired.trim(),
      notes: notes.trim(),
      reminders,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="bg-white dark:bg-slate-900 rounded-[32px] shadow-2xl border border-[#EEEEEE] dark:border-slate-800 max-w-xl w-full overflow-hidden"
      >
        <div className="px-8 py-6 border-b border-[#F0F0F0] dark:border-slate-800 flex items-center justify-between">
          <div>
            <div className="text-xs font-black uppercase tracking-[0.2em] text-[#888] mb-1">
              Task Details
            </div>
            <h2 className="text-2xl font-black text-[#121212] dark:text-white tracking-[-0.03em]">
              {task ? 'Edit Task' : 'Create New Task'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2.5 rounded-2xl bg-[#F5F5F5] dark:bg-slate-800 text-black dark:text-white hover:bg-[#EAEAEA]"
          >
            <X className="w-5 h-5 stroke-[2.5]" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-5 max-h-[80vh] overflow-y-auto">
          {/* Title */}
          <div>
            <label className="block text-xs font-black uppercase tracking-[0.2em] text-[#888] mb-1.5">
              Task Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. DBMS Assignment Submission"
              className="w-full text-base font-bold text-[#121212] dark:text-white bg-[#FAFAFA] dark:bg-slate-800 border border-[#EAEAEA] dark:border-slate-700 rounded-2xl px-4 py-3 outline-none focus:border-black"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-black uppercase tracking-[0.2em] text-[#888] mb-1.5">
              Description / Details
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Summary of assignment, meeting agenda, or exam topics..."
              className="w-full text-xs font-medium text-[#121212] dark:text-slate-200 bg-[#FAFAFA] dark:bg-slate-800 border border-[#EAEAEA] dark:border-slate-700 rounded-2xl p-3.5 outline-none focus:border-black"
            />
          </div>

          {/* Priority and Category */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-black uppercase tracking-[0.2em] text-[#888] mb-1.5">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
                className="w-full text-xs font-black uppercase tracking-wider px-4 py-3 rounded-2xl border border-[#EAEAEA] dark:border-slate-700 bg-[#FAFAFA] dark:bg-slate-800 text-black dark:text-white cursor-pointer"
              >
                <option value="high">🔴 High Urgency</option>
                <option value="medium">🟡 Medium Urgency</option>
                <option value="low">🟢 Low Urgency</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-[0.2em] text-[#888] mb-1.5">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Category)}
                className="w-full text-xs font-black uppercase tracking-wider px-4 py-3 rounded-2xl border border-[#EAEAEA] dark:border-slate-700 bg-[#FAFAFA] dark:bg-slate-800 text-black dark:text-white cursor-pointer"
              >
                <option value="College">🎓 College</option>
                <option value="Assignments">📚 Assignments</option>
                <option value="Exams">📝 Exams</option>
                <option value="Finance">💰 Finance / Bills</option>
                <option value="Work">💼 Work</option>
                <option value="Social">👥 Social / Clubs</option>
                <option value="Personal">🏠 Personal</option>
                <option value="Health">🏃 Health</option>
              </select>
            </div>
          </div>

          {/* Deadline Section */}
          <div className="p-5 rounded-3xl bg-[#FAFAFA] dark:bg-slate-800/60 border border-[#EAEAEA] dark:border-slate-700 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-black uppercase tracking-[0.2em] text-[#121212] dark:text-white flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#FF3B30]" />
                <span>Deadline & Schedule</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-[#888]">
                <input
                  type="checkbox"
                  checked={hasDeadline}
                  onChange={(e) => setHasDeadline(e.target.checked)}
                  className="rounded text-black focus:ring-black"
                />
                <span>Set due date</span>
              </label>
            </div>

            {hasDeadline && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-black uppercase text-[#888] mb-1">Date</label>
                  <input
                    type="date"
                    value={deadlineDate}
                    onChange={(e) => setDeadlineDate(e.target.value)}
                    className="w-full text-xs font-bold px-3.5 py-2.5 rounded-2xl border border-[#EAEAEA] dark:border-slate-700 bg-white dark:bg-slate-900 text-black dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase text-[#888] mb-1">Time</label>
                  <input
                    type="time"
                    value={deadlineTime}
                    onChange={(e) => setDeadlineTime(e.target.value)}
                    className="w-full text-xs font-bold px-3.5 py-2.5 rounded-2xl border border-[#EAEAEA] dark:border-slate-700 bg-white dark:bg-slate-900 text-black dark:text-white"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Action Required & People */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-black uppercase tracking-[0.2em] text-[#888] mb-1.5">
                Action Required
              </label>
              <input
                type="text"
                value={actionRequired}
                onChange={(e) => setActionRequired(e.target.value)}
                placeholder="e.g. Upload PDF on Canvas"
                className="w-full text-xs font-bold text-black dark:text-white bg-[#FAFAFA] dark:bg-slate-800 border border-[#EAEAEA] dark:border-slate-700 rounded-2xl px-4 py-2.5 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-black uppercase tracking-[0.2em] text-[#888] mb-1.5">
                People / Professor
              </label>
              <input
                type="text"
                value={peopleMentioned}
                onChange={(e) => setPeopleMentioned(e.target.value)}
                placeholder="e.g. Prof. Sharma, TA Marcus"
                className="w-full text-xs font-bold text-black dark:text-white bg-[#FAFAFA] dark:bg-slate-800 border border-[#EAEAEA] dark:border-slate-700 rounded-2xl px-4 py-2.5 outline-none"
              />
            </div>
          </div>

          {/* Reminder Preference */}
          <div>
            <label className="block text-xs font-black uppercase tracking-[0.2em] text-[#888] mb-1.5 flex items-center gap-1.5">
              <Bell className="w-3.5 h-3.5 text-[#FF9500]" />
              <span>Reminder Notification</span>
            </label>
            <div className="grid grid-cols-4 gap-2 text-xs">
              {[
                { id: '10_min', label: '10m before' },
                { id: '30_min', label: '30m before' },
                { id: '1_hour', label: '1h before' },
                { id: '1_day', label: '1d before' },
              ].map(opt => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSelectedReminder(opt.id as typeof selectedReminder)}
                  className={`py-2 px-2 rounded-xl text-xs font-bold border text-center transition-all ${
                    selectedReminder === opt.id
                      ? 'bg-black text-white dark:bg-white dark:text-black font-black'
                      : 'border-[#EAEAEA] dark:border-slate-700 text-[#666] dark:text-slate-400 bg-[#FAFAFA] dark:bg-slate-800'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-black uppercase tracking-[0.2em] text-[#888] mb-1.5">
              Useful Notes / Room Info
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Bring calculator, room 304, weight 20%"
              className="w-full text-xs font-bold text-black dark:text-white bg-[#FAFAFA] dark:bg-slate-800 border border-[#EAEAEA] dark:border-slate-700 rounded-2xl px-4 py-2.5 outline-none"
            />
          </div>

          {/* Footer Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#EEEEEE] dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-[#888] hover:text-black"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-3 text-xs font-black uppercase tracking-wider text-white bg-black hover:bg-[#222] dark:bg-white dark:text-black rounded-2xl shadow-lg transition-all flex items-center gap-1.5"
            >
              <Check className="w-4 h-4 stroke-[3]" />
              <span>{task ? 'Save Changes' : 'Create Task'}</span>
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};
