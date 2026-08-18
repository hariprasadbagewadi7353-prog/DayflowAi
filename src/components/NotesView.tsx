import React, { useState, useMemo } from 'react';
import { 
  FileText, 
  Plus, 
  Search, 
  Pin, 
  Trash2, 
  Edit3, 
  CheckSquare, 
  Copy, 
  Tag, 
  X, 
  Check, 
  Sparkles,
  ArrowUpRight
} from 'lucide-react';
import { Note, Category } from '../types';
import { sounds } from '../services/sound';
import { useToast } from './NotificationToast';

interface NotesViewProps {
  notes: Note[];
  onCreateNote: (note: Partial<Note>) => void;
  onUpdateNote: (id: string, updates: Partial<Note>) => void;
  onDeleteNote: (id: string) => void;
  onConvertNoteToTask: (note: Note) => void;
  onOpenDropZone: () => void;
}

export const NotesView: React.FC<NotesViewProps> = ({
  notes,
  onCreateNote,
  onUpdateNote,
  onDeleteNote,
  onConvertNoteToTask,
  onOpenDropZone,
}) => {
  const { showToast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category | 'all'>('all');
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [isCreatingNew, setIsCreatingNew] = useState(false);

  // Form states for creating / editing
  const [formTitle, setFormTitle] = useState('');
  const [formContent, setFormContent] = useState('');
  const [formCategory, setFormCategory] = useState<Category>('College');
  const [formIsPinned, setFormIsPinned] = useState(false);

  const categories: Array<Category | 'all'> = [
    'all',
    'College',
    'Assignments',
    'Exams',
    'Work',
    'Personal',
    'Finance',
    'Social',
    'Health',
  ];

  const filteredNotes = useMemo(() => {
    return notes.filter(note => {
      if (selectedCategory !== 'all' && note.category !== selectedCategory) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const titleMatch = note.title.toLowerCase().includes(q);
        const contentMatch = note.content.toLowerCase().includes(q);
        const tagMatch = (note.tags || []).some(t => t.toLowerCase().includes(q));
        if (!titleMatch && !contentMatch && !tagMatch) return false;
      }
      return true;
    }).sort((a, b) => {
      // Pinned notes first, then recently updated
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      return new Date(b.updatedAt || b.createdAt).getTime() - new Date(a.updatedAt || a.createdAt).getTime();
    });
  }, [notes, selectedCategory, searchQuery]);

  const handleOpenCreate = () => {
    setEditingNote(null);
    setFormTitle('');
    setFormContent('');
    setFormCategory('College');
    setFormIsPinned(false);
    setIsCreatingNew(true);
  };

  const handleOpenEdit = (note: Note) => {
    setEditingNote(note);
    setFormTitle(note.title);
    setFormContent(note.content);
    setFormCategory(note.category);
    setFormIsPinned(!!note.isPinned);
    setIsCreatingNew(true);
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) return;

    if (editingNote) {
      onUpdateNote(editingNote.id, {
        title: formTitle.trim(),
        content: formContent.trim(),
        category: formCategory,
        isPinned: formIsPinned,
      });
      showToast('Note Updated', 'Changes saved.', 'success');
    } else {
      onCreateNote({
        title: formTitle.trim(),
        content: formContent.trim(),
        category: formCategory,
        isPinned: formIsPinned,
        source: 'manual',
      });
      showToast('Note Created', 'New note added.', 'success');
    }

    sounds.playTaskComplete();
    setIsCreatingNew(false);
    setEditingNote(null);
  };

  const handleTogglePin = (note: Note) => {
    onUpdateNote(note.id, { isPinned: !note.isPinned });
    sounds.playDrop();
  };

  const handleCopyContent = (note: Note) => {
    navigator.clipboard.writeText(`${note.title}\n\n${note.content}`);
    showToast('Copied', 'Note copied to clipboard.', 'info');
  };

  const handleConvertToTask = (note: Note) => {
    onConvertNoteToTask(note);
    sounds.playTaskComplete();
    showToast('Converted to Task', `"${note.title}" converted to active task.`, 'success');
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#EAEAEA] dark:border-slate-800 pb-6">
        <div>
          <div className="text-xs font-black uppercase tracking-[0.2em] text-[#888] dark:text-slate-400 mb-1">
            Knowledge & Scratchpad
          </div>
          <h1 className="text-4xl sm:text-5xl font-black text-[#121212] dark:text-white tracking-[-0.05em]">
            Notes
          </h1>
          <p className="text-sm text-[#888] dark:text-slate-400 font-medium mt-1">
            Quick thoughts, lecture summaries, OCR extracts, and reference material.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onOpenDropZone}
            className="px-4 py-2.5 text-xs font-black uppercase tracking-wider text-black dark:text-white bg-[#F5F5F5] dark:bg-slate-800 hover:bg-[#EAEAEA] rounded-2xl shadow-xs flex items-center gap-2 transition-all"
          >
            <span>⚡</span>
            <span>OCR to Note</span>
          </button>

          <button
            onClick={handleOpenCreate}
            className="px-5 py-2.5 text-xs font-black uppercase tracking-wider text-white bg-black hover:bg-[#222] dark:bg-white dark:text-black rounded-2xl shadow-lg flex items-center gap-1.5 transition-all hover:scale-105"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>New Note</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-[#EEEEEE] dark:border-slate-800 shadow-sm space-y-4">
        <div className="relative w-full">
          <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-[#888]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search notes by keyword, title, or tags..."
            className="w-full pl-11 pr-8 py-3 text-xs font-bold bg-[#FAFAFA] dark:bg-slate-800 border border-[#EAEAEA] dark:border-slate-700 rounded-2xl focus:border-black dark:focus:border-white outline-none text-[#121212] dark:text-white placeholder:text-[#999]"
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

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
          <span className="text-[11px] font-black uppercase tracking-[0.2em] text-[#888] shrink-0 mr-1">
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

      {/* Notes Grid */}
      {filteredNotes.length === 0 ? (
        <div className="p-16 rounded-[32px] border-2 border-dashed border-[#EAEAEA] dark:border-slate-800 text-center space-y-3 bg-white dark:bg-slate-900">
          <div className="w-14 h-14 rounded-2xl bg-black text-white dark:bg-white dark:text-black flex items-center justify-center mx-auto shadow-md">
            <FileText className="w-7 h-7" />
          </div>
          <h3 className="text-base font-black text-[#121212] dark:text-white tracking-tight">
            No notes yet
          </h3>
          <p className="text-xs text-[#888] font-semibold max-w-sm mx-auto">
            Create your first study note or drop an image/document to extract notes automatically.
          </p>
          <div className="pt-2">
            <button
              onClick={handleOpenCreate}
              className="px-5 py-2.5 text-xs font-black uppercase tracking-wider text-white bg-black dark:bg-white dark:text-black rounded-xl"
            >
              + Create First Note
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredNotes.map(note => (
            <div
              key={note.id}
              className={`p-6 rounded-[28px] border transition-all flex flex-col justify-between space-y-4 hover:shadow-md ${
                note.isPinned
                  ? 'bg-[#FAFAFA] dark:bg-slate-800/80 border-black/30 dark:border-white/30 shadow-xs'
                  : 'bg-white dark:bg-slate-900 border-[#EEEEEE] dark:border-slate-800'
              }`}
            >
              <div className="space-y-3">
                {/* Card Top: Category & Pin */}
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-lg bg-[#F0F0F0] dark:bg-slate-800 text-black dark:text-white">
                    {note.category}
                  </span>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleTogglePin(note)}
                      className={`p-1.5 rounded-lg transition-colors ${
                        note.isPinned
                          ? 'text-[#FF3B30] bg-[#FEE2E2] dark:bg-rose-950/40'
                          : 'text-[#888] hover:text-black dark:hover:text-white'
                      }`}
                      title={note.isPinned ? 'Unpin note' : 'Pin note to top'}
                    >
                      <Pin className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Title & Preview */}
                <div>
                  <h3 className="text-lg font-black text-[#121212] dark:text-white tracking-tight leading-snug">
                    {note.title}
                  </h3>
                  <p className="text-xs text-[#555] dark:text-slate-300 font-normal mt-2 whitespace-pre-wrap line-clamp-6 leading-relaxed">
                    {note.content}
                  </p>
                </div>
              </div>

              {/* Card Footer Actions */}
              <div className="pt-3 border-t border-[#F0F0F0] dark:border-slate-800 flex items-center justify-between">
                <span className="text-[10px] font-bold text-[#999]">
                  {new Date(note.updatedAt || note.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleCopyContent(note)}
                    className="p-1.5 rounded-lg text-[#888] hover:text-black dark:hover:text-white transition-colors"
                    title="Copy note content"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => handleConvertToTask(note)}
                    className="p-1.5 rounded-lg text-[#888] hover:text-black dark:hover:text-white transition-colors flex items-center gap-1 text-[10px] font-black"
                    title="Convert into a task"
                  >
                    <CheckSquare className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">To Task</span>
                  </button>

                  <button
                    onClick={() => handleOpenEdit(note)}
                    className="p-1.5 rounded-lg text-[#888] hover:text-black dark:hover:text-white transition-colors"
                    title="Edit note"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => onDeleteNote(note.id)}
                    className="p-1.5 rounded-lg text-[#888] hover:text-[#FF3B30] transition-colors"
                    title="Delete note"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Note Modal */}
      {isCreatingNew && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-[32px] shadow-2xl border border-[#EEEEEE] dark:border-slate-800 max-w-xl w-full p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between border-b border-[#F0F0F0] dark:border-slate-800 pb-4">
              <h2 className="text-2xl font-black text-[#121212] dark:text-white tracking-tight">
                {editingNote ? 'Edit Note' : 'Create New Note'}
              </h2>
              <button
                onClick={() => setIsCreatingNew(false)}
                className="p-2 rounded-xl text-[#888] hover:text-black dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveForm} className="space-y-4">
              <div>
                <label className="block text-xs font-black uppercase tracking-[0.2em] text-[#888] mb-1.5">
                  Note Title *
                </label>
                <input
                  type="text"
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="e.g. Physics Formula Cheat Sheet"
                  className="w-full text-base font-bold text-[#121212] dark:text-white bg-[#FAFAFA] dark:bg-slate-800 border border-[#EAEAEA] dark:border-slate-700 rounded-2xl px-4 py-3 outline-none focus:border-black dark:focus:border-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-black uppercase tracking-[0.2em] text-[#888] mb-1.5">
                    Category
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as Category)}
                    className="w-full text-xs font-black uppercase tracking-wider px-4 py-3 rounded-2xl border border-[#EAEAEA] dark:border-slate-700 bg-[#FAFAFA] dark:bg-slate-800 text-black dark:text-white"
                  >
                    <option value="College">🎓 College</option>
                    <option value="Assignments">📚 Assignments</option>
                    <option value="Exams">📝 Exams</option>
                    <option value="Work">💼 Work</option>
                    <option value="Personal">🏠 Personal</option>
                    <option value="Finance">💰 Finance</option>
                    <option value="Social">👥 Social</option>
                    <option value="Health">🏃 Health</option>
                  </select>
                </div>

                <div className="flex items-end pb-1.5">
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-black uppercase tracking-wider text-black dark:text-white p-3 rounded-2xl bg-[#FAFAFA] dark:bg-slate-800 border border-[#EAEAEA] dark:border-slate-700 w-full">
                    <input
                      type="checkbox"
                      checked={formIsPinned}
                      onChange={(e) => setFormIsPinned(e.target.checked)}
                      className="rounded text-black"
                    />
                    <span>Pin to top</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-black uppercase tracking-[0.2em] text-[#888] mb-1.5">
                  Content / Markdown Notes
                </label>
                <textarea
                  rows={6}
                  value={formContent}
                  onChange={(e) => setFormContent(e.target.value)}
                  placeholder="Type notes, lecture bullet points, key formulas, or copy paste code..."
                  className="w-full text-xs font-medium text-[#121212] dark:text-slate-200 bg-[#FAFAFA] dark:bg-slate-800 border border-[#EAEAEA] dark:border-slate-700 rounded-2xl p-4 outline-none focus:border-black dark:focus:border-white leading-relaxed font-mono"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#F0F0F0] dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsCreatingNew(false)}
                  className="px-4 py-2 text-xs font-bold text-[#888] hover:text-black dark:hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-3 text-xs font-black uppercase tracking-wider text-white bg-black hover:bg-[#222] dark:bg-white dark:text-black rounded-2xl shadow-md flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4 stroke-[3]" />
                  <span>{editingNote ? 'Save Changes' : 'Create Note'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
