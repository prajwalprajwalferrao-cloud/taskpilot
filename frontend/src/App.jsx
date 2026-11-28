import React, { useState, useEffect } from 'react';
import { useApp } from './context/AppContext';
import AuroraBackground from './components/AuroraBackground';
import TopBar from './components/TopBar';
import Sidebar from './components/Sidebar';
import CommandPalette from './components/CommandPalette';
import ToastContainer from './components/ToastContainer';
import MorningSummaryModal from './components/MorningSummaryModal';
import OverviewView from './views/OverviewView';
import ChatView from './views/ChatView';
import ApprovalCenterView from './views/ApprovalCenterView';
import AgentRosterView from './views/AgentRosterView';
import TasksView from './views/TasksView';
import CalendarView from './views/CalendarView';
import HistoryView from './views/HistoryView';
import SettingsView from './views/SettingsView';
import {
  Sparkles,
  MessageSquare,
  ShieldCheck,
  Cpu,
  CheckSquare,
  Calendar,
  History,
  Settings
} from 'lucide-react';

export default function App() {
  const { activeTab, setActiveTab } = useApp();
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);

  // Global Command+K or Ctrl+K listener
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const mobileNavItems = [
    { id: 'overview', icon: Sparkles, label: 'Overview' },
    { id: 'chat', icon: MessageSquare, label: 'Chat' },
    { id: 'approvals', icon: ShieldCheck, label: 'Approvals' },
    { id: 'agents', icon: Cpu, label: 'Agents' },
    { id: 'tasks', icon: CheckSquare, label: 'Tasks' },
    { id: 'calendar', icon: Calendar, label: 'Calendar' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#05070c] text-slate-100 font-sans selection:bg-cyan-500/30 selection:text-cyan-200 relative">
      {/* Animated Aurora & Particle Canvas Background */}
      <AuroraBackground />

      {/* Top Header Bar */}
      <TopBar onOpenCommandPalette={() => setCommandPaletteOpen(true)} />

      {/* Main Container */}
      <div className="flex-1 flex overflow-hidden">
        {/* Desktop Sidebar */}
        <div className="hidden md:block">
          <Sidebar />
        </div>

        {/* Content Viewport */}
        <main className="flex-1 flex flex-col overflow-hidden relative pb-16 md:pb-0">
          {activeTab === 'overview' && <OverviewView />}
          {activeTab === 'chat' && <ChatView />}
          {activeTab === 'approvals' && <ApprovalCenterView />}
          {activeTab === 'agents' && <AgentRosterView />}
          {activeTab === 'tasks' && <TasksView />}
          {activeTab === 'calendar' && <CalendarView />}
          {activeTab === 'history' && <HistoryView />}
          {activeTab === 'settings' && <SettingsView />}
        </main>
      </div>

      {/* Floating Glass Bottom Nav for Mobile / Tablet */}
      <div className="md:hidden fixed bottom-3 left-3 right-3 z-40 p-1.5 rounded-2xl cyber-panel border border-white/10 flex items-center justify-around shadow-2xl">
        {mobileNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`p-2 rounded-xl flex flex-col items-center gap-0.5 transition-all ${
                isActive ? 'text-cyan-400 bg-white/[0.08]' : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="text-[9px] font-mono font-semibold">{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Global Command Palette (Ctrl+K / Cmd+K) */}
      <CommandPalette
        isOpen={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
      />

      {/* Global Floating Toast Notifications */}
      <ToastContainer />

      {/* Morning Briefing Modal */}
      <MorningSummaryModal />
    </div>
  );
}
