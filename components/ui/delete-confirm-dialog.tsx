"use client";

import { useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Trash2, XCircle, CheckCircle, Loader2, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface DeleteConfirmDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    title: string;
    description: string;
    itemName?: string;
    onConfirm: () => Promise<void>;
    onSuccess?: () => void;
}

export function DeleteConfirmDialog({
    open,
    onOpenChange,
    title,
    description,
    itemName,
    onConfirm,
    onSuccess,
}: DeleteConfirmDialogProps) {
    const [isDeleting, setIsDeleting] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleDelete = async () => {
        try {
            setIsDeleting(true);
            setError(null);
            await onConfirm();
            setSuccess(true);
            setTimeout(() => {
                setSuccess(false);
                onOpenChange(false);
                onSuccess?.();
                setIsDeleting(false);
            }, 1500);
        } catch (err: any) {
            setError(err?.message || "Er is een fout opgetreden");
            setIsDeleting(false);
        }
    };

    const handleClose = () => {
        if (!isDeleting) {
            setError(null);
            setSuccess(false);
            onOpenChange(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={handleClose}>
            <DialogContent className="sm:max-w-[425px] bg-gradient-to-br from-slate-900 to-slate-950 border-slate-800">
                <AnimatePresence mode="wait">
                    {success ? (
                        <motion.div
                            key="success"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            className="py-8 text-center space-y-4"
                        >
                            <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ type: "spring", duration: 0.5 }}
                                className="mx-auto w-16 h-16 rounded-full bg-gradient-to-r from-green-500/20 to-emerald-500/20 flex items-center justify-center"
                            >
                                <CheckCircle className="h-8 w-8 text-emerald-400" />
                            </motion.div>
                            <div className="space-y-2">
                                <h3 className="text-xl font-bold text-white">Succesvol verwijderd!</h3>
                                {itemName && (
                                    <p className="text-slate-400 text-sm">{itemName} is verwijderd.</p>
                                )}
                            </div>
                            <Sparkles className="h-5 w-5 text-amber-400 mx-auto" />
                        </motion.div>
                    ) : (
                        <motion.div
                            key="confirm"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="space-y-6"
                        >
                            <DialogHeader>
                                <div className="flex items-center gap-3">
                                    <div className="p-2.5 rounded-xl bg-gradient-to-r from-red-500/20 to-orange-500/20">
                                        <AlertTriangle className="w-6 h-6 text-red-400" />
                                    </div>
                                    <div>
                                        <DialogTitle className="text-xl font-bold text-white">
                                            {title}
                                        </DialogTitle>
                                        <DialogDescription className="text-slate-400 mt-1">
                                            {description}
                                        </DialogDescription>
                                    </div>
                                </div>
                            </DialogHeader>

                            {itemName && (
                                <div className="p-4 bg-slate-800/50 rounded-lg border border-slate-700">
                                    <p className="text-sm text-slate-400">Te verwijderen item:</p>
                                    <p className="font-semibold text-white mt-1">{itemName}</p>
                                </div>
                            )}

                            {error && (
                                <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
                                    <p className="text-sm text-red-400">{error}</p>
                                </div>
                            )}

                            <div className="flex justify-end gap-3">
                                <Button
                                    type="button"
                                    onClick={handleClose}
                                    variant="outline"
                                    disabled={isDeleting}
                                    className="border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800"
                                >
                                    <XCircle className="h-4 w-4 mr-2" />
                                    Annuleren
                                </Button>
                                <Button
                                    type="button"
                                    onClick={handleDelete}
                                    disabled={isDeleting}
                                    className="bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white"
                                >
                                    {isDeleting ? (
                                        <>
                                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                            Verwijderen...
                                        </>
                                    ) : (
                                        <>
                                            <Trash2 className="h-4 w-4 mr-2" />
                                            Verwijderen
                                        </>
                                    )}
                                </Button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </DialogContent>
        </Dialog>
    );
}
