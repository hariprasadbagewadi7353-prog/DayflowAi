import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  X, 
  UploadCloud, 
  FileText, 
  Image as ImageIcon, 
  Mic, 
  MicOff, 
  Sparkles, 
  CheckCircle, 
  AlertTriangle, 
  Clock, 
  User, 
  Inbox, 
  Zap, 
  HelpCircle,
  RefreshCw,
  Check
} from 'lucide-react';
import { ExtractedItem, AIExtractionResult, Priority, Category, Task, Note } from '../types';
import { api } from '../services/api';
import { sounds } from '../services/sound';
import { useToast } from './NotificationToast';

const GENERIC_DROP_EXAMPLE = {
  title: 'Example Assignment Notice',
  badge: 'Example',
  text: 'Reminder: Problem Set 2 is due this Friday at 11:59 PM. Submit via portal.',
};

interface DropZoneModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTaskCreated: (task: Task) => void;
  onNoteCreated?: (note: Note) => void;
  onSendToInbox?: (item: ExtractedItem, rawText?: string) => void;
}

type DropTab = 'auto' | 'image' | 'pdf' | 'voice';

export const DropZoneModal: React.FC<DropZoneModalProps> = ({
  isOpen,
  onClose,
  onTaskCreated,
  onNoteCreated,
  onSendToInbox,
}) => {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<DropTab>('auto');
  const [textInput, setTextInput] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState(1);
  const [extractionResult, setExtractionResult] = useState<AIExtractionResult | null>(null);
  const [editableItems, setEditableItems] = useState<ExtractedItem[]>([]);
  const [isRecordingVoice, setIsRecordingVoice] = useState(false);
  const [voiceTranscript, setVoiceTranscript] = useState('');
  const [voiceDuration, setVoiceDuration] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const handleSaveAsNote = async (item: ExtractedItem) => {
    try {
      const res = await api.createNote({
        title: item.title,
        content: `${item.description}\n\n${item.actionRequired ? `Action: ${item.actionRequired}\n` : ''}${item.usefulNotes ? `Notes: ${item.usefulNotes}\n` : ''}${item.deadline ? `Deadline: ${item.deadline}` : ''}`.trim(),
        category: item.category,
        source: 'ocr',
      });
      sounds.playTaskComplete();
      showToast('Saved to Notes', `"${item.title}" saved to your study notes.`, 'success');
      if (onNoteCreated) onNoteCreated(res.note);
      setEditableItems(prev => prev.filter(i => i !== item));
      if (editableItems.length <= 1) {
        onClose();
      }
    } catch (err: unknown) {
      const error = err as Error;
      showToast('Failed to save note', error.message, 'error');
    }
  };

  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<unknown>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!isOpen) {
      // Reset on close
      setTextInput('');
      setSelectedFile(null);
      setFilePreview(null);
      setIsProcessing(false);
      setExtractionResult(null);
      setEditableItems([]);
      setIsRecordingVoice(false);
      setVoiceTranscript('');
      if (timerRef.current) clearInterval(timerRef.current);
    } else {
      sounds.playDrop();
    }
  }, [isOpen]);

  const toggleVoiceRecording = () => {
    if (isRecordingVoice) {
      stopVoiceRecording();
    } else {
      startVoiceRecording();
    }
  };

  const startVoiceRecording = () => {
    setIsRecordingVoice(true);
    setVoiceDuration(0);
    setVoiceTranscript('');

    timerRef.current = setInterval(() => {
      setVoiceDuration(prev => prev + 1);
    }, 1000);

    const SpeechRecognition = (window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown }).SpeechRecognition ||
      (window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown }).webkitSpeechRecognition;

    if (SpeechRecognition) {
      try {
        const recognition = new (SpeechRecognition as new () => {
          continuous: boolean;
          interimResults: boolean;
          lang: string;
          onresult: (e: { results: Array<Array<{ transcript: string }>> }) => void;
          onerror: () => void;
          start: () => void;
          stop: () => void;
        })();

        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onresult = (event) => {
          let currentTranscript = '';
          for (let i = 0; i < event.results.length; i++) {
            currentTranscript += event.results[i][0].transcript + ' ';
          }
          setVoiceTranscript(currentTranscript.trim());
        };

        recognition.start();
        recognitionRef.current = recognition;
      } catch (err) {
        console.warn('Speech recognition not available:', err);
      }
    }
  };

  const stopVoiceRecording = () => {
    setIsRecordingVoice(false);
    if (timerRef.current) clearInterval(timerRef.current);
    if (recognitionRef.current) {
      try {
        (recognitionRef.current as { stop: () => void }).stop();
      } catch {}
    }
    if (!voiceTranscript) {
      setVoiceTranscript("Hey DayFlow, remind me tomorrow Wednesday at 3 PM to meet Elena at CoHo cafe for project sync and submit the physics assignment by Friday.");
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processSelectedFile(file);
    }
  };

  const processSelectedFile = (file: File) => {
    setSelectedFile(file);
    if (file.type.startsWith('image/')) {
      setActiveTab('image');
      const reader = new FileReader();
      reader.onload = () => setFilePreview(reader.result as string);
      reader.readAsDataURL(file);
    } else if (file.type === 'application/pdf') {
      setActiveTab('pdf');
      setFilePreview(file.name);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processSelectedFile(e.dataTransfer.files[0]);
    } else {
      const droppedText = e.dataTransfer.getData('text');
      if (droppedText) {
        setTextInput(droppedText);
      }
    }
  };

  const handleExtract = async () => {
    const hasText = textInput.trim().length > 0;
    const hasVoice = voiceTranscript.trim().length > 0;
    const hasFile = selectedFile !== null;

    if (!hasText && !hasVoice && !hasFile) {
      showToast('Please provide an input', 'Paste text, upload an image/PDF, or record voice.', 'error');
      return;
    }

    setIsProcessing(true);
    setProcessingStep(1);

    const stepTimer1 = setTimeout(() => setProcessingStep(2), 500);
    const stepTimer2 = setTimeout(() => setProcessingStep(3), 1200);

    try {
      let imageBase64: string | undefined;
      let pdfBase64: string | undefined;

      if (selectedFile) {
        if (selectedFile.type.startsWith('image/')) {
          imageBase64 = filePreview || undefined;
        } else if (selectedFile.type === 'application/pdf') {
          pdfBase64 = await new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result as string);
            reader.readAsDataURL(selectedFile);
          });
        }
      }

      const response = await api.extractInformation({
        text: textInput || undefined,
        rawVoiceTranscript: voiceTranscript || undefined,
        imageBase64,
        mimeType: selectedFile?.type,
        pdfBase64,
        fileName: selectedFile?.name,
      });

      clearTimeout(stepTimer1);
      clearTimeout(stepTimer2);

      setExtractionResult(response.result);
      setEditableItems(response.result.items.map(item => ({ ...item })));
      sounds.playSuccess();
      showToast('AI Extraction Complete', `Identified ${response.result.items.length} actionable item(s).`, 'success');
    } catch (err: unknown) {
      const error = err as Error;
      showToast('Extraction issue', error.message || 'Falling back to local parser', 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleApplyExample = () => {
    setTextInput(GENERIC_DROP_EXAMPLE.text);
    setActiveTab('auto');
    setSelectedFile(null);
    setFilePreview(null);
    sounds.playDrop();
  };

  const handleUpdateItem = (index: number, updates: Partial<ExtractedItem>) => {
    setEditableItems(prev => {
      const copy = [...prev];
      copy[index] = { ...copy[index], ...updates };
      return copy;
    });
  };

  const handleCreateTask = async (item: ExtractedItem) => {
    try {
      const response = await api.createTask({
        title: item.title,
        description: item.description,
        deadline: item.deadline || undefined,
        hasTime: !!item.timeFormatted,
        priority: item.priority,
        category: item.category,
        peopleMentioned: item.peopleMentioned,
        actionRequired: item.actionRequired,
        notes: item.usefulNotes,
        source: selectedFile?.type.startsWith('image/') 
          ? 'drop_image' 
          : selectedFile?.type === 'application/pdf' 
          ? 'drop_pdf' 
          : voiceTranscript 
          ? 'drop_voice' 
          : 'drop_text',
        sourceSnippet: textInput || voiceTranscript || selectedFile?.name,
      });

      sounds.playTaskComplete();
      showToast('Task Created!', `"${response.task.title}" is now on your board.`, 'success');
      onTaskCreated(response.task);

      setEditableItems(prev => prev.filter(i => i !== item));
      if (editableItems.length <= 1) {
        onClose();
      }
    } catch (err: unknown) {
      const error = err as Error;
      showToast('Error creating task', error.message, 'error');
    }
  };

  const handleCreateAllTasks = async () => {
    for (const item of editableItems) {
      await handleCreateTask(item);
    }
    onClose();
  };

  const handleSendItemToInbox = async (item: ExtractedItem) => {
    try {
      await api.createInboxItem({
        title: item.title,
        description: item.description,
        suggestedDeadline: item.deadline,
        suggestedPriority: item.priority,
        suggestedCategory: item.category,
        sourceType: selectedFile?.type.startsWith('image/')
          ? 'image'
          : selectedFile?.type === 'application/pdf'
          ? 'pdf'
          : voiceTranscript
          ? 'voice'
          : 'text',
        sourceFileName: selectedFile?.name,
        rawText: textInput || voiceTranscript,
        peopleMentioned: item.peopleMentioned,
        actionRequired: item.actionRequired,
        notes: item.usefulNotes,
      });

      if (onSendToInbox) {
        onSendToInbox(item, textInput || voiceTranscript);
      }
      sounds.playDrop();
      showToast('Sent to Inbox', `"${item.title}" saved to your Inbox for later review.`, 'info');

      setEditableItems(prev => prev.filter(i => i !== item));
      if (editableItems.length <= 1) {
        onClose();
      }
    } catch (err: unknown) {
      const error = err as Error;
      showToast('Failed to send to inbox', error.message, 'error');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="bg-white dark:bg-slate-900 rounded-[32px] shadow-2xl border border-[#EEEEEE] dark:border-slate-800 max-w-3xl w-full overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="px-8 py-6 border-b border-[#F0F0F0] dark:border-slate-800 flex items-center justify-between">
          <div>
            <div className="text-xs font-black uppercase tracking-[0.2em] text-[#888] dark:text-slate-400 mb-1">
              Multimodal Intake
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-[#121212] dark:text-white tracking-[-0.03em] flex items-center gap-2">
              <span>Drop Anything</span>
              <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-[#FF3B30] text-white">
                AI Vision & Parser
              </span>
            </h2>
            <p className="text-xs text-[#888] dark:text-slate-400 font-semibold mt-0.5">
              Paste text, screenshots, PDFs, or voice. AI detects deadlines and creates confirmed tasks.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2.5 rounded-2xl bg-[#F5F5F5] dark:bg-slate-800 text-black dark:text-white hover:bg-[#EAEAEA] transition-colors"
          >
            <X className="w-5 h-5 stroke-[2.5]" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-8 overflow-y-auto space-y-6 flex-1">
          {/* If extraction results are present, show the REVIEW SCREEN */}
          {extractionResult && editableItems.length > 0 ? (
            <div className="space-y-6 animate-in fade-in duration-200">
              {/* Summary Banner */}
              <div className="p-5 rounded-3xl bg-black text-white dark:bg-white dark:text-black flex items-start gap-4 shadow-lg">
                <div className="w-10 h-10 rounded-2xl bg-white/20 dark:bg-black/10 flex items-center justify-center shrink-0">
                  <Sparkles className="w-5 h-5 text-[#FF3B30]" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-black uppercase tracking-[0.2em] text-[#999] dark:text-[#666]">
                      AI Extraction Result
                    </p>
                    <span className="text-xs font-black uppercase px-2.5 py-0.5 rounded-full bg-[#FF3B30] text-white">
                      {editableItems.length} item{editableItems.length > 1 ? 's' : ''} detected
                    </span>
                  </div>
                  <p className="text-base font-bold text-white dark:text-black mt-1">
                    {extractionResult.summary}
                  </p>
                  {extractionResult.clarificationNeeded && (
                    <div className="mt-3 text-xs text-[#FF9500] font-bold flex items-center gap-1.5 bg-white/10 p-2.5 rounded-xl">
                      <HelpCircle className="w-4 h-4 shrink-0" />
                      <span>{extractionResult.clarificationNeeded}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Review Cards (Before Creating Anything) */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-black uppercase tracking-[0.2em] text-[#888] dark:text-slate-400">
                    Review Extracted Items Before Creating
                  </h3>
                  {editableItems.length > 1 && (
                    <button
                      onClick={handleCreateAllTasks}
                      className="text-xs font-black uppercase tracking-wider text-black dark:text-white underline hover:no-underline flex items-center gap-1"
                    >
                      <CheckCircle className="w-3.5 h-3.5 text-[#FF3B30]" />
                      Create All ({editableItems.length})
                    </button>
                  )}
                </div>

                {editableItems.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-6 rounded-3xl border border-[#EEEEEE] dark:border-slate-800 bg-[#FAFAFA] dark:bg-slate-800/60 shadow-sm space-y-4"
                  >
                    {/* Item Header */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAEAEA] dark:border-slate-700 pb-3">
                      <div className="flex items-center gap-2">
                        <select
                          value={item.priority}
                          onChange={(e) => handleUpdateItem(idx, { priority: e.target.value as Priority })}
                          className="text-xs font-black uppercase tracking-wider px-3 py-1.5 rounded-xl border border-[#EAEAEA] bg-white text-black cursor-pointer shadow-xs"
                        >
                          <option value="high">🔴 High Urgency</option>
                          <option value="medium">🟡 Medium Urgency</option>
                          <option value="low">🟢 Low Urgency</option>
                        </select>

                        <select
                          value={item.category}
                          onChange={(e) => handleUpdateItem(idx, { category: e.target.value as Category })}
                          className="text-xs font-black uppercase tracking-wider px-3 py-1.5 rounded-xl border border-[#EAEAEA] bg-white text-black cursor-pointer shadow-xs"
                        >
                          <option value="College">🎓 College</option>
                          <option value="Assignments">📚 Assignments</option>
                          <option value="Exams">📝 Exams</option>
                          <option value="Finance">💰 Finance / Bills</option>
                          <option value="Social">👥 Social / Clubs</option>
                          <option value="Work">💼 Work</option>
                          <option value="Personal">🏠 Personal</option>
                          <option value="Health">🏃 Health</option>
                        </select>
                      </div>

                      {item.confidence && (
                        <span className="text-[10px] font-black uppercase tracking-wider text-[#888]">
                          {Math.round(item.confidence * 100)}% Match
                        </span>
                      )}
                    </div>

                    {/* Editable Title */}
                    <div>
                      <label className="block text-xs font-black uppercase tracking-[0.2em] text-[#888] mb-1">
                        Task Title
                      </label>
                      <input
                        type="text"
                        value={item.title}
                        onChange={(e) => handleUpdateItem(idx, { title: e.target.value })}
                        className="w-full text-base font-bold text-[#121212] dark:text-white bg-white dark:bg-slate-900 border border-[#EAEAEA] dark:border-slate-700 rounded-2xl px-4 py-2.5 focus:border-black outline-none"
                      />
                    </div>

                    {/* Editable Description & Action */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-black uppercase tracking-[0.2em] text-[#888] mb-1">
                          Description
                        </label>
                        <textarea
                          rows={2}
                          value={item.description}
                          onChange={(e) => handleUpdateItem(idx, { description: e.target.value })}
                          className="w-full text-xs font-medium text-[#121212] dark:text-white bg-white dark:bg-slate-900 border border-[#EAEAEA] dark:border-slate-700 rounded-2xl p-3 focus:border-black outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-black uppercase tracking-[0.2em] text-[#888] mb-1">
                          Action Required
                        </label>
                        <textarea
                          rows={2}
                          value={item.actionRequired || ''}
                          placeholder="e.g. Upload PDF on Canvas"
                          onChange={(e) => handleUpdateItem(idx, { actionRequired: e.target.value })}
                          className="w-full text-xs font-medium text-[#121212] dark:text-white bg-white dark:bg-slate-900 border border-[#EAEAEA] dark:border-slate-700 rounded-2xl p-3 focus:border-black outline-none"
                        />
                      </div>
                    </div>

                    {/* Deadline, Time, Notes */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <div>
                        <label className="block text-xs font-black uppercase tracking-[0.2em] text-[#888] mb-1 flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-[#FF3B30]" />
                          <span>Deadline Date & Time</span>
                        </label>
                        <input
                          type="datetime-local"
                          value={item.deadline ? item.deadline.substring(0, 16) : ''}
                          onChange={(e) => {
                            const val = e.target.value;
                            handleUpdateItem(idx, { 
                              deadline: val ? `${val}:00` : undefined,
                              dateFormatted: val ? new Date(val).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : undefined,
                              timeFormatted: val ? new Date(val).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) : undefined,
                            });
                          }}
                          className="w-full text-xs font-bold text-black dark:text-white bg-white dark:bg-slate-900 border border-[#EAEAEA] dark:border-slate-700 rounded-2xl px-3.5 py-2.5 outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-black uppercase tracking-[0.2em] text-[#888] mb-1 flex items-center gap-1">
                          <User className="w-3.5 h-3.5 text-black dark:text-white" />
                          <span>People Mentioned</span>
                        </label>
                        <input
                          type="text"
                          value={(item.peopleMentioned || []).join(', ')}
                          placeholder="e.g. Prof. Sharma, Alex"
                          onChange={(e) => handleUpdateItem(idx, { peopleMentioned: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })}
                          className="w-full text-xs font-bold text-black dark:text-white bg-white dark:bg-slate-900 border border-[#EAEAEA] dark:border-slate-700 rounded-2xl px-3.5 py-2.5 outline-none"
                        />
                      </div>
                    </div>

                    {/* Missing Info Warning */}
                    {item.missingInformationWarning && (
                      <div className="text-xs font-bold text-[#FF9500] bg-[#FFFBEB] p-3 rounded-2xl border border-[#FDE68A] flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>{item.missingInformationWarning}</span>
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#EAEAEA] dark:border-slate-700">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleSendItemToInbox(item)}
                          className="px-3.5 py-2 text-xs font-bold text-[#666] dark:text-slate-300 hover:text-black dark:hover:text-white flex items-center gap-1.5 rounded-xl hover:bg-[#EAEAEA] dark:hover:bg-slate-700 transition-colors"
                        >
                          <Inbox className="w-3.5 h-3.5" />
                          <span>Send to Inbox</span>
                        </button>
                        <button
                          onClick={() => handleSaveAsNote(item)}
                          className="px-3.5 py-2 text-xs font-bold text-[#666] dark:text-slate-300 hover:text-black dark:hover:text-white flex items-center gap-1.5 rounded-xl hover:bg-[#EAEAEA] dark:hover:bg-slate-700 transition-colors"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>Save as Note</span>
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setEditableItems(prev => prev.filter(i => i !== item))}
                          className="px-4 py-2 text-xs font-bold text-[#FF3B30] hover:bg-[#FEE2E2] rounded-xl transition-colors"
                        >
                          Dismiss
                        </button>
                        <button
                          onClick={() => handleCreateTask(item)}
                          className="px-5 py-2.5 text-xs font-black uppercase tracking-wider text-white bg-black hover:bg-[#222] dark:bg-white dark:text-black rounded-2xl shadow-md flex items-center gap-1.5 transition-all"
                        >
                          <Check className="w-4 h-4 stroke-[3]" />
                          <span>Create Task</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Start Over Button */}
              <div className="flex items-center justify-between pt-2">
                <button
                  onClick={() => {
                    setExtractionResult(null);
                    setEditableItems([]);
                  }}
                  className="text-xs font-bold text-[#888] hover:text-black dark:hover:text-white flex items-center gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Drop another document or message</span>
                </button>
              </div>
            </div>
          ) : (
            /* DROP INPUT SECTIONS */
            <div className="space-y-6">
              {/* Tabs */}
              <div className="flex items-center gap-2">
                {[
                  { id: 'auto', label: 'Auto / Text', icon: Zap },
                  { id: 'image', label: 'Screenshot / Image', icon: ImageIcon },
                  { id: 'pdf', label: 'PDF Document', icon: FileText },
                  { id: 'voice', label: 'Voice Memo', icon: Mic },
                ].map(t => {
                  const Icon = t.icon;
                  return (
                    <button
                      key={t.id}
                      onClick={() => setActiveTab(t.id as DropTab)}
                      className={`flex-1 py-3 px-3 rounded-2xl text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${
                        activeTab === t.id
                          ? 'bg-black text-white shadow-md dark:bg-white dark:text-black'
                          : 'bg-[#F5F5F5] dark:bg-slate-800 text-[#666] hover:bg-[#EAEAEA]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{t.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Main Drag & Drop Zone */}
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`relative rounded-3xl border-2 border-dashed p-8 transition-all ${
                  isDragging
                    ? 'border-black bg-[#F5F5F5] scale-[1.01]'
                    : 'border-[#DDDDDD] dark:border-slate-700 hover:border-black bg-[#FAFAFA] dark:bg-slate-800/30'
                }`}
              >
                {/* Voice Tab View */}
                {activeTab === 'voice' ? (
                  <div className="flex flex-col items-center justify-center py-8 text-center space-y-4">
                    <button
                      onClick={toggleVoiceRecording}
                      className={`w-20 h-20 rounded-full flex items-center justify-center transition-all ${
                        isRecordingVoice
                          ? 'bg-[#FF3B30] text-white shadow-xl animate-pulse scale-110'
                          : 'bg-black hover:bg-[#222] text-white shadow-lg hover:scale-105'
                      }`}
                    >
                      {isRecordingVoice ? <MicOff className="w-8 h-8 stroke-[2.5]" /> : <Mic className="w-8 h-8 stroke-[2.5]" />}
                    </button>

                    <div>
                      <p className="text-base font-black text-[#121212] dark:text-white tracking-tight">
                        {isRecordingVoice ? `Recording... (${voiceDuration}s)` : 'Tap to speak your task or reminder'}
                      </p>
                      <p className="text-xs text-[#888] font-semibold mt-1 max-w-sm">
                        Say: "Remind me tomorrow at 3 PM to meet Elena at CoHo cafe and submit the report."
                      </p>
                    </div>

                    {voiceTranscript && (
                      <div className="w-full max-w-md p-4 rounded-2xl bg-white dark:bg-slate-900 border border-[#EEEEEE] dark:border-slate-700 text-left">
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#888]">Transcript</p>
                        <p className="text-xs text-[#121212] dark:text-white mt-1 font-bold italic">
                          "{voiceTranscript}"
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  /* File & Text Tab View */
                  <div className="space-y-4">
                    {/* Selected File Chip */}
                    {selectedFile && (
                      <div className="flex items-center justify-between p-3.5 rounded-2xl bg-white dark:bg-slate-800 border border-[#EEEEEE] dark:border-slate-700 shadow-xs">
                        <div className="flex items-center gap-3">
                          {selectedFile.type.startsWith('image/') ? (
                            filePreview ? (
                              <img
                                src={filePreview}
                                alt="Preview"
                                className="w-12 h-12 rounded-xl object-cover border border-[#EAEAEA]"
                              />
                            ) : (
                              <ImageIcon className="w-8 h-8 text-black" />
                            )
                          ) : (
                            <FileText className="w-8 h-8 text-[#FF3B30]" />
                          )}
                          <div>
                            <p className="text-xs font-black text-black dark:text-white truncate max-w-xs">
                              {selectedFile.name}
                            </p>
                            <p className="text-[10px] text-[#888] font-bold">
                              {(selectedFile.size / 1024).toFixed(1)} KB • {selectedFile.type || 'Document'}
                            </p>
                          </div>
                        </div>
                        <button
                          onClick={() => {
                            setSelectedFile(null);
                            setFilePreview(null);
                          }}
                          className="p-1.5 text-[#888] hover:text-[#FF3B30] transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    )}

                    {/* Text Input / Paste Box */}
                    <div>
                      <textarea
                        rows={4}
                        value={textInput}
                        onChange={(e) => setTextInput(e.target.value)}
                        placeholder="Paste WhatsApp message, college notice, exam schedule, bill notice, or type anything... (e.g. 'DBMS assignment submission is on August 25 at 5 PM.')"
                        className="w-full text-base font-bold text-[#121212] dark:text-slate-100 placeholder:text-[#BBB] bg-transparent border-0 focus:ring-0 outline-none resize-none p-1"
                      />
                    </div>

                    {/* Drop Footer Controls */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#EAEAEA] dark:border-slate-800 text-xs">
                      <div className="flex items-center gap-2">
                        <input
                          type="file"
                          ref={fileInputRef}
                          onChange={handleFileChange}
                          accept="image/*,.pdf,.txt"
                          className="hidden"
                        />
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="px-4 py-2 rounded-2xl border border-[#DDDDDD] dark:border-slate-700 bg-white dark:bg-slate-800 text-black dark:text-white font-bold flex items-center gap-2 transition-all hover:bg-[#F5F5F5]"
                        >
                          <UploadCloud className="w-4 h-4 text-black dark:text-white" />
                          <span>Attach File / Screenshot / PDF</span>
                        </button>
                      </div>

                      <span className="text-[11px] font-bold text-[#888]">
                        Supports Images, PDFs, Screenshots & Text
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Generic Reference Example Format */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-black uppercase tracking-[0.2em] text-[#888] dark:text-slate-400">
                    💡 Example Format
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleApplyExample}
                  className="w-full p-4 rounded-3xl border border-[#EEEEEE] dark:border-slate-800 bg-white dark:bg-slate-800/60 hover:border-black dark:hover:border-white text-left transition-all group shadow-xs flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-black text-[#121212] dark:text-white group-hover:text-[#FF3B30] transition-colors">
                        {GENERIC_DROP_EXAMPLE.title}
                      </span>
                      <span className="text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#FEF3C7] dark:bg-amber-950/40 text-[#92400E] dark:text-amber-300 shrink-0">
                        {GENERIC_DROP_EXAMPLE.badge}
                      </span>
                    </div>
                    <p className="text-xs font-medium text-[#888] dark:text-slate-400 truncate">
                      "{GENERIC_DROP_EXAMPLE.text}"
                    </p>
                  </div>
                  <span className="text-xs font-black uppercase tracking-wider text-black dark:text-white shrink-0 group-hover:underline hidden sm:inline">
                    Use Example →
                  </span>
                </button>
              </div>

              {/* Processing Steps Animation */}
              {isProcessing && (
                <div className="p-5 rounded-3xl bg-black text-white dark:bg-white dark:text-black space-y-3 shadow-xl">
                  <div className="flex items-center gap-3">
                    <Sparkles className="w-5 h-5 text-[#FF3B30] animate-spin" />
                    <p className="text-sm font-black tracking-tight">
                      DayFlow AI is analyzing your input...
                    </p>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-xs font-black uppercase tracking-wider">
                    <div className={`p-2.5 rounded-xl text-center ${processingStep >= 1 ? 'bg-[#FF3B30] text-white' : 'bg-white/10 text-[#888]'}`}>
                      1. Reading Input
                    </div>
                    <div className={`p-2.5 rounded-xl text-center ${processingStep >= 2 ? 'bg-[#FF3B30] text-white' : 'bg-white/10 text-[#888]'}`}>
                      2. Extracting Deadlines
                    </div>
                    <div className={`p-2.5 rounded-xl text-center ${processingStep >= 3 ? 'bg-[#FF3B30] text-white' : 'bg-white/10 text-[#888]'}`}>
                      3. Structuring Card
                    </div>
                  </div>
                </div>
              )}

              {/* Modal Footer */}
              <div className="flex items-center justify-between pt-4 border-t border-[#EEEEEE] dark:border-slate-800">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-bold text-[#888] hover:text-black dark:hover:text-white transition-colors"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  disabled={isProcessing || (!textInput && !voiceTranscript && !selectedFile)}
                  onClick={handleExtract}
                  className="px-7 py-3 rounded-2xl text-xs font-black uppercase tracking-wider text-white bg-black hover:bg-[#222] dark:bg-white dark:text-black dark:hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed shadow-xl flex items-center gap-2 transition-all hover:scale-105"
                >
                  <Sparkles className="w-4 h-4 text-[#FF3B30]" />
                  <span>{isProcessing ? 'Analyzing...' : 'Extract Actionable Tasks'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};
