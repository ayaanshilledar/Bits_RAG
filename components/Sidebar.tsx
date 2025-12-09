'use client';

import { Plus, MessageSquare, Trash2, X, Loader2, ChevronLeft, ChevronRight, History } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface ChatSession {
    id: string;
    title: string;
    createdAt: string;
}

interface SidebarProps {
    isOpen: boolean;
    onClose: () => void;
    onNewChat: () => void;
    onSelectSession: (sessionId: string) => void;
    onDeleteRequest: (sessionId: string) => void;
    currentSessionId: string;
    sessions: ChatSession[];
    isLoading: boolean;
    isCollapsed: boolean;
    toggleCollapse: () => void;
}

export function Sidebar({
    isOpen,
    onClose,
    onNewChat,
    onSelectSession,
    onDeleteRequest,
    currentSessionId,
    sessions,
    isLoading,
    isCollapsed,
    toggleCollapse
}: SidebarProps) {
    return (
        <>
            {/* Mobile Overlay */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 md:hidden"
                    />
                )}
            </AnimatePresence>

            {/* Sidebar Container */}
            <motion.div
                className={`fixed md:relative inset-y-0 left-0 z-50 bg-secondary/30 border-r border-border/40 flex flex-col transform transition-all duration-300 ease-in-out font-sans
          ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
          ${isCollapsed ? 'w-20' : 'w-72'}
        `}
            >
                <div className="flex flex-col h-full flex-1 min-h-0">

                    {/* 1. Header & Logo & Toggle */}
                    <div className={`pt-6 pb-2 px-4 flex items-center ${isCollapsed ? 'justify-center flex-col gap-4' : 'justify-between'}`}>
                        <div className="flex items-center gap-3 overflow-hidden">
                            <div className="w-8 h-8 flex-shrink-0 bg-primary/10 text-primary flex items-center justify-center rounded-xl">
                                {/* Circle Logo */}
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                    <circle cx="12" cy="12" r="10" />
                                </svg>
                            </div>
                            {!isCollapsed && (
                                <div className="flex items-center gap-2">
                                    <span className="font-bold text-lg tracking-tight whitespace-nowrap">BITS-GPT</span>
                                    <button
                                        onClick={toggleCollapse}
                                        className="p-1 text-muted-foreground hover:text-foreground hover:bg-secondary/50 rounded-md transition-colors"
                                        title="Collapse Sidebar"
                                    >
                                        <ChevronLeft size={16} />
                                    </button>
                                </div>
                            )}
                        </div>

                        {isCollapsed && (
                            <button
                                onClick={toggleCollapse}
                                className="p-1 text-muted-foreground hover:text-foreground hover:bg-secondary/50 rounded-md transition-colors"
                                title="Expand Sidebar"
                            >
                                <ChevronRight size={16} />
                            </button>
                        )}

                        {/* Mobile Close */}
                        <button
                            onClick={onClose}
                            className="md:hidden p-2 text-muted-foreground hover:text-foreground"
                        >
                            <X size={20} />
                        </button>
                    </div>

                    {/* 2. New Chat Button */}
                    <div className="px-4 py-4">
                        <button
                            onClick={() => {
                                onNewChat();
                                if (window.innerWidth < 768) onClose();
                            }}
                            className={`w-full flex items-center justify-center gap-2 bg-primary text-primary-foreground rounded-xl hover:opacity-90 transition-all font-medium shadow-sm ring-1 ring-primary/20
                ${isCollapsed ? 'p-3 aspect-square' : 'py-3 px-4'}
              `}
                            title="New Chat"
                        >
                            <Plus size={18} strokeWidth={2.5} />
                            {!isCollapsed && <span>New Chat</span>}
                        </button>
                    </div>

                    {/* 3. History Group */}
                    <div className="flex-1 overflow-y-auto px-3 min-h-0">

                        {!isCollapsed && sessions.length > 0 && (
                            <div className="px-2 pb-2 text-[10px] font-bold text-muted-foreground/70 uppercase tracking-wider flex items-center gap-2">
                                <span>History</span>
                            </div>
                        )}

                        {isCollapsed && sessions.length > 0 && (
                            <div className="flex justify-center pb-2 text-muted-foreground">
                                <History size={16} />
                            </div>
                        )}

                        <div className={`space-y-1 ${isCollapsed ? 'flex flex-col items-center' : ''}`}>
                            {isLoading && sessions.length === 0 ? (
                                <div className="flex justify-center py-8">
                                    <Loader2 className="animate-spin text-muted-foreground opacity-50" />
                                </div>
                            ) : sessions.length === 0 ? (
                                <div className={`text-center py-10 text-sm text-muted-foreground/60 ${isCollapsed ? 'hidden' : 'block'}`}>
                                    <p>No recent chats</p>
                                </div>
                            ) : (
                                sessions.map((session) => (
                                    <div
                                        key={session.id}
                                        className={`group relative flex items-center rounded-xl cursor-pointer transition-all duration-200 border border-transparent
                      ${currentSessionId === session.id
                                                ? 'bg-background text-foreground shadow-sm border-border/50'
                                                : 'hover:bg-secondary/50 text-muted-foreground hover:text-foreground hover:border-border/30'
                                            } 
                      ${isCollapsed ? 'justify-center p-2.5 w-10 h-10' : 'gap-3 p-3'}
                    `}
                                        onClick={() => {
                                            onSelectSession(session.id);
                                            if (window.innerWidth < 768) onClose();
                                        }}
                                        title={isCollapsed ? session.title : undefined}
                                    >
                                        <MessageSquare size={16} className="shrink-0 opacity-70 group-hover:opacity-100 transition-opacity" />

                                        {!isCollapsed && (
                                            <>
                                                <div className="flex-1 truncate text-xs font-medium">
                                                    {session.title || 'Untitled Chat'}
                                                </div>
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        onDeleteRequest(session.id);
                                                    }}
                                                    className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-destructive/10 rounded-lg text-muted-foreground hover:text-destructive transition-all"
                                                    title="Delete chat"
                                                >
                                                    <Trash2 size={13} />
                                                </button>
                                            </>
                                        )}
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Footer - No Toggle Button anymore */}
                    <div className="p-4" />

                </div>
            </motion.div>
        </>
    );
}
