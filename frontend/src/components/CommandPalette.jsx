import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Sparkles,
  Calendar,
  Mail,
  Clock,
  CheckSquare,
  ShieldAlert,
  Settings,
  History,
  Sun,
  Moon,
  RefreshCw,
  X,
  ArrowRight,
  Command
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function CommandPalette({ isOpen, onClose }) {
  const { setActiveTab, sendMessage, toggleTheme, theme, resetDemo, openMorningSummary } = useApp();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);

  const commands = [
    {
      id: 'plan-week',
      title: 'Plan my week',
      category: 'Autonomous Actions',
      icon: Calendar,
      action: () => {
        setActiveTab('chat');
        sendMessage('Plan my week');
        onClose();
      },
    },
    {
      id: 'morning-brief',
      title: 'Trigger Morning Briefing',
      category: 'Autonomous Actions',
      icon: Sun,
      action: () => {
        openMorningSummary();
        onClose();
      },
    },
    {
      id: 'summarize-emails',
      title: 'Summarize unread inbox & alerts',
      category: 'Autonomous Actions',
      icon: Mail,
      action: () => {
        setActiveTab('chat');
        sendMessage('Summarize my unread emails and highlight urgent action items');
        onClose();
      },
    },
    {
      id: 'find-free-time',
      title: 'Find open calendar slots today',
      category: 'Autonomous Actions',
      icon: Clock,
      action: () => {
        setActiveTab('chat');
        sendMessage('Find free time today for a 45-minute focus session');
        onClose();
      },
    },
    {
      id: 'nav-overview',
      title: 'Go to Overview & Analytics',
      category: 'Navigation',
      icon: Sparkles,
      action: () => {
        setActiveTab('overview');
        onClose();
      },
    },
    {
      id: 'nav-chat',
      title: 'Go to Agent Chat',
      category: 'Navigation',
      icon: Sparkles,
      action: () => {
        setActiveTab('chat');
        onClose();
      },
    },
    {
      id: 'nav-approvals',
      title: 'Open Safety Approval Center',
      category: 'Navigation',
      icon: ShieldAlert,
      action: () => {
        setActiveTab('approvals');
        onClose();
      },
    },
    {
      id: 'nav-tasks',
      title: 'Go to Tasks & Deliverables',
      category: 'Navigation',
      icon: CheckSquare,
      action: () => {
        setActiveTab('tasks');
        onClose();
      },
    },
    {
      id: 'nav-calendar',
      title: 'Go to Google Calendar View',
      category: 'Navigation',
      icon: Calendar,
      action: () => {
        setActiveTab('calendar');
        onClose();
      },
    },
    {
      id: 'nav-history',
      title: 'View Task Audit History',
      category: 'Navigation',
      icon: History,
      action: () => {
        setActiveTab('history');
        onClose();
      },
    },
    {
      id: 'toggle-theme',
      title: `Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`,
      category: 'Preferences',
      icon: theme === 'dark' ? Sun : Moon,
      action: () => {
        toggleTheme();
        onClose();
      },
    },
    {
      id: 'reset-demo',
      title: 'Reset Demo Seed Data',
      category: 'System',
      icon: RefreshCw,
      action: () => {
        resetDemo();
        onClose();
      },
    },
  ];

  const filteredCommands = commands.filter((c) =>
    c.title.toLowerCase().includes(query.toLowerCase()) ||
    c.category.toLowerCase().includes(query.toLowerCase())
  );

  // Keyboard navigation inside palette
  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % (filteredCommands.length || 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + filteredCommands.length) % (filteredCommands.length || 1));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filteredCommands[selectedIndex]) {
          filteredCommands[selectedIndex].action();
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, selectedIndex, filteredCommands, onClose]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-start justify-center pt-24 px-4 bg-black/70 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: -20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: -20 }}
          transition={{ duration: 0.18, ease: 'easeOut' }}
          className="w-full max-w-xl rounded-3xl cyber-panel border border-white/20 shadow-2xl overflow-hidden"
        >
          {/* Search Header */}
          <div className="p-4 border-b border-white/[0.08] flex items-center gap-3">
            <Search className="w-5 h-5 text-cyan-400 shrink-0" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Type a command, goal, or search..."
              className="w-full bg-transparent text-sm text-white placeholder:text-slate-500 focus:outline-none"
            />
            <kbd className="px-2 py-0.5 rounded-lg bg-white/[0.08] text-[10px] font-mono text-slate-400 border border-white/10 shrink-0">
              ESC
            </kbd>
          </div>

          {/* Results List */}
          <div className="p-2 max-h-80 overflow-y-auto space-y-1">
            {filteredCommands.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">
                No matching commands found.
              </div>
            ) : (
              filteredCommands.map((item, idx) => {
                const Icon = item.icon;
                const isSelected = selectedIndex === idx;

                return (
                  <button
                    key={item.id}
                    onClick={item.action}
                    onMouseEnter={() => setSelectedIndex(idx)}
                    className={`w-full flex items-center justify-between p-3 rounded-2xl text-left text-xs transition-all ${
                      isSelected
                        ? 'bg-gradient-to-r from-cyan-500/20 via-indigo-500/20 to-purple-500/20 text-white border border-cyan-500/40 shadow-sm'
                        : 'text-slate-300 hover:text-white hover:bg-white/[0.04]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`p-2 rounded-xl ${
                          isSelected ? 'bg-cyan-500/20 text-cyan-300' : 'bg-white/[0.05] text-slate-400'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="font-semibold">{item.title}</p>
                        <p className="text-[10px] text-slate-500">{item.category}</p>
                      </div>
                    </div>
                    <ArrowRight className={`w-3.5 h-3.5 ${isSelected ? 'text-cyan-400' : 'text-slate-600'}`} />
                  </button>
                );
              })
            )}
          </div>

          {/* Footer Shortcuts */}
          <div className="px-4 py-2.5 bg-black/40 border-t border-white/[0.06] flex items-center justify-between text-[11px] text-slate-500 font-mono">
            <span>Navigation: ↑ ↓ Enter</span>
            <span className="flex items-center gap-1">
              <Command className="w-3 h-3" /> + K to open anytime
            </span>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
