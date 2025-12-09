'use client';

import { useState, useRef, useEffect } from 'react';
import { Send, Mic, MicOff, User, ArrowUp } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import RecommendedQueries from './RecommendedQueries';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp?: Date;
}

interface ChatInterfaceProps {
  onSendMessage: (message: string) => Promise<string>;
  placeholder?: string;
  title?: string;
  recommendedQueries?: string[];
  role?: 'doctor' | 'patient';
  patientId?: string;
  useStreaming?: boolean;
}

export default function ChatInterface({
  onSendMessage,
  placeholder = "Ask anything...",
  title,
  recommendedQueries = [],
  role = 'doctor',
  patientId,
  useStreaming = true
}: ChatInterfaceProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [showRecommendations, setShowRecommendations] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleStreamingQuery = async (query: string) => {
    const currentPatientId = patientId || new URLSearchParams(window.location.search).get('patientId');
    const currentRole = role || (window.location.pathname.includes('/doctor') ? 'doctor' : 'patient');

    if (!currentPatientId) throw new Error('Patient ID required for streaming');
    if (!useStreaming) throw new Error('Streaming disabled');

    const response = await fetch('/api/query/stream', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query,
        patientId: currentPatientId,
        role: currentRole,
        mode: 'mix',
        simplified: currentRole === 'patient',
      }),
    });

    if (!response.ok) throw new Error(`Streaming failed: ${response.statusText}`);

    const reader = response.body?.getReader();
    const decoder = new TextDecoder();

    if (!reader) throw new Error('No reader available');

    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          try {
            const data = JSON.parse(line.slice(6));
            if (data.type === 'chunk' && data.content) {
              setMessages((prev) => {
                const lastMsg = prev[prev.length - 1];
                if (lastMsg && lastMsg.role === 'assistant') {
                  // Update existing message
                  return [
                    ...prev.slice(0, -1),
                    { ...lastMsg, content: lastMsg.content + data.content }
                  ];
                } else {
                  // Create new message
                  return [
                    ...prev,
                    { role: 'assistant', content: data.content, timestamp: new Date() }
                  ];
                }
              });
            } else if (data.type === 'error') {
              throw new Error(data.error || 'Streaming error');
            }
          } catch (e) {
            // Skip invalid JSON
          }
        }
      }
    }
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      role: 'user',
      content: input,
      timestamp: new Date(),
    };

    const currentInput = input;
    setInput('');
    setShowRecommendations(false);
    setIsLoading(true);

    setMessages((prev) => [...prev, userMessage]);

    try {
      if (useStreaming && (patientId || new URLSearchParams(window.location.search).get('patientId'))) {
        try {
          await handleStreamingQuery(currentInput);
        } catch (streamError) {
          console.warn('Streaming failed, falling back:', streamError);
          const response = await onSendMessage(currentInput);
          setMessages((prev) => [
            ...prev,
            { role: 'assistant', content: response, timestamp: new Date() }
          ]);
        }
      } else {
        const response = await onSendMessage(currentInput);
        setMessages((prev) => [
          ...prev,
          { role: 'assistant', content: response, timestamp: new Date() }
        ]);
      }
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: 'Sorry, I encountered an error. Please try again.', timestamp: new Date() }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSelectQuery = (query: string) => {
    setInput(query);
    setShowRecommendations(false);
    inputRef.current?.focus();
  };

  return (
    <div className="flex flex-col h-full bg-background border border-border/60 overflow-hidden shadow-sm rounded-xl relative">
      <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8 relative">
        {messages.length === 0 && (
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none p-8 text-center opacity-100 transition-opacity duration-500">
            <div className="mb-6 w-16 h-16 bg-secondary/30 text-primary flex items-center justify-center rounded-2xl">
              <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-circle">
                <circle cx="12" cy="12" r="10" />
              </svg>
            </div>
            <h1 className="text-2xl font-semibold text-foreground mb-2 tracking-tight">How can I assist you?</h1>
            <p className="text-sm text-muted-foreground max-w-sm">
              I can analyze patient records, generate reports, and visualize health trends.
            </p>
          </div>
        )}

        {/* Message List */}
        <div className={`space-y-6 min-h-full ${messages.length === 0 ? 'invisible' : 'visible'}`}>
          <AnimatePresence>
            {messages.map((message, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`flex max-w-[85%] ${message.role === 'user' ? 'flex-row-reverse' : 'flex-row'} gap-3`}>
                  <div className={`w-8 h-8 flex-shrink-0 flex items-center justify-center rounded-full ${message.role === 'user'
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-secondary text-secondary-foreground'
                    }`}>
                    {message.role === 'user' ? (
                      <User size={14} />
                    ) : (
                      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-circle">
                        <circle cx="12" cy="12" r="10" />
                      </svg>
                    )}
                  </div>
                  <div
                    className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${message.role === 'user'
                      ? 'bg-primary text-primary-foreground shadow-sm'
                      : 'bg-secondary/40 dark:bg-secondary/20 border border-border/40 text-foreground'
                      }`}
                  >
                    {message.role === 'assistant' ? (
                      <div className="prose prose-sm max-w-none text-foreground prose-headings:font-bold prose-headings:text-foreground prose-headings:mb-2 prose-headings:mt-3 first:prose-headings:mt-0 prose-p:leading-relaxed prose-p:my-2 prose-a:text-primary prose-a:font-semibold prose-strong:text-foreground prose-strong:font-semibold prose-ul:my-2 prose-ul:space-y-1 prose-ol:my-2 prose-ol:space-y-1 prose-li:my-0.5 prose-li:leading-relaxed prose-blockquote:border-l-primary prose-blockquote:bg-secondary/30 prose-blockquote:py-2 prose-blockquote:px-4 prose-blockquote:my-3 prose-hr:border-border prose-hr:my-4 prose-table:w-full prose-table:my-4 prose-thead:border-b-2 prose-thead:border-border prose-th:px-3 prose-th:py-2 prose-th:text-left prose-th:font-semibold prose-td:px-3 prose-td:py-2 prose-td:border-t prose-td:border-border">
                        <ReactMarkdown
                          remarkPlugins={[remarkGfm]}
                          components={{
                            code: ({ node, inline, children, ...props }: any) =>
                              inline ? (
                                <code className="bg-secondary/60 dark:bg-secondary/40 px-1.5 py-0.5 text-xs font-mono rounded border border-border/30" {...props}>
                                  {children}
                                </code>
                              ) : (
                                <code className="block bg-secondary/60 dark:bg-secondary/40 p-3 rounded-lg text-xs font-mono overflow-x-auto mb-2 border border-border/30" {...props}>
                                  {children}
                                </code>
                              ),
                            a: ({ href, children }) => (
                              <a href={href} className="text-primary hover:underline font-semibold decoration-2 underline-offset-2" target="_blank" rel="noopener noreferrer">
                                {children}
                              </a>
                            ),
                            h1: ({ children }) => <h1 className="text-lg font-bold mt-4 mb-2 first:mt-0">{children}</h1>,
                            h2: ({ children }) => <h2 className="text-base font-bold mt-3 mb-2 first:mt-0">{children}</h2>,
                            h3: ({ children }) => <h3 className="text-sm font-bold mt-3 mb-1.5 first:mt-0">{children}</h3>,
                            ul: ({ children }) => <ul className="list-disc list-inside space-y-1 my-2">{children}</ul>,
                            ol: ({ children }) => <ol className="list-decimal list-inside space-y-1 my-2">{children}</ol>,
                            li: ({ children }) => <li className="leading-relaxed ml-1">{children}</li>,
                            p: ({ children }) => <p className="my-2 leading-relaxed">{children}</p>,
                            strong: ({ children }) => <strong className="font-semibold text-foreground">{children}</strong>,
                            em: ({ children }) => <em className="italic text-foreground/90">{children}</em>,
                            blockquote: ({ children }) => (
                              <blockquote className="border-l-4 border-primary bg-secondary/30 py-2 px-4 my-3 italic">
                                {children}
                              </blockquote>
                            ),
                            hr: () => <hr className="border-border my-4" />,
                            table: ({ children }) => (
                              <div className="my-4 w-full overflow-hidden rounded-lg border border-border shadow-sm">
                                <div className="overflow-x-auto">
                                  <table className="w-full text-sm text-left">
                                    {children}
                                  </table>
                                </div>
                              </div>
                            ),
                            thead: ({ children }) => (
                              <thead className="bg-muted/50 text-xs uppercase text-muted-foreground font-semibold">
                                {children}
                              </thead>
                            ),
                            tbody: ({ children }) => <tbody className="divide-y divide-border bg-card">{children}</tbody>,
                            tr: ({ children }) => <tr className="hover:bg-muted/50 transition-colors even:bg-muted/20">{children}</tr>,
                            th: ({ children }) => (
                              <th className="px-4 py-3 font-medium whitespace-nowrap">
                                {children}
                              </th>
                            ),
                            td: ({ children }) => (
                              <td className="px-4 py-3 align-top">
                                {children}
                              </td>
                            ),
                          }}
                        >
                          {message.content.replace(/\\n/g, '\n')}
                        </ReactMarkdown>
                        {isLoading && index === messages.length - 1 && (
                          <span className="inline-block w-2 h-4 ml-1 bg-foreground/50 animate-pulse align-middle" />
                        )}
                      </div>
                    ) : (
                      <p className="whitespace-pre-wrap font-medium">{message.content}</p>
                    )}
                    {message.timestamp && !isLoading && (
                      <p className={`text-[10px] mt-2 font-medium opacity-60`}>
                        {message.timestamp.toLocaleTimeString()}
                      </p>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {isLoading && messages[messages.length - 1]?.role !== 'assistant' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex justify-start"
            >
              <div className="flex flex-row gap-3">
                <div className="w-8 h-8 flex-shrink-0 bg-secondary text-secondary-foreground flex items-center justify-center rounded-full">
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-circle">
                    <circle cx="12" cy="12" r="10" />
                  </svg>
                </div>
                <div className="bg-white px-4 py-3 border border-border/60 rounded-2xl rounded-tl-none shadow-sm flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-foreground/40 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-1.5 h-1.5 bg-foreground/40 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-1.5 h-1.5 bg-foreground/40 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </motion.div>
          )}
        </div>

        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 bg-background/50 backdrop-blur-sm border-t border-border/40 z-10">
        {showRecommendations && recommendedQueries.length > 0 && messages.length === 0 && (
          <div className="mb-4">
            <RecommendedQueries
              queries={recommendedQueries}
              onSelectQuery={handleSelectQuery}
              role={role}
            />
          </div>
        )}
        <div className="flex items-end gap-2 relative">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder={placeholder}
            className="w-full bg-secondary/30 hover:bg-secondary/50 focus:bg-background border-none rounded-xl px-4 py-3 pr-12 text-sm focus:ring-1 focus:ring-primary/20 outline-none resize-none min-h-[48px] max-h-32 transition-colors scrollbar-hide"
            rows={1}
          />

          <div className="absolute right-2 bottom-2">
            <button
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
              className="p-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 disabled:opacity-0 disabled:pointer-events-none transition-all shadow-sm"
            >
              <ArrowUp size={18} strokeWidth={2.5} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
