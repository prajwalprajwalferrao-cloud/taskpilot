import React from 'react';

export function ChatSkeleton() {
  return (
    <div className="flex items-start gap-3 my-4 animate-pulse">
      <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 shrink-0" />
      <div className="flex-1 space-y-2.5 max-w-xl">
        <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-lg w-1/4 animate-shimmer" />
        <div className="p-4 rounded-2xl glass-card border space-y-2">
          <div className="h-3 bg-slate-200 dark:bg-slate-700/60 rounded w-full animate-shimmer" />
          <div className="h-3 bg-slate-200 dark:bg-slate-700/60 rounded w-4/5 animate-shimmer" />
          <div className="h-3 bg-slate-200 dark:bg-slate-700/60 rounded w-3/5 animate-shimmer" />
        </div>
      </div>
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div className="p-5 rounded-2xl glass-card border space-y-3 animate-pulse">
      <div className="flex items-center justify-between">
        <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded-lg w-1/3 animate-shimmer" />
        <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded-full w-16 animate-shimmer" />
      </div>
      <div className="h-3 bg-slate-200 dark:bg-slate-700/60 rounded w-2/3 animate-shimmer" />
      <div className="h-2 bg-slate-200 dark:bg-slate-700/40 rounded-full w-full animate-shimmer" />
    </div>
  );
}
