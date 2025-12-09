// Minimalist Page - Login
'use client';

import { useState, useEffect } from 'react';
import { Send, User, Loader2, LogOut, FileText, CreditCard, BarChart2, Calendar, Book, ArrowUp, Menu } from 'lucide-react';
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
      <div className="min-h-screen flex items-center justify-center p-4 bg-background">
        <Toast
          message={toast.message}
          type={toast.type}
          isVisible={toast.isVisible}
          onClose={() => setToast(prev => ({ ...prev, isVisible: false }))}
        />
        <div className="max-w-sm w-full space-y-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold tracking-tight text-foreground mb-2">BITS-GPT</h1>
            <p className="text-muted-foreground">Sign in to continue</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              className="w-full px-4 py-3 bg-secondary/50 border border-transparent rounded-lg focus:bg-background focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
              required
            />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full px-4 py-3 bg-secondary/50 border border-transparent rounded-lg focus:bg-background focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
              required
            />
            {loginError && <p className="text-destructive text-sm font-medium text-center">{loginError}</p>}
            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full bg-primary text-primary-foreground py-3 font-medium rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center"
            >
              {isLoggingIn ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Continue'}
            </button>
          </form>
          <div className="text-center text-xs text-muted-foreground mt-8">
            <p>Test Account: test@dubai.bits-pilani.ac.in / password123</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-background font-sans overflow-hidden">

      {/* Notifications & Modals */}
      <Toast
        message={toast.message}
        type={toast.type}
        isVisible={toast.isVisible}
        onClose={() => setToast(prev => ({ ...prev, isVisible: false }))}
      />

      <Modal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={confirmDelete}
        title="Delete Chat"
        description="Are you sure you want to delete this conversation? This action cannot be undone."
        confirmText="Delete"
        variant="danger"
        isLoading={isDeleting}
      />

      {/* Sidebar - Fixed/Full Height Layout */}
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        onNewChat={handleNewChat}
        onSelectSession={handleSelectSession}
        onDeleteRequest={initialDeleteRequest}
        currentSessionId={sessionId}
        sessions={sessions}
        isLoading={isHistoryLoading}
        isCollapsed={isSidebarCollapsed}
        toggleCollapse={toggleSidebarCollapse}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 relative">

        {/* Header */}
        <header className="sticky top-0 z-20 bg-background/80 backdrop-blur-sm border-b border-border/40 shrink-0">
          <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setIsSidebarOpen(true)}
                className="md:hidden p-2 -ml-2 text-muted-foreground hover:text-foreground hover:bg-secondary/50 rounded-lg transition-colors"
                title="Open Menu"
              >
                <Menu size={20} />
              </button>

              <div className="flex items-center gap-2 md:hidden">
                <span className="font-bold text-lg tracking-tight">BITS-GPT</span>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {user?.role && (
                <span className="px-2.5 py-0.5 text-xs font-medium rounded-full bg-secondary text-secondary-foreground">
                  {user.role}
                </span>
              )}
              <ThemeToggle />
              <button onClick={handleLogout} className="text-sm font-medium text-muted-foreground hover:text-red transition-red">
                Sign out
              </button>
            </div>
          </div>
        </header>

        {/* Chat Content */}
        <div className="flex-1 overflow-hidden relative flex flex-col">
          <div className="flex-1 overflow-y-auto px-4 md:px-6 py-8">
            <div className="max-w-2xl mx-auto space-y-12">
              {messages.length === 0 && (
                <div className="py-20 text-center space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <div className="flex justify-center mb-4">
                    <div className="w-16 h-16 bg-secondary/30 text-primary flex items-center justify-center rounded-2xl">
                      <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-circle">
                        <circle cx="12" cy="12" r="10" />
                      </svg>
                    </div>
                  </div>
                  <h2 className="text-3xl font-semibold tracking-tight text-foreground">How can I help you?</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg mx-auto">
                    {[
                      "What are my outstanding dues?",
                      "Show me my CGPA",
                      "My schedule for Monday?",
                      "Library rules"
                    ].map((q) => (
                      <button
                        key={q}
                        onClick={() => setInput(q)}
                        className="p-4 text-sm text-left bg-secondary/30 hover:bg-secondary/60 rounded-xl transition-colors text-muted-foreground hover:text-foreground"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-8 pb-4">
                {messages.map((message, index) => (
                  <div key={index} className={`flex ${message.role === 'USER' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[85%] space-y-2 ${message.role === 'USER' ? 'text-right' : 'text-left'}`}>
                      <div className={`inline-block px-5 py-3 rounded-2xl text-[15px] leading-relaxed overflow-hidden ${message.role === 'USER'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-secondary text-secondary-foreground'
                        }`}>
                        {message.role === 'USER' ? (
                          message.content
                        ) : (
                          <div className="prose prose-sm dark:prose-invert max-w-none break-words">
                            <ReactMarkdown remarkPlugins={[remarkGfm]}>
                              {message.content}
                            </ReactMarkdown>
                          </div>
                        )}
                      </div>

                      {/* Sources Section - Formatted as requested */}
                      {message.role === 'ASSISTANT' && message.sources && message.sources.length > 0 && (
                        <div className="mt-2 text-left">
                          <p className="text-xs font-semibold text-muted-foreground mb-1 ml-1">Sources:</p>
                          <div className="flex flex-col gap-1">
                            {message.sources.map((s: any, i: number) => (
                              <div key={i} className="flex items-start gap-2 text-xs text-muted-foreground hover:text-foreground transition-colors bg-secondary/20 p-2 rounded-lg border border-border/40">
                                <span className="font-mono text-[10px] bg-secondary px-1 py-0.5 rounded text-secondary-foreground shrink-0">
                                  [{i + 1}]
                                </span>
                                <span className="truncate">{s.title}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                {isLoading && (
                  <div className="flex justify-start">
                    <div className="bg-secondary text-secondary-foreground px-5 py-4 rounded-2xl rounded-tl-sm flex items-center gap-1">
                      <span className="w-1.5 h-1.5 bg-primary/50 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <span className="w-1.5 h-1.5 bg-primary/50 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <span className="w-1.5 h-1.5 bg-primary/50 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                )}
                <div ref={(el) => { if (el) el.scrollIntoView({ behavior: 'smooth' }); }} />
              </div>
            </div>
          </div>

          <div className="px-4 md:px-6 py-6 bg-background shrink-0">
            <div className="max-w-2xl mx-auto relative">
              <form onSubmit={handleSendMessage} className="relative">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Message BITS-GPT..."
                  className="w-full px-5 py-4 pr-14 bg-secondary/30 rounded-2xl border-none focus:ring-1 focus:ring-primary/20 outline-none text-base placeholder:text-muted-foreground/60 transition-all font-medium"
                  disabled={isLoading}
                />
                <button
                  type="submit"
                  disabled={!input.trim() || isLoading}
                  className="absolute right-2 top-2 p-2 bg-primary text-primary-foreground rounded-xl hover:opacity-90 disabled:opacity-0 disabled:pointer-events-none transition-all duration-200"
                >
                  <ArrowUp size={20} />
                </button>
              </form>
              <div className="text-center mt-3">
                <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider opacity-60">AI can make mistakes. Check important info.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
