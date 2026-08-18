import React, { useState, useMemo } from 'react';
import { 
  CheckSquare, 
  Plus, 
  Search, 
  Filter, 
  ArrowUpDown, 
  Clock, 
  AlertCircle, 
  CheckCircle2, 
  Trash2, 
  Edit3, 
  SlidersHorizontal,
  X,
  Zap,
  Tag,
  Calendar,
  Check
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Task, Priority, Category } from '../types';
import { TaskCard } from './TodayView';
import { sounds } from '../services/sound';
import { useToast } from './NotificationToast';

interface TasksViewProps {
  tasks: Task[];
  onOpenNewTask: () => void;
  onOpenDropZone: () => void;
  onEditTask: (task: Task) => void;
  onToggleComplete: (task: Task) => void;
  onDeleteTask: (taskId: string) => void;
}

type MainFilter = 'all' | 'today' | 'upcoming' | 'overdue' | 'completed';
type SortOption = 'deadline_asc' | 'deadline_desc' | 'priority' | 'title' | 'created';

export const TasksView: React.FC<TasksViewProps> = ({
  tasks,
  onOpenNewTask,
  onOpenDropZone,
  onEditTask,
  onToggleComplete,
  onDeleteTask,
}) => {
  const { showToast } = useToast();
  const [activeFilter, setActiveFilter] = useState<MainFilter>('all');
  const [selectedCategory, setSelectedCategory] = useState<Category | 'all'>('all');
  const [selectedPriority, setSelectedPriority] = useState<Priority | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('deadline_asc');
  const [selectedTaskIds, setSelectedTaskIds] = useState<string[]>([]);

  const todayStr = '2026-08-18';

  const filterTabs = [
    { id: 'all' as const, label: 'All Tasks', count: tasks.length },
    {
      id: 'today' as const,
      label: 'Due Today',
      count: tasks.filter(t => !t.completed && t.deadline && t.deadline.startsWith(todayStr)).length,
    },
    {
      id: 'upcoming' as const,
      label: 'Upcoming',
      count: tasks.filter(t => !t.completed && t.deadline && t.deadline > `${todayStr}T23:59:59`).length,
    },
    {
      id: 'overdue' as const,
      label: 'Overdue',
      count: tasks.filter(t => !t.completed && t.deadline && t.deadline < `${todayStr}T00:00:00`).length,
    },
    {
      id: 'completed' as const,
      label: 'Completed',
      count: tasks.filter(t => t.completed).length,
    },
  ];

  const categories: Array<Category | 'all'> = [
    'all',
    'College',
    'Assignments',
    'Exams',
    'Finance',
    'Social',
    'Work',
    'Personal',
    'Health',
  ];

  // Filtering and Sorting Pipeline
  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      // Main filter
      if (activeFilter === 'today') {
        if (task.completed || !task.deadline || !task.deadline.startsWith(todayStr)) return false;
      } else if (activeFilter === 'upcoming') {
        if (task.completed || !task.deadline || task.deadline <= `${todayStr}T23:59:59`) return false;
      } else if (activeFilter === 'overdue') {
        if (task.completed || !task.deadline || task.deadline >= `${todayStr}T00:00:00`) return false;
      } else if (activeFilter === 'completed') {
        if (!task.completed) return false;
      }

      // Category filter
      if (selectedCategory !== 'all' && task.category !== selectedCategory) {
        return false;
      }

      // Priority filter
      if (selectedPriority !== 'all' && task.priority !== selectedPriority) {
        return false;
      }

      // Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const titleMatch = task.title.toLowerCase().includes(q);
        const descMatch = (task.description || '').toLowerCase().includes(q);
        const actionMatch = (task.actionRequired || '').toLowerCase().includes(q);
        const peopleMatch = (task.peopleMentioned || []).some(p => p.toLowerCase().includes(q));
        const notesMatch = (task.notes || '').toLowerCase().includes(q);
        if (!titleMatch && !descMatch && !actionMatch && !peopleMatch && !notesMatch) {
          return false;
        }
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'deadline_asc') {
        if (!a.deadline) return 1;
        if (!b.deadline) return -1;
        return a.deadline.localeCompare(b.deadline);
      } else if (sortBy === 'deadline_desc') {
        if (!a.deadline) return 1;
        if (!b.deadline) return -1;
        return b.deadline.localeCompare(a.deadline);
      } else if (sortBy === 'priority') {
        const pOrder: Record<Priority, number> = { high: 1, medium: 2, low: 3 };
        return pOrder[a.priority] - pOrder[b.priority];
      } else if (sortBy === 'title') {
        return a.title.localeCompare(b.title);
      } else {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
    });
  }, [tasks, activeFilter, selectedCategory, selectedPriority, searchQuery, sortBy]);

  const handleTaskCheck = (task: Task) => {
    if (!task.completed) {
      sounds.playTaskComplete();
      try {
        confetti({
          particleCount: 40,
          spread: 50,
          origin: { y: 0.8 },
        });
      } catch {}
      showToast('Completed!', `"${task.title}" checked off.`, 'success');
    }
    onToggleComplete(task);
  };

  const handleSelectAll = () => {
    if (selectedTaskIds.length === filteredTasks.length) {
      setSelectedTaskIds([]);
    } else {
      setSelectedTaskIds(filteredTasks.map(t => t.id));
    }
  };

  const handleBulkComplete = () => {
    selectedTaskIds.forEach(id => {
      const t = tasks.find(item => item.id === id);
      if (t && !t.completed) {
        onToggleComplete(t);
      }
    });
    setSelectedTaskIds([]);
    sounds.playTaskComplete();
    showToast('Bulk Complete', 'Selected tasks marked completed.', 'success');
  };

  const handleBulkDelete = () => {
    selectedTaskIds.forEach(id => onDeleteTask(id));
    setSelectedTaskIds([]);
    sounds.playDrop();
    showToast('Bulk Delete', 'Selected tasks deleted.', 'info');
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#EAEAEA] dark:border-slate-800 pb-6">
        <div>
          <div className="text-xs font-black uppercase tracking-[0.2em] text-[#888] dark:text-slate-400 mb-1">
            Master Directory
          </div>
          <h1 className="text-4xl sm:text-5xl font-black text-[#121212] dark:text-white tracking-[-0.05em]">
            All Tasks
          </h1>
          <p className="text-sm text-[#888] dark:text-slate-400 font-medium mt-1">
            Filter, search, and track all assignments, exams, and deliverables.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onOpenDropZone}
            className="px-4 py-2.5 text-xs font-black uppercase tracking-wider text-black dark:text-white bg-[#F5F5F5] dark:bg-slate-800 hover:bg-[#EAEAEA] rounded-2xl shadow-xs flex items-center gap-2 transition-all"
          >
            <span>⚡</span>
            <span>Drop Anything</span>
          </button>

          <button
            onClick={onOpenNewTask}
            className="px-5 py-2.5 text-xs font-black uppercase tracking-wider text-white bg-black hover:bg-[#222] dark:bg-white dark:text-black rounded-2xl shadow-lg flex items-center gap-1.5 transition-all hover:scale-105"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>New Task</span>
          </button>
        </div>
      </div>

      {/* Main Status Filter Tabs with Bold Styling */}
      <div className="flex flex-wrap items-center gap-2">
        {filterTabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveFilter(tab.id)}
            className={`px-5 py-3 rounded-2xl text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2 ${
              activeFilter === tab.id
                ? 'bg-black text-white shadow-md dark:bg-white dark:text-black'
                : 'text-[#666] dark:text-slate-400 bg-white dark:bg-slate-900 border border-[#EEEEEE] dark:border-slate-800 hover:bg-[#F5F5F5]'
            }`}
          >
            <span>{tab.label}</span>
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-black ${
              activeFilter === tab.id
                ? 'bg-[#FF3B30] text-white'
                : 'bg-[#F0F0F0] dark:bg-slate-800 text-black dark:text-white'
            }`}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Filter and Search Bar */}
      <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-[#EEEEEE] dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          {/* Search Box */}
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-[#888]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tasks by title, professor, notes, or deliverable..."
              className="w-full pl-11 pr-8 py-3 text-xs font-bold bg-[#FAFAFA] dark:bg-slate-800 border border-[#EAEAEA] dark:border-slate-700 rounded-2xl focus:border-black outline-none text-[#121212] dark:text-white placeholder:text-[#999]"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#888] hover:text-black p-1"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Priority filter */}
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <select
              value={selectedPriority}
              onChange={(e) => setSelectedPriority(e.target.value as Priority | 'all')}
              className="text-xs font-black uppercase tracking-wider px-4 py-3 rounded-2xl border border-[#EAEAEA] dark:border-slate-700 bg-[#FAFAFA] dark:bg-slate-800 text-black dark:text-white cursor-pointer w-full sm:w-auto"
            >
              <option value="all">All Priorities</option>
              <option value="high">🔴 High Urgency</option>
              <option value="medium">🟡 Medium Urgency</option>
              <option value="low">🟢 Low Urgency</option>
            </select>

            {/* Sort By */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="text-xs font-black uppercase tracking-wider px-4 py-3 rounded-2xl border border-[#EAEAEA] dark:border-slate-700 bg-[#FAFAFA] dark:bg-slate-800 text-black dark:text-white cursor-pointer w-full sm:w-auto"
            >
              <option value="deadline_asc">Due: Soonest First</option>
              <option value="deadline_desc">Due: Latest First</option>
              <option value="priority">Priority High→Low</option>
              <option value="title">Title A-Z</option>
              <option value="created">Recently Added</option>
            </select>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
          <span className="text-[11px] font-black uppercase tracking-[0.2em] text-[#888] shrink-0 mr-1 flex items-center gap-1">
            Category:
          </span>
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-xl shrink-0 font-bold text-xs uppercase tracking-wider transition-colors ${
                selectedCategory === cat
                  ? 'bg-black text-white dark:bg-white dark:text-black font-black shadow-xs'
                  : 'bg-[#F5F5F5] dark:bg-slate-800 text-[#666] dark:text-slate-400 hover:bg-[#EAEAEA]'
              }`}
            >
              {cat === 'all' ? 'All' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Bulk Action Bar if items selected */}
      {selectedTaskIds.length > 0 && (
        <div className="p-4 rounded-2xl bg-black text-white flex items-center justify-between animate-in fade-in duration-150 shadow-lg">
          <span className="text-xs font-black uppercase tracking-wider">
            {selectedTaskIds.length} task{selectedTaskIds.length > 1 ? 's' : ''} selected
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={handleBulkComplete}
              className="px-4 py-2 text-xs font-black uppercase tracking-wider text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl flex items-center gap-1"
            >
              <Check className="w-3.5 h-3.5 stroke-[3]" />
              <span>Mark Complete</span>
            </button>
            <button
              onClick={handleBulkDelete}
              className="px-4 py-2 text-xs font-black uppercase tracking-wider text-[#FF3B30] bg-white/10 hover:bg-white/20 rounded-xl flex items-center gap-1"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete</span>
            </button>
          </div>
        </div>
      )}

      {/* Tasks List */}
      {filteredTasks.length === 0 ? (
        <div className="p-16 rounded-[32px] border-2 border-dashed border-[#EAEAEA] dark:border-slate-800 text-center space-y-3 bg-white dark:bg-slate-900">
          <div className="w-14 h-14 rounded-2xl bg-black text-white dark:bg-white dark:text-black flex items-center justify-center mx-auto shadow-md">
            <CheckSquare className="w-7 h-7" />
          </div>
          <h3 className="text-base font-black text-[#121212] dark:text-white tracking-tight">
            No matching tasks found
          </h3>
          <p className="text-xs text-[#888] font-semibold max-w-sm mx-auto">
            Try adjusting your search filters or click below to create a new task or drop an assignment.
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              onClick={() => {
                setActiveFilter('all');
                setSelectedCategory('all');
                setSelectedPriority('all');
                setSearchQuery('');
              }}
              className="px-5 py-2.5 text-xs font-bold text-[#666] bg-[#F5F5F5] hover:bg-[#EAEAEA] rounded-xl"
            >
              Clear Filters
            </button>
            <button
              onClick={onOpenNewTask}
              className="px-5 py-2.5 text-xs font-black uppercase tracking-wider text-white bg-black dark:bg-white dark:text-black rounded-xl"
            >
              + Create Task
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredTasks.map(task => (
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
  );
};
