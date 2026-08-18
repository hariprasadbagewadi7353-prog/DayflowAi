import React, { useState, useMemo, useEffect } from 'react';
import { motion } from 'motion/react';
import { Search, X, CheckSquare, FileText, Calendar, Inbox, ArrowRight } from 'lucide-react';
import { Task, Note, CalendarEvent, InboxItem } from '../types';
import { sounds } from '../services/sound';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  tasks: Task[];
  notes: Note[];
  events: CalendarEvent[];
  inbox: InboxItem[];
  onSelectTask: (task: Task) => void;
  onSelectTab: (tab: string) => void;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  isOpen,
  onClose,
  tasks,
  notes,
  events,
  inbox,
  onSelectTask,
  onSelectTab,
}) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const searchResults = useMemo(() => {
    if (!query.trim()) return { tasks: [], notes: [], events: [], inbox: [] };
    const q = query.toLowerCase();

    return {
      tasks: tasks.filter(t => t.title.toLowerCase().includes(q) || (t.description || '').toLowerCase().includes(q)),
      notes: notes.filter(n => n.title.toLowerCase().includes(q) || (n.content || '').toLowerCase().includes(q)),
      events: events.filter(e => e.title.toLowerCase().includes(q) || (e.description || '').toLowerCase().includes(q)),
      inbox: inbox.filter(i => i.title.toLowerCase().includes(q) || (i.rawText || '').toLowerCase().includes(q)),
    };
  }, [query, tasks, notes, events, inbox]);

  const totalResults = searchResults.tasks.length + searchResults.notes.length + searchResults.events.length + searchResults.inbox.length;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-xs flex items-start justify-center p-4 pt-20 sm:pt-28">
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: -20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96 }}
        className="bg-white dark:bg-slate-900 rounded-[32px] shadow-2xl border border-[#EEEEEE] dark:border-slate-800 max-w-2xl w-full overflow-hidden p-6 space-y-5"
      >
        {/* Search Input */}
        <div className="relative flex items-center border-b border-[#EAEAEA] dark:border-slate-800 pb-4">
          <Search className="w-5 h-5 text-[#888] absolute left-2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tasks, notes, events, syllabus..."
            className="w-full pl-10 pr-10 text-base font-bold bg-transparent outline-none text-[#121212] dark:text-white placeholder:text-[#999]"
            autoFocus
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="p-1 rounded-lg text-[#888] hover:text-black dark:hover:text-white absolute right-2"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Results List */}
        <div className="max-h-[60vh] overflow-y-auto space-y-4 pr-1">
          {!query.trim() ? (
            <div className="py-12 text-center text-xs text-[#888] font-bold uppercase tracking-wider">
              Type anything to search across your DayFlow workspace
            </div>
          ) : totalResults === 0 ? (
            <div className="py-12 text-center text-xs text-[#888] font-bold">
              No matching items found for "{query}"
            </div>
          ) : (
            <div className="space-y-4">
              {/* Tasks Results */}
              {searchResults.tasks.length > 0 && (
                <div className="space-y-2">
                  <div className="text-[10px] font-black uppercase tracking-[0.2em] text-[#888] flex items-center gap-1.5">
                    <CheckSquare className="w-3.5 h-3.5" />
                    <span>Tasks ({searchResults.tasks.length})</span>
                  </div>
                  {searchResults.tasks.map(t => (
                    <div
                      key={t.id}
                      onClick={() => {
                        sounds.playDrop();
                        onSelectTask(t);
                        onClose();
                      }}
                      className="p-3 rounded-2xl bg-[#FAFAFA] dark:bg-slate-800 hover:bg-[#F0F0F0] dark:hover:bg-slate-700 cursor-pointer flex items-center justify-between transition-colors"
                    >
                      <div className="space-y-0.5">
                        <div className="text-xs font-black text-[#121212] dark:text-white">
                          {t.title}
                        </div>
                        <div className="text-[10px] text-[#888] font-semibold">
                          {t.category} • {t.priority.toUpperCase()} priority
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#888]" />
                    </div>
                  ))}
                </div>
              )}

              {/* Notes Results */}
              {searchResults.notes.length > 0 && (
                <div className="space-y-2">
                  <div className="text-[10px] font-black uppercase tracking-[0.2em] text-[#888] flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5" />
                    <span>Notes ({searchResults.notes.length})</span>
                  </div>
                  {searchResults.notes.map(n => (
                    <div
                      key={n.id}
                      onClick={() => {
                        sounds.playDrop();
                        onSelectTab('notes');
                        onClose();
                      }}
                      className="p-3 rounded-2xl bg-[#FAFAFA] dark:bg-slate-800 hover:bg-[#F0F0F0] dark:hover:bg-slate-700 cursor-pointer flex items-center justify-between transition-colors"
                    >
                      <div className="space-y-0.5">
                        <div className="text-xs font-black text-[#121212] dark:text-white">
                          {n.title}
                        </div>
                        <div className="text-[10px] text-[#888] font-medium line-clamp-1">
                          {n.content}
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#888]" />
                    </div>
                  ))}
                </div>
              )}

              {/* Events Results */}
              {searchResults.events.length > 0 && (
                <div className="space-y-2">
                  <div className="text-[10px] font-black uppercase tracking-[0.2em] text-[#888] flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Events ({searchResults.events.length})</span>
                  </div>
                  {searchResults.events.map(e => (
                    <div
                      key={e.id}
                      onClick={() => {
                        sounds.playDrop();
                        onSelectTab('calendar');
                        onClose();
                      }}
                      className="p-3 rounded-2xl bg-[#FAFAFA] dark:bg-slate-800 hover:bg-[#F0F0F0] dark:hover:bg-slate-700 cursor-pointer flex items-center justify-between transition-colors"
                    >
                      <div className="text-xs font-black text-[#121212] dark:text-white">
                        {e.title} ({new Date(e.startDate).toLocaleDateString()})
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#888]" />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer info */}
        <div className="pt-2 border-t border-[#F0F0F0] dark:border-slate-800 flex items-center justify-between text-[11px] text-[#888] font-bold">
          <span>Press ESC to close</span>
          <span>Instant workspace index</span>
        </div>
      </motion.div>
    </div>
  );
};
