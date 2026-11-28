import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Sparkles,
  Database,
  Cpu,
  ShieldCheck,
  Send,
  Calendar,
  Mail,
  CheckCircle2,
  Activity,
  ArrowRight
} from 'lucide-react';

export default function WorkflowVisualizer({ isProcessing = false }) {
  const [activeNode, setActiveNode] = useState('reasoning');

  const nodes = [
    {
      id: 'input',
      title: 'Goal Ingestion',
      subtitle: 'Voice / Text / Attachments',
      icon: Sparkles,
      color: 'from-violet-500 to-indigo-500',
      borderColor: 'border-violet-500/40',
      activeColor: 'text-violet-400',
      details: 'Ingests user objective via chat input, voice dictation, or multi-modal file attachments (PDFs, images, roadmaps).',
    },
    {
      id: 'context',
      title: 'Context Extractor',
      subtitle: 'Calendar & Inbox Sync',
      icon: Database,
      color: 'from-indigo-500 to-blue-500',
      borderColor: 'border-indigo-500/40',
      activeColor: 'text-indigo-400',
      details: 'Scans Google Calendar agendas, checks schedule density, and flags high-priority unread emails.',
    },
    {
      id: 'reasoning',
      title: 'Claude 3.5 Engine',
      subtitle: 'Decomposition & Tools',
      icon: Cpu,
      color: 'from-cyan-500 to-blue-600',
      borderColor: 'border-cyan-500/40',
      activeColor: 'text-cyan-400',
      details: 'Deconstructs goals into sequential phases and dynamically generates function-calling tool payloads.',
    },
    {
      id: 'guardrail',
      title: 'Safety Guardrail',
      subtitle: 'Human Authorization Gate',
      icon: ShieldCheck,
      color: 'from-amber-500 to-rose-500',
      borderColor: 'border-amber-500/40',
      activeColor: 'text-amber-400',
      details: 'Zero-Drift Policy: Halts all external communications (emails, event creation) until user approves or edits.',
    },
    {
      id: 'execution',
      title: 'System Dispatch',
      subtitle: 'Live API Execution',
      icon: Send,
      color: 'from-emerald-500 to-cyan-500',
      borderColor: 'border-emerald-500/40',
      activeColor: 'text-emerald-400',
      details: 'Finalizes authorized actions: schedules calendar appointments with alerts and dispatches verified emails.',
    },
  ];

  return (
    <div className="p-6 rounded-3xl cyber-card border border-white/10 relative overflow-hidden">
      {/* Background Subtle Gradient */}
      <div className="absolute top-0 right-0 w-96 h-48 bg-gradient-to-l from-cyan-500/5 to-transparent blur-3xl -z-10" />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-6 border-b border-white/[0.06]">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
            <h3 className="text-sm font-bold tracking-tight text-white flex items-center gap-2">
              Autonomous Agent Pipeline Topology
            </h3>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              Live Wire v2.4
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Real-time visualization of streaming task decomposition, reasoning loops & human approval gates
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center">
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/[0.04] border border-white/10 text-[11px] font-mono text-slate-300">
            <Activity className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
            <span>State: {isProcessing ? 'Processing Active Stream' : 'Pipeline Standby (Ready)'}</span>
          </div>
        </div>
      </div>

      {/* Interactive Node Pipeline */}
      <div className="py-8 relative">
        {/* SVG Animated Connection Wires */}
        <div className="hidden lg:block absolute top-[52px] left-[6%] right-[6%] h-6 -z-0">
          <svg className="w-full h-full overflow-visible" preserveAspectRatio="none">
            <defs>
              <linearGradient id="wireGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.8" />
                <stop offset="50%" stopColor="#06b6d4" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#10b981" stopOpacity="0.8" />
              </linearGradient>
            </defs>
            <path
              d="M 0 12 L 1000 12"
              fill="none"
              stroke="url(#wireGradient)"
              strokeWidth="2.5"
              className="wire-animated"
            />
          </svg>
        </div>

        {/* Nodes Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 relative z-10">
          {nodes.map((node, idx) => {
            const Icon = node.icon;
            const isSelected = activeNode === node.id;

            return (
              <motion.div
                key={node.id}
                whileHover={{ y: -4, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setActiveNode(node.id)}
                className={`p-4 rounded-2xl cursor-pointer transition-all ${
                  isSelected
                    ? 'cyber-panel border-cyan-400/60 shadow-[0_0_25px_rgba(6,182,212,0.25)] ring-1 ring-cyan-400/30'
                    : 'bg-[#0b0e1a]/80 border border-white/[0.08] hover:border-white/20'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div
                    className={`w-10 h-10 rounded-xl bg-gradient-to-tr ${node.color} flex items-center justify-center text-white shadow-md`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-mono text-slate-500 font-bold">
                    0{idx + 1}
                  </span>
                </div>

                <h4 className="text-xs font-bold text-white mb-0.5">{node.title}</h4>
                <p className="text-[11px] text-slate-400 leading-tight">{node.subtitle}</p>

                {/* Pulsing activity indicator */}
                <div className="mt-3 pt-2.5 border-t border-white/[0.06] flex items-center justify-between text-[10px] text-slate-400 font-mono">
                  <span className={isSelected ? node.activeColor : ''}>
                    {isSelected ? 'Active Focus' : 'Node Online'}
                  </span>
                  <div
                    className={`w-1.5 h-1.5 rounded-full ${
                      isSelected ? 'bg-cyan-400 animate-ping' : 'bg-slate-600'
                    }`}
                  />
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Node Inspector Detail Panel */}
      {activeNode && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08] flex items-start gap-3.5 text-xs text-slate-300"
        >
          <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400 shrink-0 mt-0.5">
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <div className="space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-400">
              Stage Inspector • {nodes.find((n) => n.id === activeNode)?.title}
            </span>
            <p className="text-slate-300 leading-relaxed">
              {nodes.find((n) => n.id === activeNode)?.details}
            </p>
          </div>
        </motion.div>
      )}
    </div>
  );
}
