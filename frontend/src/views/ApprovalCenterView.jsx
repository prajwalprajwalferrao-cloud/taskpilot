import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  ShieldCheck,
  ShieldAlert,
  Check,
  X,
  Edit3,
  Mail,
  Calendar,
  Clock,
  Sparkles,
  FileCheck,
  CheckCheck
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import ApprovalCard from '../components/ApprovalCard';

export default function ApprovalCenterView() {
  const { tasks, handleResolveApproval, addToast } = useApp();
  const [filter, setFilter] = useState('pending'); // 'pending', 'all', 'resolved'

  // Gather all approvals from tasks
  const allApprovals = tasks.flatMap((t) => t.approvals || []);
  const pendingApprovals = allApprovals.filter((a) => a.status === 'pending');
  const resolvedApprovals = allApprovals.filter((a) => a.status !== 'pending');

  const displayed = filter === 'pending'
    ? pendingApprovals
    : filter === 'resolved'
    ? resolvedApprovals
    : allApprovals;

  const handleBatchApprove = async () => {
    if (pendingApprovals.length === 0) return;
    
    // Launch celebratory confetti
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#06b6d4', '#8b5cf6', '#10b981'],
    });

    for (const app of pendingApprovals) {
      await handleResolveApproval(app.id, 'approve');
    }
    addToast('success', 'Batch Approved', `Authorized and executed ${pendingApprovals.length} pending actions.`);
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 max-w-5xl mx-auto w-full space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/[0.08]">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-amber-400" />
              <span>Safety Approval Center</span>
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
              {pendingApprovals.length} Pending
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Human-in-the-Loop authorization desk for outbound messages and schedule modifications
          </p>
        </div>

        {/* Batch Action and Filters */}
        <div className="flex items-center gap-2.5">
          {pendingApprovals.length > 1 && (
            <button
              onClick={handleBatchApprove}
              className="px-4 py-2 rounded-2xl btn-cyber-primary text-white text-xs font-semibold flex items-center gap-1.5 shadow-md"
            >
              <CheckCheck className="w-4 h-4" />
              <span>Authorize All ({pendingApprovals.length})</span>
            </button>
          )}

          <div className="flex items-center p-1 rounded-2xl bg-white/[0.04] border border-white/10 text-xs">
            {['pending', 'resolved', 'all'].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1 rounded-xl capitalize font-medium transition-all ${
                  filter === f
                    ? 'bg-gradient-to-r from-amber-500/20 to-orange-500/20 text-amber-300 border border-amber-500/40 shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Safety Policy Card */}
      <div className="p-4 rounded-3xl cyber-panel border border-amber-500/20 flex items-start gap-3.5 text-xs text-slate-300">
        <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400 shrink-0">
          <ShieldAlert className="w-5 h-5" />
        </div>
        <div className="space-y-1">
          <p className="font-bold text-white text-sm">
            Active Human-in-the-Loop Protocol (Zero-Bypass)
          </p>
          <p className="text-slate-400 leading-relaxed text-xs">
            Autonomous agents have prepared the following actions based on your requested goals. Review the payload details below. No emails are transmitted and no calendar commitments are scheduled until authorized.
          </p>
        </div>
      </div>

      {/* Approval List */}
      <div className="space-y-4">
        {displayed.length === 0 ? (
          <div className="p-16 text-center rounded-3xl cyber-card border border-white/10 text-slate-400 space-y-3">
            <div className="w-12 h-12 mx-auto rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
              <FileCheck className="w-6 h-6" />
            </div>
            <p className="text-sm font-bold text-white">All Clear • No Pending Approvals</p>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              You are completely caught up! Run goals like <i>"Draft email to Sarah"</i> or <i>"Plan my week"</i> in the chat to see new actions appear here.
            </p>
          </div>
        ) : (
          displayed.map((approval) => (
            <motion.div
              key={approval.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.25 }}
            >
              <ApprovalCard approval={approval} />
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
