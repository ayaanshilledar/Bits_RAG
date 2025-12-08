// Home Page - Chat Interface for BITS-GPT
'use client';

import { useState, useEffect, useRef } from 'react';
import { Send, Bot, User, Loader2, LogOut, FileText, CreditCard, BarChart2, Calendar, Book } from 'lucide-react';

interface Message {
  role: 'USER' | 'ASSISTANT';
  content: string;
  sources?: any[];
}

export default function HomePage() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [token, setToken] = useState('');
  const [user, setUser] = useState<any>(null);

  // Login form
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Chat
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState('');

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    // Check if already logged in
    const savedToken = localStorage.getItem('bits_gpt_token');
    const savedUser = localStorage.getItem('bits_gpt_user');

    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
      setIsLoggedIn(true);
    }
  }, []);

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

      if (!response.ok) {
        throw new Error(data.error || 'Login failed');
      }

      // Save to localStorage
      localStorage.setItem('bits_gpt_token', data.token);
      localStorage.setItem('bits_gpt_user', JSON.stringify(data.user));

      setToken(data.token);
      setUser(data.user);
      setIsLoggedIn(true);
    } catch (error: any) {
      setLoginError(error.message);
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
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      role: 'USER',
      content: input,
    };

    setMessages(prev => [...prev, userMessage]);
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
          message: input,
          session_id: sessionId || undefined,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to get response');
      }

      // Save session ID
      if (data.session_id && !sessionId) {
        setSessionId(data.session_id);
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

  // Login Screen
  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-4">
        <div className="max-w-md w-full">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-primary rounded-none mb-6">
              <Bot className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-primary mb-2 tracking-tight">
              BITS-GPT
            </h1>
            <p className="text-muted font-medium">
              University Assistant
            </p>
          </div>

          {/* Login Card */}
          <div className="bg-surface rounded-none p-8 border border-border">
            <h2 className="text-2xl font-bold text-primary mb-8 text-center uppercase tracking-wider text-sm">
              Authentication
            </h2>

            <form onSubmit={handleLogin} className="space-y-6">
              <div>
                <label className="block text-xs font-bold text-primary mb-2 uppercase tracking-wide">
                  University Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@dubai.bits-pilani.ac.in"
                  className="w-full px-4 py-3 bg-white border border-border text-primary placeholder-muted/50 focus:border-secondary focus:ring-1 focus:ring-secondary outline-none transition-all"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-primary mb-2 uppercase tracking-wide">
                  Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 bg-white border border-border text-primary placeholder-muted/50 focus:border-secondary focus:ring-1 focus:ring-secondary outline-none transition-all"
                  required
                />
              </div>

              {loginError && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 text-sm">
                  {loginError}
                </div>
              )}

              <button
                type="submit"
                disabled={isLoggingIn}
                className="w-full bg-secondary text-primary hover:bg-secondary/90 py-4 font-bold uppercase tracking-wider transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              >
                {isLoggingIn ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Authenticating...</span>
                  </>
                ) : (
                  <span>Sign In</span>
                )}
              </button>
            </form>

            {/* Test Credentials */}
            <div className="mt-8 pt-6 border-t border-border">
              <p className="text-xs font-bold text-primary mb-3 uppercase tracking-wide">
                Test Account
              </p>
              <div className="bg-white p-4 border border-border">
                <p className="text-sm text-primary font-mono mb-1">
                  User: test@dubai.bits-pilani.ac.in
                </p>
                <p className="text-sm text-primary font-mono">
                  Pass: password123
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Chat Screen
  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-border px-6 py-5 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-10 h-10 bg-primary flex items-center justify-center">
              <Bot className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center space-x-3">
                <h1 className="text-xl font-bold text-primary tracking-tight">BITS-GPT</h1>
                {user?.role && (
                  <span className={`px-2 py-0.5 text-xs font-bold uppercase tracking-wider border ${user.role === 'STUDENT' ? 'bg-blue-50 text-primary border-primary' :
                    user.role === 'FACULTY' ? 'bg-purple-50 text-purple-900 border-purple-900' :
                      user.role === 'ADMIN' ? 'bg-green-50 text-green-900 border-green-900' :
                        'bg-gray-50 text-gray-900 border-gray-900'
                    }`}>
                    {user.role}
                  </span>
                )}
              </div>
              <p className="text-xs font-medium text-muted uppercase tracking-wide mt-0.5">Welcome, {user?.name}</p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center space-x-2 px-5 py-2.5 border border-border text-primary hover:bg-surface transition-colors font-medium text-sm"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </header>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-10">
        <div className="max-w-4xl mx-auto space-y-8">
          {messages.length === 0 && (
            <div className="text-center py-16">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-surface rounded-none mb-6">
                <Bot className="w-10 h-10 text-primary" />
              </div>
              <h2 className="text-3xl font-bold text-primary mb-3 tracking-tight">
                How can I assist you?
              </h2>
              <p className="text-muted mb-12 max-w-lg mx-auto">
                Ask about academic records, fees, schedules, or university policies.
              </p>

              {/* Example queries */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl mx-auto">
                <button
                  onClick={() => setInput("What are my outstanding dues?")}
                  className="group p-6 bg-surface border border-transparent hover:border-secondary transition-all text-left"
                >
                  <div className="flex items-center space-x-3 mb-2">
                    <CreditCard className="w-5 h-5 text-secondary" />
                    <p className="text-sm font-bold text-primary uppercase tracking-wide">
                      Financials
                    </p>
                  </div>
                  <p className="text-sm text-muted group-hover:text-primary transition-colors">
                    What are my outstanding dues?
                  </p>
                </button>

                <button
                  onClick={() => setInput("Show me my CGPA and attendance")}
                  className="group p-6 bg-surface border border-transparent hover:border-secondary transition-all text-left"
                >
                  <div className="flex items-center space-x-3 mb-2">
                    <BarChart2 className="w-5 h-5 text-secondary" />
                    <p className="text-sm font-bold text-primary uppercase tracking-wide">
                      Academics
                    </p>
                  </div>
                  <p className="text-sm text-muted group-hover:text-primary transition-colors">
                    Show me my CGPA and attendance
                  </p>
                </button>

                <button
                  onClick={() => setInput("What's my schedule for Monday?")}
                  className="group p-6 bg-surface border border-transparent hover:border-secondary transition-all text-left"
                >
                  <div className="flex items-center space-x-3 mb-2">
                    <Calendar className="w-5 h-5 text-secondary" />
                    <p className="text-sm font-bold text-primary uppercase tracking-wide">
                      Timetable
                    </p>
                  </div>
                  <p className="text-sm text-muted group-hover:text-primary transition-colors">
                    What's my schedule for Monday?
                  </p>
                </button>

                <button
                  onClick={() => setInput("What are the library rules?")}
                  className="group p-6 bg-surface border border-transparent hover:border-secondary transition-all text-left"
                >
                  <div className="flex items-center space-x-3 mb-2">
                    <Book className="w-5 h-5 text-secondary" />
                    <p className="text-sm font-bold text-primary uppercase tracking-wide">
                      Information
                    </p>
                  </div>
                  <p className="text-sm text-muted group-hover:text-primary transition-colors">
                    What are the library rules?
                  </p>
                </button>
              </div>
            </div>
          )}

          {messages.map((message, index) => (
            <div
              key={index}
              className={`flex ${message.role === 'USER' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`flex space-x-4 max-w-3xl ${message.role === 'USER' ? 'flex-row-reverse space-x-reverse' : ''}`}>
                {/* Avatar */}
                <div className={`flex-shrink-0 w-10 h-10 flex items-center justify-center ${message.role === 'USER'
                  ? 'bg-secondary text-primary'
                  : 'bg-primary text-white'
                  }`}>
                  {message.role === 'USER' ? (
                    <User className="w-5 h-5" />
                  ) : (
                    <Bot className="w-5 h-5" />
                  )}
                </div>

                {/* Message Content */}
                <div className={`flex-1 ${message.role === 'USER' ? 'text-right' : ''}`}>
                  <div className={`inline-block px-6 py-4 ${message.role === 'USER'
                    ? 'bg-surface border-l-4 border-secondary text-primary'
                    : 'bg-white border border-border text-primary'
                    }`}>
                    <p className="text-base leading-relaxed whitespace-pre-wrap">{message.content}</p>
                  </div>

                  {/* Sources */}
                  {message.sources && message.sources.length > 0 && (
                    <div className="mt-3">
                      <p className="text-xs font-bold text-muted mb-2 uppercase tracking-wide">References</p>
                      <div className="flex flex-wrap gap-2">
                        {message.sources.map((source: any, idx: number) => (
                          <div
                            key={idx}
                            className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-surface border border-border text-xs font-medium text-primary hover:border-secondary transition-colors"
                          >
                            <FileText className="w-3 h-3 text-muted" />
                            <span>{source.title}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex justify-start">
              <div className="flex space-x-4 max-w-3xl">
                <div className="w-10 h-10 bg-primary flex items-center justify-center">
                  <Bot className="w-5 h-5 text-white" />
                </div>
                <div className="bg-white border border-border px-6 py-4">
                  <div className="flex space-x-1.5">
                    <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                    <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                    <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Area */}
      <div className="border-t border-border bg-white px-6 py-6 sticky bottom-0">
        <div className="max-w-4xl mx-auto">
          <form onSubmit={handleSendMessage} className="flex space-x-4">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your query here..."
              className="flex-1 px-6 py-4 bg-surface border border-border text-primary placeholder-muted focus:border-secondary focus:ring-1 focus:ring-secondary outline-none transition-all font-medium"
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="px-8 py-4 bg-secondary text-primary font-bold uppercase tracking-wider hover:bg-secondary/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              <Send className="w-5 h-5" />
            </button>
          </form>

          <div className="flex items-center justify-center space-x-4 mt-3">
            <p className="text-xs font-medium text-muted uppercase tracking-wide">
              {user?.role === 'STUDENT' ? 'Student Access' : 'Secure System'}
            </p>
            <span className="text-border">|</span>
            <p className="text-xs font-medium text-muted uppercase tracking-wide">
              Rate Limit: {user?.role === 'STUDENT' ? '50/hr' : 'Unlimited'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
