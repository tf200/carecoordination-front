"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
    MapPin,
    User,
    Calendar,
    ArrowRight,
    FileText,
    XCircle,
    Loader2,
    Clock,
    CheckCircle,
    AlertCircle,
} from "lucide-react";
import { getLocationTransfer } from "@/lib/services/location-transfers";
import {
    LocationTransfer,
    getClientFullName,
    getCurrentCoordinatorFullName,
    getNewCoordinatorFullName,
    formatDate,
    getDaysUntilTransfer,
} from "../types";

interface TransferDetailsDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    transferId: string | null;
}

export function TransferDetailsDialog({
    open,
    onOpenChange,
    transferId,
}: TransferDetailsDialogProps) {
    const [transfer, setTransfer] = useState<LocationTransfer | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!open || !transferId) {
            setTransfer(null);
            setError(null);
            return;
        }

        setIsLoading(true);
        setError(null);
        getLocationTransfer(transferId)
            .then((data) => {
                setTransfer(data);
            })
            .catch((err) => {
                console.error("Failed to fetch transfer details:", err);
                setError("Kon details niet ophalen");
            })
            .finally(() => {
                setIsLoading(false);
            });
    }, [open, transferId]);

    const getStatusBadge = (status: string) => {
        switch (status?.toLowerCase()) {
            case "pending":
                return (
                    <Badge className="bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-500/20 dark:text-amber-400 dark:border-amber-500/30">
                        <Clock className="h-3.5 w-3.5 mr-1" />
                        In afwachting
                    </Badge>
                );
            case "completed":
            case "confirmed":
                return (
                    <Badge className="bg-green-100 text-green-700 border-green-200 dark:bg-green-500/20 dark:text-green-400 dark:border-green-500/30">
                        <CheckCircle className="h-3.5 w-3.5 mr-1" />
                        Voltooid
                    </Badge>
                );
            case "rejected":
            case "refused":
                return (
                    <Badge className="bg-red-100 text-red-700 border-red-200 dark:bg-red-500/20 dark:text-red-400 dark:border-red-500/30">
                        <XCircle className="h-3.5 w-3.5 mr-1" />
                        Geweigerd
                    </Badge>
                );
            default:
                return (
                    <Badge className="bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-500/20 dark:text-slate-400 dark:border-slate-500/30">
                        {status || "Onbekend"}
                    </Badge>
                );
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto bg-background border-border">
                {isLoading ? (
                    <div className="flex flex-col items-center justify-center py-12">
                        <Loader2 className="h-8 w-8 animate-spin text-blue-600 dark:text-blue-400" />
                        <p className="mt-4 text-muted-foreground">Details ophalen...</p>
                    </div>
                ) : error ? (
                    <div className="flex flex-col items-center justify-center py-12">
                        <AlertCircle className="h-8 w-8 text-red-600 dark:text-red-400" />
                        <p className="mt-4 text-red-600 dark:text-red-400">{error}</p>
                    </div>
                ) : transfer ? (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3 }}
                    >
                        <DialogHeader className="space-y-3">
                            <div className="flex items-center justify-between">
                                <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-foreground to-blue-600 dark:from-white dark:to-blue-200 bg-clip-text text-transparent">
                                    Doorstroom Details
                                </DialogTitle>
                                {getStatusBadge(transfer.status)}
                            </div>
                            <DialogDescription className="text-muted-foreground">
                                Details van de locatieoverdracht voor {getClientFullName(transfer)}
                            </DialogDescription>
                        </DialogHeader>

                        <div className="space-y-6 mt-6">
                            {/* Client Info */}
                            <div className="space-y-3">
                                <div className="flex items-center gap-2">
                                    <div className="p-2 rounded-lg bg-gradient-to-r from-purple-500/10 to-pink-500/10 dark:from-purple-500/20 dark:to-pink-500/20">
                                        <User className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                                    </div>
                                    <h3 className="text-lg font-semibold text-foreground">Cliënt Informatie</h3>
                                </div>
                                <div className="p-4 bg-muted/50 dark:bg-slate-800/30 rounded-lg border border-border dark:border-slate-700">
                                    <p className="text-xl font-semibold text-foreground">{getClientFullName(transfer)}</p>
                                    <p className="text-sm text-muted-foreground mt-1">Client ID: {transfer.clientId}</p>
                                </div>
                            </div>

                            <Separator className="bg-border" />

                            {/* Transfer Date */}
                            <div className="space-y-3">
                                <div className="flex items-center gap-2">
                                    <div className="p-2 rounded-lg bg-gradient-to-r from-blue-500/10 to-cyan-500/10 dark:from-blue-500/20 dark:to-cyan-500/20">
                                        <Calendar className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                                    </div>
                                    <h3 className="text-lg font-semibold text-foreground">Transfer Datum</h3>
                                </div>
                                <div className="p-4 bg-muted/50 dark:bg-slate-800/30 rounded-lg border border-border dark:border-slate-700">
                                    <p className="text-lg font-medium text-foreground">{formatDate(transfer.transferDate)}</p>
                                    <p className="text-sm text-muted-foreground mt-1">
                                        {getDaysUntilTransfer(transfer.transferDate) < 0
                                            ? `${Math.abs(getDaysUntilTransfer(transfer.transferDate))} dagen geleden`
                                            : getDaysUntilTransfer(transfer.transferDate) === 0
                                                ? "Vandaag"
                                                : `Over ${getDaysUntilTransfer(transfer.transferDate)} dagen`}
                                    </p>
                                </div>
                            </div>

                            <Separator className="bg-border" />

                            {/* Location Transfer */}
                            <div className="space-y-3">
                                <div className="flex items-center gap-2">
                                    <div className="p-2 rounded-lg bg-gradient-to-r from-green-500/10 to-emerald-500/10 dark:from-green-500/20 dark:to-emerald-500/20">
                                        <MapPin className="h-5 w-5 text-green-600 dark:text-green-400" />
                                    </div>
                                    <h3 className="text-lg font-semibold text-foreground">Locatie Overdracht</h3>
                                </div>
                                <div className="p-4 bg-muted/50 dark:bg-slate-800/30 rounded-lg border border-border dark:border-slate-700">
                                    <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                                        {/* From */}
                                        <div className="flex-1 text-center space-y-2">
                                            <p className="text-sm text-muted-foreground">Van</p>
                                            <p className="text-lg font-semibold text-foreground">{transfer.fromLocationName}</p>
                                            <p className="text-sm text-muted-foreground">
                                                Coördinator: {getCurrentCoordinatorFullName(transfer)}
                                            </p>
                                        </div>
                                        {/* Arrow */}
                                        <motion.div
                                            animate={{ x: [0, 5, 0] }}
                                            transition={{ repeat: Infinity, duration: 2 }}
                                        >
                                            <div className="p-2 rounded-full bg-gradient-to-r from-blue-500/10 to-cyan-500/10 dark:from-blue-500/20 dark:to-cyan-500/20">
                                                <ArrowRight className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                                            </div>
                                        </motion.div>
                                        {/* To */}
                                        <div className="flex-1 text-center space-y-2">
                                            <p className="text-sm text-muted-foreground">Naar</p>
                                            <p className="text-lg font-semibold text-foreground">{transfer.toLocationName}</p>
                                            <p className="text-sm text-muted-foreground">
                                                Coördinator: {getNewCoordinatorFullName(transfer)}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Reason */}
                            {transfer.reason && (
                                <>
                                    <Separator className="bg-border" />
                                    <div className="space-y-3">
                                        <div className="flex items-center gap-2">
                                            <div className="p-2 rounded-lg bg-gradient-to-r from-amber-500/10 to-orange-500/10 dark:from-amber-500/20 dark:to-orange-500/20">
                                                <FileText className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                                            </div>
                                            <h3 className="text-lg font-semibold text-foreground">Reden van Doorstroom</h3>
                                        </div>
                                        <div className="p-4 bg-muted/50 dark:bg-slate-800/30 rounded-lg border border-border dark:border-slate-700">
                                            <p className="text-foreground/80 dark:text-slate-300 leading-relaxed">{transfer.reason}</p>
                                        </div>
                                    </div>
                                </>
                            )}

                            {/* Rejection Reason */}
                            {transfer.rejectionReason && (
                                <>
                                    <Separator className="bg-border" />
                                    <div className="space-y-3">
                                        <div className="flex items-center gap-2">
                                            <div className="p-2 rounded-lg bg-gradient-to-r from-red-500/10 to-rose-500/10 dark:from-red-500/20 dark:to-rose-500/20">
                                                <XCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
                                            </div>
                                            <h3 className="text-lg font-semibold text-foreground">Reden van Weigering</h3>
                                        </div>
                                        <div className="p-4 bg-red-50 dark:bg-red-500/10 rounded-lg border border-red-200 dark:border-red-500/30">
                                            <p className="text-red-800 dark:text-red-300 leading-relaxed">{transfer.rejectionReason}</p>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    </motion.div>
                ) : null}
            </DialogContent>
        </Dialog>
    );
}
