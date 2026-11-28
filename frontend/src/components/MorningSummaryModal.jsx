import React from 'react';
import { useApp } from '../context/AppContext';
import { X, Sun, Mail, Calendar, Sparkles, Clock, CheckCircle2, ArrowRight } from 'lucide-react';

export default function MorningSummaryModal() {
  const {
    morningSummaryOpen,
    setMorningSummaryOpen,
    morningSummaryData,
    isLoadingSummary,
    sendMessage,
    setActiveTab
  } = useApp();

  if (!morningSummaryOpen) return null;

  const handleActionClick = (actionText) => {
    setMorningSummaryOpen(false);
    setActiveTab('chat');
    sendMessage(actionText);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl max-h-[90vh] flex flex-col rounded-3xl glass-card border border-indigo-500/20 shadow-2xl overflow-hidden">
        {/* Top Gradient Banner */}
        <div className="p-6 bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-700 text-white relative">
          <button
            onClick={() => setMorningSummaryOpen(false)}
            className="absolute top-5 right-5 p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
          >
            <X className="w-5 h-5 text-white" />
          </button>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-white/20 backdrop-blur-md">
              <Sun className="w-6 h-6 text-amber-300 animate-spin-slow" />
            </div>
            <div>
              <span className="text-xs font-semibold tracking-wider uppercase text-indigo-200">
                Daily Intelligence
              </span>
              <h2 className="text-xl font-bold">
                {morningSummaryData ? morningSummaryData.greeting : 'Compiling Daily Briefing...'}
              </h2>
              <p className="text-xs text-indigo-100 mt-0.5">
                {morningSummaryData ? morningSummaryData.date : 'Syncing Google Calendar & Gmail'}
              </p>
            </div>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-slate-900 dark:text-slate-100">
          {isLoadingSummary ? (
            <div className="space-y-4 py-8 text-center animate-pulse">
              <div className="w-12 h-12 mx-auto rounded-full bg-indigo-500/20 flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-indigo-500 animate-spin" />
              </div>
              <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
                Analyzing calendar commitments and parsing unread inbox alerts...
              </p>
            </div>
          ) : morningSummaryData ? (
            <>
              {/* Executive Summary */}
              <div className="p-4 rounded-2xl glass-panel border border-indigo-200/50 dark:border-indigo-900/40">
                <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                  {morningSummaryData.schedule_summary}
                </p>
              </div>

              {/* Grid: Calendar & Inbox */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Today's Schedule */}
                <div className="p-4 rounded-2xl glass-card border space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-indigo-500" /> Today's Meetings
                    </h3>
                    <span className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
                      {morningSummaryData.todays_events?.length || 0} scheduled
                    </span>
                  </div>
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {morningSummaryData.todays_events?.map((evt) => (
                      <div key={evt.id} className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-800/60 text-xs">
                        <div className="font-semibold text-slate-800 dark:text-slate-200">{evt.title}</div>
                        <div className="text-[11px] text-indigo-600 dark:text-indigo-400 mt-0.5">
                          {evt.start_time.substring(11, 16)} - {evt.end_time.substring(11, 16)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Priority Emails */}
                <div className="p-4 rounded-2xl glass-card border space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-purple-500" /> Urgent Inbox
                    </h3>
                    <span className="text-[11px] font-semibold text-purple-600 dark:text-purple-400">
                      {morningSummaryData.unread_emails_count} unread
                    </span>
                  </div>
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {morningSummaryData.urgent_emails?.map((mail) => (
                      <div key={mail.id} className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-800/60 text-xs">
                        <div className="font-semibold text-slate-800 dark:text-slate-200 truncate">{mail.subject}</div>
                        <div className="text-[11px] text-slate-500 truncate mt-0.5">{mail.sender}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Free Time Slots */}
              <div className="p-4 rounded-2xl glass-card border space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-emerald-500" /> Available Work Windows Today
                </h3>
                <div className="flex flex-wrap gap-2">
                  {morningSummaryData.free_slots?.map((slot, i) => (
                    <span key={i} className="px-3 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                      {slot}
                    </span>
                  ))}
                </div>
              </div>

              {/* Suggested High-Priority Actions */}
              <div className="space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-500" /> Recommended AI Automations
                </h3>
                <div className="space-y-2">
                  {morningSummaryData.suggested_actions?.map((act, i) => (
                    <button
                      key={i}
                      onClick={() => handleActionClick(act)}
                      className="w-full flex items-center justify-between p-3 rounded-2xl glass-panel border border-slate-200/80 dark:border-slate-800/80 hover:border-indigo-500/40 text-left text-xs font-medium text-slate-800 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all hover:translate-x-1"
                    >
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-indigo-500 shrink-0" />
                        <span>{act}</span>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                    </button>
                  ))}
                </div>
              </div>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}
