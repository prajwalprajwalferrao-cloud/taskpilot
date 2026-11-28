import React, { useState } from 'react';
import { ShieldAlert, Check, X, Edit3, Send, Calendar, Mail, AlertTriangle } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function ApprovalCard({ approval }) {
  const { handleResolveApproval } = useApp();
  const [isEditing, setIsEditing] = useState(false);
  const [editedDetails, setEditedDetails] = useState({ ...approval.details });
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!approval) return null;

  const isPending = approval.status === 'pending';
  const isApproved = approval.status === 'approved' || approval.status === 'edited';
  const isRejected = approval.status === 'rejected';

  const onApprove = async () => {
    setIsSubmitting(true);
    await handleResolveApproval(approval.id, 'approve');
    setIsSubmitting(false);
  };

  const onReject = async () => {
    setIsSubmitting(true);
    await handleResolveApproval(approval.id, 'reject');
    setIsSubmitting(false);
  };

  const onSaveEdit = async () => {
    setIsSubmitting(true);
    await handleResolveApproval(approval.id, 'edit', editedDetails);
    setIsEditing(false);
    setIsSubmitting(false);
  };

  const isEmail = approval.action_type === 'send_email';
  const isEvent = approval.action_type === 'create_event';

  return (
    <div className="my-4 rounded-2xl glass-card border border-amber-300/40 dark:border-amber-500/30 p-5 shadow-xl transition-all duration-300">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-200/60 dark:border-slate-800/60">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              Safety Guardrail • Authorization Required
            </span>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {approval.title}
            </h3>
          </div>
        </div>

        {/* Status Badge */}
        <div>
          {isPending && (
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30">
              Awaiting Approval
            </span>
          )}
          {isApproved && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
              <Check className="w-3.5 h-3.5" /> Authorized & Executed
            </span>
          )}
          {isRejected && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/30">
              <X className="w-3.5 h-3.5" /> Action Rejected
            </span>
          )}
        </div>
      </div>

      {/* Content Details */}
      <div className="mt-3.5 space-y-3 text-xs">
        <p className="text-slate-600 dark:text-slate-400 italic">
          {approval.summary}
        </p>

        {isEditing ? (
          <div className="space-y-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-indigo-200 dark:border-indigo-800/50">
            <p className="font-semibold text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
              <Edit3 className="w-3.5 h-3.5" /> Edit Action Details
            </p>
            {isEmail && (
              <>
                <div>
                  <label className="block text-[11px] font-medium text-slate-500">Recipient</label>
                  <input
                    type="text"
                    value={editedDetails.to || ''}
                    onChange={(e) => setEditedDetails({ ...editedDetails, to: e.target.value })}
                    className="w-full mt-1 px-3 py-1.5 text-xs rounded-lg glass-input text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-500">Subject</label>
                  <input
                    type="text"
                    value={editedDetails.subject || ''}
                    onChange={(e) => setEditedDetails({ ...editedDetails, subject: e.target.value })}
                    className="w-full mt-1 px-3 py-1.5 text-xs rounded-lg glass-input text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-500">Body</label>
                  <textarea
                    rows={4}
                    value={editedDetails.body || ''}
                    onChange={(e) => setEditedDetails({ ...editedDetails, body: e.target.value })}
                    className="w-full mt-1 px-3 py-1.5 text-xs rounded-lg glass-input text-slate-900 dark:text-slate-100 font-sans"
                  />
                </div>
              </>
            )}
            {isEvent && (
              <>
                <div>
                  <label className="block text-[11px] font-medium text-slate-500">Title</label>
                  <input
                    type="text"
                    value={editedDetails.title || ''}
                    onChange={(e) => setEditedDetails({ ...editedDetails, title: e.target.value })}
                    className="w-full mt-1 px-3 py-1.5 text-xs rounded-lg glass-input text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-500">Start Time</label>
                    <input
                      type="text"
                      value={editedDetails.start_time || ''}
                      onChange={(e) => setEditedDetails({ ...editedDetails, start_time: e.target.value })}
                      className="w-full mt-1 px-3 py-1.5 text-xs rounded-lg glass-input text-slate-900 dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-500">End Time</label>
                    <input
                      type="text"
                      value={editedDetails.end_time || ''}
                      onChange={(e) => setEditedDetails({ ...editedDetails, end_time: e.target.value })}
                      className="w-full mt-1 px-3 py-1.5 text-xs rounded-lg glass-input text-slate-900 dark:text-slate-100"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-500">Location</label>
                  <input
                    type="text"
                    value={editedDetails.location || ''}
                    onChange={(e) => setEditedDetails({ ...editedDetails, location: e.target.value })}
                    className="w-full mt-1 px-3 py-1.5 text-xs rounded-lg glass-input text-slate-900 dark:text-slate-100"
                  />
                </div>
              </>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setIsEditing(false)}
                className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={onSaveEdit}
                disabled={isSubmitting}
                className="px-3 py-1.5 rounded-lg btn-primary-glow text-white font-medium flex items-center gap-1.5"
              >
                <Check className="w-3.5 h-3.5" /> Save & Authorize
              </button>
            </div>
          </div>
        ) : (
          <div className="p-3.5 rounded-xl bg-slate-100/70 dark:bg-slate-950/50 border border-slate-200/80 dark:border-slate-800/80 space-y-2 font-mono">
            {isEmail && (
              <>
                <div className="flex gap-2 text-slate-500">
                  <span className="w-16 font-semibold">To:</span>
                  <span className="text-slate-900 dark:text-slate-100">{approval.details.to}</span>
                </div>
                <div className="flex gap-2 text-slate-500">
                  <span className="w-16 font-semibold">Subject:</span>
                  <span className="text-slate-900 dark:text-slate-100 font-sans font-medium">
                    {approval.details.subject}
                  </span>
                </div>
                <div className="pt-2 border-t border-slate-200 dark:border-slate-800 font-sans whitespace-pre-line text-slate-700 dark:text-slate-300 leading-relaxed bg-white/50 dark:bg-slate-900/30 p-2.5 rounded-lg">
                  {approval.details.body}
                </div>
              </>
            )}
            {isEvent && (
              <>
                <div className="flex gap-2 text-slate-500">
                  <span className="w-20 font-semibold">Event:</span>
                  <span className="text-slate-900 dark:text-slate-100 font-sans font-medium">{approval.details.title}</span>
                </div>
                <div className="flex gap-2 text-slate-500">
                  <span className="w-20 font-semibold">Time:</span>
                  <span className="text-slate-900 dark:text-slate-100">
                    {approval.details.start_time} - {approval.details.end_time}
                  </span>
                </div>
                {approval.details.location && (
                  <div className="flex gap-2 text-slate-500">
                    <span className="w-20 font-semibold">Location:</span>
                    <span className="text-slate-900 dark:text-slate-100 font-sans">{approval.details.location}</span>
                  </div>
                )}
                {approval.details.attendees && approval.details.attendees.length > 0 && (
                  <div className="flex gap-2 text-slate-500">
                    <span className="w-20 font-semibold">Attendees:</span>
                    <span className="text-slate-900 dark:text-slate-100">{approval.details.attendees.join(', ')}</span>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>

      {/* Action Buttons */}
      {isPending && !isEditing && (
        <div className="mt-4 pt-3 border-t border-slate-200/60 dark:border-slate-800/60 flex items-center justify-between">
          <p className="text-[11px] text-slate-500">
            Task execution paused awaiting explicit authorization.
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsEditing(true)}
              disabled={isSubmitting}
              className="px-3.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 active:scale-95 transition-all flex items-center gap-1.5 text-xs font-medium"
            >
              <Edit3 className="w-3.5 h-3.5" /> Edit
            </button>
            <button
              onClick={onReject}
              disabled={isSubmitting}
              className="px-3.5 py-1.5 rounded-xl border border-rose-500/40 text-rose-600 dark:text-rose-400 hover:bg-rose-500 hover:text-white active:scale-95 transition-all flex items-center gap-1.5 text-xs font-medium"
            >
              <X className="w-3.5 h-3.5" /> Reject
            </button>
            <button
              onClick={onApprove}
              disabled={isSubmitting}
              className="px-4 py-1.5 rounded-xl btn-primary-glow text-white font-medium flex items-center gap-1.5 text-xs shadow-md"
            >
              <Check className="w-3.5 h-3.5" /> Approve & Execute
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
