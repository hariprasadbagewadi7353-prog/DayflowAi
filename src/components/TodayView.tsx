import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { 
  Sparkles, 
  Calendar as CalendarIcon, 
  Clock, 
  AlertCircle, 
  Plus, 
  Volume2, 
  VolumeX, 
  RefreshCw, 
  MoreVertical, 
  Trash2, 
  Edit3, 
  MapPin, 
  Flame, 
  Check, 
  Zap,
  ArrowRight,
  Brain,
  FileText,
  CheckCircle2
} from 'lucide-react';
import { Task, CalendarEvent, AIBriefing, Priority, Category } from '../types';
import { sounds } from '../services/sound';
import { useToast } from './NotificationToast';

interface TodayViewProps {
  tasks: Task[];
  events: CalendarEvent[];
  briefing: AIBriefing | null;
  isLoadingBriefing: boolean;
  onRefreshBriefing: () => void;
  onOpenDropZone: () => void;
  onOpenNewTask: () => void;
  onOpenFocusMode?: () => void;
  onOpenAIDailyPlanner?: () => void;
  onOpenNewNote?: () => void;
  onEditTask: (task: Task) => void;
  onToggleComplete: (task: Task) => void;
  onDeleteTask: (taskId: string) => void;
  onQuickAddTask: (title: string, priority: Priority, category: Category) => void;
  userName?: string;
}

export const TodayView: React.FC<TodayViewProps> = ({
  tasks,
  events,
  briefing,
  isLoadingBriefing,
  onRefreshBriefing,
  onOpenDropZone,
  onOpenNewTask,
  onOpenFocusMode,
  onOpenAIDailyPlanner,
  onOpenNewNote,
  onEditTask,
  onToggleComplete,
  onDeleteTask,
  onQuickAddTask,
  userName = '',
}) => {
  const { showToast } = useToast();
  const [quickTitle, setQuickTitle] = useState('');
  const [quickPriority, setQuickPriority] = useState<Priority>('medium');
  const [quickCategory, setQuickCategory] = useState<Category>('College');
  const [isSpeaking, setIsSpeaking] = useState(false);

  const todayStr = new Date().toISOString().slice(0, 10);
  const currentDateFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const pendingTasks = tasks.filter(t => !t.completed);
  const completedTasks = tasks.filter(t => t.completed);
  const overdueTasks = pendingTasks.filter(t => t.deadline && t.deadline < `${todayStr}T00:00:00`);
  const dueTodayTasks = pendingTasks.filter(t => t.deadline && t.deadline.startsWith(todayStr));
  const todayEvents = events.filter(e => e.startDate.startsWith(todayStr));

  // Priority grouping
  const highPriorityTasks = pendingTasks.filter(t => t.priority === 'high');
  const mediumPriorityTasks = pendingTasks.filter(t => t.priority === 'medium');
  const lowPriorityTasks = pendingTasks.filter(t => t.priority === 'low');

  const handleTaskCheck = (task: Task) => {
    const nextState = !task.completed;
    if (nextState) {
      sounds.playTaskComplete();
      try {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.7 },
          colors: ['#000000', '#FF3B30', '#FF9500', '#10b981'],
        });
      } catch {}
      showToast('Task Completed! 🎉', `"${task.title}" checked off.`, 'success');
    }
    onToggleComplete(task);
  };

  const handleQuickAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTitle.trim()) return;
    onQuickAddTask(quickTitle.trim(), quickPriority, quickCategory);
    setQuickTitle('');
    sounds.playDrop();
    showToast('Task added', 'Quick task created for today.', 'success');
  };

  // Text-To-Speech for AI Daily Briefing
  const toggleSpeakBriefing = () => {
    if (!briefing) return;
    if (isSpeaking) {
      window.speechSynthesis?.cancel();
      setIsSpeaking(false);
    } else {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const textToRead = `${briefing.greeting}. ${briefing.headline}. ${briefing.summary} ${briefing.urgentAlert || ''} Suggested focus: ${briefing.suggestedFocus}`;
        const utterance = new SpeechSynthesisUtterance(textToRead);
        utterance.rate = 1.05;
        utterance.pitch = 1.0;
        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => setIsSpeaking(false);
        window.speechSynthesis.speak(utterance);
        setIsSpeaking(true);
      }
    }
  };

  const displayName = userName ? userName.split(' ')[0] : 'there';

  return (
    <div className="space-y-10 pb-20">
      {/* Top Header & Bold Typography Greeting */}
      <header>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="text-xs sm:text-sm font-black uppercase tracking-[0.2em] text-[#888] dark:text-slate-400">
            {currentDateFormatted}
          </div>

          <div className="flex items-center gap-2">
            {overdueTasks.length > 0 && (
              <div className="flex items-center gap-1.5 bg-[#FEE2E2] text-[#B91C1C] px-3.5 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider">
                <span>⚠️</span>
                <span>{overdueTasks.length} Overdue</span>
              </div>
            )}
            <div className="flex items-center gap-1.5 bg-[#ECFDF5] text-[#047857] px-3.5 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider">
              <span>🚀</span>
              <span>{pendingTasks.length} Pending Task{pendingTasks.length === 1 ? '' : 's'}</span>
            </div>
          </div>
        </div>

        {/* Massive Bold Headline */}
        <h1 className="text-5xl sm:text-7xl lg:text-[84px] font-black leading-[0.88] tracking-[-0.05em] mb-8 text-[#121212] dark:text-white">
          {userName ? `Hello, ${displayName}.` : 'Welcome to DayFlow.'}
        </h1>

        {/* Sleek AI Briefing Card */}
        <div className="bg-black dark:bg-[#18181b] text-white p-6 sm:p-8 rounded-[32px] flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-2xl border border-black dark:border-slate-800">
          <div className="flex items-start md:items-center gap-5 flex-1">
            <div className="flex-shrink-0 w-14 h-14 bg-gradient-to-tr from-[#FF3B30] to-[#FF9500] rounded-2xl flex items-center justify-center font-black text-xl italic text-white shadow-lg">
              AI
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-black uppercase tracking-[0.2em] text-[#FF9500] font-mono">
                  Morning Briefing
                </span>
                <span className="text-white/40">•</span>
                <span className="text-xs text-white/70 font-semibold">{briefing?.headline || 'DayFlow Intelligence'}</span>
              </div>
              <p className="text-base sm:text-xl leading-snug font-medium text-white/90">
                {briefing?.summary || (pendingTasks.length > 0 ? `You have ${pendingTasks.length} active task${pendingTasks.length > 1 ? 's' : ''} to conquer today.` : "Your workspace is pristine. Drop an assignment screenshot, exam circular, or note to begin.")}
              </p>
              {briefing?.urgentAlert && (
                <p className="text-xs text-[#FF3B30] font-bold mt-1 flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>{briefing.urgentAlert}</span>
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 self-end md:self-center shrink-0">
            <button
              onClick={toggleSpeakBriefing}
              className="p-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white transition-colors flex items-center gap-2 text-xs font-bold"
              title={isSpeaking ? 'Stop voice readout' : 'Listen to AI readout'}
            >
              {isSpeaking ? <VolumeX className="w-4 h-4 text-[#FF3B30]" /> : <Volume2 className="w-4 h-4" />}
              <span className="hidden sm:inline">{isSpeaking ? 'Stop' : 'Listen'}</span>
            </button>
            <button
              onClick={onRefreshBriefing}
              disabled={isLoadingBriefing}
              className="p-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white transition-colors disabled:opacity-50"
              title="Regenerate briefing"
            >
              <RefreshCw className={`w-4 h-4 ${isLoadingBriefing ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </header>

      {/* Quick Action Cards Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <button
          onClick={onOpenDropZone}
          className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-[#EAEAEA] dark:border-slate-800 hover:border-black dark:hover:border-white shadow-xs text-left transition-all hover:scale-102 flex flex-col justify-between space-y-3 group"
        >
          <div className="w-10 h-10 rounded-2xl bg-black text-white dark:bg-white dark:text-black flex items-center justify-center shadow-xs">
            <Sparkles className="w-5 h-5 text-[#FF3B30]" />
          </div>
          <div>
            <div className="text-xs font-black text-[#121212] dark:text-white uppercase tracking-wider">
              Drop Anything
            </div>
            <p className="text-[11px] text-[#888] font-semibold mt-0.5">
              OCR & Multimodal Intake
            </p>
          </div>
        </button>

        {onOpenFocusMode && (
          <button
            onClick={onOpenFocusMode}
            className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-[#EAEAEA] dark:border-slate-800 hover:border-black dark:hover:border-white shadow-xs text-left transition-all hover:scale-102 flex flex-col justify-between space-y-3 group"
          >
            <div className="w-10 h-10 rounded-2xl bg-[#F5F5F5] dark:bg-slate-800 text-black dark:text-white flex items-center justify-center shadow-xs">
              <Flame className="w-5 h-5 text-[#FF3B30]" />
            </div>
            <div>
              <div className="text-xs font-black text-[#121212] dark:text-white uppercase tracking-wider">
                Focus Mode
              </div>
              <p className="text-[11px] text-[#888] font-semibold mt-0.5">
                25m Pomodoro Timer
              </p>
            </div>
          </button>
        )}

        {onOpenAIDailyPlanner && (
          <button
            onClick={onOpenAIDailyPlanner}
            className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-[#EAEAEA] dark:border-slate-800 hover:border-black dark:hover:border-white shadow-xs text-left transition-all hover:scale-102 flex flex-col justify-between space-y-3 group"
          >
            <div className="w-10 h-10 rounded-2xl bg-[#F5F5F5] dark:bg-slate-800 text-black dark:text-white flex items-center justify-center shadow-xs">
              <Brain className="w-5 h-5 text-[#FF9500]" />
            </div>
            <div>
              <div className="text-xs font-black text-[#121212] dark:text-white uppercase tracking-wider">
                AI Daily Plan
              </div>
              <p className="text-[11px] text-[#888] font-semibold mt-0.5">
                Smart Time Blocking
              </p>
            </div>
          </button>
        )}

        {onOpenNewNote && (
          <button
            onClick={onOpenNewNote}
            className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-[#EAEAEA] dark:border-slate-800 hover:border-black dark:hover:border-white shadow-xs text-left transition-all hover:scale-102 flex flex-col justify-between space-y-3 group"
          >
            <div className="w-10 h-10 rounded-2xl bg-[#F5F5F5] dark:bg-slate-800 text-black dark:text-white flex items-center justify-center shadow-xs">
              <FileText className="w-5 h-5 text-black dark:text-white" />
            </div>
            <div>
              <div className="text-xs font-black text-[#121212] dark:text-white uppercase tracking-wider">
                New Note
              </div>
              <p className="text-[11px] text-[#888] font-semibold mt-0.5">
                Study Scratchpad
              </p>
            </div>
          </button>
        )}
      </div>

      {/* Quick Add Bar */}
      <form onSubmit={handleQuickAddSubmit} className="p-3 rounded-3xl bg-white dark:bg-slate-900 border border-[#EAEAEA] dark:border-slate-800 shadow-sm flex flex-wrap sm:flex-nowrap items-center gap-3">
        <input
          type="text"
          value={quickTitle}
          onChange={(e) => setQuickTitle(e.target.value)}
          placeholder="+ Add task due today (e.g. Finish Operating Systems reading)..."
          className="flex-1 min-w-[200px] text-sm font-bold bg-transparent px-4 py-2 focus:outline-none text-[#121212] dark:text-white placeholder:text-[#999]"
        />

        <select
          value={quickPriority}
          onChange={(e) => setQuickPriority(e.target.value as Priority)}
          className="text-xs font-black uppercase tracking-wider px-3 py-2 rounded-2xl border border-[#EAEAEA] dark:border-slate-700 bg-[#F8F8F8] dark:bg-slate-800 text-black dark:text-white cursor-pointer"
        >
          <option value="high">🔴 High</option>
          <option value="medium">🟡 Medium</option>
          <option value="low">🟢 Low</option>
        </select>

        <select
          value={quickCategory}
          onChange={(e) => setQuickCategory(e.target.value as Category)}
          className="text-xs font-black uppercase tracking-wider px-3 py-2 rounded-2xl border border-[#EAEAEA] dark:border-slate-700 bg-[#F8F8F8] dark:bg-slate-800 text-black dark:text-white hidden sm:block cursor-pointer"
        >
          <option value="College">🎓 College</option>
          <option value="Assignments">📚 Assignments</option>
          <option value="Exams">📝 Exams</option>
          <option value="Finance">💰 Finance</option>
          <option value="Social">👥 Social</option>
          <option value="Personal">🏠 Personal</option>
        </select>

        <button
          type="submit"
          disabled={!quickTitle.trim()}
          className="px-5 py-2.5 text-xs font-black uppercase tracking-wider text-white bg-black hover:bg-[#222] dark:bg-white dark:text-black dark:hover:bg-slate-100 disabled:opacity-40 rounded-2xl transition-all shrink-0"
        >
          Add
        </button>
      </form>

      {/* Main Task Priority Columns & Today's Schedule */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Columns: Priority Task Lists */}
        <div className="lg:col-span-2 space-y-8">
          {/* Overdue Warning Section */}
          {overdueTasks.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="w-2.5 h-2.5 bg-[#FF3B30] rounded-full animate-ping" />
                <h3 className="text-xs font-black uppercase tracking-[0.2em] text-[#FF3B30]">
                  Overdue Deadlines ({overdueTasks.length})
                </h3>
              </div>
              <div className="space-y-4">
                {overdueTasks.map(task => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onToggleComplete={() => handleTaskCheck(task)}
                    onEdit={() => onEditTask(task)}
                    onDelete={() => onDeleteTask(task.id)}
                  />
                ))}
              </div>
            </div>
          )}

          {/* If 0 tasks overall, show clean friendly empty state */}
          {pendingTasks.length === 0 ? (
            <div className="p-12 sm:p-16 rounded-[36px] bg-white dark:bg-slate-900 border border-[#EAEAEA] dark:border-slate-800 text-center space-y-4 shadow-sm">
              <div className="w-16 h-16 rounded-3xl bg-black text-white dark:bg-white dark:text-black flex items-center justify-center mx-auto shadow-md">
                <CheckCircle2 className="w-8 h-8 text-emerald-500" />
              </div>
              <div>
                <h3 className="text-2xl font-black text-[#121212] dark:text-white tracking-tight">
                  You're all caught up!
                </h3>
                <p className="text-xs sm:text-sm text-[#777] dark:text-slate-400 font-medium max-w-sm mx-auto mt-1">
                  No active tasks right now. Create a new task or drop an assignment or syllabus to start.
                </p>
              </div>
              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  onClick={onOpenDropZone}
                  className="px-5 py-3 text-xs font-black uppercase tracking-wider text-white bg-black hover:bg-[#222] dark:bg-white dark:text-black rounded-2xl shadow-lg flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4 text-[#FF3B30]" />
                  <span>Drop Anything</span>
                </button>
                <button
                  onClick={onOpenNewTask}
                  className="px-5 py-3 text-xs font-black uppercase tracking-wider text-black dark:text-white bg-[#F5F5F5] dark:bg-slate-800 hover:bg-[#EAEAEA] rounded-2xl"
                >
                  + Add Manual Task
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* 🔴 High Priority Tasks */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-2.5 h-2.5 bg-[#FF3B30] rounded-full" />
                    <h3 className="text-xs font-black uppercase tracking-[0.2em] text-[#666] dark:text-slate-400">
                      High Priority
                    </h3>
                  </div>
                  <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-[#FEE2E2] text-[#B91C1C]">
                    {highPriorityTasks.length}
                  </span>
                </div>

                {highPriorityTasks.length === 0 ? (
                  <div className="p-6 rounded-3xl border border-dashed border-[#EAEAEA] dark:border-slate-800 text-center text-xs font-bold text-[#999]">
                    No high priority tasks currently.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {highPriorityTasks.map(task => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        onToggleComplete={() => handleTaskCheck(task)}
                        onEdit={() => onEditTask(task)}
                        onDelete={() => onDeleteTask(task.id)}
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* 🟡 Medium Priority Tasks */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-2.5 h-2.5 bg-[#FFCC00] rounded-full" />
                    <h3 className="text-xs font-black uppercase tracking-[0.2em] text-[#666] dark:text-slate-400">
                      Medium Priority
                    </h3>
                  </div>
                  <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-[#FEF3C7] text-[#92400E]">
                    {mediumPriorityTasks.length}
                  </span>
                </div>

                {mediumPriorityTasks.length === 0 ? (
                  <div className="p-6 rounded-3xl border border-dashed border-[#EAEAEA] dark:border-slate-800 text-center text-xs font-bold text-[#999]">
                    No medium priority tasks.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {mediumPriorityTasks.map(task => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        onToggleComplete={() => handleTaskCheck(task)}
                        onEdit={() => onEditTask(task)}
                        onDelete={() => onDeleteTask(task.id)}
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* 🟢 Low Priority Tasks */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-2.5 h-2.5 bg-[#10B981] rounded-full" />
                    <h3 className="text-xs font-black uppercase tracking-[0.2em] text-[#666] dark:text-slate-400">
                      Low Priority & Personal
                    </h3>
                  </div>
                  <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-[#ECFDF5] text-[#047857]">
                    {lowPriorityTasks.length}
                  </span>
                </div>

                {lowPriorityTasks.length === 0 ? (
                  <div className="p-6 rounded-3xl border border-dashed border-[#EAEAEA] dark:border-slate-800 text-center text-xs font-bold text-[#999]">
                    No low priority tasks.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {lowPriorityTasks.map(task => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        onToggleComplete={() => handleTaskCheck(task)}
                        onEdit={() => onEditTask(task)}
                        onDelete={() => onDeleteTask(task.id)}
                      />
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Right 1 Column: Today's Schedule Sidebar */}
        <div className="space-y-6">
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-[#EAEAEA] dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-[#F0F0F0] dark:border-slate-800 pb-3">
              <h3 className="text-xs font-black uppercase tracking-[0.2em] text-[#666] dark:text-slate-400">
                Today's Timeline
              </h3>
              <span className="text-xs font-black text-black dark:text-white">
                {todayEvents.length} Event{todayEvents.length !== 1 ? 's' : ''}
              </span>
            </div>

            {todayEvents.length === 0 ? (
              <p className="text-xs font-medium text-[#999] text-center py-6">
                No calendar events scheduled for today.
              </p>
            ) : (
              <div className="space-y-3">
                {todayEvents.map(evt => (
                  <div
                    key={evt.id}
                    className="p-4 rounded-2xl border border-[#EAEAEA] dark:border-slate-800 bg-[#FAFAFA] dark:bg-slate-800/50 space-y-2"
                  >
                    <div className="flex items-center justify-between text-xs font-black text-black dark:text-white">
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-[#FF3B30]" />
                        {new Date(evt.startDate).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                      </span>
                      <span className="text-[10px] uppercase font-black px-2 py-0.5 rounded-lg bg-black text-white dark:bg-white dark:text-black">
                        {evt.category}
                      </span>
                    </div>

                    <p className="text-sm font-bold text-[#121212] dark:text-white">
                      {evt.title}
                    </p>

                    {evt.location && (
                      <p className="text-xs text-[#888] flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{evt.location}</span>
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Drop Zone Promotion Widget styled to match Design HTML */}
          <div className="p-6 rounded-[32px] bg-white dark:bg-slate-900 border border-[#EAEAEA] dark:border-slate-800 shadow-sm space-y-4 text-center">
            <div className="w-12 h-12 bg-black text-white dark:bg-white dark:text-black rounded-2xl flex items-center justify-center mx-auto shadow-md">
              <span className="text-xl">✨</span>
            </div>
            <div>
              <h4 className="text-base font-black tracking-tight text-[#121212] dark:text-white">
                Drop Anything Here
              </h4>
              <p className="text-xs text-[#888] font-semibold mt-1">
                Paste WhatsApp messages, exam circulars, syllabus PDFs, or voice notes anytime.
              </p>
            </div>
            <button
              onClick={onOpenDropZone}
              className="w-full py-3 px-4 rounded-2xl bg-black text-white dark:bg-white dark:text-black font-black text-xs uppercase tracking-wider hover:scale-102 transition-transform shadow-md"
            >
              Analyze Input
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Reusable Task Card Component matching Bold Typography Design
interface TaskCardProps {
  task: Task;
  onToggleComplete: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  onToggleComplete,
  onEdit,
  onDelete,
}) => {
  const [showOptions, setShowOptions] = useState(false);

  const formattedDeadline = task.deadline
    ? new Date(task.deadline).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: task.hasTime ? 'numeric' : undefined,
        minute: task.hasTime ? '2-digit' : undefined,
      })
    : null;

  return (
    <div
      className={`task-card p-6 rounded-3xl border transition-all ${
        task.completed
          ? 'bg-[#FAFAFA] dark:bg-slate-900/40 border-[#EAEAEA] dark:border-slate-800 opacity-60'
          : 'bg-white dark:bg-slate-900 border-[#EEEEEE] dark:border-slate-800 shadow-sm hover:shadow-md'
      }`}
    >
      <div className="flex items-start justify-between gap-4 mb-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[10px] bg-[#F5F5F5] dark:bg-slate-800 text-black dark:text-white px-3 py-1 rounded-lg font-black uppercase tracking-wider">
            {task.category}
          </span>
          {task.isExample && (
            <span className="text-[10px] font-black uppercase tracking-wider text-[#FF9500] bg-[#FEF3C7] dark:bg-amber-950/40 px-2.5 py-1 rounded-lg">
              Example
            </span>
          )}
          {task.source && task.source !== 'manual' && (
            <span className="text-[10px] font-black uppercase tracking-wider text-[#FF3B30] bg-[#FEE2E2] dark:bg-rose-950/40 px-2.5 py-1 rounded-lg">
              ✨ AI {task.source.replace('drop_', '')}
            </span>
          )}
        </div>

        {/* Custom Chunky Checkbox Button */}
        <div className="flex items-center gap-2">
          <button
            onClick={onToggleComplete}
            className={`w-7 h-7 rounded-xl border-2 flex items-center justify-center transition-all ${
              task.completed
                ? 'bg-black dark:bg-white border-black dark:border-white text-white dark:text-black'
                : 'border-[#DDD] dark:border-slate-700 hover:border-black dark:hover:border-white bg-white dark:bg-slate-800'
            }`}
            aria-label={task.completed ? 'Mark incomplete' : 'Mark complete'}
          >
            {task.completed && <Check className="w-4 h-4 stroke-[3]" />}
          </button>

          <div className="relative">
            <button
              onClick={() => setShowOptions(!showOptions)}
              className="p-1 rounded-lg text-[#999] hover:text-black dark:hover:text-white"
            >
              <MoreVertical className="w-4 h-4" />
            </button>

            {showOptions && (
              <div className="absolute right-0 mt-1 w-32 rounded-2xl bg-white dark:bg-slate-800 border border-[#EAEAEA] dark:border-slate-700 shadow-xl py-1.5 z-20">
                <button
                  onClick={() => {
                    setShowOptions(false);
                    onEdit();
                  }}
                  className="w-full px-4 py-2 text-xs font-bold text-left text-[#333] dark:text-slate-200 hover:bg-[#F5F5F5] dark:hover:bg-slate-700 flex items-center gap-2"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  onClick={() => {
                    setShowOptions(false);
                    onDelete();
                  }}
                  className="w-full px-4 py-2 text-xs font-bold text-left text-[#FF3B30] hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center gap-2"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Task Title */}
      <h4
        className={`text-xl font-bold tracking-tight mb-1 text-[#121212] dark:text-white ${
          task.completed ? 'line-through text-[#999] dark:text-slate-500' : ''
        }`}
      >
        {task.title}
      </h4>

      {/* Description & Action */}
      {task.description && (
        <p className="text-sm text-[#888] dark:text-slate-400 font-medium leading-snug mb-2">
          {task.description}
        </p>
      )}

      {task.actionRequired && (
        <div className="my-2 p-2.5 rounded-xl bg-[#FAFAFA] dark:bg-slate-800/80 border border-[#EEEEEE] dark:border-slate-700 text-xs font-semibold text-[#333] dark:text-slate-200">
          <span className="font-black text-black dark:text-white uppercase tracking-wider text-[10px] mr-1.5">Action:</span>
          {task.actionRequired}
        </div>
      )}

      {/* Footer info: Deadline, People, Notes */}
      <div className="flex flex-wrap items-center gap-3 mt-3 text-xs font-medium text-[#999] dark:text-slate-400">
        {formattedDeadline && (
          <span className="flex items-center gap-1.5 font-bold text-black dark:text-white">
            <Clock className="w-3.5 h-3.5 text-[#FF3B30]" />
            <span>Due: {formattedDeadline}</span>
          </span>
        )}

        {task.peopleMentioned && task.peopleMentioned.length > 0 && (
          <span className="truncate max-w-[200px]">
            👤 {task.peopleMentioned.join(', ')}
          </span>
        )}

        {task.notes && (
          <span className="truncate max-w-[240px] text-[#aaa]">
            📌 {task.notes}
          </span>
        )}
      </div>
    </div>
  );
};
