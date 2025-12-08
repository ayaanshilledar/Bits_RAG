'use client';

import { useState, useRef, useEffect } from 'react';
import { Send, Mic, MicOff, Bot, User } from 'lucide-react';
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
  placeholder = "Type your message...",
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

    // Add user message first
    setMessages((prev) => {
      const newMessages = [...prev, userMessage];

      // Create placeholder for streaming response
      const assistantMessage: Message = {
        role: 'assistant',
        content: '',
        timestamp: new Date(),
      };
      const finalMessages = [...newMessages, assistantMessage];
      const assistantIndex = finalMessages.length - 1;

      // Process query asynchronously
      (async () => {
        try {
          // Try streaming first if enabled and patientId is available
          if (useStreaming && (patientId || new URLSearchParams(window.location.search).get('patientId'))) {
            try {
              await handleStreamingQuery(currentInput, assistantIndex);
            } catch (streamError) {
              // Fallback to non-streaming
              console.warn('Streaming failed, falling back:', streamError);
              const response = await onSendMessage(currentInput);
              setMessages((prev) => {
                const updated = [...prev];
                if (updated[assistantIndex] && updated[assistantIndex].role === 'assistant') {
                  updated[assistantIndex] = {
                    ...updated[assistantIndex],
                    content: response,
                  };
                }
                return updated;
              });
            }
          } else {
            // Direct response (non-streaming)
            const response = await onSendMessage(currentInput);
            setMessages((prev) => {
              const updated = [...prev];
              if (updated[assistantIndex] && updated[assistantIndex].role === 'assistant') {
                updated[assistantIndex] = {
                  ...updated[assistantIndex],
                  content: response,
                };
              }
              return updated;
            });
          }
        } catch (error) {
          setMessages((prev) => {
            const updated = [...prev];
            if (updated[assistantIndex] && updated[assistantIndex].role === 'assistant') {
              updated[assistantIndex] = {
                ...updated[assistantIndex],
                content: 'Sorry, I encountered an error. Please try again.',
              };
            }
            return updated;
          });
        } finally {
          setIsLoading(false);
        }
      })();

      return finalMessages;
    });
  };

  const handleStreamingQuery = async (query: string, assistantIndex: number) => {
    // Use patientId from props or try to get from URL
    const currentPatientId = patientId || new URLSearchParams(window.location.search).get('patientId');
    const currentRole = role || (window.location.pathname.includes('/doctor') ? 'doctor' : 'patient');

    if (!currentPatientId) {
      throw new Error('Patient ID required for streaming');
    }

    if (!useStreaming) {
      throw new Error('Streaming disabled');
    }

    const response = await fetch('/api/query/stream', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query,
        patientId: currentPatientId,
        role: currentRole,
        mode: 'mix',
        simplified: currentRole === 'patient',
      }),
    });

    if (!response.ok) {
      throw new Error(`Streaming failed: ${response.statusText}`);
    }

    const reader = response.body?.getReader();
    const decoder = new TextDecoder();

    if (!reader) {
      throw new Error('No reader available');
    }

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
                const updated = [...prev];
                // Find the assistant message by index and role
                if (updated[assistantIndex] && updated[assistantIndex].role === 'assistant') {
                  updated[assistantIndex] = {
                    ...updated[assistantIndex],
                    content: (updated[assistantIndex].content || '') + data.content,
                  };
                }
                return updated;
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
    <div className="flex flex-col h-full bg-white border border-border overflow-hidden shadow-sm">
      {title && (
        <div className="px-6 py-4 border-b border-border bg-white flex items-center justify-between">
          <h3 className="text-lg font-bold text-primary uppercase tracking-wide">{title}</h3>
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        <AnimatePresence>
          {messages.map((message, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`flex max-w-[85%] ${message.role === 'user' ? 'flex-row-reverse' : 'flex-row'} gap-4`}>
                <div className={`w-8 h-8 flex-shrink-0 flex items-center justify-center rounded-none ${message.role === 'user'
                    ? 'bg-secondary'
                    : 'bg-primary'
                  }`}>
                  {message.role === 'user' ? (
                    <User size={16} className="text-primary" />
                  ) : (
                    <Bot size={16} className="text-white" />
                  )}
                </div>
                <div
                  className={`p-4 shadow-sm ${message.role === 'user'
                      ? 'bg-secondary text-primary font-medium'
                      : 'bg-surface border border-border text-primary'
                    }`}
                >
                  {message.role === 'assistant' ? (
                    <div className="prose prose-sm max-w-none text-primary">
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        components={{
                          p: ({ children }) => <p className="mb-3 last:mb-0 leading-relaxed font-sans">{children}</p>,
                          h1: ({ children }) => <h1 className="text-xl font-bold mb-3 text-primary uppercase tracking-wide">{children}</h1>,
                          h2: ({ children }) => <h2 className="text-lg font-bold mb-3 text-primary uppercase tracking-wide">{children}</h2>,
                          h3: ({ children }) => <h3 className="text-md font-bold mb-2 text-primary uppercase tracking-wide">{children}</h3>,
                          ul: ({ children }) => <ul className="list-disc list-inside mb-3 space-y-1">{children}</ul>,
                          ol: ({ children }) => <ol className="list-decimal list-inside mb-3 space-y-1">{children}</ol>,
                          li: ({ children }) => <li className="ml-2">{children}</li>,
                          code: ({ node, inline, children, ...props }: any) =>
                            inline ? (
                              <code className="bg-white px-1.5 py-0.5 border border-border text-primary text-sm font-mono font-bold" {...props}>
                                {children}
                              </code>
                            ) : (
                              <code className="block bg-white p-4 border border-border text-primary text-sm font-mono overflow-x-auto mb-3" {...props}>
                                {children}
                              </code>
                            ),
                          pre: ({ children }) => <pre className="mb-3">{children}</pre>,
                          blockquote: ({ children }) => (
                            <blockquote className="border-l-4 border-secondary pl-4 italic my-3 text-muted">
                              {children}
                            </blockquote>
                          ),
                          strong: ({ children }) => <strong className="font-bold text-primary">{children}</strong>,
                          em: ({ children }) => <em className="italic">{children}</em>,
                          a: ({ href, children }) => (
                            <a href={href} className="text-primary border-b-2 border-secondary hover:bg-secondary/10 transition-colors font-bold no-underline" target="_blank" rel="noopener noreferrer">
                              {children}
                            </a>
                          ),
                          table: ({ children }) => (
                            <div className="overflow-x-auto my-3">
                              <table className="min-w-full border border-border bg-white">
                                {children}
                              </table>
                            </div>
                          ),
                          thead: ({ children }) => <thead className="bg-surface border-b border-border">{children}</thead>,
                          tbody: ({ children }) => <tbody>{children}</tbody>,
                          tr: ({ children }) => <tr className="border-b border-border last:border-0">{children}</tr>,
                          th: ({ children }) => <th className="px-4 py-3 text-left font-bold text-primary uppercase text-xs tracking-wider">{children}</th>,
                          td: ({ children }) => <td className="px-4 py-3 text-sm text-primary">{children}</td>,
                          hr: () => <hr className="border-border my-4" />,
                        }}
                      >
                        {message.content}
                      </ReactMarkdown>
                    </div>
                  ) : (
                    <p className="whitespace-pre-wrap">{message.content}</p>
                  )}
                  {message.timestamp && (
                    <p className={`text-[10px] mt-2 uppercase tracking-wider font-bold ${message.role === 'user' ? 'text-primary/70' : 'text-muted'
                      }`}>
                      {message.timestamp.toLocaleTimeString()}
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex justify-start"
          >
            <div className="flex flex-row gap-4">
              <div className="w-8 h-8 flex-shrink-0 bg-primary flex items-center justify-center">
                <Bot size={16} className="text-white" />
              </div>
              <div className="bg-surface p-4 border border-border">
                <div className="flex space-x-2">
                  <div className="w-2 h-2 bg-primary rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <div className="p-6 border-t border-border bg-white">
        {showRecommendations && recommendedQueries.length > 0 && messages.length === 0 && (
          <div className="mb-4">
            <RecommendedQueries
              queries={recommendedQueries}
              onSelectQuery={handleSelectQuery}
              role={role}
            />
          </div>
        )}
        <div className="flex items-end gap-3">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder={placeholder}
            className="flex-1 bg-surface border border-border px-4 py-3 
                     text-primary placeholder-muted focus:outline-none focus:border-secondary 
                     focus:ring-1 focus:ring-secondary resize-none min-h-[50px] max-h-32 transition-all font-sans"
            rows={1}
          />

          <button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="p-3 bg-secondary text-primary font-bold uppercase tracking-wider 
                     hover:bg-secondary/90 transition-all disabled:opacity-50 
                     disabled:cursor-not-allowed flex items-center justify-center h-[50px] w-[50px]"
          >
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}

