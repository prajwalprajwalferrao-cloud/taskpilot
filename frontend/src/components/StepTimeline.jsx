import React, { useState } from 'react';
import { CheckCircle2, CircleDashed, Clock, ChevronDown, ChevronUp, AlertCircle } from 'lucide-react';

export default function StepTimeline({ steps }) {
  const [expanded, setExpanded] = useState(true);

  if (!steps || steps.length === 0) return null;

  const completedCount = steps.filter((s) => s.status === 'done').length;

  return (
    <div className="my-3 rounded-2xl glass-panel p-3.5 border border-indigo-200/50 dark:border-indigo-900/40 shadow-sm transition-all">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between text-left text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
      >
        <div className="flex items-center gap-2">
          <span className="flex h-2 w-2 rounded-full bg-indigo-500 animate-ping" />
          <span className="font-semibold text-indigo-700 dark:text-indigo-300">
            Agent Execution Steps ({completedCount}/{steps.length} completed)
          </span>
        </div>
        <div className="flex items-center gap-1 text-slate-400">
          <span>{expanded ? 'Hide' : 'Show details'}</span>
          {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </div>
      </button>

      {expanded && (
        <div className="mt-3 space-y-2 border-t border-slate-200/50 dark:border-slate-800/60 pt-2.5">
          {steps.map((step, idx) => {
            const isDone = step.status === 'done';
            const isInProgress = step.status === 'in_progress';
            const isFailed = step.status === 'failed';

            return (
              <div key={step.id || idx} className="flex items-start gap-2.5 text-xs">
                <div className="mt-0.5 shrink-0">
                  {isDone && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                  {isInProgress && <CircleDashed className="w-4 h-4 text-indigo-500 animate-spin" />}
                  {isFailed && <AlertCircle className="w-4 h-4 text-rose-500" />}
                  {!isDone && !isInProgress && !isFailed && <Clock className="w-4 h-4 text-slate-400" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p
                    className={`font-medium ${
                      isDone
                        ? 'text-slate-700 dark:text-slate-300'
                        : isInProgress
                        ? 'text-indigo-600 dark:text-indigo-400 font-semibold'
                        : isFailed
                        ? 'text-rose-600 dark:text-rose-400'
                        : 'text-slate-500'
                    }`}
                  >
                    {step.title}
                  </p>
                  {step.description && (
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 font-mono">
                      {step.description}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
