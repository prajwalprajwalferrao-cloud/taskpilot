import React from 'react';
import { motion } from 'framer-motion';
import {
  Sparkles,
  Sun,
  Calendar,
  Mail,
  Clock,
  ArrowRight,
  ShieldCheck,
  CheckSquare,
  Activity,
  Zap,
  ChevronRight
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import AIOrb from '../components/AIOrb';
import MetricsOverview from '../components/MetricsOverview';
import WorkflowVisualizer from '../components/WorkflowVisualizer';

export default function OverviewView() {
  const { setActiveTab, sendMessage, openMorningSummary, isLoadingChat, tasks, emails } = useApp();

  const pendingApprovalsCount = tasks.flatMap((t) => t.approvals || []).filter((a) => a.status === 'pending').length;
  const unreadEmailsCount = emails.filter((e) => e.is_unread).length;

  const handleQuickAction = (prompt) => {
    setActiveTab('chat');
    sendMessage(prompt);
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 max-w-7xl mx-auto w-full space-y-8">
      {/* Hero AI Command Center Banner */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="p-8 rounded-3xl cyber-panel border border-white/10 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6"
      >
        {/* Ambient Glows */}
        <div className="absolute top-0 right-1/4 w-72 h-72 bg-violet-600/10 rounded-full blur-3xl -z-10" />
        <div className="absolute bottom-0 right-0 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl -z-10" />

        {/* Left Welcome Copy */}
        <div className="space-y-3 max-w-xl text-left">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-gradient-to-r from-violet-500/20 to-cyan-500/20 text-cyan-300 border border-cyan-500/30 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
              Autonomous SaaS Agent v2.5
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Welcome, Prajwal.
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            TaskPilot is actively monitoring your Google Calendar and Gmail streams. 
            All outbound emails and calendar bookings are strictly governed by your <b>Zero-Drift Safety Guardrail</b>.
          </p>

          {/* Action CTAs */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={openMorningSummary}
              className="px-5 py-2.5 rounded-2xl btn-cyber-primary text-white text-xs font-bold flex items-center gap-2 shadow-lg"
            >
              <Sun className="w-4 h-4 text-amber-300 animate-spin-slow" />
              <span>Launch Morning Briefing</span>
            </button>

            <button
              onClick={() => setActiveTab('chat')}
              className="px-5 py-2.5 rounded-2xl btn-cyber-secondary text-slate-200 hover:text-white text-xs font-semibold flex items-center gap-2"
            >
              <span>Open Agent Terminal</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Right AI Orb Interaction */}
        <div className="flex flex-col items-center justify-center p-4">
          <AIOrb
            size="lg"
            state={isLoadingChat ? 'thinking' : pendingApprovalsCount > 0 ? 'approval' : 'idle'}
            onClick={() => setActiveTab('chat')}
          />
          <span className="mt-3 text-xs font-mono font-semibold text-cyan-400 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            {isLoadingChat ? 'Decomposing Goal...' : pendingApprovalsCount > 0 ? 'Authorization Required' : 'Neural Core Synchronized'}
          </span>
          <span className="text-[10px] text-slate-500">Click orb to open agent chat</span>
        </div>
      </motion.div>

      {/* KPI Metrics & Velocity Waveform */}
      <MetricsOverview />

      {/* Live Agent Workflow Topology */}
      <WorkflowVisualizer isProcessing={isLoadingChat} />

      {/* Urgent Action Signals & Quick Launch Pills */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Urgent Inbox Signals */}
        <div className="p-6 rounded-3xl cyber-card border border-white/10 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Mail className="w-4 h-4 text-purple-400" />
              <span>Priority Inbox Radar</span>
            </h3>
            <span className="text-xs font-mono text-purple-400 px-2 py-0.5 rounded-lg bg-purple-500/10 border border-purple-500/20">
              {unreadEmailsCount} Unread
            </span>
          </div>

          <div className="space-y-2.5">
            {emails.slice(0, 3).map((mail) => (
              <div
                key={mail.id}
                onClick={() => handleQuickAction(`Draft email reply to: ${mail.sender}`)}
                className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/[0.06] hover:border-purple-500/40 transition-all cursor-pointer group"
              >
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-semibold text-white group-hover:text-purple-300 transition-colors truncate max-w-xs">
                    {mail.subject}
                  </span>
                  <span className="text-[10px] font-mono text-slate-500">{mail.date?.split(' ')[1] || 'Today'}</span>
                </div>
                <p className="text-[11px] text-slate-400 truncate">{mail.snippet}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Automation Launchpad */}
        <div className="p-6 rounded-3xl cyber-card border border-white/10 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Zap className="w-4 h-4 text-cyan-400" />
              <span>One-Click Autonomous Launchpad</span>
            </h3>
            <span className="text-xs font-mono text-cyan-400">Instant Execution</span>
          </div>

          <div className="space-y-2.5">
            {[
              {
                title: 'Plan My Week',
                desc: 'Scan commitments, calculate density, schedule deep focus blocks',
                icon: Calendar,
                prompt: 'Plan my week',
              },
              {
                title: 'Find Open Focus Windows',
                desc: 'Locate 45-60 min uninterrupted slots today',
                icon: Clock,
                prompt: 'Find free time today for a 45-minute focus session',
              },
              {
                title: 'Draft Project Timeline Signoff',
                desc: 'Prepare response to Sarah Jenkins regarding Q4 deliverables',
                icon: Mail,
                prompt: 'Draft email to Sarah regarding Q4 project timeline approval',
              },
            ].map((action, i) => {
              const Icon = action.icon;
              return (
                <button
                  key={i}
                  onClick={() => handleQuickAction(action.prompt)}
                  className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-white/[0.03] border border-white/[0.06] hover:border-cyan-500/40 text-left transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400 group-hover:bg-cyan-500/20 transition-colors">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white group-hover:text-cyan-300 transition-colors">
                        {action.title}
                      </p>
                      <p className="text-[11px] text-slate-400">{action.desc}</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-cyan-400 group-hover:translate-x-1 transition-all" />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
