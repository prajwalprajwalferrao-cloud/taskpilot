import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Calendar as CalendarIcon,
  Clock,
  MapPin,
  Users,
  Video,
  Plus,
  Sparkles,
  ExternalLink
} from 'lucide-react';

export default function CalendarView() {
  const { calendarEvents, sendMessage, setActiveTab } = useApp();
  const [selectedDayOffset, setSelectedDayOffset] = useState(0);

  const today = new Date();
  const days = [0, 1, 2, 3, 4].map((offset) => {
    const d = new Date(today);
    d.setDate(today.getDate() + offset);
    return {
      offset,
      dateStr: d.toISOString().substring(0, 10),
      dayName: d.toLocaleDateString('en-US', { weekday: 'short' }),
      dayNumber: d.getDate(),
      month: d.toLocaleDateString('en-US', { month: 'short' }),
    };
  });

  const activeDateStr = days.find((d) => d.offset === selectedDayOffset)?.dateStr || days[0].dateStr;
  const filteredEvents = calendarEvents.filter((e) => e.start_time.startsWith(activeDateStr));

  const handleBookWithAgent = () => {
    setActiveTab('chat');
    sendMessage(`Find free time on ${activeDateStr} and propose a 45-minute calendar invite`);
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 max-w-5xl mx-auto w-full space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200/70 dark:border-slate-800/70">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <CalendarIcon className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <span>Google Calendar Sync</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time schedule awareness with automated conflict detection & free slot discovery
          </p>
        </div>

        <button
          onClick={handleBookWithAgent}
          className="px-4 py-2 rounded-xl btn-primary-glow text-white text-xs font-semibold flex items-center gap-2 shadow-md shrink-0"
        >
          <Sparkles className="w-4 h-4" />
          <span>Propose Event via Agent</span>
        </button>
      </div>

      {/* Week Day Selector Carousel */}
      <div className="grid grid-cols-5 gap-2 sm:gap-3">
        {days.map((d) => {
          const isSelected = selectedDayOffset === d.offset;
          return (
            <button
              key={d.offset}
              onClick={() => setSelectedDayOffset(d.offset)}
              className={`p-3 rounded-2xl glass-card border text-center transition-all ${
                isSelected
                  ? 'bg-gradient-to-tr from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/25 border-indigo-400'
                  : 'hover:border-indigo-400/50 text-slate-700 dark:text-slate-300'
              }`}
            >
              <p className={`text-[11px] font-medium uppercase tracking-wider ${isSelected ? 'text-indigo-100' : 'text-slate-400'}`}>
                {d.dayName}
              </p>
              <p className="text-lg font-bold mt-0.5">{d.dayNumber}</p>
              <p className={`text-[10px] ${isSelected ? 'text-indigo-100' : 'text-slate-400'}`}>{d.month}</p>
            </button>
          );
        })}
      </div>

      {/* Day Events Timeline */}
      <div className="space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5 text-indigo-500" />
          <span>Scheduled Events for {activeDateStr}</span>
        </h2>

        {filteredEvents.length === 0 ? (
          <div className="p-12 text-center rounded-2xl glass-card border text-slate-500 space-y-2">
            <Clock className="w-8 h-8 mx-auto text-indigo-500 opacity-60" />
            <p className="text-sm font-semibold">No commitments scheduled</p>
            <p className="text-xs text-slate-400">This entire day is completely open for uninterrupted deep work!</p>
          </div>
        ) : (
          filteredEvents.map((evt) => {
            const startTimeStr = evt.start_time.substring(11, 16);
            const endTimeStr = evt.end_time.substring(11, 16);
            const isVideo = evt.location?.toLowerCase().includes('meet') || evt.location?.toLowerCase().includes('zoom');

            return (
              <div
                key={evt.id}
                className="p-4 rounded-2xl glass-card border hover:border-indigo-500/40 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
                      {startTimeStr} - {endTimeStr}
                    </span>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">{evt.title}</h3>
                  </div>

                  {evt.description && (
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {evt.description}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-1">
                    {evt.location && (
                      <span className="flex items-center gap-1">
                        {isVideo ? <Video className="w-3.5 h-3.5 text-indigo-500" /> : <MapPin className="w-3.5 h-3.5 text-rose-500" />}
                        <span className="truncate max-w-xs">{evt.location}</span>
                      </span>
                    )}
                    {evt.attendees && evt.attendees.length > 0 && (
                      <span className="flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-purple-500" />
                        <span>{evt.attendees.length} participants</span>
                      </span>
                    )}
                  </div>
                </div>

                {isVideo && (
                  <button className="px-3.5 py-1.5 rounded-xl border border-indigo-300 dark:border-indigo-700 text-indigo-600 dark:text-indigo-400 text-xs font-semibold hover:bg-indigo-50 dark:hover:bg-indigo-950/40 flex items-center gap-1.5 shrink-0 self-start sm:self-center">
                    <span>Join Call</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
