import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Settings as SettingsIcon,
  Key,
  Globe,
  ShieldCheck,
  RefreshCw,
  Sun,
  Moon,
  CheckCircle2,
  AlertTriangle,
  ExternalLink
} from 'lucide-react';

export default function SettingsView() {
  const { theme, toggleTheme, authStatus, resetDemo, addToast } = useApp();
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [googleClientId, setGoogleClientId] = useState('');
  const [googleClientSecret, setGoogleClientSecret] = useState('');
  const [isSavingGoogle, setIsSavingGoogle] = useState(false);

  const handleSaveGoogleCredentials = async (e) => {
    e.preventDefault();
    if (!googleClientId.trim()) {
      addToast('warning', 'Missing Client ID', 'Please enter your Google Client ID.');
      return;
    }

    setIsSavingGoogle(true);
    try {
      const res = await fetch('/api/auth/google/credentials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          client_id: googleClientId.trim(),
          client_secret: googleClientSecret.trim(),
        }),
      });
      if (!res.ok) throw new Error('Failed to save Google credentials');
      const data = await res.json();
      addToast('success', 'Google Configured', 'Google Client ID saved. OAuth connection ready.');
    } catch (err) {
      addToast('error', 'Configuration Error', err.message);
    } finally {
      setIsSavingGoogle(false);
    }
  };

  const handleConnectGoogle = async () => {
    try {
      const res = await fetch('http://localhost:8000/api/auth/google/url');
      const data = await res.json();
      if (data.auth_url) {
        window.location.href = data.auth_url;
      } else {
        addToast('warning', 'OAuth Configuration', data.message || 'Please configure Google Client ID');
      }
    } catch (err) {
      window.location.href = 'http://localhost:8000/api/auth/google/login';
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 max-w-4xl mx-auto w-full space-y-6">
      {/* Header */}
      <div className="pb-4 border-b border-slate-200/70 dark:border-slate-800/70">
        <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <SettingsIcon className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          <span>System & Integration Settings</span>
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Configure AI reasoning engines, Google Calendar / Gmail credentials, and safety policies
        </p>
      </div>

      <div className="space-y-6">
        {/* Demo Mode & Seed Control */}
        <div className="p-5 rounded-2xl glass-card border space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <Globe className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Seed Demo Mode
                </h3>
                <p className="text-xs text-slate-500">
                  Operates TaskPilot fully offline with simulated Google Calendar and Gmail data.
                </p>
              </div>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              Active
            </span>
          </div>

          <div className="pt-2 flex items-center justify-between">
            <p className="text-xs text-slate-500">
              Need to restore fresh demo calendar events, urgent emails, and pending todos?
            </p>
            <button
              onClick={resetDemo}
              className="px-3.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 transition-all"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reset Demo Seed</span>
            </button>
          </div>
        </div>

        {/* AI Model / Claude API Key */}
        <div className="p-5 rounded-2xl glass-card border space-y-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
              <Key className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Claude 3.5 Sonnet Tool Use Engine
              </h3>
              <p className="text-xs text-slate-500">
                Uses Anthropic's Claude API with function calling to autonomously break down tasks and call tools.
              </p>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-800/60 text-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Environment API Key:</span>
              <span className="font-mono text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Configured via .env / Mock Fallback Ready
              </span>
            </div>
            <p className="text-[11px] text-slate-500">
              When an <code className="font-mono text-indigo-500">ANTHROPIC_API_KEY</code> is defined in <code className="font-mono text-indigo-500">backend/.env</code>, live Claude function calling is utilized. In demo mode or if unset, TaskPilot's intelligent fallback simulator executes all multi-step plans and tool actions reliably.
            </p>
          </div>
        </div>

        {/* Google Workspace Integration */}
        <div className="p-5 rounded-2xl glass-card border space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400">
                <Globe className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Google Workspace (Calendar & Gmail)
                </h3>
                <p className="text-xs text-slate-500">
                  OAuth 2.0 integration for live Google Calendar sync and Gmail management.
                </p>
              </div>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
              Simulated (Demo)
            </span>
          </div>

          {/* Interactive Google Client ID form */}
          <form onSubmit={handleSaveGoogleCredentials} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-800/60 space-y-3 text-xs">
            <p className="font-semibold text-slate-800 dark:text-slate-200">
              Provide Google OAuth Client Credentials
            </p>
            <div className="space-y-2">
              <div>
                <label className="block text-[11px] font-medium text-slate-500 mb-1">Google Client ID</label>
                <input
                  type="text"
                  value={googleClientId}
                  onChange={(e) => setGoogleClientId(e.target.value)}
                  placeholder="e.g. 123456789-xxxx.apps.googleusercontent.com"
                  className="w-full px-3 py-2 rounded-xl glass-input text-slate-900 dark:text-slate-100 font-mono text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-500 mb-1">Google Client Secret (Optional)</label>
                <input
                  type="password"
                  value={googleClientSecret}
                  onChange={(e) => setGoogleClientSecret(e.target.value)}
                  placeholder="GOCSPX-xxxxxxxxxxxx"
                  className="w-full px-3 py-2 rounded-xl glass-input text-slate-900 dark:text-slate-100 font-mono text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                />
              </div>
            </div>
            <div className="flex items-center justify-between pt-1">
              <span className="text-[11px] text-slate-400">
                Enables live calendar sync, alert notifications & Gmail dispatches.
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  disabled={isSavingGoogle || !googleClientId.trim()}
                  className="px-3.5 py-1.5 rounded-xl btn-primary-glow text-white text-xs font-semibold disabled:opacity-40 transition-all"
                >
                  {isSavingGoogle ? 'Saving...' : 'Save Google Client ID'}
                </button>
                <button
                  type="button"
                  onClick={handleConnectGoogle}
                  className="px-3.5 py-1.5 rounded-xl border border-indigo-300 dark:border-indigo-700 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 text-xs font-semibold text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5 transition-all"
                >
                  <span>Authorize Account</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* Safety & Human Approval Policies */}
        <div className="p-5 rounded-2xl glass-card border space-y-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Human-in-the-Loop Safety Enforcements
              </h3>
              <p className="text-xs text-slate-500">
                Immutable safety constraints applied to all agent operations.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-800/60 text-xs space-y-1">
              <p className="font-semibold text-slate-800 dark:text-slate-200">Zero Autonomous Deletions</p>
              <p className="text-[11px] text-slate-500 leading-normal">
                The agent is blocked from purging emails or deleting calendar appointments without explicit approval.
              </p>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-800/60 text-xs space-y-1">
              <p className="font-semibold text-slate-800 dark:text-slate-200">Email Draft Approval Gate</p>
              <p className="text-[11px] text-slate-500 leading-normal">
                Outbound emails are strictly held in pending authorization state with interactive edit and approve controls.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
