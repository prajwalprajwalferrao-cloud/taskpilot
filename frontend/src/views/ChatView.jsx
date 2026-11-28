import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import {
  Send,
  Compass,
  Sparkles,
  Calendar,
  Mail,
  Clock,
  CheckSquare,
  User,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Plus,
  Paperclip,
  Image as ImageIcon,
  FileText,
  X,
  FileCheck
} from 'lucide-react';
import StepTimeline from '../components/StepTimeline';
import ApprovalCard from '../components/ApprovalCard';
import { ChatSkeleton } from '../components/LoadingSkeletons';

export default function ChatView() {
  const { messages, sendMessage, isLoadingChat, addToast } = useApp();
  const [inputGoal, setInputGoal] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [speakingMessageId, setSpeakingMessageId] = useState(null);
  const [attachedFiles, setAttachedFiles] = useState([]);
  
  const chatBottomRef = useRef(null);
  const recognitionRef = useRef(null);
  const fileInputRef = useRef(null);

  const scrollToBottom = () => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoadingChat, attachedFiles]);

  // Handle file uploads (images, pdfs, documents)
  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    files.forEach((file) => {
      const isImg = file.type.startsWith('image/');
      const reader = new FileReader();

      reader.onload = (uploadEvent) => {
        const fileObj = {
          id: `file-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
          name: file.name,
          type: isImg ? 'image' : 'file',
          mime_type: file.type,
          size: file.size,
          url: uploadEvent.target.result, // Data URL for previewing images
        };
        setAttachedFiles((prev) => [...prev, fileObj]);
        addToast('info', 'File Attached', `"${file.name}" added to prompt.`);
      };

      reader.readAsDataURL(file);
    });

    // Reset input so same file can be uploaded again if needed
    e.target.value = '';
  };

  const removeAttachment = (fileId) => {
    setAttachedFiles((prev) => prev.filter((f) => f.id !== fileId));
  };

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
        addToast('info', 'Voice Active', 'Listening for your goal... Speak now.');
      };

      recognition.onresult = (event) => {
        let currentTranscript = '';
        for (let i = 0; i < event.results.length; i++) {
          currentTranscript += event.results[i][0].transcript;
        }
        setInputGoal(currentTranscript);
      };

      recognition.onerror = (event) => {
        console.warn('Speech recognition error:', event.error);
        setIsListening(false);
        if (event.error === 'not-allowed') {
          addToast('error', 'Microphone Blocked', 'Please grant microphone access in your browser.');
        } else if (event.error !== 'no-speech') {
          addToast('warning', 'Voice Input', `Recognition alert: ${event.error}`);
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch (e) {}
      }
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, [addToast]);

  const toggleVoiceInput = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      addToast('warning', 'Speech Not Supported', 'Web Speech API is not supported in this browser. You can type your goal directly.');
      return;
    }

    if (isListening) {
      try {
        recognitionRef.current?.stop();
      } catch (err) {
        console.error(err);
      }
      setIsListening(false);
    } else {
      try {
        recognitionRef.current?.start();
      } catch (err) {
        console.error(err);
        try {
          recognitionRef.current?.stop();
          recognitionRef.current?.start();
        } catch (e) {
          setIsListening(false);
        }
      }
    }
  };

  // Text to Speech playback for agent responses
  const toggleSpeak = (msgId, text) => {
    if (!window.speechSynthesis) {
      addToast('info', 'Audio Playback', 'Text-to-speech not supported in this browser.');
      return;
    }

    if (speakingMessageId === msgId) {
      window.speechSynthesis.cancel();
      setSpeakingMessageId(null);
      return;
    }

    window.speechSynthesis.cancel();
    const cleanText = text.replace(/[*_#`]/g, '').trim();
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;

    utterance.onend = () => {
      setSpeakingMessageId(null);
    };
    utterance.onerror = () => {
      setSpeakingMessageId(null);
    };

    setSpeakingMessageId(msgId);
    window.speechSynthesis.speak(utterance);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if ((!inputGoal.trim() && attachedFiles.length === 0) || isLoadingChat) return;

    if (isListening) {
      try {
        recognitionRef.current?.stop();
      } catch (e) {}
      setIsListening(false);
    }

    const goalText = inputGoal.trim() || (attachedFiles.length > 0 ? `Process attached ${attachedFiles.map(f => f.name).join(', ')}` : '');
    sendMessage(goalText, attachedFiles);
    setInputGoal('');
    setAttachedFiles([]);
  };

  const quickActions = [
    { label: 'Plan my week', icon: Calendar, prompt: 'Plan my week' },
    { label: 'Summarize emails', icon: Mail, prompt: 'Summarize my unread emails and highlight urgent action items' },
    { label: 'Find free time', icon: Clock, prompt: 'Find free time today for a 45-minute focus session' },
    { label: 'Draft email', icon: Mail, prompt: 'Draft email to Sarah regarding Q4 project timeline approval' },
    { label: 'Add to-do', icon: CheckSquare, prompt: 'Add to-do: Review TaskPilot production deployment architecture' },
  ];

  return (
    <div className="flex-1 flex flex-col h-[calc(100vh-4rem)] max-w-5xl mx-auto w-full px-4 sm:px-6">
      {/* Hidden File Input for images and documents */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileUpload}
        multiple
        accept="image/*,.pdf,.txt,.csv,.docx,.xlsx,.md,.json"
        className="hidden"
      />

      {/* Message stream area */}
      <div className="flex-1 overflow-y-auto py-6 space-y-6 pr-2">
        {messages.map((msg) => {
          const isUser = msg.sender === 'user';
          const isSpeaking = speakingMessageId === msg.id;

          return (
            <div
              key={msg.id}
              className={`flex items-start gap-3.5 transition-all ${
                isUser ? 'flex-row-reverse' : 'flex-row'
              }`}
            >
              {/* Avatar */}
              <div
                className={`w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 shadow-sm ${
                  isUser
                    ? 'bg-gradient-to-tr from-indigo-600 to-purple-600 text-white'
                    : 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800'
                }`}
              >
                {isUser ? <User className="w-4 h-4" /> : <Compass className="w-4 h-4 animate-pulse" />}
              </div>

              {/* Message Bubble Container */}
              <div className={`max-w-2xl w-full ${isUser ? 'text-right' : 'text-left'}`}>
                <div className={`flex items-center gap-2 mb-1 text-[11px] text-slate-400 ${isUser ? 'justify-end' : 'justify-start'}`}>
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {isUser ? 'You' : 'TaskPilot Agent'}
                  </span>
                  <span>•</span>
                  <span>
                    {msg.timestamp
                      ? new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                      : ''}
                  </span>
                  {!isUser && (
                    <button
                      onClick={() => toggleSpeak(msg.id, msg.content)}
                      className="p-1 rounded-md text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-200/50 dark:hover:bg-slate-800/50 transition-colors"
                      title={isSpeaking ? 'Stop speaking' : 'Read message aloud'}
                    >
                      {isSpeaking ? (
                        <VolumeX className="w-3.5 h-3.5 text-rose-500 animate-pulse" />
                      ) : (
                        <Volume2 className="w-3.5 h-3.5" />
                      )}
                    </button>
                  )}
                </div>

                {/* Attached Files/Images Preview in Message Bubble */}
                {msg.attachments && msg.attachments.length > 0 && (
                  <div className={`flex flex-wrap gap-2 mb-2 ${isUser ? 'justify-end' : 'justify-start'}`}>
                    {msg.attachments.map((att) => (
                      <div
                        key={att.id}
                        className="p-2 rounded-xl glass-card border border-indigo-200/60 dark:border-indigo-800/60 shadow-sm max-w-xs text-left"
                      >
                        {att.type === 'image' && att.url ? (
                          <div className="space-y-1">
                            <img
                              src={att.url}
                              alt={att.name}
                              className="w-44 h-28 object-cover rounded-lg border border-slate-200 dark:border-slate-800"
                            />
                            <p className="text-[10px] text-slate-500 font-mono truncate max-w-[176px]">{att.name}</p>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 text-xs">
                            <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                              <FileText className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-slate-800 dark:text-slate-200 text-[11px] truncate">{att.name}</p>
                              {att.size && (
                                <p className="text-[9px] text-slate-400 font-mono">{(att.size / 1024).toFixed(1)} KB</p>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* Message Body */}
                <div
                  className={`p-4 rounded-2xl text-xs leading-relaxed whitespace-pre-line shadow-sm ${
                    isUser
                      ? 'bg-gradient-to-tr from-indigo-600 to-purple-600 text-white rounded-tr-none ml-auto'
                      : 'glass-card border rounded-tl-none text-slate-800 dark:text-slate-200'
                  }`}
                >
                  {msg.content}
                </div>

                {/* Live Steps Breakdown */}
                {!isUser && msg.steps && msg.steps.length > 0 && (
                  <StepTimeline steps={msg.steps} />
                )}

                {/* Approval Card */}
                {!isUser && msg.approval && (
                  <ApprovalCard approval={msg.approval} />
                )}
              </div>
            </div>
          );
        })}

        {/* Loading skeleton / typing indicator */}
        {isLoadingChat && (
          <div className="space-y-3">
            <ChatSkeleton />
            <div className="flex items-center gap-2 text-xs text-indigo-500 font-medium pl-12 animate-pulse">
              <Sparkles className="w-4 h-4 animate-spin" />
              <span>Agent is decomposing goal, evaluating calendar and selecting tools...</span>
            </div>
          </div>
        )}

        <div ref={chatBottomRef} />
      </div>

      {/* Input container with quick action pills, file staging, and voice input */}
      <div className="py-4 border-t border-slate-200/70 dark:border-slate-800/70 bg-slate-50/80 dark:bg-slate-950/80 backdrop-blur-md sticky bottom-0">
        {/* Quick Action Pill Buttons */}
        <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-1 no-scrollbar">
          {quickActions.map((action, i) => {
            const Icon = action.icon;
            return (
              <button
                key={i}
                type="button"
                onClick={() => sendMessage(action.prompt)}
                disabled={isLoadingChat}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium glass-card border hover:border-indigo-500/50 hover:text-indigo-600 dark:hover:text-indigo-400 active:scale-95 transition-all shrink-0 cursor-pointer text-slate-700 dark:text-slate-300"
              >
                <Icon className="w-3.5 h-3.5 text-indigo-500" />
                <span>{action.label}</span>
              </button>
            );
          })}
        </div>

        {/* Live Staged Files Tray */}
        {attachedFiles.length > 0 && (
          <div className="mb-2 p-2.5 rounded-2xl glass-card border flex flex-wrap items-center gap-2 animate-in fade-in">
            <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 flex items-center gap-1 px-1">
              <Paperclip className="w-3.5 h-3.5" /> Attachments ({attachedFiles.length}):
            </span>
            {attachedFiles.map((f) => (
              <div
                key={f.id}
                className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs"
              >
                {f.type === 'image' ? (
                  <ImageIcon className="w-3.5 h-3.5 text-purple-500 shrink-0" />
                ) : (
                  <FileText className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                )}
                <span className="font-medium text-slate-800 dark:text-slate-200 truncate max-w-[130px]">
                  {f.name}
                </span>
                <button
                  type="button"
                  onClick={() => removeAttachment(f.id)}
                  className="p-0.5 text-slate-400 hover:text-rose-500 transition-colors"
                  title="Remove file"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Live Voice Recording Status Banner */}
        {isListening && (
          <div className="mb-2 p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-between text-xs text-rose-600 dark:text-rose-400 animate-in fade-in">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500"></span>
              </span>
              <span className="font-semibold">Listening...</span>
              <span className="text-slate-600 dark:text-slate-300 italic truncate max-w-md">
                {inputGoal || 'Speak your task or goal now...'}
              </span>
            </div>
            <button
              type="button"
              onClick={toggleVoiceInput}
              className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-lg bg-rose-500 text-white hover:bg-rose-600 transition-colors"
            >
              Done Speaking
            </button>
          </div>
        )}

        {/* Chat Input Bar with Plus Attachment Button, Mic, and Send */}
        <form onSubmit={handleSubmit} className="relative flex items-center gap-2">
          {/* Plus (+) Button for Uploading Files & Images */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-11 h-11 rounded-2xl glass-card border border-indigo-200/80 dark:border-indigo-800/80 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 hover:scale-105 active:scale-95 transition-all flex items-center justify-center shrink-0 shadow-sm"
            title="Upload files, images, or documents (+)"
          >
            <Plus className="w-5 h-5" />
          </button>

          {/* Text Input */}
          <div className="relative flex-1 flex items-center">
            <input
              type="text"
              value={inputGoal}
              onChange={(e) => setInputGoal(e.target.value)}
              disabled={isLoadingChat}
              placeholder={
                isListening
                  ? 'Listening to your voice... (click mic or Done to stop)'
                  : attachedFiles.length > 0
                  ? `Prompt with ${attachedFiles.length} file(s) attached... (e.g. 'Analyze this roadmap')`
                  : "Give TaskPilot a goal... (e.g. 'Plan my week', 'Draft email to Sarah')"
              }
              className={`w-full pl-5 pr-28 py-3.5 text-xs rounded-2xl glass-input text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 shadow-inner transition-all ${
                isListening ? 'border-rose-400 dark:border-rose-500/50 ring-2 ring-rose-500/20' : ''
              }`}
            />

            <div className="absolute right-2 flex items-center gap-1.5">
              {/* Voice Input Microphone Button */}
              <button
                type="button"
                onClick={toggleVoiceInput}
                className={`p-2 rounded-xl transition-all flex items-center justify-center ${
                  isListening
                    ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/30 scale-105 animate-pulse'
                    : 'text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-200/50 dark:hover:bg-slate-800/50'
                }`}
                title={isListening ? 'Stop voice recording' : 'Voice to text (Speak your goal)'}
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>

              {/* Run / Send Button */}
              <button
                type="submit"
                disabled={(!inputGoal.trim() && attachedFiles.length === 0) || isLoadingChat}
                className="px-4 py-2 rounded-xl btn-primary-glow text-white text-xs font-semibold flex items-center gap-1.5 disabled:opacity-40 disabled:pointer-events-none transition-all"
              >
                <span>Run</span>
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </form>

        <p className="text-[10px] text-center text-slate-400 mt-2">
          Click <b>(+)</b> to attach files & images • Voice or Text • Task alerts sync to Google Calendar & Gmail.
        </p>
      </div>
    </div>
  );
}
