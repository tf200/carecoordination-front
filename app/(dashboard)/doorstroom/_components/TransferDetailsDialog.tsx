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
                    <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30">
                        <Clock className="h-3.5 w-3.5 mr-1" />
                        In afwachting
                    </Badge>
                );
            case "completed":
            case "confirmed":
                return (
                    <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
                        <CheckCircle className="h-3.5 w-3.5 mr-1" />
                        Voltooid
                    </Badge>
                );
            case "rejected":
            case "refused":
                return (
                    <Badge className="bg-red-500/20 text-red-400 border-red-500/30">
                        <XCircle className="h-3.5 w-3.5 mr-1" />
                        Geweigerd
                    </Badge>
                );
            default:
                return (
                    <Badge className="bg-slate-500/20 text-slate-400 border-slate-500/30">
                        {status || "Onbekend"}
                    </Badge>
                );
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto bg-gradient-to-br from-slate-900 to-slate-950 border-slate-800">
                {isLoading ? (
                    <div className="flex flex-col items-center justify-center py-12">
                        <Loader2 className="h-8 w-8 animate-spin text-blue-400" />
                        <p className="mt-4 text-slate-400">Details ophalen...</p>
                    </div>
                ) : error ? (
                    <div className="flex flex-col items-center justify-center py-12">
                        <AlertCircle className="h-8 w-8 text-red-400" />
                        <p className="mt-4 text-red-400">{error}</p>
                    </div>
                ) : transfer ? (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3 }}
                    >
                        <DialogHeader className="space-y-3">
                            <div className="flex items-center justify-between">
                                <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-white to-blue-200 bg-clip-text text-transparent">
                                    Doorstroom Details
                                </DialogTitle>
                                {getStatusBadge(transfer.status)}
                            </div>
                            <DialogDescription className="text-slate-400">
                                Details van de locatieoverdracht voor {getClientFullName(transfer)}
                            </DialogDescription>
                        </DialogHeader>

                        <div className="space-y-6 mt-6">
                            {/* Client Info */}
                            <div className="space-y-3">
                                <div className="flex items-center gap-2">
                                    <div className="p-2 rounded-lg bg-gradient-to-r from-purple-500/20 to-pink-500/20">
                                        <User className="h-5 w-5 text-purple-400" />
                                    </div>
                                    <h3 className="text-lg font-semibold text-white">Cliënt Informatie</h3>
                                </div>
                                <div className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
                                    <p className="text-xl font-semibold text-white">{getClientFullName(transfer)}</p>
                                    <p className="text-sm text-slate-400 mt-1">Client ID: {transfer.clientId}</p>
                                </div>
                            </div>

                            <Separator className="bg-slate-800" />

                            {/* Transfer Date */}
                            <div className="space-y-3">
                                <div className="flex items-center gap-2">
                                    <div className="p-2 rounded-lg bg-gradient-to-r from-blue-500/20 to-cyan-500/20">
                                        <Calendar className="h-5 w-5 text-blue-400" />
                                    </div>
                                    <h3 className="text-lg font-semibold text-white">Transfer Datum</h3>
                                </div>
                                <div className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
                                    <p className="text-lg font-medium text-white">{formatDate(transfer.transferDate)}</p>
                                    <p className="text-sm text-slate-400 mt-1">
                                        {getDaysUntilTransfer(transfer.transferDate) < 0
                                            ? `${Math.abs(getDaysUntilTransfer(transfer.transferDate))} dagen geleden`
                                            : getDaysUntilTransfer(transfer.transferDate) === 0
                                                ? "Vandaag"
                                                : `Over ${getDaysUntilTransfer(transfer.transferDate)} dagen`}
                                    </p>
                                </div>
                            </div>

                            <Separator className="bg-slate-800" />

                            {/* Location Transfer */}
                            <div className="space-y-3">
                                <div className="flex items-center gap-2">
                                    <div className="p-2 rounded-lg bg-gradient-to-r from-green-500/20 to-emerald-500/20">
                                        <MapPin className="h-5 w-5 text-green-400" />
                                    </div>
                                    <h3 className="text-lg font-semibold text-white">Locatie Overdracht</h3>
                                </div>
                                <div className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
                                    <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                                        {/* From */}
                                        <div className="flex-1 text-center space-y-2">
                                            <p className="text-sm text-slate-400">Van</p>
                                            <p className="text-lg font-semibold text-white">{transfer.fromLocationName}</p>
                                            <p className="text-sm text-slate-400">
                                                Coördinator: {getCurrentCoordinatorFullName(transfer)}
                                            </p>
                                        </div>
                                        {/* Arrow */}
                                        <motion.div
                                            animate={{ x: [0, 5, 0] }}
                                            transition={{ repeat: Infinity, duration: 2 }}
                                        >
                                            <div className="p-2 rounded-full bg-gradient-to-r from-blue-500/20 to-cyan-500/20">
                                                <ArrowRight className="w-6 h-6 text-blue-400" />
                                            </div>
                                        </motion.div>
                                        {/* To */}
                                        <div className="flex-1 text-center space-y-2">
                                            <p className="text-sm text-slate-400">Naar</p>
                                            <p className="text-lg font-semibold text-white">{transfer.toLocationName}</p>
                                            <p className="text-sm text-slate-400">
                                                Coördinator: {getNewCoordinatorFullName(transfer)}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Reason */}
                            {transfer.reason && (
                                <>
                                    <Separator className="bg-slate-800" />
                                    <div className="space-y-3">
                                        <div className="flex items-center gap-2">
                                            <div className="p-2 rounded-lg bg-gradient-to-r from-amber-500/20 to-orange-500/20">
                                                <FileText className="h-5 w-5 text-amber-400" />
                                            </div>
                                            <h3 className="text-lg font-semibold text-white">Reden van Doorstroom</h3>
                                        </div>
                                        <div className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
                                            <p className="text-slate-300 leading-relaxed">{transfer.reason}</p>
                                        </div>
                                    </div>
                                </>
                            )}

                            {/* Rejection Reason */}
                            {transfer.rejectionReason && (
                                <>
                                    <Separator className="bg-slate-800" />
                                    <div className="space-y-3">
                                        <div className="flex items-center gap-2">
                                            <div className="p-2 rounded-lg bg-gradient-to-r from-red-500/20 to-rose-500/20">
                                                <XCircle className="h-5 w-5 text-red-400" />
                                            </div>
                                            <h3 className="text-lg font-semibold text-white">Reden van Weigering</h3>
                                        </div>
                                        <div className="p-4 bg-red-500/10 rounded-lg border border-red-500/30">
                                            <p className="text-red-300 leading-relaxed">{transfer.rejectionReason}</p>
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
