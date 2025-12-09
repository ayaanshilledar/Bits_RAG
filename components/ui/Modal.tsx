'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, AlertTriangle } from 'lucide-react';

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    description: string;
    confirmText?: string;
    cancelText?: string;
    variant?: 'danger' | 'default';
    position?: 'center' | 'bottom-right';
    isLoading?: boolean;
}

export function Modal({
    isOpen,
    onClose,
    onConfirm,
    title,
    description,
    confirmText = 'Confirm',
    cancelText = 'Cancel',
    variant = 'default',
    position = 'center',
    isLoading = false,
}: ModalProps) {
    const positionClasses = {
        center: 'fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2',
        'bottom-right': 'fixed right-6 bottom-6',
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50"
                    />

                    {/* Modal Content */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: -20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: -20 }}
                        className={`${positionClasses[position]} z-50 w-full max-w-md p-6 bg-card border border-border shadow-lg rounded-xl`}
                    >
                        <div className="flex items-center gap-4 mb-4">
                            {variant === 'danger' && (
                                <div className="p-2 bg-destructive/10 text-destructive rounded-full">
                                    <AlertTriangle size={24} />
                                </div>
                            )}
                            <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
                        </div>

                        <p className="text-muted-foreground mb-6 leading-relaxed">
                            {description}
                        </p>

                        <div className="flex justify-end gap-3">
                            <button
                                onClick={onClose}
                                disabled={isLoading}
                                className="px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary rounded-lg transition-colors disabled:opacity-50"
                            >
                                {cancelText}
                            </button>
                            <button
                                onClick={onConfirm}
                                disabled={isLoading}
                                className={`px-4 py-2 text-sm font-medium text-white rounded-lg transition-opacity disabled:opacity-50 flex items-center gap-2
                  ${variant === 'danger' ? 'bg-destructive hover:opacity-90' : 'bg-primary hover:opacity-90'}
                `}
                            >
                                {isLoading && (
                                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                )}
                                {confirmText}
                            </button>
                        </div>

                        <button
                            onClick={onClose}
                            disabled={isLoading}
                            className="absolute right-4 top-4 text-muted-foreground hover:text-foreground transition-colors"
                        >
                            <X size={20} />
                        </button>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
