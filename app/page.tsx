// Minimalist Page - Login
'use client';

import { useState, useEffect, useRef } from 'react';
import { Send, User, Loader2, LogOut, FileText, CreditCard, BarChart2, Calendar, Book, ArrowUp, Menu, Sparkles, GraduationCap, Clock, Library } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Sidebar } from '@/components/Sidebar';
import { Modal } from '@/components/ui/Modal';
import { Toast, ToastType } from '@/components/ui/Toast';

interface Message {
  role: 'USER' | 'ASSISTANT';
  content: string;
  sources?: any[];
}

interface ChatSession {
  id: string;
  title: string;
  createdAt: string;
}

export default function HomePage() {
  // Auth State
  const [isAuthChecking, setIsAuthChecking] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [token, setToken] = useState('');
  const [user, setUser] = useState<any>(null);

  // Login form
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Chat State
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState('');

  // Sidebar State
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isHistoryLoading, setIsHistoryLoading] = useState(false);

  // UI State
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [sessionToDelete, setSessionToDelete] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [toast, setToast] = useState<{ message: string, type: ToastType, isVisible: boolean }>({
    message: '',
    type: 'info',
    isVisible: false
  });

  const bottomRef = useRef<HTMLDivElement>(null);

  // 1. Initial Auth Check
  useEffect(() => {
    const savedToken = localStorage.getItem('bits_gpt_token');
    const savedUser = localStorage.getItem('bits_gpt_user');

    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
      setIsLoggedIn(true);
    }

    // Restore sidebar state
    const savedCollapsed = localStorage.getItem('bits_gpt_sidebar_collapsed');
    if (savedCollapsed === 'true') {
      setIsSidebarCollapsed(true);
    }

    // Stop checking auth
    setIsAuthChecking(false);
  }, []);

  // 2. Fetch sessions when logged in
  useEffect(() => {
    if (isLoggedIn && token) {
      fetchSessions();
    }
  }, [isLoggedIn, token]);

  // Auto-scroll to bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const toggleSidebarCollapse = () => {
    const newState = !isSidebarCollapsed;
    setIsSidebarCollapsed(newState);
    localStorage.setItem('bits_gpt_sidebar_collapsed', String(newState));
  };

  const showToast = (message: string, type: ToastType = 'info') => {
    setToast({ message, type, isVisible: true });
  };

  const fetchSessions = async () => {
    setIsHistoryLoading(true);
    try {
      const response = await fetch('/api/v1/history', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setSessions(data.sessions || []);
      }
    } catch (error) {
      console.error('Failed to fetch sessions:', error);
    } finally {
      setIsHistoryLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setIsLoggingIn(true);
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Login failed');
      localStorage.setItem('bits_gpt_token', data.token);
      localStorage.setItem('bits_gpt_user', JSON.stringify(data.user));
      setToken(data.token);
      setUser(data.user);
      setIsLoggedIn(true);
      showToast('Welcome back!', 'success');
    } catch (error: any) {
      setLoginError(error.message);
      showToast(error.message, 'error');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('bits_gpt_token');
    localStorage.removeItem('bits_gpt_user');
    setToken('');
    setUser(null);
    setIsLoggedIn(false);
    setMessages([]);
    setSessionId('');
    setSessions([]);
  };

  const handleNewChat = () => {
    // Force reset via reload
    window.location.reload();
  };

  const handleSelectSession = async (id: string) => {
    if (id === sessionId) return;

    setSessionId(id);
    setIsLoading(true);
    try {
      const response = await fetch(`/api/v1/history/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        // UI Format
        const uiMessages: Message[] = data.session.messages.map((m: any) => ({
          role: m.role,
          content: m.content,
          sources: m.sources,
        }));
        setMessages(uiMessages);
      }
    } catch (error) {
      console.error('Failed to load session:', error);
      showToast('Failed to load chat history', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // --- Delete Logic ---
  const initialDeleteRequest = (id: string) => {
    setSessionToDelete(id);
    setDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!sessionToDelete) return;

    setIsDeleting(true);
    try {
      const response = await fetch(`/api/v1/history/${sessionToDelete}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        setSessions(prev => prev.filter(s => s.id !== sessionToDelete));
        if (sessionToDelete === sessionId) {
          setSessionId('');
          setMessages([]);
        }
        showToast('Chat deleted successfully', 'success');
      } else {
        showToast('Failed to delete chat', 'error');
      }
    } catch (error) {
      showToast('An error occurred', 'error');
    } finally {
      setIsDeleting(false);
      setDeleteModalOpen(false);
      setSessionToDelete(null);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    // Optimistic UI
    const userMessage: Message = { role: 'USER', content: input };
    setMessages(prev => [...prev, userMessage]);

    const isNewChat = !sessionId;
    const tempInput = input;

    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/v1/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          message: tempInput,
          session_id: sessionId || undefined,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to get response');

      if (data.session_id) {
        setSessionId(data.session_id);
        if (isNewChat) fetchSessions();
      }

      const assistantMessage: Message = {
        role: 'ASSISTANT',
        content: data.reply,
        sources: data.sources || [],
      };
      setMessages(prev => [...prev, assistantMessage]);
    } catch (error: any) {
      const errorMessage: Message = {
        role: 'ASSISTANT',
        content: `Error: ${error.message}. Please try again.`,
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  // 3. Loading Screen (Prevent Flash)
  if (isAuthChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  // 4. Login Screen
  if (!isLoggedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-background relative overflow-hidden">
        {/* Abstract Background */}
        <div className="absolute top-[-20%] right-[-10%] w-[500px] h-[500px] bg-primary/20 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[400px] h-[400px] bg-secondary/30 rounded-full blur-[80px] pointer-events-none" />

        <Toast
          message={toast.message}
          type={toast.type}
          isVisible={toast.isVisible}
          onClose={() => setToast(prev => ({ ...prev, isVisible: false }))}
        />
        <div className="max-w-md w-full space-y-8 bg-card/50 backdrop-blur-xl p-8 rounded-3xl border border-white/10 shadow-2xl relative z-10">
          <div className="text-center space-y-2">
            <div className="w-16 h-16 mx-auto bg-primary/10 text-primary flex items-center justify-center rounded-2xl mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
              </svg>
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground font-sans">BITS-GPT</h1>
            <p className="text-muted-foreground text-sm">Your AI companion for campus life</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                className="w-full px-4 py-3 bg-secondary/50 border border-transparent rounded-xl focus:bg-background focus:border-primary/50 focus:ring-2 focus:ring-primary/20 outline-none transition-all placeholder:text-muted-foreground/50"
                required
              />
            </div>
            <div className="space-y-2">
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="w-full px-4 py-3 bg-secondary/50 border border-transparent rounded-xl focus:bg-background focus:border-primary/50 focus:ring-2 focus:ring-primary/20 outline-none transition-all placeholder:text-muted-foreground/50"
                required
              />
            </div>
            {loginError && <p className="text-destructive text-xs font-medium text-center bg-destructive/10 py-2 rounded-lg">{loginError}</p>}

            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full bg-primary text-primary-foreground py-3.5 font-medium rounded-xl hover:opacity-90 hover:shadow-lg hover:shadow-primary/20 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isLoggingIn ? <Loader2 className="w-5 h-5 animate-spin" /> : <><span>Sign In</span> <ArrowUp size={18} className="rotate-45" /></>}
            </button>
          </form>
          <div className="text-center">
            <p className="text-xs text-muted-foreground bg-secondary/50 py-2 px-3 rounded-lg inline-block">Test: test@dubai.bits-pilani.ac.in / password123</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-background font-sans overflow-hidden">

      {/* Notifications & Modals */}
      <Toast message={toast.message} type={toast.type} isVisible={toast.isVisible} onClose={() => setToast(prev => ({ ...prev, isVisible: false }))} />
      <Modal isOpen={deleteModalOpen} onClose={() => setDeleteModalOpen(false)} onConfirm={confirmDelete} title="Delete Chat" description="Are you sure you want to delete this conversation? This action cannot be undone." confirmText="Delete" variant="danger" position="bottom-right" isLoading={isDeleting} />

      {/* Sidebar - Fixed/Full Height Layout */}
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} onNewChat={handleNewChat} onSelectSession={handleSelectSession} onDeleteRequest={initialDeleteRequest} currentSessionId={sessionId} sessions={sessions} isLoading={isHistoryLoading} isCollapsed={isSidebarCollapsed} toggleCollapse={toggleSidebarCollapse} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 relative">

        {/* Header */}
        <header className="absolute top-0 left-0 right-0 z-20 bg-background/50 backdrop-blur-sm border-b border-border/0 shrink-0 h-16 transition-all">
          <div className="max-w-5xl mx-auto px-4 w-full h-full flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button onClick={() => setIsSidebarOpen(true)} className="md:hidden p-2 -ml-2 text-muted-foreground hover:text-foreground hover:bg-secondary/50 rounded-lg transition-colors" title="Open Menu">
                <Menu size={20} />
              </button>
              <div className="flex items-center gap-2 md:hidden">
                <span className="font-bold text-lg tracking-tight">BITS-GPT</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {user?.role && (
                <span className="px-3 py-1 text-[10px] font-bold tracking-wider uppercase rounded-full bg-secondary/50 border border-border/50 text-foreground/70">
                  {user.role}
                </span>
              )}
              <div className="h-4 w-px bg-border/60 mx-1" />
              <ThemeToggle />
              <button onClick={handleLogout} className="p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-full transition-colors" title="Sign out">
                <LogOut size={18} />
              </button>
            </div>
          </div>
        </header>

        {/* Chat Content */}
        <div className="flex-1 overflow-hidden relative flex flex-col pt-16">
          <div className="flex-1 overflow-y-auto px-4 scroll-smooth">
            <div className="max-w-3xl mx-auto flex flex-col min-h-full pb-32">

              {messages.length === 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                  className="flex-1 flex flex-col items-center justify-center text-center space-y-10 py-20"
                >
                  <div className="space-y-4">

                    <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/70 pb-2">
                      How can I help you?
                    </h2>
                    <p className="text-muted-foreground text-lg max-w-md mx-auto leading-relaxed">
                      Ask about your grades, schedule, or campus facilities.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-2xl px-4">
                    {[
                      { icon: <CreditCard size={20} />, text: "Outstanding dues", query: "What are my outstanding dues?" },
                      { icon: <GraduationCap size={20} />, text: "Check CGPA", query: "Show me my CGPA" },
                      { icon: <Clock size={20} />, text: "Monday Schedule", query: "My schedule for Monday?" },
                      { icon: <Library size={20} />, text: "Library Rules", query: "Library rules" }
                    ].map((item, idx) => (
                      <motion.button
                        key={item.text}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 + (idx * 0.1) }}
                        onClick={() => setInput(item.query)}
                        className="group flex items-center gap-4 p-4 text-left bg-card hover:bg-secondary/40 border border-border/40 hover:border-primary/20 rounded-2xl transition-all duration-300 hover:shadow-lg hover:shadow-primary/5 active:scale-[0.98]"
                      >
                        <div className="p-2.5 bg-secondary/50 group-hover:bg-primary/10 group-hover:text-primary rounded-xl transition-colors">
                          {item.icon}
                        </div>
                        <span className="font-medium text-foreground/80 group-hover:text-foreground">{item.text}</span>
                      </motion.button>
                    ))}
                  </div>
                </motion.div>
              )}

              <div className="space-y-8 pt-8">
                <AnimatePresence initial={false}>
                  {messages.map((message, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex ${message.role === 'USER' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`max-w-[85%] md:max-w-[75%] space-y-2 ${message.role === 'USER' ? 'text-right' : 'text-left'}`}>
                        <div className={`inline-block px-6 py-4 rounded-[20px] text-[15px] leading-relaxed shadow-sm ${message.role === 'USER'
                          ? 'bg-primary text-primary-foreground rounded-br-sm'
                          : 'bg-card border border-border/50 text-foreground rounded-bl-sm shadow-sm'
                          }`}>
                          {message.role === 'USER' ? (
                            <p>{message.content}</p>
                          ) : (
                            <div className="prose prose-sm dark:prose-invert max-w-none break-words font-sans">
                              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                {message.content}
                              </ReactMarkdown>
                            </div>
                          )}
                        </div>

                        {/* Sources Section */}
                        {message.role === 'ASSISTANT' && message.sources && message.sources.length > 0 && (
                          <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.5 }}
                            className="mt-3 text-left pl-2"
                          >
                            <div className="flex items-center gap-2 mb-2">
                              <span className="h-px flex-1 bg-border/50"></span>
                              <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Sources</span>
                              <span className="h-px flex-1 bg-border/50"></span>
                            </div>
                            <div className="flex flex-col gap-2">
                              {message.sources.map((s: any, i: number) => (
                                <div key={i} className="flex items-start gap-3 text-xs text-muted-foreground hover:text-foreground transition-all bg-card/50 hover:bg-secondary/40 p-2.5 rounded-lg border border-border/30 hover:border-primary/20 group cursor-default">
                                  <span className="font-mono text-[10px] bg-secondary/80 px-1.5 py-0.5 rounded text-foreground shrink-0 group-hover:bg-primary/20 group-hover:text-primary transition-colors">
                                    {i + 1}
                                  </span>
                                  <span className="leading-snug">{s.title}</span>
                                </div>
                              ))}
                            </div>
                          </motion.div>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>

                {isLoading && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
                    <div className="bg-card border border-border/50 px-5 py-4 rounded-2xl rounded-bl-sm flex items-center gap-1.5 shadow-sm">
                      <span className="w-2 h-2 bg-primary/40 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <span className="w-2 h-2 bg-primary/40 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <span className="w-2 h-2 bg-primary/40 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </motion.div>
                )}
                <div ref={bottomRef} className="h-4" />
              </div>
            </div>
          </div>

          {/* Floating Input Area (Command Center Style) */}
          <div className="absolute bottom-6 left-0 right-0 px-4 md:px-6 z-20">
            <div className="max-w-3xl mx-auto">
              <div className="relative group bg-background/60 backdrop-blur-xl rounded-[28px] border border-white/20 dark:border-white/10 shadow-2xl transition-all duration-300 focus-within:shadow-primary/5 focus-within:border-primary/30">
                <form onSubmit={handleSendMessage} className="relative flex items-end p-2">
                  <textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        if (input.trim()) handleSendMessage(e);
                      }
                    }}
                    placeholder="Message BITS-GPT..."
                    rows={1}
                    className="w-full pl-5 pr-14 py-3.5 bg-transparent border-none focus:ring-0 resize-none max-h-32 text-base placeholder:text-muted-foreground/50 transition-all font-medium scrollbar-hide"
                    disabled={isLoading}
                    style={{ minHeight: '52px' }}
                  />
                  <div className="absolute right-2 bottom-2">
                    <button
                      type="submit"
                      disabled={!input.trim() || isLoading}
                      className="p-2.5 bg-primary text-primary-foreground rounded-2xl hover:opacity-90 disabled:opacity-0 disabled:scale-95 disabled:pointer-events-none transition-all duration-200 shadow-lg shadow-primary/20"
                    >
                      <ArrowUp size={20} strokeWidth={2.5} />
                    </button>
                  </div>
                </form>
              </div>
              <div className="text-center mt-3">
                <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-widest opacity-40">Designed for BITS Pilani</p>
              </div>
            </div>
          </div>

          {/* Gradient overlay for bottom fade */}
          <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background via-background/80 to-transparent pointer-events-none z-10" />

        </div>
      </div>
    </div>
  );
}
