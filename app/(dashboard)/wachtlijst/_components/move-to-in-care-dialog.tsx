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
import { Input } from "@/components/ui/input";
import { XCircle, ArrowRight, Loader2, AlertTriangle, Calendar, UserCheck } from "lucide-react";
import { moveToInCare } from "@/lib/services/waiting-list";
import { WaitingListClient } from "../types";

interface MoveToInCareDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    client: WaitingListClient | null;
    onSuccess?: () => void;
}

export function MoveToInCareDialog({
    open,
    onOpenChange,
    client,
    onSuccess,
}: MoveToInCareDialogProps) {
    const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
    const [ambulatoryHours, setAmbulatoryHours] = useState<string>("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async () => {
        if (!client) return;

        setIsSubmitting(true);
        setError(null);

        try {
            await moveToInCare(client.id, {
                careStartDate: new Date(startDate).toISOString(),
                ambulatoryHoursPerWeek: ambulatoryHours ? parseFloat(ambulatoryHours) : undefined,
            });

            onOpenChange(false);
            onSuccess?.();
            setStartDate(new Date().toISOString().split('T')[0]);
            setAmbulatoryHours("");
        } catch (err: any) {
            console.error("Failed to move to care:", err);
            setError(err.response?.data?.message || err.message || "Kon niet verplaatsen naar in zorg");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleOpenChange = (newOpen: boolean) => {
        if (!newOpen) {
            setError(null);
        }
        onOpenChange(newOpen);
    };

    if (!client) return null;

    const isAmbulatory = client.careType === "ambulatory_care";

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogContent className="sm:max-w-[450px] bg-gradient-to-br from-slate-900 to-slate-950 border-slate-800">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                >
                    <DialogHeader className="space-y-3">
                        <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-white to-purple-200 bg-clip-text text-transparent">
                            Start Zorg
                        </DialogTitle>
                        <DialogDescription className="text-slate-400">
                            Verplaats cliënt naar actief in zorg
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-6 mt-6">
                        {/* Client Info */}
                        <div className="p-4 rounded-lg bg-slate-800/30 border border-slate-700/50">
                            <div className="flex items-center gap-3">
                                <div className="p-2 rounded-lg bg-gradient-to-r from-emerald-500/20 to-green-500/20">
                                    <UserCheck className="h-5 w-5 text-emerald-400" />
                                </div>
                                <div>
                                    <p className="text-white font-medium">
                                        {client.firstName} {client.lastName}
                                    </p>
                                    <p className="text-sm text-slate-400">
                                        BSN: {client.bsn}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Start Date */}
                        <div className="space-y-3">
                            <Label className="text-slate-300">Startdatum Zorg *</Label>
                            <div className="relative">
                                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                                <Input
                                    type="date"
                                    value={startDate}
                                    onChange={(e) => setStartDate(e.target.value)}
                                    className="pl-10 bg-slate-800/50 border-slate-700 text-white"
                                />
                            </div>
                        </div>

                        {/* Ambulatory Hours (Conditional) */}
                        {isAmbulatory && (
                            <div className="space-y-3">
                                <Label className="text-slate-300">Uren per week *</Label>
                                <Input
                                    type="number"
                                    min="0"
                                    step="0.5"
                                    value={ambulatoryHours}
                                    onChange={(e) => setAmbulatoryHours(e.target.value)}
                                    placeholder="Bijv. 2.5"
                                    className="bg-slate-800/50 border-slate-700 text-white"
                                />
                            </div>
                        )}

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
                        <div className="flex flex-col sm:flex-row justify-end gap-3 pt-4 border-t border-slate-800">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => handleOpenChange(false)}
                                disabled={isSubmitting}
                                className="border-slate-700 text-slate-300 hover:text-white"
                            >
                                <XCircle className="h-4 w-4 mr-2" />
                                Annuleren
                            </Button>
                            <Button
                                type="button"
                                onClick={handleSubmit}
                                disabled={isSubmitting || (isAmbulatory && !ambulatoryHours)}
                                className="bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white"
                            >
                                {isSubmitting ? (
                                    <>
                                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                        Bezig...
                                    </>
                                ) : (
                                    <>
                                        <UserCheck className="h-4 w-4 mr-2" />
                                        Naar In Zorg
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
