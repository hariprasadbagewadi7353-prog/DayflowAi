import React from 'react';
import { motion } from 'motion/react';
import { 
  Sparkles, 
  Zap, 
  ArrowRight, 
  X,
  Star,
  CheckCircle2,
  FileText,
  ImageIcon,
  Mic,
  MessageSquare
} from 'lucide-react';

interface LandingPageModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGetStarted: () => void;
}

export const LandingPageModal: React.FC<LandingPageModalProps> = ({
  isOpen,
  onClose,
  onGetStarted,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="bg-white dark:bg-slate-900 rounded-[32px] shadow-2xl border border-[#EEEEEE] dark:border-slate-800 max-w-4xl w-full overflow-hidden flex flex-col max-h-[92vh]"
      >
        {/* Header Bar */}
        <div className="px-8 py-5 border-b border-[#F0F0F0] dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-black text-white dark:bg-white dark:text-black flex items-center justify-center font-black text-sm">
              DF
            </div>
            <span className="font-black text-lg tracking-tight text-[#121212] dark:text-white">DayFlow AI</span>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-2xl bg-[#F5F5F5] dark:bg-slate-800 text-black dark:text-white hover:bg-[#EAEAEA]"
          >
            <X className="w-5 h-5 stroke-[2.5]" />
          </button>
        </div>

        {/* Content */}
        <div className="p-8 sm:p-12 overflow-y-auto space-y-12">
          {/* Hero Section */}
          <div className="text-center space-y-5 max-w-2xl mx-auto">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black text-white text-xs font-black uppercase tracking-wider">
              <span>⚡</span>
              <span>Intelligent Productivity for Students</span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-black text-[#121212] dark:text-white tracking-[-0.05em] leading-[1.05]">
              Give DayFlow Any Info. <br />
              <span className="text-[#FF3B30]">
                We Extract Actions.
              </span>
            </h1>

            <p className="text-sm text-[#777] dark:text-slate-400 font-medium leading-relaxed max-w-xl mx-auto">
              Drop WhatsApp messages, exam timetable screenshots, syllabi PDFs, or quick voice notes. DayFlow structures them into actionable tasks, daily briefings, and calendar timelines instantly.
            </p>

            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={() => {
                  onClose();
                  onGetStarted();
                }}
                className="px-8 py-4 rounded-2xl text-xs font-black uppercase tracking-wider text-white bg-black hover:bg-[#222] dark:bg-white dark:text-black shadow-xl flex items-center gap-2 transition-all hover:scale-105"
              >
                <span>Launch Workspace</span>
                <ArrowRight className="w-4 h-4 stroke-[3]" />
              </button>
            </div>
          </div>

          {/* Workflow Steps */}
          <div className="space-y-6">
            <div className="text-center">
              <div className="text-xs font-black uppercase tracking-[0.2em] text-[#888] mb-1">
                The Frictionless Flow
              </div>
              <p className="text-2xl font-black text-[#121212] dark:text-white tracking-tight">
                From Raw Chaos to Daily Focus
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {[
                { step: '01', title: 'Drop Anything', desc: 'Paste WhatsApp messages, upload syllabus PDFs, or record voice memos.' },
                { step: '02', title: 'Multimodal AI', desc: 'Server-side Gemini detects urgency, professors, dates, and deliverable items.' },
                { step: '03', title: 'Human Review', desc: 'AI never blindly pollutes your board. Verify suggestions with 1 click.' },
                { step: '04', title: 'Today Focus', desc: 'High-priority tasks and audio daily briefings keep you ahead.' },
              ].map(card => (
                <div key={card.step} className="p-6 rounded-3xl border border-[#EEEEEE] dark:border-slate-800 bg-[#FAFAFA] dark:bg-slate-800/40 space-y-3">
                  <div className="text-xs font-black uppercase tracking-[0.2em] text-[#FF3B30]">
                    Step {card.step}
                  </div>
                  <h3 className="text-base font-black text-[#121212] dark:text-white tracking-tight">
                    {card.title}
                  </h3>
                  <p className="text-xs text-[#777] dark:text-slate-400 font-medium leading-relaxed">
                    {card.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Testimonial / Social proof */}
          <div className="p-8 rounded-3xl bg-black text-white flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl">
            <div className="space-y-2 text-center sm:text-left">
              <div className="flex items-center justify-center sm:justify-start gap-1 text-[#FF3B30]">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-[#FF3B30]" />
                ))}
              </div>
              <p className="text-base font-bold">
                "Saved me from missing two midterm deadlines this quarter."
              </p>
              <p className="text-xs text-[#888]">
                Used by students for assignments, lab submissions, hackathons, and billing alerts.
              </p>
            </div>

            <button
              onClick={() => {
                onClose();
                onGetStarted();
              }}
              className="px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-wider bg-white text-black hover:bg-slate-100 shadow-md shrink-0 transition-transform hover:scale-105"
            >
              Enter Application
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
