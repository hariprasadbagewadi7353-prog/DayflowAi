import React, { useState, useRef, useEffect } from 'react';
import { 
  Sparkles, 
  Calendar as CalendarIcon, 
  CheckSquare, 
  Inbox as InboxIcon, 
  LayoutDashboard, 
  Settings as SettingsIcon, 
  Plus, 
  ChevronDown,
  User as UserIcon,
  Zap,
  Moon,
  Sun,
  Flame,
  FileText,
  Search,
  Brain,
  MessageSquareText,
  Command
} from 'lucide-react';
import { User, UserSettings } from '../types';

export type NavSection = 'today' | 'inbox' | 'tasks' | 'notes' | 'calendar' | 'settings';

interface NavbarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  onOpenDropZone: () => void;
  onOpenNewTask?: () => void;
  onOpenQuickCapture?: () => void;
  onOpenSearch?: () => void;
  onOpenFocusMode?: () => void;
  onOpenAssistant?: () => void;
  onOpenLanding?: () => void;
  onOpenOnboarding?: () => void;
  pendingTodayCount?: number;
  inboxCount?: number;
  isDarkMode?: boolean;
  onToggleDarkMode?: () => void;
  userName?: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeSection,
  onSelectSection,
  onOpenDropZone,
  onOpenNewTask,
  onOpenQuickCapture,
  onOpenSearch,
  onOpenFocusMode,
  onOpenAssistant,
  onOpenLanding,
  onOpenOnboarding,
  pendingTodayCount = 0,
  inboxCount = 0,
  isDarkMode = false,
  onToggleDarkMode,
  userName = 'Student',
}) => {
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navItems = [
    {
      id: 'today' as const,
      label: 'Today',
      emoji: '☀️',
      icon: LayoutDashboard,
      badge: pendingTodayCount > 0 ? pendingTodayCount : undefined,
      badgeColor: 'bg-[#FF3B30]',
    },
    {
      id: 'inbox' as const,
      label: 'Inbox',
      emoji: '📥',
      icon: InboxIcon,
      badge: inboxCount > 0 ? inboxCount : undefined,
      badgeColor: 'bg-[#FF3B30]',
    },
    {
      id: 'tasks' as const,
      label: 'Tasks',
      emoji: '✅',
      icon: CheckSquare,
    },
    {
      id: 'notes' as const,
      label: 'Notes',
      emoji: '📝',
      icon: FileText,
    },
    {
      id: 'calendar' as const,
      label: 'Calendar',
      emoji: '📅',
      icon: CalendarIcon,
    },
    {
      id: 'settings' as const,
      label: 'Settings',
      emoji: '⚙️',
      icon: SettingsIcon,
    },
  ];

  const userInitial = userName ? userName.trim().charAt(0).toUpperCase() : 'U';

  return (
    <header className="sticky top-0 z-30 bg-white/95 dark:bg-[#121212]/95 backdrop-blur-md border-b border-[#EAEAEA] dark:border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Brand Logo with Bold Typography style */}
          <div className="flex items-center gap-6 lg:gap-8">
            <button
              onClick={() => onSelectSection('today')}
              className="flex items-center gap-3 group focus:outline-none text-left"
            >
              <div className="w-10 h-10 bg-black dark:bg-white dark:text-black rounded-2xl flex items-center justify-center shadow-md transform group-hover:rotate-6 transition-transform">
                <div className="w-4 h-4 bg-white dark:bg-black rounded-full" />
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-1.5">
                  <span className="font-black text-2xl tracking-tighter text-[#121212] dark:text-white">
                    DayFlow
                  </span>
                  <span className="bg-[#FF3B30] text-white text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider">
                    AI
                  </span>
                </div>
              </div>
            </button>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-1">
              {navItems.map(item => {
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => onSelectSection(item.id)}
                    className={`relative flex items-center gap-2 px-3.5 py-2 rounded-2xl text-xs font-bold tracking-tight transition-all ${
                      isActive
                        ? 'bg-black text-white shadow-md dark:bg-white dark:text-black'
                        : 'text-[#666] dark:text-slate-400 hover:text-black dark:hover:text-white hover:bg-[#F5F5F5] dark:hover:bg-slate-800/70'
                    }`}
                  >
                    <span>{item.emoji}</span>
                    <span>{item.label}</span>
                    {item.badge !== undefined && (
                      <span className={`px-1.5 py-0.2 rounded-full text-[9px] font-black text-white ${item.badgeColor}`}>
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Right Action Area */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Global Search Button */}
            {onOpenSearch && (
              <button
                onClick={onOpenSearch}
                className="p-2.5 rounded-2xl text-[#666] hover:text-black dark:text-slate-400 dark:hover:text-white hover:bg-[#F5F5F5] dark:hover:bg-slate-800 transition-colors hidden sm:flex items-center gap-1.5 text-xs font-bold"
                title="Search tasks, notes, and syllabus (Cmd+/)"
              >
                <Search className="w-4 h-4" />
                <span className="hidden xl:inline text-[11px] font-mono text-[#999] bg-[#EAEAEA] dark:bg-slate-700 px-1.5 py-0.5 rounded-md">⌘/</span>
              </button>
            )}

            {/* Focus Mode Quick Launcher */}
            {onOpenFocusMode && (
              <button
                onClick={onOpenFocusMode}
                className="p-2.5 rounded-2xl text-[#666] hover:text-[#FF3B30] dark:text-slate-400 dark:hover:text-[#FF3B30] hover:bg-[#F5F5F5] dark:hover:bg-slate-800 transition-colors"
                title="Start Pomodoro Focus Sprint"
              >
                <Flame className="w-4 h-4" />
              </button>
            )}

            {/* AI Copilot Drawer Launcher */}
            {onOpenAssistant && (
              <button
                onClick={onOpenAssistant}
                className="p-2.5 rounded-2xl text-[#666] hover:text-black dark:text-slate-400 dark:hover:text-white hover:bg-[#F5F5F5] dark:hover:bg-slate-800 transition-colors relative"
                title="Ask DayFlow AI Copilot"
              >
                <MessageSquareText className="w-4 h-4" />
                <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#FF9500]" />
              </button>
            )}

            {/* Dark Mode Toggle */}
            {onToggleDarkMode && (
              <button
                onClick={onToggleDarkMode}
                className="p-2.5 rounded-2xl text-[#666] hover:text-black dark:text-slate-400 dark:hover:text-white hover:bg-[#F5F5F5] dark:hover:bg-slate-800 transition-colors"
                title={isDarkMode ? 'Light mode' : 'Dark mode'}
                aria-label="Toggle Theme"
              >
                {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-black" />}
              </button>
            )}

            {/* Quick Capture (Cmd+K) */}
            {onOpenQuickCapture && (
              <button
                onClick={onOpenQuickCapture}
                className="hidden lg:flex items-center gap-1.5 px-3 py-2 text-xs font-black uppercase tracking-wider text-black dark:text-white bg-[#F5F5F5] hover:bg-[#EAEAEA] dark:bg-slate-800 dark:hover:bg-slate-700 rounded-2xl transition-colors"
                title="Quick Capture Launcher (Cmd+K)"
              >
                <Plus className="w-3.5 h-3.5 stroke-[3]" />
                <span>Capture</span>
              </button>
            )}

            {/* Main Action: DROP ANYTHING BUTTON */}
            <button
              onClick={onOpenDropZone}
              className="relative group flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-2xl text-xs sm:text-xs font-black text-white bg-black hover:bg-[#1f1f1f] dark:bg-white dark:text-black dark:hover:bg-slate-100 shadow-md hover:scale-103 active:scale-95 transition-all focus:outline-none"
              title="Drop screenshot, PDF, WhatsApp text, or voice"
            >
              <span className="text-sm">⚡</span>
              <span className="tracking-tight uppercase font-black">Drop</span>
            </button>

            {/* User Profile Menu */}
            <div className="relative" ref={userMenuRef}>
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center gap-1.5 p-1 rounded-2xl hover:bg-[#F5F5F5] dark:hover:bg-slate-800 transition-colors focus:outline-none"
              >
                <div className="w-8 h-8 rounded-2xl bg-black text-white dark:bg-white dark:text-black flex items-center justify-center font-black text-xs shadow-xs">
                  {userInitial}
                </div>
                <ChevronDown className="w-3 h-3 text-[#666] hidden sm:block" />
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-64 rounded-3xl bg-white dark:bg-slate-900 shadow-2xl border border-[#EAEAEA] dark:border-slate-800 py-3 z-50 text-[#121212] dark:text-slate-200 animate-in fade-in zoom-in-95 duration-100">
                  <div className="px-5 py-3 border-b border-[#F0F0F0] dark:border-slate-800">
                    <p className="text-sm font-black tracking-tight text-black dark:text-white truncate">{userName || 'DayFlow User'}</p>
                    <p className="text-xs font-semibold text-[#888] dark:text-slate-400 truncate">Student Workspace</p>
                  </div>

                  <div className="py-2 px-2 space-y-0.5">
                    {onOpenOnboarding && (
                      <button
                        onClick={() => {
                          onOpenOnboarding();
                          setUserMenuOpen(false);
                        }}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-xs font-bold text-[#444] dark:text-slate-300 hover:bg-[#F5F5F5] dark:hover:bg-slate-800 rounded-xl transition-colors text-left"
                      >
                        <UserIcon className="w-4 h-4 text-[#888]" />
                        <span>Edit Student Profile</span>
                      </button>
                    )}

                    <button
                      onClick={() => {
                        onSelectSection('settings');
                        setUserMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-xs font-bold text-[#444] dark:text-slate-300 hover:bg-[#F5F5F5] dark:hover:bg-slate-800 rounded-xl transition-colors text-left"
                    >
                      <SettingsIcon className="w-4 h-4 text-[#888]" />
                      <span>Settings & Preferences</span>
                    </button>

                    {onOpenLanding && (
                      <button
                        onClick={() => {
                          onOpenLanding();
                          setUserMenuOpen(false);
                        }}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-xs font-bold text-[#444] dark:text-slate-300 hover:bg-[#F5F5F5] dark:hover:bg-slate-800 rounded-xl transition-colors text-left"
                      >
                        <Sparkles className="w-4 h-4 text-[#888]" />
                        <span>Product Features Tour</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-lg border-t border-[#EAEAEA] dark:border-slate-800 px-3 py-2 flex items-center justify-around shadow-2xl">
        {navItems.map(item => {
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectSection(item.id)}
              className={`relative flex flex-col items-center gap-1 px-2.5 py-1 rounded-xl text-[10px] font-black transition-all ${
                isActive
                  ? 'text-black dark:text-white bg-[#F5F5F5] dark:bg-slate-800'
                  : 'text-[#888] dark:text-slate-400'
              }`}
            >
              <span className="text-sm">{item.emoji}</span>
              <span className="tracking-tight">{item.label}</span>
              {item.badge !== undefined && (
                <span className={`absolute top-1 right-1 px-1.5 py-0.2 rounded-full text-[8px] font-black text-white ${item.badgeColor}`}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </header>
  );
};
