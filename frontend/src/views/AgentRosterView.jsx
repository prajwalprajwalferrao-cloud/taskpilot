import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Cpu,
  Calendar,
  Mail,
  ShieldCheck,
  CheckSquare,
  Activity,
  Zap,
  Sliders,
  Check,
  Power,
  Sparkles
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function AgentRosterView() {
  const { addToast } = useApp();

  const [agents, setAgents] = useState([
    {
      id: 'orchestrator',
      name: 'Orchestrator Prime',
      role: 'Master Goal Planner & Coordinator',
      model: 'Claude 3.5 Sonnet',
      status: 'active',
      load: 38,
      latency: '180ms',
      totalRuns: 1420,
      icon: Cpu,
      gradient: 'from-violet-500 to-indigo-600',
      description: 'Breaks high-level objectives into sequential multi-stage plans and orchestrates sub-agents.',
      capabilities: ['Goal Decomposition', 'Tool Dispatch', 'Live Progress Streaming'],
    },
    {
      id: 'chronos',
      name: 'Chronos',
      role: 'Calendar & Time Optimization Specialist',
      model: 'Claude 3.5 Sonnet',
      status: 'active',
      load: 22,
      latency: '140ms',
      totalRuns: 890,
      icon: Calendar,
      gradient: 'from-cyan-500 to-blue-600',
      description: 'Scans Google Calendar agendas, detects schedule conflicts, and identifies prime focus windows.',
      capabilities: ['read_calendar', 'find_free_time', 'propose_calendar_event'],
    },
    {
      id: 'hermes',
      name: 'Hermes',
      role: 'Inbox Intelligence & Email Synthesizer',
      model: 'Claude 3.5 Sonnet',
      status: 'active',
      load: 28,
      latency: '210ms',
      totalRuns: 640,
      icon: Mail,
      gradient: 'from-blue-500 to-cyan-600',
      description: 'Filters incoming messages, highlights urgent signoff requests, and formats professional drafts.',
      capabilities: ['draft_email', 'summarize_inbox', 'extract_deadlines'],
    },
    {
      id: 'sentinel',
      name: 'Sentinel',
      role: 'Zero-Drift Safety Guardrail Gate',
      model: 'Rule Engine + Claude v2',
      status: 'active',
      load: 12,
      latency: '45ms',
      totalRuns: 450,
      icon: ShieldCheck,
      gradient: 'from-amber-500 to-rose-600',
      description: 'Intercepts any outbound email or calendar mutation, holding it until human authorization.',
      capabilities: ['Approval Interception', 'Diff Verification', 'Safety Auditing'],
    },
    {
      id: 'taskmaster',
      name: 'TaskMaster',
      role: 'Deliverables & Sprint Tracker',
      model: 'Claude 3.5 Sonnet',
      status: 'active',
      load: 18,
      latency: '110ms',
      totalRuns: 980,
      icon: CheckSquare,
      gradient: 'from-emerald-500 to-teal-600',
      description: 'Manages actionable todos, assigns priority tiers, and coordinates calendar reminder alerts.',
      capabilities: ['create_todo', 'set_reminder', 'toggle_completion'],
    },
  ]);

  const toggleAgent = (id) => {
    setAgents((prev) =>
      prev.map((a) => {
        if (a.id === id) {
          const next = a.status === 'active' ? 'standby' : 'active';
          addToast(
            next === 'active' ? 'success' : 'info',
            'Agent Status Updated',
            `${a.name} is now ${next.toUpperCase()}`
          );
          return { ...a, status: next };
        }
        return a;
      })
    );
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 max-w-6xl mx-auto w-full space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/[0.08]">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            <Cpu className="w-5 h-5 text-cyan-400" />
            <span>Autonomous AI Agent Roster</span>
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Specialized agent squad executing multi-tool workflows under human supervision
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono">
          <span className="px-3 py-1 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            5 Agents Synchronized
          </span>
        </div>
      </div>

      {/* Agents Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {agents.map((agent, idx) => {
          const Icon = agent.icon;
          const isActive = agent.status === 'active';

          return (
            <motion.div
              key={agent.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.07, duration: 0.4 }}
              className={`p-5 rounded-3xl cyber-card border transition-all flex flex-col justify-between space-y-4 ${
                isActive
                  ? 'border-white/10 hover:border-cyan-400/40 shadow-lg shadow-black/40'
                  : 'opacity-60 border-white/5 bg-[#0a0d18]/40'
              }`}
            >
              <div>
                {/* Card Top */}
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-11 h-11 rounded-2xl bg-gradient-to-tr ${agent.gradient} flex items-center justify-center text-white shadow-md`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white">{agent.name}</h3>
                      <p className="text-[11px] text-cyan-400 font-mono font-medium">{agent.model}</p>
                    </div>
                  </div>

                  <button
                    onClick={() => toggleAgent(agent.id)}
                    className={`p-2 rounded-xl transition-all ${
                      isActive
                        ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/25'
                        : 'bg-slate-800 text-slate-500 border border-slate-700 hover:text-white'
                    }`}
                    title={isActive ? 'Deactivate Agent' : 'Activate Agent'}
                  >
                    <Power className="w-4 h-4" />
                  </button>
                </div>

                <p className="text-xs font-semibold text-slate-300 mb-1">{agent.role}</p>
                <p className="text-xs text-slate-400 leading-relaxed mb-4">{agent.description}</p>

                {/* Capabilities Badges */}
                <div className="space-y-1.5 mb-4">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500">
                    Registered Capabilities
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {agent.capabilities.map((cap, cIdx) => (
                      <span
                        key={cIdx}
                        className="px-2 py-0.5 rounded-lg bg-white/[0.04] border border-white/[0.08] text-[10px] font-mono text-slate-300"
                      >
                        {cap}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Bottom Metrics Bar */}
              <div className="pt-3 border-t border-white/[0.06] space-y-2 text-[11px] font-mono text-slate-400">
                <div className="flex justify-between items-center">
                  <span>Inference Latency:</span>
                  <span className="text-white font-semibold">{agent.latency}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Current Compute Load:</span>
                  <span className="text-cyan-400 font-semibold">{agent.load}%</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-cyan-400 to-indigo-500 transition-all duration-500"
                    style={{ width: `${agent.load}%` }}
                  />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
