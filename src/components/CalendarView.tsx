import React, { useState } from 'react';
import { 
  Calendar as CalendarIcon, 
  ChevronLeft, 
  ChevronRight, 
  Clock, 
  Plus, 
  CheckCircle2, 
  AlertCircle, 
  MapPin, 
  Tag, 
  X,
  Zap,
  MoreHorizontal
} from 'lucide-react';
import { Task, CalendarEvent, Priority, Category } from '../types';
import { sounds } from '../services/sound';

interface CalendarViewProps {
  tasks: Task[];
  events: CalendarEvent[];
  onOpenNewTask: () => void;
  onOpenDropZone: () => void;
  onEditTask: (task: Task) => void;
  onToggleComplete: (task: Task) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  tasks,
  events,
  onOpenNewTask,
  onOpenDropZone,
  onEditTask,
  onToggleComplete,
}) => {
  // Current month reference: August 2026
  const [currentYear, setCurrentYear] = useState(2026);
  const [currentMonth, setCurrentMonth] = useState(7); // 0-indexed: 7 = August
  const [selectedDate, setSelectedDate] = useState<string>('2026-08-18');
  const [inspectedItem, setInspectedItem] = useState<Task | CalendarEvent | null>(null);

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayOfWeek = new Date(currentYear, currentMonth, 1).getDay(); // 0 = Sunday

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(prev => prev - 1);
    } else {
      setCurrentMonth(prev => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(prev => prev + 1);
    } else {
      setCurrentMonth(prev => prev + 1);
    }
  };

  const handleGoToday = () => {
    setCurrentYear(2026);
    setCurrentMonth(7); // August
    setSelectedDate('2026-08-18');
  };

  // Get items for a specific date (YYYY-MM-DD)
  const getItemsForDate = (dateStr: string) => {
    const dayTasks = tasks.filter(t => t.deadline && t.deadline.startsWith(dateStr));
    const dayEvents = events.filter(e => e.startDate.startsWith(dateStr));
    return { dayTasks, dayEvents, total: dayTasks.length + dayEvents.length };
  };

  const selectedDateItems = getItemsForDate(selectedDate);
  const selectedDateFormatted = new Date(`${selectedDate}T12:00:00`).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="space-y-8 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#EAEAEA] dark:border-slate-800 pb-6">
        <div>
          <div className="text-xs font-black uppercase tracking-[0.2em] text-[#888] dark:text-slate-400 mb-1">
            Timeline & Grid
          </div>
          <h1 className="text-4xl sm:text-5xl font-black text-[#121212] dark:text-white tracking-[-0.05em]">
            Academic Calendar
          </h1>
          <p className="text-sm text-[#888] dark:text-slate-400 font-medium mt-1">
            Visual schedule of assignment submissions, exams, and team meetings.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onOpenDropZone}
            className="px-4 py-2.5 text-xs font-black uppercase tracking-wider text-black dark:text-white bg-[#F5F5F5] dark:bg-slate-800 hover:bg-[#EAEAEA] rounded-2xl shadow-xs flex items-center gap-2"
          >
            <span>⚡</span>
            <span>Drop Notice</span>
          </button>
          <button
            onClick={onOpenNewTask}
            className="px-5 py-2.5 text-xs font-black uppercase tracking-wider text-white bg-black hover:bg-[#222] dark:bg-white dark:text-black rounded-2xl shadow-lg flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>New Item</span>
          </button>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Calendar Grid Container */}
        <div className="lg:col-span-2 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-[#EEEEEE] dark:border-slate-800 shadow-sm space-y-5">
          {/* Month Controls */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <h2 className="text-xl font-black text-[#121212] dark:text-white tracking-tight">
                {monthNames[currentMonth]} {currentYear}
              </h2>
              <button
                onClick={handleGoToday}
                className="px-3 py-1 text-xs font-black uppercase tracking-wider text-white bg-black dark:bg-white dark:text-black rounded-xl transition-all"
              >
                Today (Aug 18)
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={handlePrevMonth}
                className="p-2 rounded-xl border border-[#EAEAEA] dark:border-slate-700 hover:bg-[#F5F5F5] dark:hover:bg-slate-800 text-black dark:text-white font-bold"
              >
                <ChevronLeft className="w-4 h-4 stroke-[3]" />
              </button>
              <button
                onClick={handleNextMonth}
                className="p-2 rounded-xl border border-[#EAEAEA] dark:border-slate-700 hover:bg-[#F5F5F5] dark:hover:bg-slate-800 text-black dark:text-white font-bold"
              >
                <ChevronRight className="w-4 h-4 stroke-[3]" />
              </button>
            </div>
          </div>

          {/* Days of Week Header */}
          <div className="grid grid-cols-7 gap-1 text-center text-xs font-black text-[#888] dark:text-slate-500 uppercase tracking-[0.15em] py-2 border-b border-[#F0F0F0] dark:border-slate-800">
            <span>Sun</span>
            <span>Mon</span>
            <span>Tue</span>
            <span>Wed</span>
            <span>Thu</span>
            <span>Fri</span>
            <span>Sat</span>
          </div>

          {/* Month Calendar Cells */}
          <div className="grid grid-cols-7 gap-2">
            {/* Empty padding days */}
            {Array.from({ length: firstDayOfWeek }).map((_, idx) => (
              <div key={`empty-${idx}`} className="h-20 sm:h-24 p-2 rounded-2xl bg-[#FAFAFA] dark:bg-slate-800/20 opacity-30" />
            ))}

            {/* Days of current month */}
            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const dayNum = idx + 1;
              const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
              const { dayTasks, dayEvents, total } = getItemsForDate(dateStr);
              const isSelected = selectedDate === dateStr;
              const isToday = dateStr === '2026-08-18';

              return (
                <div
                  key={dateStr}
                  onClick={() => setSelectedDate(dateStr)}
                  className={`h-20 sm:h-24 p-2 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between overflow-hidden ${
                    isSelected
                      ? 'border-black dark:border-white bg-[#F5F5F5] dark:bg-slate-800 shadow-sm'
                      : isToday
                      ? 'border-black/30 dark:border-white/30 bg-[#FAFAFA] dark:bg-slate-800/40'
                      : 'border-[#EEEEEE] dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-black dark:hover:border-white'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-xs font-black w-6 h-6 flex items-center justify-center rounded-lg ${
                        isToday
                          ? 'bg-black text-white dark:bg-white dark:text-black shadow-xs'
                          : isSelected
                          ? 'text-black dark:text-white font-black'
                          : 'text-[#555] dark:text-slate-300'
                      }`}
                    >
                      {dayNum}
                    </span>

                    {total > 0 && (
                      <span className="text-[10px] font-black px-1.5 rounded-md bg-black text-white dark:bg-white dark:text-black">
                        {total}
                      </span>
                    )}
                  </div>

                  {/* Preview badges */}
                  <div className="space-y-1 overflow-hidden">
                    {dayTasks.slice(0, 2).map(task => (
                      <div
                        key={task.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          setInspectedItem(task);
                        }}
                        className={`text-[9px] font-black uppercase tracking-wider truncate px-1.5 py-0.5 rounded-md ${
                          task.priority === 'high'
                            ? 'bg-[#FEE2E2] text-[#B91C1C]'
                            : task.priority === 'medium'
                            ? 'bg-[#FEF3C7] text-[#92400E]'
                            : 'bg-[#ECFDF5] text-[#047857]'
                        } ${task.completed ? 'line-through opacity-50' : ''}`}
                      >
                        {task.title}
                      </div>
                    ))}

                    {dayEvents.slice(0, 1).map(evt => (
                      <div
                        key={evt.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          setInspectedItem(evt);
                        }}
                        className="text-[9px] font-black uppercase tracking-wider truncate px-1.5 py-0.5 rounded-md bg-[#F0F0F0] dark:bg-slate-800 text-black dark:text-white"
                      >
                        📅 {evt.title}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected Day Agenda Sidebar */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-[#EEEEEE] dark:border-slate-800 shadow-sm space-y-4">
          <div className="border-b border-[#F0F0F0] dark:border-slate-800 pb-4">
            <span className="text-xs font-black uppercase tracking-[0.2em] text-[#888] dark:text-slate-400">
              Selected Agenda
            </span>
            <h3 className="text-lg font-black text-[#121212] dark:text-white tracking-tight mt-1">
              {selectedDateFormatted}
            </h3>
          </div>

          {selectedDateItems.total === 0 ? (
            <div className="py-12 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-[#FAFAFA] dark:bg-slate-800 flex items-center justify-center mx-auto text-[#888]">
                <CalendarIcon className="w-6 h-6" />
              </div>
              <p className="text-xs font-bold text-[#888]">No items on this date</p>
              <button
                onClick={onOpenNewTask}
                className="text-xs font-black text-black dark:text-white underline hover:no-underline"
              >
                + Schedule a task or event
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {/* Scheduled Events */}
              {selectedDateItems.dayEvents.map(evt => (
                <div
                  key={evt.id}
                  onClick={() => setInspectedItem(evt)}
                  className="p-4 rounded-2xl border border-[#EEEEEE] dark:border-slate-800 bg-[#FAFAFA] dark:bg-slate-800/50 space-y-2 cursor-pointer hover:border-black transition-colors"
                >
                  <div className="flex items-center justify-between text-xs font-black text-black dark:text-white">
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#FF3B30]" />
                      {new Date(evt.startDate).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                    </span>
                    <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-lg bg-black text-white dark:bg-white dark:text-black">
                      {evt.category}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-[#121212] dark:text-white">
                    {evt.title}
                  </p>
                  {evt.location && (
                    <p className="text-xs text-[#888] flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      <span>{evt.location}</span>
                    </p>
                  )}
                </div>
              ))}

              {/* Tasks Due */}
              {selectedDateItems.dayTasks.map(task => (
                <div
                  key={task.id}
                  onClick={() => setInspectedItem(task)}
                  className={`p-4 rounded-2xl border space-y-2 cursor-pointer transition-all ${
                    task.completed
                      ? 'bg-[#FAFAFA] dark:bg-slate-800/40 border-[#EAEAEA] opacity-60'
                      : 'bg-white dark:bg-slate-900 border-[#EEEEEE] dark:border-slate-800 hover:border-black'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-black">
                    <span className={task.priority === 'high' ? 'text-[#FF3B30]' : 'text-black dark:text-white'}>
                      {task.deadline && new Date(task.deadline).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                    </span>
                    <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-lg bg-[#F5F5F5] dark:bg-slate-800 text-black dark:text-white">
                      {task.category}
                    </span>
                  </div>

                  <p className={`text-sm font-bold text-[#121212] dark:text-white ${task.completed ? 'line-through text-[#999]' : ''}`}>
                    {task.title}
                  </p>

                  {task.actionRequired && (
                    <p className="text-xs text-[#888] font-medium truncate">
                      Action: {task.actionRequired}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Item Details Inspection Modal */}
      {inspectedItem && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 max-w-md w-full border border-[#EAEAEA] dark:border-slate-800 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#F0F0F0] dark:border-slate-800 pb-3">
              <span className="text-xs font-black uppercase tracking-[0.2em] text-[#888]">
                {'priority' in inspectedItem ? 'Task Details' : 'Calendar Event'}
              </span>
              <button
                onClick={() => setInspectedItem(null)}
                className="p-1.5 rounded-xl text-[#888] hover:text-black dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <h3 className="text-xl font-bold text-[#121212] dark:text-white tracking-tight">
                {inspectedItem.title}
              </h3>
              {inspectedItem.description && (
                <p className="text-xs text-[#888] dark:text-slate-400 mt-1 leading-relaxed">
                  {inspectedItem.description}
                </p>
              )}
            </div>

            {'priority' in inspectedItem && (
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-3 rounded-2xl bg-[#FAFAFA] dark:bg-slate-800">
                  <span className="text-[10px] uppercase font-black tracking-wider text-[#888] block">Priority</span>
                  <span className="font-bold uppercase text-black dark:text-white">{inspectedItem.priority}</span>
                </div>
                <div className="p-3 rounded-2xl bg-[#FAFAFA] dark:bg-slate-800">
                  <span className="text-[10px] uppercase font-black tracking-wider text-[#888] block">Category</span>
                  <span className="font-bold text-black dark:text-white">{inspectedItem.category}</span>
                </div>
              </div>
            )}

            {'actionRequired' in inspectedItem && inspectedItem.actionRequired && (
              <div className="p-3.5 rounded-2xl bg-[#FAFAFA] dark:bg-slate-800 text-xs font-medium text-[#333] dark:text-slate-300 border border-[#EEEEEE] dark:border-slate-700">
                <span className="font-black uppercase tracking-wider text-[10px] block mb-0.5">Required Action</span>
                {inspectedItem.actionRequired}
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setInspectedItem(null)}
                className="px-5 py-2.5 text-xs font-black uppercase tracking-wider text-white bg-black dark:bg-white dark:text-black rounded-2xl"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
