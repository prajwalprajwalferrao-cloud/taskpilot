import React from 'react';
import { useApp } from '../context/AppContext';
import {
  Search,
  Sun,
  Moon,
  Compass,
  Sparkles,
  RefreshCw,
  Command,
  ShieldCheck,
  Zap
} from 'lucide-react';
import AIOrb from './AIOrb';

export default function TopBar({ onOpenCommandPalette }) {
  const {
    theme,
    toggleTheme,
    openMorningSummary,
    authStatus,
    resetDemo,
    isLoadingChat,
    tasks
  } = useApp();

  const pendingApprovalsCount = tasks.flatMap((t) => t.approvals || []).filter((a) => a.status === 'pending').length;

  return (
    <header className="h-16 border-b border-white/[0.08] bg-[#070913]/70 backdrop-blur-2xl px-6 flex items-center justify-between sticky top-0 z-40 transition-colors">
      {/* Brand Logo & System Status */}
      <div className="flex items-center gap-3">
        <div className="relative">
          <AIOrb
            size="sm"
            state={isLoadingChat ? 'thinking' : pendingApprovalsCount > 0 ? 'approval' : 'idle'}
          />
        </div>

        <div>
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-base tracking-tight bg-gradient-to-r from-white via-slate-100 to-cyan-300 bg-clip-text text-transparent">
              TaskPilot
            </span>
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-gradient-to-r from-violet-500/15 to-cyan-500/15 text-cyan-300 border border-cyan-500/30">
              Autonomous SaaS
            </span>
          </div>
          <p className="text-[10px] text-slate-400 font-mono hidden sm:block">
            Claude 3.5 Sonnet • Zero-Drift Guardrails
          </p>
        </div>
      </div>

      {/* Center Command Palette Quick Search (Cmd + K) */}
      <div className="hidden md:flex items-center max-w-md w-full mx-6">
        <button
          onClick={onOpenCommandPalette}
          className="w-full flex items-center justify-between px-4 py-2 rounded-2xl bg-white/[0.04] hover:bg-white/[0.07] border border-white/10 text-xs text-slate-400 hover:text-white transition-all shadow-inner group"
        >
          <div className="flex items-center gap-2.5">
            <Search className="w-3.5 h-3.5 text-cyan-400 group-hover:scale-110 transition-transform" />
            <span>Search goals, actions, agents, or tools...</span>
          </div>
          <div className="flex items-center gap-1 font-mono text-[10px] px-2 py-0.5 rounded-lg bg-white/[0.06] border border-white/10 text-slate-300">
            <Command className="w-3 h-3" />
            <span>K</span>
          </div>
        </button>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-3">
        {/* Morning Briefing Pill Button */}
        <button
          onClick={openMorningSummary}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl btn-cyber-secondary text-amber-300 text-xs font-semibold hover:border-amber-400/40 shadow-sm active:scale-95 transition-all"
          title="Open Daily Intelligence Briefing"
        >
          <Sun className="w-4 h-4 text-amber-400 animate-spin-slow" />
          <span className="hidden lg:inline">Morning Briefing</span>
        </button>

        {/* Demo Mode / Live Badge */}
        {authStatus?.demo_mode && (
          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/25 text-[11px] font-mono font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
            <span>Demo Mode</span>
          </div>
        )}

        {/* Reset Demo Data */}
        <button
          onClick={resetDemo}
          title="Reset Demo State"
          className="p-2 rounded-xl text-slate-400 hover:text-cyan-400 hover:bg-white/[0.06] transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
        </button>

        {/* Dark/Light Mode */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl text-slate-400 hover:text-cyan-400 hover:bg-white/[0.06] transition-colors"
          title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} mode`}
        >
          {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-300" />}
        </button>

        {/* User Profile Avatar with Live Ping */}
        <div className="flex items-center gap-2 pl-2 border-l border-white/10">
          <div className="relative">
            <img
              src="https://api.dicebear.com/7.x/avataaars/svg?seed=Prajwal"
              alt="Prajwal"
              className="w-8 h-8 rounded-full border border-cyan-400/40 shadow-sm"
            />
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-[#070913]" />
          </div>
          <div className="hidden xl:block text-left">
            <p className="text-xs font-bold text-white">Prajwal Ferrao</p>
            <p className="text-[10px] font-mono text-cyan-400">Chief Operator</p>
          </div>
        </div>
      </div>
    </header>
  );
}
