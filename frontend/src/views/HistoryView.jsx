import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  History as HistoryIcon,
  CheckCircle2,
  Clock,
  AlertCircle,
  ShieldAlert,
  ChevronDown,
  ChevronUp,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import StepTimeline from '../components/StepTimeline';
import ApprovalCard from '../components/ApprovalCard';

export default function HistoryView() {
  const { tasks, setActiveTab, sendMessage } = useApp();
  const [expandedTaskId, setExpandedTaskId] = useState(null);

  const toggleExpand = (id) => {
    setExpandedTaskId((prev) => (prev === id ? null : id));
  };

  const statusConfig = {
    completed: {
      label: 'Done',
      badge: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
      icon: CheckCircle2,
    },
    running: {
      label: 'Running',
      badge: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/30',
      icon: Clock,
    },
    needs_approval: {
      label: 'Pending Approval',
      badge: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30',
      icon: ShieldAlert,
    },
    failed: {
      label: 'Failed',
      badge: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30',
      icon: AlertCircle,
    },
    pending: {
      label: 'Pending',
      badge: 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/30',
      icon: Clock,
    },
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 max-w-5xl mx-auto w-full space-y-6">
      {/* Header */}
      <div className="pb-4 border-b border-slate-200/70 dark:border-slate-800/70 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <HistoryIcon className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <span>Task Execution History</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Audit log of autonomous agent plans, tool calls, progress tracking, and user approvals
          </p>
        </div>
        <div className="px-3 py-1 rounded-full text-xs font-semibold glass-card border text-slate-600 dark:text-slate-400">
          {tasks.length} recorded goals
        </div>
      </div>

      {/* Tasks List */}
      <div className="space-y-4">
        {tasks.length === 0 ? (
          <div className="p-12 text-center rounded-2xl glass-card border text-slate-500 space-y-2">
            <Clock className="w-8 h-8 mx-auto text-slate-400" />
            <p className="text-sm font-semibold">No recorded tasks yet</p>
            <p className="text-xs text-slate-400">Run a goal in Agent Chat to start recording execution history.</p>
          </div>
        ) : (
          tasks.map((task) => {
            const config = statusConfig[task.status] || statusConfig.pending;
            const StatusIcon = config.icon;
            const isExpanded = expandedTaskId === task.id;

            return (
              <div
                key={task.id}
                className="p-5 rounded-2xl glass-card border hover:border-indigo-500/40 transition-all space-y-3"
              >
                {/* Header Row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono text-slate-400 font-semibold">{task.id}</span>
                      <span>•</span>
                      <span className="text-[11px] text-slate-500">
                        {new Date(task.created_at).toLocaleString([], {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">{task.goal}</h3>
                  </div>

                  <div className="flex items-center gap-3 self-start sm:self-center">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${config.badge}`}
                    >
                      <StatusIcon className="w-3.5 h-3.5" />
                      <span>{config.label}</span>
                    </span>

                    <button
                      onClick={() => toggleExpand(task.id)}
                      className="p-1.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      title={isExpanded ? 'Collapse' : 'Expand Details'}
                    >
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] text-slate-500 font-medium">
                    <span>Execution Progress</span>
                    <span>{task.progress}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-200/60 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 transition-all duration-500"
                      style={{ width: `${task.progress}%` }}
                    />
                  </div>
                </div>

                {/* Expanded Details */}
                {isExpanded && (
                  <div className="pt-3 border-t border-slate-200/70 dark:border-slate-800/70 space-y-3 text-xs animate-in fade-in">
                    {task.result_summary && (
                      <div className="p-3.5 rounded-xl bg-slate-100/60 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800/80">
                        <p className="font-semibold text-slate-700 dark:text-slate-300 mb-1">Execution Summary:</p>
                        <p className="text-slate-600 dark:text-slate-400 whitespace-pre-line leading-relaxed">
                          {task.result_summary}
                        </p>
                      </div>
                    )}

                    {task.steps && task.steps.length > 0 && (
                      <div>
                        <p className="font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Action Steps:</p>
                        <StepTimeline steps={task.steps} />
                      </div>
                    )}

                    {task.approvals && task.approvals.length > 0 && (
                      <div>
                        <p className="font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Action Approvals:</p>
                        {task.approvals.map((appr) => (
                          <ApprovalCard key={appr.id} approval={appr} />
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
