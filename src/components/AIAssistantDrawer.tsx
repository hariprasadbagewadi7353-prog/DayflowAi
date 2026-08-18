import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Bot, 
  Send, 
  X, 
  Sparkles, 
  Trash2, 
  Zap, 
  CheckCircle, 
  Clock, 
  ArrowRight,
  Maximize2,
  Minimize2
} from 'lucide-react';
import { AIChatMessage, Task, CalendarEvent } from '../types';
import { api } from '../services/api';
import { sounds } from '../services/sound';

interface AIAssistantDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  tasks: Task[];
  events: CalendarEvent[];
  onOpenFocus: () => void;
  onOpenPlanner: () => void;
  onOpenDropZone: () => void;
}

export const AIAssistantDrawer: React.FC<AIAssistantDrawerProps> = ({
  isOpen,
  onClose,
  tasks,
  events,
  onOpenFocus,
  onOpenPlanner,
  onOpenDropZone,
}) => {
  const [messages, setMessages] = useState<AIChatMessage[]>([
    {
      id: 'welcome-msg',
      role: 'assistant',
      content: "Hi! I'm your DayFlow AI Copilot. Ask me what you should focus on, how to split up your assignments, or ask for a study plan.",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      actionSuggestions: [
        { label: '🎯 Start 25m Focus', actionType: 'open_focus' },
        { label: '📅 Plan My Day', actionType: 'plan_day' },
      ],
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  if (!isOpen) return null;

  const handleSend = async (textToSend?: string) => {
    const query = textToSend || inputValue;
    if (!query.trim() || isTyping) return;

    sounds.playDrop();
    const userMsg: AIChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: query.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsTyping(true);

    try {
      const res = await api.sendChatMessage(query);
      const assistantMsg: AIChatMessage = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        content: res.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        actionSuggestions: (res.suggestions as any) || [],
      };
      setMessages(prev => [...prev, assistantMsg]);
      sounds.playSuccess();
    } catch (err) {
      const errorMsg: AIChatMessage = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        content: "I ran into a temporary issue connecting to the AI service. Try asking again!",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleSuggestionClick = (actionType: string) => {
    if (actionType === 'open_focus') {
      onOpenFocus();
    } else if (actionType === 'plan_day') {
      onOpenPlanner();
    } else if (actionType === 'drop_zone') {
      onOpenDropZone();
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-xs flex justify-end">
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 220 }}
        className="w-full max-w-md bg-white dark:bg-slate-900 h-full shadow-2xl border-l border-[#EEEEEE] dark:border-slate-800 flex flex-col justify-between"
      >
        {/* Header */}
        <div className="p-5 border-b border-[#EAEAEA] dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-black text-white dark:bg-white dark:text-black flex items-center justify-center shadow-md">
              <Bot className="w-5 h-5 text-[#FF3B30]" />
            </div>
            <div>
              <div className="text-[10px] font-black uppercase tracking-[0.2em] text-[#888]">
                Context Copilot
              </div>
              <h3 className="text-base font-black text-[#121212] dark:text-white tracking-tight">
                DayFlow AI Assistant
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setMessages([messages[0]]);
                sounds.playDrop();
              }}
              className="p-2 rounded-xl text-[#888] hover:text-black dark:hover:text-white"
              title="Clear chat"
            >
              <Trash2 className="w-4 h-4" />
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-xl text-[#888] hover:text-black dark:hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Message Stream */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${
                msg.role === 'user' ? 'items-end' : 'items-start'
              }`}
            >
              <div
                className={`max-w-[85%] p-4 rounded-2xl text-xs leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-black text-white font-medium rounded-tr-xs'
                    : 'bg-[#F5F5F5] dark:bg-slate-800 text-[#121212] dark:text-slate-100 rounded-tl-xs border border-[#EAEAEA] dark:border-slate-700'
                }`}
              >
                <p className="whitespace-pre-wrap font-medium">{msg.content}</p>
                
                {/* Action buttons attached to AI response */}
                {msg.actionSuggestions && msg.actionSuggestions.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-3 pt-2 border-t border-black/10 dark:border-white/10">
                    {msg.actionSuggestions.map((sugg, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleSuggestionClick(sugg.actionType)}
                        className="px-2.5 py-1 rounded-lg bg-black text-white dark:bg-white dark:text-black text-[10px] font-black uppercase tracking-wider flex items-center gap-1 hover:scale-105 transition-transform"
                      >
                        <Zap className="w-3 h-3 fill-current" />
                        <span>{sugg.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <span className="text-[9px] text-[#999] font-bold mt-1 px-1">
                {msg.timestamp}
              </span>
            </div>
          ))}

          {isTyping && (
            <div className="flex items-center gap-1.5 p-3 rounded-xl bg-[#F5F5F5] dark:bg-slate-800 w-24">
              <div className="w-2 h-2 rounded-full bg-[#888] animate-bounce" style={{ animationDelay: '0ms' }} />
              <div className="w-2 h-2 rounded-full bg-[#888] animate-bounce" style={{ animationDelay: '150ms' }} />
              <div className="w-2 h-2 rounded-full bg-[#888] animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Box */}
        <div className="p-4 border-t border-[#EAEAEA] dark:border-slate-800 bg-[#FAFAFA] dark:bg-slate-900/90">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Ask anything about your tasks, schedule..."
              className="flex-1 px-4 py-3 text-xs font-bold bg-white dark:bg-slate-800 border border-[#EAEAEA] dark:border-slate-700 rounded-2xl outline-none focus:border-black dark:focus:border-white text-[#121212] dark:text-white placeholder:text-[#999]"
            />
            <button
              type="submit"
              disabled={!inputValue.trim() || isTyping}
              className="p-3 bg-black text-white dark:bg-white dark:text-black rounded-2xl disabled:opacity-40 transition-transform active:scale-95"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
};
