import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  MessageSquare,
  LayoutDashboard,
  Mic,
  MicOff,
  Send,
  User,
  Bot,
  BarChart3,
  Info,
  GraduationCap,
  Clock,
  Users,
  TrendingUp,
  LogOut,
  Plus,
  Trash2,
  Lock,
  ArrowRight,
  BookOpen,
  Calendar,
  DollarSign,
  Sparkles,
  ChevronRight,
  ThumbsUp,
  ThumbsDown,
  RotateCcw,
  Activity,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import Markdown from 'react-markdown';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ── Types ────────────────────────────────────────────────────
interface UserData {
  id: string;
  username: string;
  role: 'user' | 'admin';
}

interface Message {
  id: string;
  text: string;
  displayText?: string; // for typewriter effect
  sender: 'user' | 'bot';
  timestamp: Date;
  sentiment?: string;
  suggestions?: string[];
  isTyping?: boolean;
}

interface AnalyticsData {
  totalQueries: number;
  totalUsers: number;
  sentimentStats: { sentiment: string; count: number }[];
  topCategories: { name: string; count: number }[];
  recentLogs: any[];
}

// ── Typewriter Hook ───────────────────────────────────────────
function useTypewriter(text: string, speed = 12) {
  const [displayed, setDisplayed] = useState('');
  const [done, setDone] = useState(false);

  useEffect(() => {
    setDisplayed('');
    setDone(false);
    if (!text) return;
    let i = 0;
    const timer = setInterval(() => {
      if (i < text.length) {
        setDisplayed(text.slice(0, i + 1));
        i++;
      } else {
        setDone(true);
        clearInterval(timer);
      }
    }, speed);
    return () => clearInterval(timer);
  }, [text, speed]);

  return { displayed, done };
}

// ── Bot Message Component (with typewriter) ───────────────────
function BotMessage({ msg, onSuggestionClick }: { msg: Message; onSuggestionClick: (text: string) => void }) {
  const { displayed, done } = useTypewriter(msg.isTyping ? '' : msg.text, 10);
  const textToShow = msg.isTyping ? '' : displayed;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex gap-3 mr-auto max-w-[85%] flex-col"
    >
      <div className="flex gap-3 items-start">
        {/* Avatar */}
        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shrink-0 shadow-sm">
          <Sparkles size={14} className="text-white" />
        </div>

        {/* Bubble */}
        <div className="bg-white rounded-2xl rounded-tl-none shadow-sm border border-black/5 p-4 text-sm leading-relaxed flex-1">
          {msg.isTyping ? (
            <div className="flex gap-1 items-center py-1">
              <span className="w-2 h-2 bg-violet-400 rounded-full animate-bounce" />
              <span className="w-2 h-2 bg-violet-400 rounded-full animate-bounce [animation-delay:0.15s]" />
              <span className="w-2 h-2 bg-violet-400 rounded-full animate-bounce [animation-delay:0.3s]" />
            </div>
          ) : (
            <>
              <div className="prose prose-sm max-w-none prose-p:leading-relaxed prose-headings:font-bold text-[#141414]">
                <Markdown>{textToShow}</Markdown>
              </div>
              {/* Cursor blink while typing */}
              {!done && (
                <span className="inline-block w-0.5 h-4 bg-violet-500 ml-0.5 animate-pulse align-middle" />
              )}
            </>
          )}

          {/* Timestamp + sentiment */}
          <div className="mt-2 text-[10px] font-bold text-black/30 flex items-center gap-2">
            <Clock size={10} />
            <span>{msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
            {msg.sentiment && (
              <>
                <span className="w-1 h-1 bg-black/20 rounded-full" />
                <span className={cn(
                  "uppercase tracking-widest px-1.5 py-0.5 rounded-md text-[9px]",
                  msg.sentiment === 'positive' ? "bg-emerald-100 text-emerald-600" :
                    msg.sentiment === 'negative' ? "bg-rose-100 text-rose-600" :
                      "bg-indigo-100 text-indigo-600"
                )}>{msg.sentiment}</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Follow-up suggestions — only show when typing is done */}
      {done && msg.suggestions && msg.suggestions.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="ml-11 flex flex-wrap gap-2"
        >
          {msg.suggestions.map((sug, i) => (
            <button
              key={i}
              onClick={() => onSuggestionClick(sug)}
              className="px-3 py-1.5 text-xs font-semibold bg-violet-50 hover:bg-violet-100 text-violet-700 border border-violet-200 rounded-full transition-all hover:shadow-sm flex items-center gap-1"
            >
              <ChevronRight size={10} />
              {sug}
            </button>
          ))}
        </motion.div>
      )}
    </motion.div>
  );
}

// ── Quick Start Cards ─────────────────────────────────────────
const QUICK_TOPICS = [
  { icon: GraduationCap, label: 'Admissions', color: 'from-violet-500 to-purple-600', query: 'What are the admission requirements and process?' },
  { icon: DollarSign, label: 'Fee Structure', color: 'from-emerald-500 to-teal-600', query: 'Tell me about the fee structure for all courses' },
  { icon: Users, label: 'Hostel Info', color: 'from-amber-500 to-orange-600', query: 'What hostel facilities are available on campus?' },
  { icon: TrendingUp, label: 'Placements', color: 'from-rose-500 to-pink-600', query: 'What is the placement record of the college?' },
];

// ── Main App ──────────────────────────────────────────────────
export default function App() {
  const [user, setUser] = useState<UserData | null>(() => {
    try {
      const saved = localStorage.getItem('talk2campus_user');
      return saved ? JSON.parse(saved) : null;
    } catch { return null; }
  });
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [view, setView] = useState<'chat' | 'admin'>('chat');
  const [adminTab, setAdminTab] = useState<'analytics' | 'faqs' | 'admissions' | 'knowledge'>('analytics');

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [faqs, setFaqs] = useState<any[]>([]);
  const [admissions, setAdmissions] = useState<any[]>([]);
  const [knowledge, setKnowledge] = useState<any[]>([]);

  const [newFaq, setNewFaq] = useState({ question: '', answer: '', category: 'General' });
  const [newAdmission, setNewAdmission] = useState({ course_name: '', description: '', deadline: '', available_seats: 0, fees: '' });
  const [newKb, setNewKb] = useState({ title: '', content: '' });

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const showQuickStart = messages.length === 0;

  useEffect(() => {
    if (user) {
      fetchFaqs();
      fetchAdmissions();
      fetchKnowledge();
      if (user.role === 'admin') fetchAnalytics();
    }
  }, [user]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // ── Auth ──────────────────────────────────────────────────
  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    const endpoint = authMode === 'login' ? '/api/auth/login' : '/api/auth/register';
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (res.ok) {
        if (authMode === 'login') {
          setUser(data.user);
          localStorage.setItem('talk2campus_user', JSON.stringify(data.user));
          // Welcome message
          setMessages([{
            id: '1',
            text: `Hey ${data.user.username}! 👋 I'm ARIA, your smart campus assistant. I can help you with:\n\n- 🎓 **Admission** details and deadlines\n- 💰 **Fee structure** for any course  \n- 🏠 **Hostel & campus** facilities\n- 📚 **Course** information and curriculum\n\nWhat would you like to know today?`,
            sender: 'bot',
            timestamp: new Date(),
            sentiment: 'positive',
            suggestions: ['What courses are offered?', 'What are the admission fees?', 'Tell me about the campus'],
          }]);
        } else {
          setAuthMode('login');
          setAuthError('✅ Account created! Please login.');
        }
      } else {
        setAuthError(data.error || 'Authentication failed');
      }
    } catch {
      setAuthError('Server connection error. Is the backend running?');
    } finally {
      setAuthLoading(false);
    }
  };

  // ── Logout ────────────────────────────────────────────────
  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('talk2campus_user');
    setMessages([]);
  };

  // ── Data Fetching ─────────────────────────────────────────
  const fetchFaqs = async () => { const r = await fetch('/api/faqs'); setFaqs(await r.json()); };
  const fetchAdmissions = async () => { const r = await fetch('/api/admissions'); setAdmissions(await r.json()); };
  const fetchKnowledge = async () => { const r = await fetch('/api/knowledge'); setKnowledge(await r.json()); };
  const fetchAnalytics = async () => { const r = await fetch('/api/analytics'); setAnalytics(await r.json()); };

  // ── Admin data handlers ───────────────────────────────────
  const handleAddFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/faqs', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(newFaq) });
    setNewFaq({ question: '', answer: '', category: 'General' });
    fetchFaqs();
  };
  const handleDeleteFaq = async (id: any) => { await fetch(`/api/faqs/${id}`, { method: 'DELETE' }); fetchFaqs(); };

  const handleAddAdmission = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/admissions', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(newAdmission) });
    setNewAdmission({ course_name: '', description: '', deadline: '', available_seats: 0, fees: '' });
    fetchAdmissions();
  };
  const handleDeleteAdmission = async (id: any) => { await fetch(`/api/admissions/${id}`, { method: 'DELETE' }); fetchAdmissions(); };

  const handleAddKb = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/knowledge', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(newKb) });
    setNewKb({ title: '', content: '' });
    fetchKnowledge();
  };
  const handleDeleteKb = async (id: any) => { await fetch(`/api/knowledge/${id}`, { method: 'DELETE' }); fetchKnowledge(); };

  // ── Chat ──────────────────────────────────────────────────
  const handleSend = useCallback(async (text: string = input) => {
    if (!text.trim() || isLoading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      text,
      sender: 'user',
      timestamp: new Date(),
    };

    // Typing placeholder
    const typingId = (Date.now() + 1).toString();
    const typingMsg: Message = {
      id: typingId,
      text: '',
      sender: 'bot',
      timestamp: new Date(),
      isTyping: true,
    };

    setMessages(prev => [...prev, userMsg, typingMsg]);
    setInput('');
    setIsLoading(true);
    inputRef.current?.focus();

    try {
      // Build history from current messages (excluding the typing indicator)
      const history = messages
        .filter(m => !m.isTyping)
        .slice(-10) // last 10 messages
        .map(m => ({ sender: m.sender, text: m.text }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, history }),
      });

      if (!res.ok) throw new Error('Chat API failed');
      const aiResponse = await res.json();

      // Replace typing indicator with real message
      const botMsg: Message = {
        id: typingId,
        text: aiResponse.text,
        sender: 'bot',
        timestamp: new Date(),
        sentiment: aiResponse.sentiment,
        suggestions: aiResponse.suggestions || [],
        isTyping: false,
      };

      setMessages(prev => prev.map(m => m.id === typingId ? botMsg : m));

      // Log to DB
      await fetch('/api/logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: user?.id,
          user_query: text,
          bot_response: aiResponse.text,
          sentiment: aiResponse.sentiment,
        }),
      });

      if (user?.role === 'admin') fetchAnalytics();
    } catch {
      const errorMsg: Message = {
        id: typingId,
        text: "Sorry, I couldn't connect right now. Please check if the backend is running. 🔌",
        sender: 'bot',
        timestamp: new Date(),
        isTyping: false,
      };
      setMessages(prev => prev.map(m => m.id === typingId ? errorMsg : m));
    } finally {
      setIsLoading(false);
    }
  }, [input, isLoading, messages, user]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // ── Voice ─────────────────────────────────────────────────
  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (!SR) { alert('Speech not supported in this browser.'); return; }
      const r = new SR();
      r.lang = 'hi-IN';  // Hindi first
      r.onresult = (e: any) => handleSend(e.results[0][0].transcript);
      r.onend = () => setIsListening(false);
      r.start();
      recognitionRef.current = r;
      setIsListening(true);
    }
  };

  const clearChat = () => {
    setMessages([{
      id: Date.now().toString(),
      text: "Chat cleared! Main phir se ready hoon. 😊 Kya poochna hai?",
      sender: 'bot',
      timestamp: new Date(),
      sentiment: 'positive',
      suggestions: ['Tell me about admissions', 'What courses are available?', 'Contact information'],
    }]);
  };

  const COLORS = ['#8b5cf6', '#10b981', '#f59e0b', '#ef4444'];

  // ── Login Screen ──────────────────────────────────────────
  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-violet-950 to-indigo-900 flex items-center justify-center p-6">
        {/* Background orbs */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-96 h-96 bg-violet-500/20 rounded-full blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl" />
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-md relative"
        >
          {/* Card */}
          <div className="bg-white/10 backdrop-blur-2xl rounded-3xl border border-white/20 shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="p-8 text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-violet-500 to-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-xl">
                <GraduationCap size={36} className="text-white" />
              </div>
              <h1 className="text-3xl font-bold text-white tracking-tight">TALK2CAMPUS</h1>
              <p className="text-white/50 text-sm mt-2">Powered by Gemini AI 🚀</p>
            </div>

            {/* Tabs */}
            <div className="px-8">
              <div className="flex bg-white/10 p-1 rounded-xl mb-6">
                {(['login', 'register'] as const).map(mode => (
                  <button
                    key={mode}
                    onClick={() => { setAuthMode(mode); setAuthError(''); }}
                    className={cn(
                      "flex-1 py-2.5 rounded-lg text-sm font-bold transition-all capitalize",
                      authMode === mode ? "bg-white text-slate-900 shadow-sm" : "text-white/50 hover:text-white"
                    )}
                  >
                    {mode === 'login' ? '🔑 Login' : '✨ Register'}
                  </button>
                ))}
              </div>

              <form onSubmit={handleAuth} className="space-y-4 pb-8">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest ml-1">Username</label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" size={16} />
                    <input
                      type="text"
                      required
                      value={username}
                      onChange={e => setUsername(e.target.value)}
                      className="w-full bg-white/10 border border-white/10 text-white placeholder:text-white/30 rounded-xl pl-11 pr-4 py-3 text-sm focus:outline-none focus:border-violet-400 transition-all"
                      placeholder="Enter username"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest ml-1">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" size={16} />
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      className="w-full bg-white/10 border border-white/10 text-white placeholder:text-white/30 rounded-xl pl-11 pr-4 py-3 text-sm focus:outline-none focus:border-violet-400 transition-all"
                      placeholder="••••••••"
                    />
                  </div>
                </div>

                {authError && (
                  <p className={cn(
                    "text-xs font-bold text-center py-2 px-3 rounded-lg",
                    authError.startsWith('✅') ? "bg-emerald-500/20 text-emerald-300" : "bg-red-500/20 text-red-300"
                  )}>{authError}</p>
                )}

                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 transition-all active:scale-[0.98] shadow-lg shadow-violet-500/30 disabled:opacity-70"
                >
                  {authLoading ? (
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      {authMode === 'login' ? 'Sign In' : 'Create Account'}
                      <ArrowRight size={18} />
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>

          <p className="text-center text-white/20 text-xs mt-4 font-medium">AI-powered • Secure • Always available</p>
        </motion.div>
      </div>
    );
  }

  // ── Main App ──────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#F8F7FF] text-[#141414] font-sans flex flex-col">
      {/* Background gradient accent */}
      <div className="fixed inset-x-0 top-0 h-72 bg-gradient-to-b from-violet-50/60 to-transparent pointer-events-none" />

      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-black/5 px-6 py-4 flex items-center justify-between sticky top-0 z-50 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-violet-600 to-indigo-700 rounded-xl flex items-center justify-center text-white shadow-md shadow-violet-500/20">
            <GraduationCap size={22} />
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-tight">TALK2CAMPUS</h1>
            <p className="text-[10px] text-black/40 font-semibold uppercase tracking-widest">
              {user.role === 'admin' ? '⚙️ Admin Console' : '✨ AI Assistant'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <nav className="hidden md:flex bg-[#F0EEFF] p-1 rounded-xl">
            <button
              onClick={() => setView('chat')}
              className={cn(
                "px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2",
                view === 'chat' ? "bg-white shadow-sm text-violet-700" : "text-black/40 hover:text-black"
              )}
            >
              <MessageSquare size={15} /> Chat
            </button>
            {user.role === 'admin' && (
              <button
                onClick={() => { setView('admin'); fetchAnalytics(); }}
                className={cn(
                  "px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2",
                  view === 'admin' ? "bg-white shadow-sm text-violet-700" : "text-black/40 hover:text-black"
                )}
              >
                <LayoutDashboard size={15} /> Admin
              </button>
            )}
          </nav>

          <div className="h-7 w-px bg-black/5" />

          <div className="flex items-center gap-2">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-bold">{user.username}</p>
              <p className="text-[10px] font-bold text-violet-500 uppercase tracking-widest">{user.role}</p>
            </div>
            <button
              onClick={handleLogout}
              className="w-9 h-9 rounded-xl bg-red-50 flex items-center justify-center text-red-400 hover:text-red-600 hover:bg-red-100 transition-all"
              title="Logout"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-hidden flex flex-col max-w-5xl mx-auto w-full relative">
        <AnimatePresence mode="wait">

          {/* ── Chat View ────────────────────────────────── */}
          {view === 'chat' && (
            <motion.div
              key="chat"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex-1 flex flex-col overflow-hidden"
            >
              {/* Messages Area */}
              <div className="flex-1 overflow-y-auto p-6 space-y-5">

                {/* Quick Start Cards (shown when no messages) */}
                {showQuickStart && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="py-8 space-y-6"
                  >
                    <div className="text-center space-y-2">
                      <div className="w-16 h-16 bg-gradient-to-br from-violet-500 to-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-xl shadow-violet-500/20">
                        <Sparkles size={28} className="text-white" />
                      </div>
                      <h2 className="text-2xl font-bold">Welcome, {user.username}! 👋</h2>
                      <p className="text-black/50 text-sm">I'm ARIA, your AI campus assistant. Ask me anything!</p>
                    </div>

                    <div className="grid grid-cols-2 gap-3 max-w-lg mx-auto">
                      {QUICK_TOPICS.map((topic) => (
                        <button
                          key={topic.label}
                          onClick={() => handleSend(topic.query)}
                          className="group p-4 bg-white rounded-2xl border border-black/5 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all text-left"
                        >
                          <div className={cn("w-10 h-10 rounded-xl bg-gradient-to-br flex items-center justify-center mb-3", topic.color)}>
                            <topic.icon size={18} className="text-white" />
                          </div>
                          <p className="font-bold text-sm">{topic.label}</p>
                          <p className="text-xs text-black/40 mt-0.5">Tap to explore →</p>
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}

                {/* Messages */}
                {messages.map((msg) =>
                  msg.sender === 'user' ? (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex gap-3 ml-auto max-w-[80%] flex-row-reverse items-start"
                    >
                      <div className="w-8 h-8 rounded-xl bg-[#141414] flex items-center justify-center shrink-0">
                        <User size={14} className="text-white" />
                      </div>
                      <div className="bg-gradient-to-br from-violet-600 to-indigo-700 text-white p-4 rounded-2xl rounded-tr-none shadow-sm text-sm leading-relaxed">
                        {msg.text}
                        <div className="mt-1.5 text-[10px] text-white/40 font-semibold text-right">
                          {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                    </motion.div>
                  ) : (
                    <BotMessage key={msg.id} msg={msg} onSuggestionClick={handleSend} />
                  )
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Input Area */}
              <div className="p-4 bg-white/80 backdrop-blur-sm border-t border-black/5">
                {/* Quick hints */}
                <div className="flex gap-2 overflow-x-auto pb-3 no-scrollbar">
                  {['Admission Dates', 'Fee Structure', 'Hostel Info', 'Placement Stats', 'Contact Details'].map(hint => (
                    <button
                      key={hint}
                      onClick={() => handleSend(hint)}
                      disabled={isLoading}
                      className="whitespace-nowrap px-3 py-1.5 bg-violet-50 hover:bg-violet-100 text-violet-700 border border-violet-100 rounded-full text-xs font-semibold transition-all disabled:opacity-40"
                    >
                      {hint}
                    </button>
                  ))}
                </div>

                {/* Input row */}
                <div className="flex gap-2 items-center">
                  <button
                    onClick={toggleListening}
                    className={cn(
                      "w-11 h-11 rounded-xl flex items-center justify-center transition-all shrink-0",
                      isListening
                        ? "bg-red-500 text-white animate-pulse shadow-lg shadow-red-500/30"
                        : "bg-[#F0EEFF] text-violet-600 hover:bg-violet-100"
                    )}
                    title={isListening ? "Stop listening" : "Voice input (Hindi/English)"}
                  >
                    {isListening ? <MicOff size={18} /> : <Mic size={18} />}
                  </button>

                  <div className="flex-1 relative">
                    <input
                      ref={inputRef}
                      type="text"
                      value={input}
                      onChange={e => setInput(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder="Kuch bhi poocho — admissions, fees, courses... 🎓"
                      disabled={isLoading}
                      className="w-full bg-[#F0EEFF] border border-violet-100 rounded-xl px-4 py-3 pr-12 text-sm focus:outline-none focus:border-violet-400 transition-all placeholder:text-black/30 disabled:opacity-60"
                    />
                    <button
                      onClick={() => handleSend()}
                      disabled={!input.trim() || isLoading}
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-gradient-to-br from-violet-600 to-indigo-700 text-white rounded-lg flex items-center justify-center disabled:opacity-30 transition-all hover:shadow-sm"
                    >
                      {isLoading
                        ? <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        : <Send size={13} />
                      }
                    </button>
                  </div>

                  {messages.length > 1 && (
                    <button
                      onClick={clearChat}
                      className="w-11 h-11 rounded-xl bg-[#F0EEFF] text-violet-600 hover:bg-violet-100 flex items-center justify-center shrink-0 transition-all"
                      title="Clear chat"
                    >
                      <RotateCcw size={16} />
                    </button>
                  )}
                </div>

                <p className="text-center text-[10px] text-black/20 font-medium mt-2">
                  ARIA · Powered by Gemini AI · Talk2Campus
                </p>
              </div>
            </motion.div>
          )}

          {/* ── Admin View ───────────────────────────────── */}
          {view === 'admin' && (
            <motion.div
              key="admin"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex-1 overflow-y-auto"
            >
              {/* Admin Header Banner */}
              <div className="bg-gradient-to-r from-violet-700 via-indigo-700 to-purple-800 px-8 py-8 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 shadow-lg">
                <div className="space-y-1">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center backdrop-blur-md border border-white/20">
                      <LayoutDashboard className="text-white" size={20} />
                    </div>
                    <h2 className="text-white font-black text-2xl tracking-tight">Admin Console</h2>
                  </div>
                  <p className="text-white/60 text-sm font-medium">GTU Campus Intelligence Management System</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl px-4 py-2">
                    <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse shadow-[0_0_8px_#34d399]" />
                    <span className="text-emerald-400 text-xs font-black uppercase tracking-wider">System Live</span>
                  </div>
                  <div className="h-10 w-px bg-white/10 hidden md:block" />
                  <div className="text-right hidden sm:block">
                    <p className="text-[10px] font-black text-white/30 uppercase tracking-widest">Logged in as</p>
                    <p className="text-white font-bold text-sm leading-none">Administrator</p>
                  </div>
                </div>
              </div>

              <div className="p-8 space-y-8 bg-[#FDFDFF]/50 backdrop-blur-2xl min-h-screen">
                {/* Sub-nav Tabs */}
                <div className="flex gap-1.5 flex-wrap bg-white/80 backdrop-blur-md p-1.5 rounded-2xl shadow-xl shadow-black/5 border border-black/5 w-fit">
                  {[
                    { id: 'analytics', label: 'Analytics', icon: BarChart3, color: 'text-violet-600' },
                    { id: 'faqs', label: 'FAQs', icon: BookOpen, color: 'text-blue-600' },
                    { id: 'admissions', label: 'Admissions', icon: GraduationCap, color: 'text-emerald-600' },
                    { id: 'knowledge', label: 'Knowledge Base', icon: Info, color: 'text-rose-600' },
                  ].map(tab => (
                    <button
                      key={tab.id}
                      onClick={() => { setAdminTab(tab.id as any); if (tab.id === 'analytics') fetchAnalytics(); }}
                      className={cn(
                        "px-5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2.5 transition-all duration-300",
                        adminTab === tab.id
                          ? "bg-gradient-to-r from-violet-600 to-indigo-700 text-white shadow-lg shadow-violet-500/25 scale-[1.02]"
                          : "text-black/40 hover:text-black hover:bg-black/5"
                      )}
                    >
                      <tab.icon size={16} /> {tab.label}
                    </button>
                  ))}
                </div>

                {/* ── ANALYTICS TAB ── */}
                {adminTab === 'analytics' && (
                  <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">

                    {/* Stats Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                      {[
                        {
                          label: 'Total Queries',
                          value: analytics?.totalQueries || 0,
                          icon: MessageSquare,
                          color: 'from-violet-600 to-indigo-600',
                          bg: 'bg-violet-50',
                          sub: 'All time chat logs',
                        },
                        {
                          label: 'Total Users',
                          value: analytics?.totalUsers || 0,
                          icon: Users,
                          color: 'from-blue-600 to-cyan-600',
                          bg: 'bg-blue-50',
                          sub: 'Registered students',
                        },
                        {
                          label: 'Courses Listed',
                          value: admissions.length,
                          icon: GraduationCap,
                          color: 'from-emerald-600 to-teal-600',
                          bg: 'bg-emerald-50',
                          sub: 'Active programs',
                        },
                        {
                          label: 'FAQ Entries',
                          value: faqs.length,
                          icon: BookOpen,
                          color: 'from-amber-500 to-orange-600',
                          bg: 'bg-amber-50',
                          sub: 'Knowledge base',
                        },
                      ].map((stat, i) => (
                        <motion.div
                          key={i}
                          whileHover={{ y: -5, transition: { duration: 0.2 } }}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.1 }}
                          className="bg-white/80 backdrop-blur-md p-6 rounded-3xl shadow-xl shadow-black/5 border border-black/5 hover:border-violet-200 transition-all group"
                        >
                          <div className={cn("w-12 h-12 rounded-2xl bg-gradient-to-br flex items-center justify-center text-white shadow-lg mb-4 group-hover:scale-110 transition-transform duration-300", stat.color)}>
                            <stat.icon size={22} />
                          </div>
                          <div className="space-y-1">
                            <h3 className="text-3xl font-black tracking-tight text-black/90">{stat.value}</h3>
                            <p className="text-sm font-bold text-black/50">{stat.label}</p>
                            <p className="text-[10px] font-bold text-black/30 uppercase tracking-wider mt-1">{stat.sub}</p>
                          </div>
                        </motion.div>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                      {/* Sentiment Chart */}
                      <div className="lg:col-span-4 bg-white/80 backdrop-blur-md p-8 rounded-3xl shadow-xl shadow-black/5 border border-black/5 flex flex-col items-center">
                        <div className="w-full flex items-center justify-between mb-8">
                          <div>
                            <h4 className="font-black text-sm tracking-tight flex items-center gap-2 text-black/80">
                              <Activity size={16} className="text-violet-500" /> Chat Sentiment
                            </h4>
                            <p className="text-[11px] font-bold text-black/30 uppercase tracking-widest mt-0.5">Global Analysis</p>
                          </div>
                        </div>

                        {(analytics?.sentimentStats || []).length === 0 ? (
                          <div className="flex-1 flex flex-col items-center justify-center text-black/10 gap-4 py-12">
                            <PieChart size={48} strokeWidth={1.5} />
                            <p className="text-xs font-bold uppercase tracking-widest italic">No interactions yet</p>
                          </div>
                        ) : (
                          <>
                            <div className="relative w-48 h-48 mb-8 group">
                              <svg className="w-full h-full -rotate-90 group-hover:scale-105 transition-transform duration-500" viewBox="0 0 36 36">
                                {(() => {
                                  let offset = 0;
                                  const total = analytics?.sentimentStats.reduce((acc, s) => acc + s.count, 0) || 1;
                                  return analytics?.sentimentStats.map((s, idx) => {
                                    const percent = (s.count / total) * 100;
                                    const stroke = (percent * 100) / 100;
                                    const currentOffset = offset;
                                    offset += stroke;
                                    const colors = { positive: '#10b981', negative: '#f43f5e', neutral: '#6366f1' };
                                    return (
                                      <circle
                                        key={idx}
                                        cx="18" cy="18" r="15.9"
                                        fill="transparent"
                                        stroke={colors[s.sentiment as keyof typeof colors] || '#eee'}
                                        strokeWidth="3.5"
                                        strokeDasharray={`${stroke} ${100 - stroke}`}
                                        strokeDashoffset={-currentOffset}
                                        className="transition-all duration-1000"
                                      />
                                    );
                                  });
                                })()}
                              </svg>
                              <div className="absolute inset-0 flex items-center justify-center flex-col">
                                <span className="text-4xl font-black leading-none text-black/80">{(analytics?.totalQueries || 0)}</span>
                                <span className="text-[10px] font-black text-black/30 uppercase tracking-widest mt-1">TOTAL</span>
                              </div>
                            </div>
                            <div className="grid grid-cols-1 gap-3 w-full">
                              {analytics?.sentimentStats.map((s, i) => (
                                <div key={i} className="flex items-center justify-between bg-black/[0.02] px-4 py-3 rounded-2xl border border-black/[0.03]">
                                  <div className="flex items-center gap-3">
                                    <div className={cn(
                                      "w-3 h-3 rounded-full shadow-sm",
                                      s.sentiment === 'positive' ? 'bg-emerald-500' : s.sentiment === 'negative' ? 'bg-rose-500' : 'bg-indigo-500'
                                    )} />
                                    <span className="text-xs font-black capitalize text-black/70">{s.sentiment}</span>
                                  </div>
                                  <span className="text-xs font-black text-black/40 bg-white px-2.5 py-1 rounded-lg shadow-sm border border-black/5">{s.count}</span>
                                </div>
                              ))}
                            </div>
                          </>
                        )}
                      </div>

                      {/* Course Seats & Recent Logs */}
                      <div className="lg:col-span-8 space-y-8">
                        {/* Course Seats Detailed List */}
                        <div className="bg-white/80 backdrop-blur-md p-8 rounded-3xl shadow-xl shadow-black/5 border border-black/5 flex flex-col">
                          <div className="flex items-center justify-between mb-6">
                            <div>
                              <h4 className="font-black text-sm tracking-tight flex items-center gap-2 text-black/80">
                                <Users size={16} className="text-indigo-500" /> Course Vacancy
                              </h4>
                              <p className="text-[11px] font-bold text-black/30 uppercase tracking-widest mt-0.5">Real-time Seat availability</p>
                            </div>
                          </div>
                          <div className="flex-1 overflow-y-auto max-h-[200px] pr-2 custom-scrollbar">
                            <table className="w-full text-left">
                              <thead className="sticky top-0 bg-white/95 backdrop-blur-sm z-10 border-b border-black/5">
                                <tr>
                                  <th className="pb-3 text-[10px] font-black text-black/40 uppercase tracking-widest">Program Name</th>
                                  <th className="pb-3 text-[10px] font-black text-black/40 uppercase tracking-widest text-right">Available</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-black/[0.04]">
                                {admissions.map((adm: any, i: number) => (
                                  <tr key={i} className="hover:bg-indigo-50/50 transition-colors group">
                                    <td className="py-3 text-xs font-bold text-black/70 group-hover:text-violet-600 transition-colors">{adm.course_name}</td>
                                    <td className="py-3 text-right">
                                      <span className={cn(
                                        "px-3 py-1 rounded-xl text-[10px] font-black shadow-sm border",
                                        adm.available_seats > 20 ? "bg-emerald-50 text-emerald-600 border-emerald-100" :
                                          adm.available_seats > 0 ? "bg-amber-50 text-amber-600 border-amber-100" :
                                            "bg-rose-50 text-rose-600 border-rose-100"
                                      )}>
                                        {adm.available_seats} SEATS
                                      </span>
                                    </td>
                                  </tr>
                                ))}
                                {admissions.length === 0 && (
                                  <tr>
                                    <td colSpan={2} className="py-12 text-center text-black/20 text-xs font-black uppercase tracking-widest italic">No vacancy data</td>
                                  </tr>
                                )}
                              </tbody>
                            </table>
                          </div>
                        </div>

                        {/* Recent Logs Table */}
                        <div className="bg-white/80 backdrop-blur-md rounded-3xl shadow-xl shadow-black/5 border border-black/5 overflow-hidden">
                          <div className="px-8 py-6 border-b border-black/5 flex items-center justify-between bg-black/[0.01]">
                            <div>
                              <h4 className="font-black text-sm tracking-tight flex items-center gap-2 text-black/80">
                                <Clock size={16} className="text-violet-500" /> Activity Stream
                              </h4>
                              <p className="text-[11px] font-bold text-black/30 uppercase tracking-widest mt-0.5">Last 10 user interactions</p>
                            </div>
                            <button onClick={fetchAnalytics} className="group relative">
                              <div className="absolute -inset-2 bg-gradient-to-r from-violet-600 to-indigo-600 rounded-xl blur opacity-20 group-hover:opacity-40 transition duration-300"></div>
                              <div className="relative flex items-center gap-2 bg-white px-4 py-2 rounded-xl text-[11px] font-black text-violet-600 border border-violet-100 shadow-sm transition-all hover:scale-105 active:scale-95">
                                <RotateCcw size={12} className="group-hover:rotate-180 transition-transform duration-500" /> REFRESH
                              </div>
                            </button>
                          </div>
                          <div className="overflow-x-auto min-h-[300px]">
                            <table className="w-full text-left">
                              <thead>
                                <tr className="bg-black/[0.01]">
                                  <th className="px-8 py-4 text-[10px] font-black text-black/40 uppercase tracking-widest">Query</th>
                                  <th className="px-8 py-4 text-[10px] font-black text-black/40 uppercase tracking-widest">Sentiment</th>
                                  <th className="px-8 py-4 text-[10px] font-black text-black/40 uppercase tracking-widest">Timestamp</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-black/[0.04]">
                                {(analytics?.recentLogs || []).length === 0 && (
                                  <tr><td colSpan={3} className="px-8 py-16 text-center text-black/20 text-sm font-black uppercase tracking-widest italic border-none">No live activity registered</td></tr>
                                )}
                                {analytics?.recentLogs.map((log: any, i: number) => (
                                  <motion.tr
                                    key={i}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: i * 0.05 }}
                                    className="hover:bg-violet-50/40 transition-colors group"
                                  >
                                    <td className="px-8 py-5">
                                      <p className="text-sm font-bold text-black/70 group-hover:text-black transition-colors truncate max-w-sm">{log.user_query}</p>
                                      {log.bot_response && (
                                        <div className="flex items-center gap-2 mt-1.5 opacity-60 group-hover:opacity-100 transition-opacity">
                                          <div className="w-1.5 h-1.5 rounded-full bg-violet-400"></div>
                                          <p className="text-[11px] font-medium text-black/50 truncate max-w-sm italic">{log.bot_response?.slice(0, 100)}...</p>
                                        </div>
                                      )}
                                    </td>
                                    <td className="px-8 py-5">
                                      <span className={cn(
                                        "px-3 py-1 rounded-xl text-[9px] font-black uppercase tracking-widest shadow-sm border",
                                        log.sentiment === 'positive' ? "bg-emerald-50 text-emerald-600 border-emerald-100" :
                                          log.sentiment === 'negative' ? "bg-rose-50 text-rose-600 border-rose-100" :
                                            "bg-indigo-50 text-indigo-600 border-indigo-100"
                                      )}>
                                        {log.sentiment || 'neutral'}
                                      </span>
                                    </td>
                                    <td className="px-8 py-5 text-[11px] font-black text-black/30 whitespace-nowrap uppercase tracking-tighter">
                                      {log.timestamp ? new Date(log.timestamp).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—'}
                                    </td>
                                  </motion.tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* ── FAQs TAB ── */}
                {adminTab === 'faqs' && (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Add Form */}
                    <div className="lg:col-span-1">
                      <div className="bg-white p-6 rounded-2xl shadow-sm border border-black/5 sticky top-24">
                        <div className="flex items-center gap-2 mb-5">
                          <div className="w-8 h-8 bg-violet-100 rounded-xl flex items-center justify-center">
                            <Plus size={16} className="text-violet-600" />
                          </div>
                          <div>
                            <h4 className="font-bold text-sm">Add New FAQ</h4>
                            <p className="text-[10px] text-black/40">This will train the AI chatbot</p>
                          </div>
                        </div>
                        <form onSubmit={handleAddFaq} className="space-y-4">
                          <div>
                            <label className="text-[10px] font-black text-black/40 uppercase tracking-widest block mb-1.5">Category</label>
                            <select
                              value={newFaq.category}
                              onChange={e => setNewFaq({ ...newFaq, category: e.target.value })}
                              className="w-full bg-[#F8F7FF] border border-violet-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-violet-400 transition-all"
                            >
                              {['General', 'Admissions', 'Fees', 'Courses', 'Hostel', 'Placements', 'Exams', 'Scholarship', 'Contact'].map(c => <option key={c}>{c}</option>)}
                            </select>
                          </div>
                          <div>
                            <label className="text-[10px] font-black text-black/40 uppercase tracking-widest block mb-1.5">Question</label>
                            <input
                              type="text" required
                              value={newFaq.question}
                              onChange={e => setNewFaq({ ...newFaq, question: e.target.value })}
                              className="w-full bg-[#F8F7FF] border border-violet-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-violet-400 transition-all"
                              placeholder="e.g., What is the hostel fee?"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] font-black text-black/40 uppercase tracking-widest block mb-1.5">Answer</label>
                            <textarea
                              required
                              value={newFaq.answer}
                              onChange={e => setNewFaq({ ...newFaq, answer: e.target.value })}
                              className="w-full bg-[#F8F7FF] border border-violet-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-violet-400 min-h-[110px] resize-none transition-all"
                              placeholder="Detailed answer here..."
                            />
                            <p className="text-[10px] text-black/30 mt-1 text-right">{newFaq.answer.length} chars</p>
                          </div>
                          <button type="submit" className="w-full bg-gradient-to-r from-violet-600 to-indigo-700 text-white py-3 rounded-xl font-bold hover:opacity-90 active:scale-[0.98] transition-all shadow-md shadow-violet-500/20 flex items-center justify-center gap-2">
                            <Plus size={16} /> Save FAQ
                          </button>
                        </form>
                      </div>
                    </div>

                    {/* FAQ List */}
                    <div className="lg:col-span-2 space-y-3">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-sm font-bold text-black/50">{faqs.length} FAQs in database</p>
                      </div>
                      {faqs.length === 0 && (
                        <div className="text-center py-16 text-black/30">
                          <BookOpen size={32} className="mx-auto mb-3 opacity-30" />
                          <p className="font-medium">No FAQs yet. Add your first one!</p>
                        </div>
                      )}
                      {faqs.map((faq, idx) => (
                        <motion.div
                          key={faq.id}
                          initial={{ opacity: 0, x: 10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.03 }}
                          className="bg-white p-5 rounded-2xl shadow-sm border border-black/5 hover:border-violet-200 transition-all group"
                        >
                          <div className="flex justify-between items-start gap-3">
                            <div className="space-y-2 flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="px-2 py-0.5 bg-violet-100 text-violet-700 text-[10px] font-black uppercase rounded-lg tracking-wide">{faq.category}</span>
                                <span className="text-[10px] text-black/30 font-medium">#{idx + 1}</span>
                              </div>
                              <h5 className="font-bold text-sm leading-snug">{faq.question}</h5>
                              <p className="text-sm text-black/50 leading-relaxed line-clamp-2">{faq.answer}</p>
                            </div>
                            <button
                              onClick={() => handleDeleteFaq(faq.id)}
                              className="p-2 text-black/20 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all shrink-0 opacity-0 group-hover:opacity-100"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}

                {/* ── ADMISSIONS TAB ── */}
                {adminTab === 'admissions' && (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Add Form */}
                    <div className="lg:col-span-1">
                      <div className="bg-white p-6 rounded-2xl shadow-sm border border-black/5 sticky top-24">
                        <div className="flex items-center gap-2 mb-5">
                          <div className="w-8 h-8 bg-emerald-100 rounded-xl flex items-center justify-center">
                            <Plus size={16} className="text-emerald-600" />
                          </div>
                          <div>
                            <h4 className="font-bold text-sm">Add Course / Program</h4>
                            <p className="text-[10px] text-black/40">Shown in AI responses & charts</p>
                          </div>
                        </div>
                        <form onSubmit={handleAddAdmission} className="space-y-4">
                          <div>
                            <label className="text-[10px] font-black text-black/40 uppercase tracking-widest block mb-1.5">Course Name</label>
                            <input
                              type="text" required
                              value={newAdmission.course_name}
                              onChange={e => setNewAdmission({ ...newAdmission, course_name: e.target.value })}
                              className="w-full bg-[#F8F7FF] border border-violet-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-violet-400 transition-all"
                              placeholder="e.g., B.Tech Computer Engineering"
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="text-[10px] font-black text-black/40 uppercase tracking-widest block mb-1.5">Deadline</label>
                              <input
                                type="date"
                                value={newAdmission.deadline}
                                onChange={e => setNewAdmission({ ...newAdmission, deadline: e.target.value })}
                                className="w-full bg-[#F8F7FF] border border-violet-100 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-violet-400 transition-all"
                              />
                            </div>
                            <div>
                              <label className="text-[10px] font-black text-black/40 uppercase tracking-widest block mb-1.5">Seats</label>
                              <input
                                type="number" min="0"
                                value={newAdmission.available_seats}
                                onChange={e => setNewAdmission({ ...newAdmission, available_seats: parseInt(e.target.value) })}
                                className="w-full bg-[#F8F7FF] border border-violet-100 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-violet-400 transition-all"
                              />
                            </div>
                          </div>
                          <div>
                            <label className="text-[10px] font-black text-black/40 uppercase tracking-widest block mb-1.5">Fees</label>
                            <input
                              type="text"
                              value={newAdmission.fees}
                              onChange={e => setNewAdmission({ ...newAdmission, fees: e.target.value })}
                              className="w-full bg-[#F8F7FF] border border-violet-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-violet-400 transition-all"
                              placeholder="e.g., ₹85,000/year"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] font-black text-black/40 uppercase tracking-widest block mb-1.5">Description</label>
                            <textarea
                              value={newAdmission.description}
                              onChange={e => setNewAdmission({ ...newAdmission, description: e.target.value })}
                              className="w-full bg-[#F8F7FF] border border-violet-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-violet-400 min-h-[80px] resize-none transition-all"
                              placeholder="Brief course overview..."
                            />
                          </div>
                          <button type="submit" className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 text-white py-3 rounded-xl font-bold hover:opacity-90 active:scale-[0.98] transition-all shadow-md shadow-emerald-500/20 flex items-center justify-center gap-2">
                            <Plus size={16} /> Add Course
                          </button>
                        </form>
                      </div>
                    </div>

                    {/* Admission Cards */}
                    <div className="lg:col-span-2">
                      <div className="flex items-center justify-between mb-3">
                        <p className="text-sm font-bold text-black/50">{admissions.length} programs listed</p>
                      </div>
                      {admissions.length === 0 && (
                        <div className="text-center py-16 text-black/30">
                          <GraduationCap size={32} className="mx-auto mb-3 opacity-30" />
                          <p className="font-medium">No admission records yet.</p>
                        </div>
                      )}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {admissions.map((adm, idx) => {
                          const seats = adm.available_seats || 0;
                          const seatColor = seats > 40 ? 'text-emerald-600 bg-emerald-50' : seats > 15 ? 'text-amber-600 bg-amber-50' : 'text-rose-600 bg-rose-50';
                          return (
                            <motion.div
                              key={adm.id}
                              initial={{ opacity: 0, y: 8 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: idx * 0.04 }}
                              className="bg-white p-5 rounded-2xl shadow-sm border border-black/5 hover:border-indigo-200 hover:shadow-md transition-all group"
                            >
                              <div className="flex justify-between items-start mb-3">
                                <h5 className="font-bold text-sm leading-tight flex-1 pr-3">{adm.course_name}</h5>
                                <button onClick={() => handleDeleteAdmission(adm.id)} className="p-1.5 text-black/20 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all opacity-0 group-hover:opacity-100">
                                  <Trash2 size={14} />
                                </button>
                              </div>
                              {adm.description && <p className="text-xs text-black/50 mb-4 line-clamp-2 leading-relaxed">{adm.description}</p>}
                              <div className="grid grid-cols-3 gap-2 pt-3 border-t border-black/5">
                                <div className="text-center">
                                  <p className="text-[9px] font-black text-black/30 uppercase mb-1 flex items-center justify-center gap-1"><Calendar size={8} /> Deadline</p>
                                  <p className="text-xs font-bold">{adm.deadline ? new Date(adm.deadline).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : 'TBD'}</p>
                                </div>
                                <div className="text-center">
                                  <p className="text-[9px] font-black text-black/30 uppercase mb-1 flex items-center justify-center gap-1"><Users size={8} /> Seats</p>
                                  <span className={cn("text-xs font-black px-2 py-0.5 rounded-lg", seatColor)}>{seats}</span>
                                </div>
                                <div className="text-center">
                                  <p className="text-[9px] font-black text-black/30 uppercase mb-1 flex items-center justify-center gap-1"><DollarSign size={8} /> Fees</p>
                                  <p className="text-xs font-bold truncate">{adm.fees || 'N/A'}</p>
                                </div>
                              </div>
                            </motion.div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* ── KNOWLEDGE BASE TAB ── */}
                {adminTab === 'knowledge' && (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Add Form */}
                    <div className="lg:col-span-1">
                      <div className="bg-white p-6 rounded-2xl shadow-sm border border-black/5 sticky top-24">
                        <div className="flex items-center gap-2 mb-5">
                          <div className="w-8 h-8 bg-rose-100 rounded-xl flex items-center justify-center">
                            <Plus size={16} className="text-rose-600" />
                          </div>
                          <div>
                            <h4 className="font-bold text-sm">Add Knowledge Article</h4>
                            <p className="text-[10px] text-black/40">Rich context for AI responses</p>
                          </div>
                        </div>
                        <form onSubmit={handleAddKb} className="space-y-4">
                          <div>
                            <label className="text-[10px] font-black text-black/40 uppercase tracking-widest block mb-1.5">Title</label>
                            <input
                              type="text" required
                              value={newKb.title}
                              onChange={e => setNewKb({ ...newKb, title: e.target.value })}
                              className="w-full bg-[#F8F7FF] border border-violet-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-violet-400 transition-all"
                              placeholder="e.g., GTU Campus Facilities"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] font-black text-black/40 uppercase tracking-widest block mb-1.5">Content</label>
                            <textarea
                              required
                              value={newKb.content}
                              onChange={e => setNewKb({ ...newKb, content: e.target.value })}
                              className="w-full bg-[#F8F7FF] border border-violet-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-violet-400 min-h-[150px] resize-none transition-all"
                              placeholder="Detailed information the AI should know..."
                            />
                            <p className="text-[10px] text-black/30 mt-1 text-right">{newKb.content.length} chars</p>
                          </div>
                          <button type="submit" className="w-full bg-gradient-to-r from-rose-500 to-pink-600 text-white py-3 rounded-xl font-bold hover:opacity-90 active:scale-[0.98] transition-all shadow-md shadow-rose-500/20 flex items-center justify-center gap-2">
                            <Plus size={16} /> Save Article
                          </button>
                        </form>
                      </div>
                    </div>

                    {/* KB List */}
                    <div className="lg:col-span-2 space-y-3">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-sm font-bold text-black/50">{knowledge.length} articles in knowledge base</p>
                      </div>
                      {knowledge.length === 0 && (
                        <div className="text-center py-16 text-black/30">
                          <Info size={32} className="mx-auto mb-3 opacity-30" />
                          <p className="font-medium">No knowledge articles yet.</p>
                        </div>
                      )}
                      {knowledge.map((kb, idx) => (
                        <motion.div
                          key={kb.id}
                          initial={{ opacity: 0, x: 10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.03 }}
                          className="bg-white p-5 rounded-2xl shadow-sm border border-black/5 hover:border-rose-200 transition-all group"
                        >
                          <div className="flex justify-between items-start gap-3">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-2">
                                <div className="w-6 h-6 bg-rose-100 rounded-lg flex items-center justify-center shrink-0">
                                  <BookOpen size={11} className="text-rose-600" />
                                </div>
                                <h5 className="font-bold text-sm truncate">{kb.title}</h5>
                              </div>
                              <p className="text-sm text-black/50 leading-relaxed line-clamp-3">{kb.content}</p>
                              <p className="text-[10px] text-black/30 mt-2 font-medium">{kb.content?.length || 0} characters</p>
                            </div>
                            <button
                              onClick={() => handleDeleteKb(kb.id)}
                              className="p-2 text-black/20 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all opacity-0 group-hover:opacity-100 shrink-0"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}

              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main >
    </div >
  );
}
