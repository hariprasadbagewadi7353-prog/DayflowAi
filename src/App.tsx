import React, { useState, useEffect } from 'react';
import { Navbar, NavSection } from './components/Navbar';
import { TodayView } from './components/TodayView';
import { InboxView } from './components/InboxView';
import { TasksView } from './components/TasksView';
import { NotesView } from './components/NotesView';
import { CalendarView } from './components/CalendarView';
import { SettingsView } from './components/SettingsView';
import { DropZoneModal } from './components/DropZoneModal';
import { TaskEditModal } from './components/TaskEditModal';
import { LandingPageModal } from './components/LandingPageModal';
import { OnboardingModal } from './components/OnboardingModal';
import { FocusModeModal } from './components/FocusModeModal';
import { AIDailyPlannerModal } from './components/AIDailyPlannerModal';
import { AIAssistantDrawer } from './components/AIAssistantDrawer';
import { QuickCaptureModal } from './components/QuickCaptureModal';
import { GlobalSearchModal } from './components/GlobalSearchModal';
import { useToast } from './components/NotificationToast';
import { 
  Task, 
  CalendarEvent, 
  InboxItem, 
  Note, 
  UserProfile, 
  UserSettings, 
  AIBriefing, 
  Priority, 
  Category, 
  ExtractedItem 
} from './types';
import { api } from './services/api';
import { sounds } from './services/sound';

const DEFAULT_USER_PROFILE: UserProfile = {
  id: 'user-default',
  name: '',
  email: '',
  university: '',
  major: '',
  graduationYear: '2027',
  studyGoal: '',
  onboardingCompleted: false,
  theme: 'light',
};

const DEFAULT_USER_SETTINGS: UserSettings = {
  dailyBriefingTime: '08:00',
  defaultReminder: '10_min',
  soundEffectsEnabled: true,
  autoCategorizeWithAI: true,
  theme: 'light',
};

export function App() {
  const { showToast } = useToast();
  const [activeSection, setActiveSection] = useState<NavSection>('today');
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Core Application State
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_USER_PROFILE);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [inboxItems, setInboxItems] = useState<InboxItem[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_USER_SETTINGS);
  const [briefing, setBriefing] = useState<AIBriefing | null>({
    greeting: 'Welcome to DayFlow AI',
    headline: 'Your personalized student workspace is active.',
    summary: 'Drop your assignment circulars, exam syllabus, or schedule to automatically extract tasks and deadlines.',
    suggestedFocus: 'Complete syllabus breakdown or schedule today’s focus session.',
    urgentAlert: undefined,
    generatedAt: new Date().toISOString(),
  });
  const [isLoadingBriefing, setIsLoadingBriefing] = useState(false);

  // Modals & Drawers
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [isDropZoneOpen, setIsDropZoneOpen] = useState(false);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isLandingOpen, setIsLandingOpen] = useState(false);
  const [isFocusModeOpen, setIsFocusModeOpen] = useState(false);
  const [isAIDailyPlannerOpen, setIsAIDailyPlannerOpen] = useState(false);
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);
  const [isQuickCaptureOpen, setIsQuickCaptureOpen] = useState(false);
  const [isGlobalSearchOpen, setIsGlobalSearchOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  // Load from backend API
  useEffect(() => {
    async function loadData() {
      try {
        const [profileRes, tasksRes, eventsRes, inboxRes, notesRes, briefingRes] = await Promise.allSettled([
          api.getUserProfile(),
          api.getTasks(),
          api.getEvents(),
          api.getInbox(),
          api.getNotes(),
          api.getBriefing(),
        ]);

        if (profileRes.status === 'fulfilled' && profileRes.value.profile) {
          setProfile(profileRes.value.profile);
          // If user has never onboarded, show setup modal
          if (!profileRes.value.profile.onboardingCompleted) {
            setIsOnboardingOpen(true);
          }
        }
        if (tasksRes.status === 'fulfilled' && tasksRes.value.tasks) {
          setTasks(tasksRes.value.tasks);
        }
        if (eventsRes.status === 'fulfilled' && eventsRes.value.events) {
          setEvents(eventsRes.value.events);
        }
        if (inboxRes.status === 'fulfilled' && inboxRes.value.inbox) {
          setInboxItems(inboxRes.value.inbox);
        }
        if (notesRes.status === 'fulfilled' && notesRes.value.notes) {
          setNotes(notesRes.value.notes);
        }
        if (briefingRes.status === 'fulfilled' && briefingRes.value.briefing) {
          setBriefing(briefingRes.value.briefing);
        }
      } catch {
        // Fallback gracefully
      }
    }
    loadData();
  }, []);

  // Global Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if typing in input or textarea
      const target = e.target as HTMLElement;
      const isInput = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsQuickCaptureOpen(true);
      } else if ((e.metaKey || e.ctrlKey) && e.key === '/') {
        e.preventDefault();
        setIsGlobalSearchOpen(true);
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        setIsDropZoneOpen(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Sync Dark Mode with document element
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Briefing refresh
  const handleRefreshBriefing = async () => {
    setIsLoadingBriefing(true);
    try {
      const res = await api.getBriefing();
      setBriefing(res.briefing);
      sounds.playSuccess();
      showToast('Briefing Refreshed', 'AI generated an updated overview of your schedule.', 'success');
    } catch {
      showToast('Briefing refreshed', 'Updated latest schedule items.', 'info');
    } finally {
      setIsLoadingBriefing(false);
    }
  };

  // Task Operations
  const handleToggleComplete = async (task: Task) => {
    const nextCompleted = !task.completed;
    const updated: Task = { 
      ...task, 
      completed: nextCompleted,
      completedAt: nextCompleted ? new Date().toISOString() : undefined,
      updatedAt: new Date().toISOString(),
    };
    setTasks(prev => prev.map(t => (t.id === task.id ? updated : t)));

    try {
      await api.updateTask(task.id, { completed: updated.completed, completedAt: updated.completedAt });
    } catch {}
  };

  const handleDeleteTask = async (taskId: string) => {
    setTasks(prev => prev.filter(t => t.id !== taskId));
    try {
      await api.deleteTask(taskId);
      showToast('Task Deleted', 'Task removed from your list.', 'info');
    } catch {}
  };

  const handleOpenNewTask = () => {
    setEditingTask(null);
    setIsTaskModalOpen(true);
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setIsTaskModalOpen(true);
  };

  const handleSaveTask = async (taskData: Partial<Task>) => {
    if (editingTask) {
      // Update
      const updated: Task = { 
        ...editingTask, 
        ...taskData,
        updatedAt: new Date().toISOString(),
      };
      setTasks(prev => prev.map(t => (t.id === editingTask.id ? updated : t)));
      try {
        await api.updateTask(editingTask.id, taskData);
      } catch {}
      showToast('Task Updated', `"${updated.title}" saved.`, 'success');
    } else {
      // Create
      try {
        const response = await api.createTask({
          title: taskData.title || 'New Task',
          description: taskData.description,
          deadline: taskData.deadline,
          hasTime: taskData.hasTime,
          priority: taskData.priority || 'medium',
          category: taskData.category || 'College',
          peopleMentioned: taskData.peopleMentioned,
          actionRequired: taskData.actionRequired,
          notes: taskData.notes,
          source: 'manual',
        });
        setTasks(prev => [response.task, ...prev]);
        showToast('Task Created', `"${response.task.title}" added.`, 'success');
      } catch {
        const newTask: Task = {
          id: `task-${Date.now()}`,
          userId: profile.id,
          title: taskData.title || 'New Task',
          description: taskData.description || '',
          deadline: taskData.deadline,
          hasTime: !!taskData.hasTime,
          priority: taskData.priority || 'medium',
          category: taskData.category || 'College',
          completed: false,
          source: 'manual',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        setTasks(prev => [newTask, ...prev]);
      }
    }
  };

  const handleQuickAddTask = async (title: string, priority: Priority, category: Category) => {
    try {
      const todayStr = new Date().toISOString().slice(0, 10);
      const response = await api.createTask({
        title,
        deadline: `${todayStr}T18:00:00`,
        hasTime: true,
        priority,
        category,
        source: 'manual',
      });
      setTasks(prev => [response.task, ...prev]);
    } catch {
      const todayStr = new Date().toISOString().slice(0, 10);
      const newTask: Task = {
        id: `task-${Date.now()}`,
        userId: profile.id,
        title,
        deadline: `${todayStr}T18:00:00`,
        hasTime: true,
        priority,
        category,
        completed: false,
        source: 'manual',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setTasks(prev => [newTask, ...prev]);
    }
  };

  // Inbox Operations
  const handleConvertInboxToTask = async (item: InboxItem, overrides?: Partial<Task>) => {
    try {
      const res = await api.convertInboxItem(item.id, overrides);
      setTasks(prev => [res.task, ...prev]);
      setInboxItems(prev => prev.filter(i => i.id !== item.id));
      showToast('Converted to Task', `"${res.task.title}" added to tasks.`, 'success');
    } catch {
      const newTask: Task = {
        id: `task-${Date.now()}`,
        userId: profile.id,
        title: overrides?.title || item.title,
        description: overrides?.description || item.description,
        deadline: overrides?.deadline || item.suggestedDeadline,
        hasTime: true,
        priority: overrides?.priority || item.suggestedPriority || 'medium',
        category: overrides?.category || item.suggestedCategory || 'College',
        completed: false,
        source: item.sourceType === 'image' ? 'drop_image' : item.sourceType === 'pdf' ? 'drop_pdf' : item.sourceType === 'voice' ? 'drop_voice' : 'drop_text',
        sourceSnippet: item.rawText,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setTasks(prev => [newTask, ...prev]);
      setInboxItems(prev => prev.filter(i => i.id !== item.id));
    }
  };

  const handleDeleteInboxItem = async (id: string) => {
    setInboxItems(prev => prev.filter(i => i.id !== id));
    try {
      await api.deleteInboxItem(id);
    } catch {}
  };

  // Onboarding completion
  const handleOnboardingComplete = (newProfile: UserProfile) => {
    setProfile(newProfile);
    setIsOnboardingOpen(false);
    sounds.playSuccess();
    showToast('Setup Complete! 🎓', `Welcome to DayFlow, ${newProfile.name}.`, 'success');
    // Refresh briefing with new personalized context
    handleRefreshBriefing();
  };

  // Reset workspace
  const handleResetData = async () => {
    try {
      await api.resetData();
    } catch {}
    setTasks([]);
    setEvents([]);
    setInboxItems([]);
    setNotes([]);
    setSettings(DEFAULT_USER_SETTINGS);
    sounds.playDrop();
    showToast('Workspace Cleared', 'All tasks, events, and notes have been cleared.', 'info');
  };

  const todayStr = new Date().toISOString().slice(0, 10);
  const pendingTodayCount = tasks.filter(t => !t.completed && t.deadline && t.deadline.startsWith(todayStr)).length;

  return (
    <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#0f0f11] text-[#121212] dark:text-slate-100 flex flex-col font-sans selection:bg-black selection:text-white transition-colors duration-150">
      {/* Top Navigation */}
      <Navbar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        onOpenDropZone={() => setIsDropZoneOpen(true)}
        onOpenNewTask={handleOpenNewTask}
        onOpenQuickCapture={() => setIsQuickCaptureOpen(true)}
        onOpenSearch={() => setIsGlobalSearchOpen(true)}
        onOpenFocusMode={() => setIsFocusModeOpen(true)}
        onOpenAssistant={() => setIsAssistantOpen(true)}
        onOpenLanding={() => setIsLandingOpen(true)}
        onOpenOnboarding={() => setIsOnboardingOpen(true)}
        pendingTodayCount={pendingTodayCount}
        inboxCount={inboxItems.length}
        isDarkMode={isDarkMode}
        onToggleDarkMode={() => setIsDarkMode(!isDarkMode)}
        userName={profile.name}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16">
        {activeSection === 'today' && (
          <TodayView
            tasks={tasks}
            events={events}
            briefing={briefing}
            isLoadingBriefing={isLoadingBriefing}
            onRefreshBriefing={handleRefreshBriefing}
            onOpenDropZone={() => setIsDropZoneOpen(true)}
            onOpenNewTask={handleOpenNewTask}
            onOpenFocusMode={() => setIsFocusModeOpen(true)}
            onOpenAIDailyPlanner={() => setIsAIDailyPlannerOpen(true)}
            onOpenNewNote={() => setActiveSection('notes')}
            onEditTask={handleEditTask}
            onToggleComplete={handleToggleComplete}
            onDeleteTask={handleDeleteTask}
            onQuickAddTask={handleQuickAddTask}
            userName={profile.name}
          />
        )}

        {activeSection === 'inbox' && (
          <InboxView
            inboxItems={inboxItems}
            onConvertToTask={handleConvertInboxToTask}
            onDeleteInboxItem={handleDeleteInboxItem}
            onOpenDropZone={() => setIsDropZoneOpen(true)}
          />
        )}

        {activeSection === 'tasks' && (
          <TasksView
            tasks={tasks}
            onOpenNewTask={handleOpenNewTask}
            onOpenDropZone={() => setIsDropZoneOpen(true)}
            onEditTask={handleEditTask}
            onToggleComplete={handleToggleComplete}
            onDeleteTask={handleDeleteTask}
          />
        )}

        {activeSection === 'notes' && (
          <NotesView
            notes={notes}
            onNotesChange={setNotes}
            onOpenDropZone={() => setIsDropZoneOpen(true)}
            onCreateTaskFromNote={(note) => {
              setEditingTask({
                id: '',
                userId: profile.id,
                title: note.title,
                description: note.content.slice(0, 140),
                priority: 'medium',
                category: note.category || 'College',
                completed: false,
                source: 'notes',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
              });
              setIsTaskModalOpen(true);
            }}
          />
        )}

        {activeSection === 'calendar' && (
          <CalendarView
            tasks={tasks}
            events={events}
            onOpenNewTask={handleOpenNewTask}
            onOpenDropZone={() => setIsDropZoneOpen(true)}
            onEditTask={handleEditTask}
            onToggleComplete={handleToggleComplete}
          />
        )}

        {activeSection === 'settings' && (
          <SettingsView
            settings={settings}
            profile={profile}
            onUpdateSettings={(updates) => setSettings(prev => ({ ...prev, ...updates }))}
            onUpdateProfile={setProfile}
            onOpenOnboarding={() => setIsOnboardingOpen(true)}
            onResetData={handleResetData}
          />
        )}
      </main>

      {/* Floating AI Copilot Trigger Button */}
      <button
        onClick={() => setIsAssistantOpen(true)}
        className="fixed bottom-6 right-6 z-30 p-4 rounded-full bg-black text-white dark:bg-white dark:text-black shadow-2xl hover:scale-105 active:scale-95 transition-transform flex items-center gap-2 font-black text-xs uppercase tracking-wider"
        title="Open DayFlow Copilot Assistant"
      >
        <span className="text-base">✨</span>
        <span className="hidden sm:inline">Ask AI</span>
      </button>

      {/* Multimodal "Drop Anything" AI Modal */}
      <DropZoneModal
        isOpen={isDropZoneOpen}
        onClose={() => setIsDropZoneOpen(false)}
        onTaskCreated={(newTask) => setTasks(prev => [newTask, ...prev])}
        onNoteCreated={(newNote) => setNotes(prev => [newNote, ...prev])}
        onSendToInbox={(item, rawText) => {
          const newInboxItem: InboxItem = {
            id: `inbox-${Date.now()}`,
            userId: profile.id,
            title: item.title,
            description: item.description,
            suggestedDeadline: item.deadline,
            suggestedPriority: item.priority,
            suggestedCategory: item.category,
            sourceType: 'text',
            rawText,
            peopleMentioned: item.peopleMentioned,
            actionRequired: item.actionRequired,
            notes: item.usefulNotes,
            createdAt: new Date().toISOString(),
          };
          setInboxItems(prev => [newInboxItem, ...prev]);
        }}
      />

      {/* First-Time User Profile / Onboarding Modal */}
      <OnboardingModal
        isOpen={isOnboardingOpen}
        initialProfile={profile}
        onComplete={handleOnboardingComplete}
        onClose={() => setIsOnboardingOpen(false)}
      />

      {/* Focus Mode (Pomodoro Timer) */}
      <FocusModeModal
        isOpen={isFocusModeOpen}
        onClose={() => setIsFocusModeOpen(false)}
        tasks={tasks.filter(t => !t.completed)}
        onCompleteTask={handleToggleComplete}
      />

      {/* AI Daily Planner */}
      <AIDailyPlannerModal
        isOpen={isAIDailyPlannerOpen}
        onClose={() => setIsAIDailyPlannerOpen(false)}
        tasks={tasks}
        events={events}
        userName={profile.name}
      />

      {/* DayFlow AI Assistant Chat Drawer */}
      <AIAssistantDrawer
        isOpen={isAssistantOpen}
        onClose={() => setIsAssistantOpen(false)}
        tasks={tasks}
        events={events}
        notes={notes}
        userName={profile.name}
        onTaskCreated={(task) => setTasks(prev => [task, ...prev])}
        onOpenPlanner={() => setIsAIDailyPlannerOpen(true)}
        onOpenFocusMode={() => setIsFocusModeOpen(true)}
      />

      {/* Quick Capture (Cmd+K) */}
      <QuickCaptureModal
        isOpen={isQuickCaptureOpen}
        onClose={() => setIsQuickCaptureOpen(false)}
        onOpenDropZone={() => setIsDropZoneOpen(true)}
        onOpenNewTask={handleOpenNewTask}
        onOpenFocusMode={() => setIsFocusModeOpen(true)}
        onOpenPlanner={() => setIsAIDailyPlannerOpen(true)}
        onOpenNewNote={() => setActiveSection('notes')}
        onOpenAssistant={() => setIsAssistantOpen(true)}
        onTaskCreated={(t) => setTasks(prev => [t, ...prev])}
      />

      {/* Global Search (Cmd+/) */}
      <GlobalSearchModal
        isOpen={isGlobalSearchOpen}
        onClose={() => setIsGlobalSearchOpen(false)}
        tasks={tasks}
        events={events}
        notes={notes}
        inboxItems={inboxItems}
        onSelectTask={(task) => {
          setActiveSection('tasks');
          handleEditTask(task);
        }}
        onSelectNote={() => {
          setActiveSection('notes');
        }}
        onSelectEvent={() => {
          setActiveSection('calendar');
        }}
        onSelectInboxItem={() => {
          setActiveSection('inbox');
        }}
      />

      {/* Manual Task Create / Edit Modal */}
      <TaskEditModal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        task={editingTask}
        onSave={handleSaveTask}
      />

      {/* Public Landing & Product Overview Modal */}
      <LandingPageModal
        isOpen={isLandingOpen}
        onClose={() => setIsLandingOpen(false)}
        onGetStarted={() => setActiveSection('today')}
      />
    </div>
  );
}

export default App;
