import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  CheckSquare,
  Square,
  Plus,
  Trash2,
  Calendar,
  Tag,
  AlertCircle,
  Clock,
  Sparkles,
  CheckCircle2
} from 'lucide-react';
import * as api from '../services/api';

export default function TasksView() {
  const { todos, setTodos, addToast } = useApp();
  const [newTitle, setNewTitle] = useState('');
  const [newPriority, setNewPriority] = useState('medium');
  const [newCategory, setNewCategory] = useState('Work');
  const [filter, setFilter] = useState('all'); // all, active, completed

  const handleCreateTodo = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    try {
      const created = await api.createTodoItem({
        title: newTitle.trim(),
        priority: newPriority,
        category: newCategory,
        due_date: new Date().toISOString().substring(0, 10),
      });
      setTodos((prev) => [created, ...prev]);
      setNewTitle('');
      addToast('success', 'Task Added', `"${created.title}" added to your task list.`);
    } catch (err) {
      addToast('error', 'Error', 'Failed to add task.');
    }
  };

  const handleToggle = async (todoId) => {
    try {
      const updated = await api.toggleTodoItem(todoId);
      setTodos((prev) => prev.map((t) => (t.id === todoId ? updated : t)));
    } catch (err) {
      addToast('error', 'Error', 'Failed to toggle task status.');
    }
  };

  const handleDelete = async (todoId) => {
    try {
      await api.deleteTodoItem(todoId);
      setTodos((prev) => prev.map((t) => t).filter((t) => t.id !== todoId));
      addToast('info', 'Task Removed', 'Task deleted.');
    } catch (err) {
      addToast('error', 'Error', 'Failed to delete task.');
    }
  };

  const filteredTodos = todos.filter((t) => {
    if (filter === 'active') return !t.completed;
    if (filter === 'completed') return t.completed;
    return true;
  });

  const priorityStyles = {
    urgent: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30',
    high: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30',
    medium: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/30',
    low: 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/30',
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 max-w-5xl mx-auto w-full space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200/70 dark:border-slate-800/70">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <CheckSquare className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <span>Tasks & Deliverables</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Synchronized with TaskPilot autonomous tool executions & calendar plans
          </p>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-1.5 p-1 rounded-2xl glass-panel border">
          {['all', 'active', 'completed'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1 rounded-xl text-xs font-semibold capitalize transition-all ${
                filter === f
                  ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {f} ({todos.filter((t) => (f === 'all' ? true : f === 'active' ? !t.completed : t.completed)).length})
            </button>
          ))}
        </div>
      </div>

      {/* Add Task Quick Form */}
      <form onSubmit={handleCreateTodo} className="p-4 rounded-2xl glass-card border space-y-3 shadow-sm">
        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Add a new task or deliverable..."
            className="flex-1 px-4 py-2.5 text-xs rounded-xl glass-input text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
          />
          <div className="flex items-center gap-2">
            <select
              value={newPriority}
              onChange={(e) => setNewPriority(e.target.value)}
              className="px-3 py-2.5 text-xs rounded-xl glass-input text-slate-700 dark:text-slate-300 focus:outline-none"
            >
              <option value="low">Low Priority</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
            <input
              type="text"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              placeholder="Category"
              className="w-28 px-3 py-2.5 text-xs rounded-xl glass-input text-slate-700 dark:text-slate-300"
            />
            <button
              type="submit"
              disabled={!newTitle.trim()}
              className="px-4 py-2.5 rounded-xl btn-primary-glow text-white text-xs font-semibold flex items-center gap-1.5 shrink-0 disabled:opacity-40"
            >
              <Plus className="w-4 h-4" /> Add
            </button>
          </div>
        </div>
      </form>

      {/* Todo List */}
      <div className="space-y-2.5">
        {filteredTodos.length === 0 ? (
          <div className="p-12 text-center rounded-2xl glass-card border text-slate-500 space-y-2">
            <CheckCircle2 className="w-8 h-8 mx-auto text-emerald-500 opacity-60" />
            <p className="text-sm font-semibold">No tasks found</p>
            <p className="text-xs text-slate-400">All cleared or no items match this filter.</p>
          </div>
        ) : (
          filteredTodos.map((todo) => {
            const isCompleted = todo.completed;
            const priorityClass = priorityStyles[todo.priority] || priorityStyles.medium;

            return (
              <div
                key={todo.id}
                className={`flex items-center justify-between p-3.5 rounded-2xl glass-card border transition-all duration-200 group ${
                  isCompleted ? 'opacity-60 bg-slate-100/50 dark:bg-slate-900/30' : 'hover:border-indigo-500/40'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0 flex-1">
                  <button
                    onClick={() => handleToggle(todo.id)}
                    className="text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors shrink-0"
                  >
                    {isCompleted ? (
                      <CheckSquare className="w-5 h-5 text-emerald-500" />
                    ) : (
                      <Square className="w-5 h-5" />
                    )}
                  </button>
                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-xs font-semibold truncate ${
                        isCompleted
                          ? 'line-through text-slate-400 dark:text-slate-500'
                          : 'text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      {todo.title}
                    </p>
                    <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-400">
                      {todo.due_date && (
                        <span className="flex items-center gap-1 font-mono">
                          <Calendar className="w-3 h-3 text-slate-400" />
                          {todo.due_date}
                        </span>
                      )}
                      {todo.category && (
                        <span className="flex items-center gap-1">
                          <Tag className="w-3 h-3 text-slate-400" />
                          {todo.category}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0 pl-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${priorityClass}`}
                  >
                    {todo.priority}
                  </span>
                  <button
                    onClick={() => handleDelete(todo.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 opacity-0 group-hover:opacity-100 transition-all"
                    title="Delete Task"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
