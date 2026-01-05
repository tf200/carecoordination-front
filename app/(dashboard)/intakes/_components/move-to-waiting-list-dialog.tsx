"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { XCircle, UserPlus, Loader2, AlertTriangle, ArrowRight, Clock } from "lucide-react";
import { moveToWaitingList } from "@/lib/services/intakes";
import { WaitingListPriority, Intake } from "../types";

interface MoveToWaitingListDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    intake: Intake | null;
    onSuccess?: () => void;
}

const priorityConfig: Record<WaitingListPriority, { label: string; color: string; bgColor: string }> = {
    low: {
        label: "Laag",
        color: "text-green-400",
        bgColor: "bg-green-500/10",
    },
    normal: {
        label: "Normaal",
        color: "text-blue-400",
        bgColor: "bg-blue-500/10",
    },
    high: {
        label: "Hoog",
        color: "text-red-400",
        bgColor: "bg-red-500/10",
    },
};

export function MoveToWaitingListDialog({
    open,
    onOpenChange,
    intake,
    onSuccess,
}: MoveToWaitingListDialogProps) {
    const [priority, setPriority] = useState<WaitingListPriority>("normal");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async () => {
        if (!intake) return;

        setIsSubmitting(true);
        setError(null);

        try {
            await moveToWaitingList({
                intakeFormId: intake.id,
                waitingListPriority: priority,
            });

            onOpenChange(false);
            onSuccess?.();
        } catch (err: any) {
            console.error("Failed to move to waiting list:", err);
            setError(err.response?.data?.message || "Kon niet verplaatsen naar wachtlijst");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleOpenChange = (newOpen: boolean) => {
        if (!newOpen) {
            setPriority("normal");
            setError(null);
        }
        onOpenChange(newOpen);
    };

    if (!intake) return null;

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogContent className="sm:max-w-[450px] bg-background border-border">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                >
                    <DialogHeader className="space-y-3">
                        <DialogTitle className="text-2xl font-bold text-foreground">
                            Verplaatsen naar Wachtlijst
                        </DialogTitle>
                        <DialogDescription className="text-muted-foreground">
                            Verplaats deze cliënt van intake naar de wachtlijst
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-6 mt-6">
                        {/* Client Info */}
                        <div className="p-4 rounded-lg bg-muted/50 border border-border">
                            <div className="flex items-center gap-3">
                                <div className="p-2 rounded-lg bg-purple-500/20">
                                    <UserPlus className="h-5 w-5 text-purple-400" />
                                </div>
                                <div>
                                    <p className="text-foreground font-medium">
                                        {intake.clientFirstName} {intake.clientLastName}
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        BSN: {intake.clientBsn}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Priority Selection */}
                        <div className="space-y-3">
                            <Label className="text-foreground">Prioriteit op Wachtlijst *</Label>
                            <Select value={priority} onValueChange={(v) => setPriority(v as WaitingListPriority)}>
                                <SelectTrigger className="bg-muted border-input text-foreground">
                                    <SelectValue placeholder="Selecteer prioriteit" />
                                </SelectTrigger>
                                <SelectContent className="bg-popover border-border">
                                    {(Object.keys(priorityConfig) as WaitingListPriority[]).map((p) => {
                                        const config = priorityConfig[p];
                                        return (
                                            <SelectItem
                                                key={p}
                                                value={p}
                                                className="text-foreground hover:bg-accent hover:text-accent-foreground"
                                            >
                                                <div className="flex items-center gap-2">
                                                    <div className={`w-2 h-2 rounded-full ${config.bgColor} ${config.color}`} />
                                                    <span className={config.color}>{config.label}</span>
                                                </div>
                                            </SelectItem>
                                        );
                                    })}
                                </SelectContent>
                            </Select>
                            <p className="text-xs text-muted-foreground">
                                Hogere prioriteit betekent eerder aan de beurt voor plaatsing
                            </p>
                        </div>

                        {/* Error Message */}
                        {error && (
                            <motion.div
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg"
                            >
                                <div className="flex items-center gap-2 text-red-400 text-sm">
                                    <AlertTriangle className="h-4 w-4" />
                                    <span>{error}</span>
                                </div>
                            </motion.div>
                        )}

                        {/* Actions */}
                        <div className="flex flex-col sm:flex-row justify-end gap-3 pt-4 border-t border-border">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => handleOpenChange(false)}
                                disabled={isSubmitting}
                                className="border-border text-muted-foreground hover:text-foreground"
                            >
                                <XCircle className="h-4 w-4 mr-2" />
                                Annuleren
                            </Button>
                            <Button
                                type="button"
                                onClick={handleSubmit}
                                disabled={isSubmitting}
                                className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white"
                            >
                                {isSubmitting ? (
                                    <>
                                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                        Bezig...
                                    </>
                                ) : (
                                    <>
                                        <ArrowRight className="h-4 w-4 mr-2" />
                                        Naar Wachtlijst
                                    </>
                                )}
                            </Button>
                        </div>
                    </div>
                </motion.div>
            </DialogContent>
        </Dialog>
    );
}
