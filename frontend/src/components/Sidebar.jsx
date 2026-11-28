import React from 'react';
import { useApp } from '../context/AppContext';
import {
  Sparkles,
  MessageSquare,
  ShieldCheck,
  Cpu,
  CheckSquare,
  Calendar,
  History,
  Settings,
  Activity,
  Layers
} from 'lucide-react';

export default function Sidebar() {
  const { activeTab, setActiveTab, tasks, todos } = useApp();

  const pendingApprovalsCount = tasks.flatMap((t) => t.approvals || []).filter((a) => a.status === 'pending').length;
  const activeTodosCount = todos.filter((t) => !t.completed).length;

  const navItems = [
    {
      id: 'overview',
      label: 'Overview & Analytics',
      icon: Sparkles,
      badge: null,
    },
    {
      id: 'chat',
      label: 'Agent Terminal',
      icon: MessageSquare,
      badge: null,
    },
    {
      id: 'approvals',
      label: 'Approval Center',
      icon: ShieldCheck,
      badge: pendingApprovalsCount > 0 ? `${pendingApprovalsCount} Alert` : null,
      badgeColor: 'bg-amber-500/20 text-amber-300 border border-amber-500/40 animate-pulse',
    },
    {
      id: 'agents',
      label: 'Agent Roster',
      icon: Cpu,
      badge: '5 Active',
      badgeColor: 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30',
    },
    {
      id: 'tasks',
      label: 'Active Automations',
      icon: CheckSquare,
      badge: activeTodosCount > 0 ? activeTodosCount : null,
      badgeColor: 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30',
    },
    {
      id: 'calendar',
      label: 'Calendar & Sync',
      icon: Calendar,
      badge: null,
    },
    {
      id: 'history',
      label: 'Agent Timeline',
      icon: History,
      badge: tasks.length > 0 ? tasks.length : null,
      badgeColor: 'bg-white/[0.06] text-slate-400 border border-white/10',
    },
    {
      id: 'settings',
      label: 'Integrations & Keys',
      icon: Settings,
      badge: null,
    },
  ];

  return (
    <aside className="w-64 border-r border-white/[0.08] bg-[#070913]/60 backdrop-blur-2xl flex flex-col justify-between shrink-0 h-[calc(100vh-4rem)] sticky top-16 select-none">
      {/* Navigation Sections */}
      <div className="p-4 space-y-1.5">
        <div className="px-3 py-1 flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-slate-500">
          <span>Operations Deck</span>
          <span className="text-cyan-500 font-bold">PROD</span>
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition-all duration-200 relative group ${
                isActive
                  ? 'bg-gradient-to-r from-violet-600/20 via-indigo-600/20 to-cyan-500/20 text-white border border-cyan-400/30 shadow-[0_0_20px_rgba(6,182,212,0.15)]'
                  : 'text-slate-400 hover:text-white hover:bg-white/[0.05]'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon
                  className={`w-4 h-4 transition-colors ${
                    isActive ? 'text-cyan-400' : 'text-slate-500 group-hover:text-slate-300'
                  }`}
                />
                <span className={isActive ? 'font-bold' : 'font-medium'}>{item.label}</span>
              </div>

              {item.badge && (
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${item.badgeColor}`}>
                  {item.badge}
                </span>
              )}

              {/* Active Left Indicator Bar */}
              {isActive && (
                <div className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-gradient-to-b from-cyan-400 to-indigo-500 shadow-[0_0_8px_#06b6d4]" />
              )}
            </button>
          );
        })}
      </div>

      {/* Safety Policy Status Pill at bottom */}
      <div className="p-4 m-3 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-cyan-400">
            <ShieldCheck className="w-4 h-4" />
            <span className="text-[11px] font-bold tracking-tight">Zero-Drift Policy</span>
          </div>
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
        </div>
        <p className="text-[11px] text-slate-400 leading-relaxed">
          Human verification enforced on all emails & calendar commitments.
        </p>
        <div className="pt-1 flex items-center justify-between text-[10px] font-mono text-slate-500 border-t border-white/[0.06]">
          <span>Security Audit</span>
          <span className="text-emerald-400 font-bold">Passed</span>
        </div>
      </div>
    </aside>
  );
}
