import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  TrendingUp,
  ShieldCheck,
  Zap,
  Clock,
  Cpu,
  Activity,
  ArrowUpRight,
  Sparkles
} from 'lucide-react';

export default function MetricsOverview() {
  // Animated Counter Effect
  const [automations, setAutomations] = useState(1400);
  const [hoursSaved, setHoursSaved] = useState(45.0);

  useEffect(() => {
    const timer = setInterval(() => {
      setAutomations((prev) => prev + Math.floor(Math.random() * 2));
      setHoursSaved((prev) => parseFloat((prev + 0.1).toFixed(1)));
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  const kpis = [
    {
      title: 'Total Automations',
      value: automations.toLocaleString(),
      sub: '+14% this week',
      icon: Zap,
      gradient: 'from-cyan-500 to-blue-600',
      glow: 'shadow-[0_0_20px_rgba(6,182,212,0.25)]',
    },
    {
      title: 'Safety Guardrail Rating',
      value: '100%',
      sub: 'Zero unauthorized dispatches',
      icon: ShieldCheck,
      gradient: 'from-emerald-500 to-teal-600',
      glow: 'shadow-[0_0_20px_rgba(16,185,129,0.25)]',
    },
    {
      title: 'Time Recovered',
      value: `${hoursSaved} hrs`,
      sub: 'Calculated via agenda density',
      icon: Clock,
      gradient: 'from-violet-500 to-purple-600',
      glow: 'shadow-[0_0_20px_rgba(139,92,246,0.25)]',
    },
    {
      title: 'Active Agent Squad',
      value: '5 / 5',
      sub: 'Claude 3.5 Sonnet Tooling',
      icon: Cpu,
      gradient: 'from-blue-500 to-indigo-600',
      glow: 'shadow-[0_0_20px_rgba(59,130,246,0.25)]',
    },
  ];

  // SVG Chart Data Points (Mon - Sun)
  const chartPoints = [24, 42, 38, 55, 68, 85, 96];
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  return (
    <div className="space-y-6">
      {/* 4 Top KPI Cards with Staggered Entrance */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.08, duration: 0.4 }}
              className="p-5 rounded-3xl cyber-card border border-white/10 relative overflow-hidden group"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-slate-400">{kpi.title}</span>
                <div
                  className={`w-9 h-9 rounded-2xl bg-gradient-to-tr ${kpi.gradient} flex items-center justify-center text-white ${kpi.glow}`}
                >
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <p className="text-2xl font-extrabold tracking-tight text-white mb-1">
                {kpi.value}
              </p>
              <div className="flex items-center gap-1.5 text-[11px] text-cyan-400 font-mono">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>{kpi.sub}</span>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Main Analytics Section: SVG Wave Chart & Performance Pulse */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* SVG Velocity Chart */}
        <div className="lg:col-span-2 p-6 rounded-3xl cyber-card border border-white/10 flex flex-col justify-between">
          <div className="flex items-center justify-between pb-4 border-b border-white/[0.06]">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Activity className="w-4 h-4 text-cyan-400" />
                <span>Autonomous Execution Velocity (Weekly)</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Tool calls breakdown across Calendar, Gmail, Todo Tracker & Reminders
              </p>
            </div>
            <span className="text-xs font-mono font-bold text-cyan-400 px-2.5 py-1 rounded-xl bg-cyan-500/10 border border-cyan-500/20">
              Avg 68 actions/day
            </span>
          </div>

          {/* Custom Animated SVG Line & Area Chart */}
          <div className="py-6">
            <div className="h-44 w-full relative">
              <svg className="w-full h-full overflow-visible" viewBox="0 0 700 160">
                <defs>
                  <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.4" />
                    <stop offset="70%" stopColor="#8b5cf6" stopOpacity="0.1" />
                    <stop offset="100%" stopColor="#05070c" stopOpacity="0" />
                  </linearGradient>
                  <linearGradient id="strokeGradient" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#8b5cf6" />
                    <stop offset="50%" stopColor="#06b6d4" />
                    <stop offset="100%" stopColor="#10b981" />
                  </linearGradient>
                </defs>

                {/* Area under curve */}
                <path
                  d="M 20,130 Q 110,95 200,105 T 380,80 T 560,50 T 680,25 L 680,160 L 20,160 Z"
                  fill="url(#chartGradient)"
                />

                {/* Line path */}
                <motion.path
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1.8, ease: 'easeInOut' }}
                  d="M 20,130 Q 110,95 200,105 T 380,80 T 560,50 T 680,25"
                  fill="none"
                  stroke="url(#strokeGradient)"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />

                {/* Data Points */}
                {[
                  [20, 130],
                  [130, 95],
                  [240, 105],
                  [350, 85],
                  [460, 65],
                  [570, 45],
                  [680, 25],
                ].map(([cx, cy], i) => (
                  <circle
                    key={i}
                    cx={cx}
                    cy={cy}
                    r="4.5"
                    className="fill-cyan-300 stroke-[#05070c] stroke-2 shadow-lg hover:scale-150 transition-all cursor-pointer"
                  />
                ))}
              </svg>
            </div>

            {/* X-Axis Labels */}
            <div className="flex justify-between text-[11px] font-mono text-slate-500 pt-2 border-t border-white/[0.06]">
              {days.map((d, i) => (
                <span key={i}>{d}</span>
              ))}
            </div>
          </div>
        </div>

        {/* System Health & Latency Cockpit */}
        <div className="p-6 rounded-3xl cyber-card border border-white/10 flex flex-col justify-between space-y-4">
          <div className="pb-3 border-b border-white/[0.06]">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Cpu className="w-4 h-4 text-violet-400" />
              <span>System & Model Telemetry</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">Runtime health metrics</p>
          </div>

          <div className="space-y-4 text-xs">
            {/* Health metric 1 */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-slate-300">
                <span>Claude 3.5 Sonnet Tooling API</span>
                <span className="font-mono text-emerald-400">99.98% Healthy</span>
              </div>
              <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-emerald-500 to-cyan-500 w-[99%]" />
              </div>
            </div>

            {/* Health metric 2 */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-slate-300">
                <span>Google Calendar Sync Engine</span>
                <span className="font-mono text-cyan-400">142ms Latency</span>
              </div>
              <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-cyan-500 to-indigo-500 w-[92%]" />
              </div>
            </div>

            {/* Health metric 3 */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-slate-300">
                <span>Safety Guardrail Interceptor</span>
                <span className="font-mono text-purple-400">100% Zero-Bypass</span>
              </div>
              <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-violet-500 to-purple-500 w-full" />
              </div>
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/[0.06] text-[11px] text-slate-400 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
            <span>All 5 Autonomous Agents Operating within Nominal Parameters</span>
          </div>
        </div>
      </div>
    </div>
  );
}
