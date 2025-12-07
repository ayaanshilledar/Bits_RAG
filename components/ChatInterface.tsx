'use client';

import { useState, useRef, useEffect } from 'react';
import { Send, Mic, MicOff } from 'lucide-react';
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
    <div className="flex flex-col h-full bg-dark-surface rounded-lg border border-dark-border overflow-hidden">
      {title && (
        <div className="px-4 py-3 border-b border-dark-border bg-dark-card">
          <h3 className="text-lg font-semibold text-neon-cyan">{title}</h3>
        </div>
      )}
      
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <AnimatePresence>
          {messages.map((message, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] rounded-lg p-3 ${
                  message.role === 'user'
                    ? 'bg-neon-cyan/20 text-neon-cyan border border-neon-cyan/30'
                    : 'bg-dark-card text-gray-200 border border-dark-border'
                }`}
              >
                {message.role === 'assistant' ? (
                  <div className="prose prose-invert prose-sm max-w-none">
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm]}
                      components={{
                        p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
                        h1: ({ children }) => <h1 className="text-xl font-bold mb-2 text-white">{children}</h1>,
                        h2: ({ children }) => <h2 className="text-lg font-bold mb-2 text-white">{children}</h2>,
                        h3: ({ children }) => <h3 className="text-md font-bold mb-2 text-white">{children}</h3>,
                        ul: ({ children }) => <ul className="list-disc list-inside mb-2 space-y-1">{children}</ul>,
                        ol: ({ children }) => <ol className="list-decimal list-inside mb-2 space-y-1">{children}</ol>,
                        li: ({ children }) => <li className="ml-2">{children}</li>,
                        code: ({ node, inline, children, ...props }: any) => 
                          inline ? (
                            <code className="bg-dark-surface px-1.5 py-0.5 rounded text-neon-cyan text-sm font-mono" {...props}>
                              {children}
                            </code>
                          ) : (
                            <code className="block bg-dark-surface p-3 rounded-lg text-neon-cyan text-sm font-mono overflow-x-auto mb-2" {...props}>
                              {children}
                            </code>
                          ),
                        pre: ({ children }) => <pre className="mb-2">{children}</pre>,
                        blockquote: ({ children }) => (
                          <blockquote className="border-l-4 border-neon-cyan pl-4 italic my-2 text-gray-300">
                            {children}
                          </blockquote>
                        ),
                        strong: ({ children }) => <strong className="font-bold text-white">{children}</strong>,
                        em: ({ children }) => <em className="italic">{children}</em>,
                        a: ({ href, children }) => (
                          <a href={href} className="text-neon-cyan hover:text-neon-pink underline" target="_blank" rel="noopener noreferrer">
                            {children}
                          </a>
                        ),
                        table: ({ children }) => (
                          <div className="overflow-x-auto my-2">
                            <table className="min-w-full border border-dark-border">
                              {children}
                            </table>
                          </div>
                        ),
                        thead: ({ children }) => <thead className="bg-dark-surface">{children}</thead>,
                        tbody: ({ children }) => <tbody>{children}</tbody>,
                        tr: ({ children }) => <tr className="border-b border-dark-border">{children}</tr>,
                        th: ({ children }) => <th className="px-4 py-2 text-left font-semibold text-neon-cyan">{children}</th>,
                        td: ({ children }) => <td className="px-4 py-2">{children}</td>,
                        hr: () => <hr className="border-dark-border my-4" />,
                      }}
                    >
                      {message.content}
                    </ReactMarkdown>
                  </div>
                ) : (
                  <p className="whitespace-pre-wrap">{message.content}</p>
                )}
                {message.timestamp && (
                  <p className="text-xs text-gray-500 mt-2">
                    {message.timestamp.toLocaleTimeString()}
                  </p>
                )}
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
            <div className="bg-dark-card rounded-lg p-3 border border-dark-border">
              <div className="flex space-x-2">
                <div className="w-2 h-2 bg-neon-cyan rounded-full animate-bubble"></div>
                <div className="w-2 h-2 bg-neon-cyan rounded-full animate-bubble" style={{ animationDelay: '0.2s' }}></div>
                <div className="w-2 h-2 bg-neon-cyan rounded-full animate-bubble" style={{ animationDelay: '0.4s' }}></div>
              </div>
            </div>
          </motion.div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 border-t border-dark-border bg-dark-card">
        {showRecommendations && recommendedQueries.length > 0 && messages.length === 0 && (
          <div className="mb-3">
            <RecommendedQueries 
              queries={recommendedQueries} 
              onSelectQuery={handleSelectQuery}
              role={role}
            />
          </div>
        )}
        <div className="flex items-end gap-2">
          <button
            onClick={() => setIsRecording(!isRecording)}
            className={`p-2 rounded-lg transition-all ${
              isRecording
                ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                : 'bg-dark-surface text-gray-400 border border-dark-border hover:border-neon-cyan'
            }`}
          >
            {isRecording ? <MicOff size={20} /> : <Mic size={20} />}
          </button>
          
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder={placeholder}
            className="flex-1 bg-dark-surface border border-dark-border rounded-lg px-4 py-2 
                     text-white placeholder-gray-500 focus:outline-none focus:border-neon-cyan 
                     focus:ring-1 focus:ring-neon-cyan resize-none min-h-[44px] max-h-32"
            rows={1}
          />
          
          <button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="p-2 bg-neon-cyan/20 text-neon-cyan border border-neon-cyan/30 
                     rounded-lg hover:bg-neon-cyan/30 transition-all disabled:opacity-50 
                     disabled:cursor-not-allowed"
          >
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}

