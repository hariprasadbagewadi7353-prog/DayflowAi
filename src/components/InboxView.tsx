import React, { useState } from 'react';
import { 
  Inbox as InboxIcon, 
  Sparkles, 
  CheckCircle, 
  Trash2, 
  Edit3, 
  Clock, 
  FileText, 
  Image as ImageIcon, 
  Mic, 
  MessageSquare, 
  Zap, 
  ArrowRight,
  Filter,
  Check
} from 'lucide-react';
import { InboxItem, Task, Priority, Category } from '../types';
import { sounds } from '../services/sound';
import { useToast } from './NotificationToast';

interface InboxViewProps {
  inboxItems: InboxItem[];
  onConvertToTask: (item: InboxItem, overrides?: Partial<Task>) => void;
  onDeleteInboxItem: (id: string) => void;
  onOpenDropZone: () => void;
}

export const InboxView: React.FC<InboxViewProps> = ({
  inboxItems,
  onConvertToTask,
  onDeleteInboxItem,
  onOpenDropZone,
}) => {
  const { showToast } = useToast();
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editPriority, setEditPriority] = useState<Priority>('medium');
  const [editCategory, setEditCategory] = useState<Category>('College');
  const [editDeadline, setEditDeadline] = useState('');

  const handleStartEdit = (item: InboxItem) => {
    setEditingItemId(item.id);
    setEditTitle(item.title);
    setEditPriority(item.suggestedPriority || 'medium');
    setEditCategory(item.suggestedCategory || 'College');
    setEditDeadline(item.suggestedDeadline ? item.suggestedDeadline.substring(0, 16) : '');
  };

  const handleSaveAndConvert = (item: InboxItem) => {
    onConvertToTask(item, {
      title: editTitle,
      priority: editPriority,
      category: editCategory,
      deadline: editDeadline ? `${editDeadline}:00` : undefined,
    });
    setEditingItemId(null);
    sounds.playTaskComplete();
    showToast('Task Created', `"${editTitle}" added to tasks.`, 'success');
  };

  const handleQuickConvert = (item: InboxItem) => {
    onConvertToTask(item);
    sounds.playTaskComplete();
    showToast('Task Created!', `"${item.title}" converted to active task.`, 'success');
  };

  const handleDelete = (id: string) => {
    onDeleteInboxItem(id);
    sounds.playDrop();
    showToast('Dismissed', 'Item removed from inbox.', 'info');
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Bold Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#EAEAEA] dark:border-slate-800 pb-6">
        <div>
          <div className="text-xs font-black uppercase tracking-[0.2em] text-[#888] dark:text-slate-400 mb-1">
            Incoming Queue
          </div>
          <div className="flex items-center gap-3">
            <h1 className="text-4xl sm:text-5xl font-black text-[#121212] dark:text-white tracking-[-0.05em]">
              Inbox
            </h1>
            <span className="text-xs font-black px-3 py-1 rounded-full bg-black text-white dark:bg-white dark:text-black uppercase">
              {inboxItems.length} Unsorted
            </span>
          </div>
          <p className="text-sm text-[#888] dark:text-slate-400 font-medium mt-1">
            Raw incoming notices, WhatsApp text, and screenshots detected by AI awaiting your confirmation.
          </p>
        </div>

        <button
          onClick={onOpenDropZone}
          className="px-5 py-3 text-xs font-black uppercase tracking-wider text-white bg-black hover:bg-[#222] dark:bg-white dark:text-black dark:hover:bg-slate-100 rounded-2xl shadow-lg flex items-center gap-2 transition-all self-start sm:self-auto hover:scale-105"
        >
          <span>⚡</span>
          <span>Drop Anything</span>
        </button>
      </div>

      {/* Empty State */}
      {inboxItems.length === 0 ? (
        <div className="p-16 rounded-[32px] border-2 border-dashed border-[#EAEAEA] dark:border-slate-800 text-center space-y-4 bg-white dark:bg-slate-900/40">
          <div className="w-16 h-16 rounded-2xl bg-black text-white dark:bg-white dark:text-black flex items-center justify-center mx-auto shadow-md">
            <InboxIcon className="w-8 h-8" />
          </div>
          <div className="max-w-sm mx-auto">
            <h3 className="text-xl font-black text-[#121212] dark:text-white tracking-tight">
              Inbox is sparkling clean!
            </h3>
            <p className="text-xs text-[#888] font-semibold mt-1">
              Drop screenshots, college PDFs, voice memos, or WhatsApp messages anytime.
            </p>
          </div>
          <button
            onClick={onOpenDropZone}
            className="px-6 py-3 text-xs font-black uppercase tracking-wider text-white bg-black dark:bg-white dark:text-black rounded-2xl shadow-md"
          >
            Drop Anything Now
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {inboxItems.map(item => {
            const isEditing = editingItemId === item.id;
            const formattedDeadline = item.suggestedDeadline
              ? new Date(item.suggestedDeadline).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  hour: 'numeric',
                  minute: '2-digit',
                })
              : null;

            return (
              <div
                key={item.id}
                className="p-6 rounded-3xl border border-[#EEEEEE] dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm hover:shadow-md transition-all space-y-4"
              >
                {isEditing ? (
                  /* Edit inline mode */
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-black uppercase tracking-[0.2em] text-[#888] mb-1.5">
                        Task Title
                      </label>
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="w-full text-base font-bold text-[#121212] dark:text-white bg-[#FAFAFA] dark:bg-slate-800 border border-[#EAEAEA] dark:border-slate-700 rounded-2xl px-4 py-3 outline-none focus:border-black"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs font-black uppercase tracking-[0.2em] text-[#888] mb-1.5">
                          Priority
                        </label>
                        <select
                          value={editPriority}
                          onChange={(e) => setEditPriority(e.target.value as Priority)}
                          className="w-full text-xs font-black uppercase tracking-wider px-3.5 py-2.5 rounded-2xl border border-[#EAEAEA] dark:border-slate-700 bg-[#FAFAFA] dark:bg-slate-800 text-black dark:text-white cursor-pointer"
                        >
                          <option value="high">🔴 High</option>
                          <option value="medium">🟡 Medium</option>
                          <option value="low">🟢 Low</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-black uppercase tracking-[0.2em] text-[#888] mb-1.5">
                          Category
                        </label>
                        <select
                          value={editCategory}
                          onChange={(e) => setEditCategory(e.target.value as Category)}
                          className="w-full text-xs font-black uppercase tracking-wider px-3.5 py-2.5 rounded-2xl border border-[#EAEAEA] dark:border-slate-700 bg-[#FAFAFA] dark:bg-slate-800 text-black dark:text-white cursor-pointer"
                        >
                          <option value="College">🎓 College</option>
                          <option value="Assignments">📚 Assignments</option>
                          <option value="Exams">📝 Exams</option>
                          <option value="Finance">💰 Finance</option>
                          <option value="Social">👥 Social</option>
                          <option value="Work">💼 Work</option>
                          <option value="Personal">🏠 Personal</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-black uppercase tracking-[0.2em] text-[#888] mb-1.5">
                          Deadline
                        </label>
                        <input
                          type="datetime-local"
                          value={editDeadline}
                          onChange={(e) => setEditDeadline(e.target.value)}
                          className="w-full text-xs font-bold px-3.5 py-2.5 rounded-2xl border border-[#EAEAEA] dark:border-slate-700 bg-[#FAFAFA] dark:bg-slate-800 text-black dark:text-white"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-2">
                      <button
                        onClick={() => setEditingItemId(null)}
                        className="px-4 py-2 text-xs font-bold text-[#888] hover:text-black dark:hover:text-white"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => handleSaveAndConvert(item)}
                        className="px-5 py-2.5 text-xs font-black uppercase tracking-wider text-white bg-black hover:bg-[#222] dark:bg-white dark:text-black rounded-2xl flex items-center gap-2"
                      >
                        <Check className="w-4 h-4 stroke-[3]" />
                        <span>Save & Create Task</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Standard Card View */
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F0F0F0] dark:border-slate-800 pb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-black text-white dark:bg-white dark:text-black flex items-center justify-center font-black">
                          {item.sourceType === 'image' && <ImageIcon className="w-4 h-4" />}
                          {item.sourceType === 'pdf' && <FileText className="w-4 h-4 text-[#FF3B30]" />}
                          {item.sourceType === 'voice' && <Mic className="w-4 h-4 text-[#FF9500]" />}
                          {item.sourceType === 'text' && <MessageSquare className="w-4 h-4" />}
                        </div>

                        <div>
                          <h3 className="text-lg font-bold text-[#121212] dark:text-white tracking-tight">
                            {item.title}
                          </h3>
                          <div className="flex items-center gap-2 text-xs text-[#888] font-semibold mt-0.5">
                            <span className="capitalize">{item.sourceType} Input</span>
                            {item.sourceFileName && <span>• {item.sourceFileName}</span>}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-lg ${
                          item.suggestedPriority === 'high'
                            ? 'bg-[#FEE2E2] text-[#B91C1C]'
                            : item.suggestedPriority === 'medium'
                            ? 'bg-[#FEF3C7] text-[#92400E]'
                            : 'bg-[#ECFDF5] text-[#047857]'
                        }`}>
                          {item.suggestedPriority.toUpperCase()}
                        </span>

                        <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-lg bg-[#F5F5F5] dark:bg-slate-800 text-black dark:text-white">
                          {item.suggestedCategory}
                        </span>
                      </div>
                    </div>

                    {/* Raw Snippet */}
                    {item.rawText && (
                      <div className="p-4 rounded-2xl bg-[#FAFAFA] dark:bg-slate-800/60 border border-[#EEEEEE] dark:border-slate-800 text-xs text-[#444] dark:text-slate-300 italic font-sans leading-relaxed">
                        "{item.rawText}"
                      </div>
                    )}

                    {/* Extracted Details Preview */}
                    <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-[#888] dark:text-slate-400">
                      {formattedDeadline && (
                        <span className="flex items-center gap-1 font-bold text-black dark:text-white">
                          <Clock className="w-3.5 h-3.5 text-[#FF3B30]" />
                          <span>Suggested Due: {formattedDeadline}</span>
                        </span>
                      )}

                      {item.actionRequired && (
                        <span className="truncate max-w-sm">
                          <span className="font-bold text-black dark:text-white">Action: </span>
                          {item.actionRequired}
                        </span>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center justify-between pt-2 border-t border-[#F0F0F0] dark:border-slate-800">
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="px-3 py-1.5 text-xs font-bold text-[#888] hover:text-[#FF3B30] transition-colors flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Dismiss</span>
                      </button>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleStartEdit(item)}
                          className="px-4 py-2 text-xs font-bold text-black dark:text-white bg-[#F5F5F5] hover:bg-[#EAEAEA] dark:bg-slate-800 dark:hover:bg-slate-700 rounded-xl transition-colors flex items-center gap-1"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>

                        <button
                          onClick={() => handleQuickConvert(item)}
                          className="px-5 py-2 text-xs font-black uppercase tracking-wider text-white bg-black hover:bg-[#222] dark:bg-white dark:text-black rounded-xl shadow-sm flex items-center gap-1.5 transition-all"
                        >
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                          <span>Create Task</span>
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
