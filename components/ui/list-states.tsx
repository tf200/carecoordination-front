"use client";

import { motion } from "framer-motion";
import { FileText, Plus, Loader2, AlertCircle, LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EmptyStateProps {
    icon?: LucideIcon;
    title: string;
    description: string;
    actionLabel?: string;
    onAction?: () => void;
}

export function EmptyState({
    icon: Icon = FileText,
    title,
    description,
    actionLabel,
    onAction,
}: EmptyStateProps) {
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-20"
        >
            <div className="mx-auto w-24 h-24 bg-slate-800/50 rounded-full flex items-center justify-center mb-4">
                <Icon className="h-12 w-12 text-slate-600" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">{title}</h3>
            <p className="text-slate-400 mb-6">{description}</p>
            {actionLabel && onAction && (
                <Button onClick={onAction} className="bg-gradient-to-r from-purple-600 to-pink-600">
                    <Plus className="h-4 w-4 mr-2" />
                    {actionLabel}
                </Button>
            )}
        </motion.div>
    );
}

interface LoadingStateProps {
    title?: string;
    description?: string;
}

export function LoadingState({
    title = "Laden...",
    description = "Gegevens worden opgehaald",
}: LoadingStateProps) {
    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20"
        >
            <div className="mx-auto w-24 h-24 bg-slate-800/50 rounded-full flex items-center justify-center mb-4">
                <Loader2 className="h-12 w-12 text-purple-400 animate-spin" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">{title}</h3>
            <p className="text-slate-400">{description}</p>
        </motion.div>
    );
}

interface ErrorStateProps {
    title?: string;
    message: string;
    onRetry?: () => void;
    retryLabel?: string;
}

export function ErrorState({
    title = "Fout opgetreden",
    message,
    onRetry,
    retryLabel = "Opnieuw proberen",
}: ErrorStateProps) {
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-20"
        >
            <div className="mx-auto w-24 h-24 bg-red-500/10 rounded-full flex items-center justify-center mb-4">
                <AlertCircle className="h-12 w-12 text-red-400" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">{title}</h3>
            <p className="text-slate-400 mb-6">{message}</p>
            {onRetry && (
                <Button onClick={onRetry} className="bg-gradient-to-r from-purple-600 to-pink-600">
                    {retryLabel}
                </Button>
            )}
        </motion.div>
    );
}
