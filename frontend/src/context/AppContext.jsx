import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import * as api from '../services/api';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  // Theme state: dark / light
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('taskpilot_theme') || 'dark';
  });

  // Active view tab
  const [activeTab, setActiveTab] = useState('overview');
  
  // Search query (for top bar)
  const [searchQuery, setSearchQuery] = useState('');

  // Core Data States
  const [messages, setMessages] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [todos, setTodos] = useState([]);
  const [calendarEvents, setCalendarEvents] = useState([]);
  const [emails, setEmails] = useState([]);
  const [authStatus, setAuthStatus] = useState({ demo_mode: true, google_connected: false });
  
  // Loading & Async states
  const [isLoadingChat, setIsLoadingChat] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);
  const [activeRunningTask, setActiveRunningTask] = useState(null);

  // Morning summary modal state
  const [morningSummaryOpen, setMorningSummaryOpen] = useState(false);
  const [morningSummaryData, setMorningSummaryData] = useState(null);
  const [isLoadingSummary, setIsLoadingSummary] = useState(false);

  // Toast Notifications
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((type, title, message) => {
    const id = Date.now() + Math.random().toString(36).substring(2, 7);
    setToasts((prev) => [...prev, { id, type, title, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Sync theme with DOM
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('taskpilot_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Initial Data Load
  const loadInitialData = useCallback(async () => {
    try {
      setIsInitializing(true);
      const [msgs, taskList, todoList, events, auth] = await Promise.all([
        api.fetchMessages().catch(() => []),
        api.fetchTasks().catch(() => []),
        api.fetchTodos().catch(() => []),
        api.fetchCalendarEvents().catch(() => []),
        api.fetchAuthStatus().catch(() => ({ demo_mode: true })),
      ]);
      setMessages(msgs);
      setTasks(taskList);
      setTodos(todoList);
      setCalendarEvents(events);
      setAuthStatus(auth);
    } catch (err) {
      addToast('error', 'Sync Warning', 'Failed to load some background state.');
    } finally {
      setIsInitializing(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  // Send Chat message action
  const sendMessage = async (text, attachments = []) => {
    if ((!text.trim() && attachments.length === 0) || isLoadingChat) return;
    
    // Optimistically add user message
    const tempUserMsg = {
      id: `temp-${Date.now()}`,
      sender: 'user',
      content: text,
      timestamp: new Date().toISOString(),
      steps: [],
      attachments: attachments,
    };
    setMessages((prev) => [...prev, tempUserMsg]);
    setIsLoadingChat(true);

    try {
      const res = await api.sendChatMessage(text, null, attachments);
      if (res.message) {
        setMessages((prev) => [...prev.filter((m) => m.id !== tempUserMsg.id), tempUserMsg, res.message]);
      }
      if (res.task) {
        setTasks((prev) => [res.task, ...prev.filter((t) => t.id !== res.task.id)]);
        setActiveRunningTask(res.task);
      }
      // Refresh background collections in case tools changed todos/calendar
      const [todoList, events] = await Promise.all([
        api.fetchTodos().catch(() => todos),
        api.fetchCalendarEvents().catch(() => calendarEvents),
      ]);
      setTodos(todoList);
      setCalendarEvents(events);
      addToast('success', 'Goal Processed', 'TaskPilot formulated plan and executed tools.');
    } catch (err) {
      addToast('error', 'Execution Error', err.message || 'Failed to process message.');
    } finally {
      setIsLoadingChat(false);
    }
  };

  // Resolve approval
  const handleResolveApproval = async (approvalId, action, editedDetails = null) => {
    try {
      const updated = await api.resolveApproval(approvalId, action, editedDetails);
      // Update in messages
      setMessages((prev) =>
        prev.map((msg) => {
          if (msg.approval && msg.approval.id === approvalId) {
            return { ...msg, approval: updated };
          }
          return msg;
        })
      );
      // Refresh tasks, calendar and todos
      const [taskList, events, emailList] = await Promise.all([
        api.fetchTasks().catch(() => tasks),
        api.fetchCalendarEvents().catch(() => calendarEvents),
        api.fetchEmails().catch(() => emails),
      ]);
      setTasks(taskList);
      setCalendarEvents(events);
      setEmails(emailList);

      const actionLabel = action === 'approve' ? 'Approved & Executed' : action === 'edit' ? 'Edited & Confirmed' : 'Rejected';
      addToast(action === 'reject' ? 'warning' : 'success', 'Action Updated', `Task safety approval: ${actionLabel}`);
    } catch (err) {
      addToast('error', 'Approval Error', err.message || 'Could not update approval');
    }
  };

  // Trigger Morning Summary
  const openMorningSummary = async () => {
    setMorningSummaryOpen(true);
    setIsLoadingSummary(true);
    try {
      const data = await api.fetchMorningSummary();
      setMorningSummaryData(data);
    } catch (err) {
      addToast('error', 'Morning Briefing', 'Failed to compile daily briefing.');
    } finally {
      setIsLoadingSummary(false);
    }
  };

  // Reset Demo State
  const resetDemo = async () => {
    try {
      await api.resetDemoState();
      await loadInitialData();
      addToast('success', 'Reset Complete', 'Demo state re-initialized with fresh schedule & inbox.');
    } catch (err) {
      addToast('error', 'Reset Failed', err.message);
    }
  };

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        activeTab,
        setActiveTab,
        searchQuery,
        setSearchQuery,
        messages,
        tasks,
        todos,
        setTodos,
        calendarEvents,
        setCalendarEvents,
        emails,
        authStatus,
        isLoadingChat,
        isInitializing,
        activeRunningTask,
        morningSummaryOpen,
        setMorningSummaryOpen,
        morningSummaryData,
        isLoadingSummary,
        openMorningSummary,
        sendMessage,
        handleResolveApproval,
        resetDemo,
        toasts,
        addToast,
        removeToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
