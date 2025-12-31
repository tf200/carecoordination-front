"use client";

import { useState, useEffect } from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    History, Calendar, Target, User, CheckCircle, Clock,
    AlertTriangle, Play, XCircle, Loader2, Pencil
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useSnackbar } from "notistack";

// Services
import { getEvaluationHistory, getLastEvaluation } from "@/lib/services/evaluations";

// Types
import {
    EvaluationHistoryItem,
    LastEvaluationDTO,
    GoalProgressStatusLabels,
    GoalProgressStatusColors,
    GoalProgressStatus,
} from "../types";

interface EvaluationHistoryDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    clientId: string;
    clientName: string;
    onEdit?: (evaluationId: string) => void;
}

// Group history items by evaluation
interface GroupedEvaluation {
    evaluationId: string;
    evaluationDate: string;
    coordinatorFirstName: string;
    coordinatorLastName: string;
    overallNotes?: string;
    goals: {
        goalId: string;
        goalTitle: string;
        status: string;
        progressNotes?: string;
    }[];
}

export function EvaluationHistoryDialog({
    open,
    onOpenChange,
    clientId,
    clientName,
    onEdit,
}: EvaluationHistoryDialogProps) {
    const { enqueueSnackbar } = useSnackbar();
    const [loading, setLoading] = useState(true);
    const [historyItems, setHistoryItems] = useState<EvaluationHistoryItem[]>([]);
    const [lastEvaluation, setLastEvaluation] = useState<LastEvaluationDTO | null>(null);

    useEffect(() => {
        if (open && clientId) {
            loadHistory();
        }
    }, [open, clientId]);

    const loadHistory = async () => {
        try {
            setLoading(true);
            const [history, last] = await Promise.all([
                getEvaluationHistory(clientId),
                getLastEvaluation(clientId),
            ]);
            setHistoryItems(history);
            setLastEvaluation(last);
        } catch (error) {
            console.error("Error loading evaluation history:", error);
            enqueueSnackbar("Fout bij laden van evaluatiegeschiedenis", { variant: "error" });
        } finally {
            setLoading(false);
        }
    };

    // Group history items by evaluation ID
    const groupedEvaluations: GroupedEvaluation[] = historyItems.reduce((acc, item) => {
        const existing = acc.find(e => e.evaluationId === item.evaluationId);
        if (existing) {
            existing.goals.push({
                goalId: item.goalId,
                goalTitle: item.goalTitle,
                status: item.status,
                progressNotes: item.progressNotes,
            });
        } else {
            acc.push({
                evaluationId: item.evaluationId,
                evaluationDate: item.evaluationDate,
                coordinatorFirstName: item.coordinatorFirstName,
                coordinatorLastName: item.coordinatorLastName,
                overallNotes: item.overallNotes,
                goals: [{
                    goalId: item.goalId,
                    goalTitle: item.goalTitle,
                    status: item.status,
                    progressNotes: item.progressNotes,
                }],
            });
        }
        return acc;
    }, [] as GroupedEvaluation[]);

    // Sort by date descending
    groupedEvaluations.sort((a, b) =>
        new Date(b.evaluationDate).getTime() - new Date(a.evaluationDate).getTime()
    );

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'achieved': return <CheckCircle className="h-4 w-4 text-emerald-400" />;
            case 'on_track': return <Play className="h-4 w-4 text-green-400" />;
            case 'delayed': return <AlertTriangle className="h-4 w-4 text-amber-400" />;
            case 'starting': return <Clock className="h-4 w-4 text-blue-400" />;
            default: return <Target className="h-4 w-4 text-slate-400" />;
        }
    };

    const formatDate = (dateStr: string) => {
        return new Date(dateStr).toLocaleDateString('nl-NL', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        });
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[700px] max-h-[85vh] overflow-y-auto bg-gradient-to-br from-slate-900 to-slate-950 border-slate-800">
                <DialogHeader>
                    <div className="flex items-center gap-3">
                        <div className="p-2.5 rounded-xl bg-gradient-to-r from-blue-500/20 to-cyan-500/20">
                            <History className="w-6 h-6 text-blue-400" />
                        </div>
                        <div>
                            <DialogTitle className="text-xl font-bold text-white">
                                Evaluatiegeschiedenis
                            </DialogTitle>
                            <p className="text-sm text-slate-400">{clientName}</p>
                        </div>
                    </div>
                </DialogHeader>

                <Separator className="bg-slate-800" />

                {loading ? (
                    <div className="py-12 text-center">
                        <Loader2 className="h-8 w-8 text-blue-400 animate-spin mx-auto mb-4" />
                        <p className="text-slate-400">Geschiedenis laden...</p>
                    </div>
                ) : groupedEvaluations.length === 0 ? (
                    <div className="py-12 text-center">
                        <History className="h-12 w-12 text-slate-600 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-white mb-2">Geen evaluaties gevonden</h3>
                        <p className="text-slate-400 text-sm">
                            Er zijn nog geen evaluaties voor deze cliënt.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {/* Timeline */}
                        <div className="relative">
                            {/* Vertical line */}
                            <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-slate-700" />

                            <div className="space-y-6">
                                {groupedEvaluations.map((evaluation, index) => (
                                    <motion.div
                                        key={evaluation.evaluationId}
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: index * 0.1 }}
                                        className="relative pl-10"
                                    >
                                        {/* Timeline dot */}
                                        <div className={`absolute left-2.5 w-3 h-3 rounded-full ${index === 0
                                            ? 'bg-gradient-to-r from-purple-500 to-pink-500'
                                            : 'bg-slate-600'
                                            }`} />

                                        <Card className="bg-slate-800/30 border-slate-700 hover:bg-slate-800/50 transition-colors">
                                            <CardHeader className="p-4 pb-3">
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-3">
                                                        <Calendar className="h-4 w-4 text-slate-400" />
                                                        <CardTitle className="text-base text-white">
                                                            {formatDate(evaluation.evaluationDate)}
                                                        </CardTitle>
                                                        {index === 0 && (
                                                            <Badge className="bg-purple-500/20 text-purple-400 border-purple-500/30 text-xs">
                                                                Laatste
                                                            </Badge>
                                                        )}
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <div className="flex items-center gap-2 text-sm text-slate-400">
                                                            <User className="h-3.5 w-3.5" />
                                                            <span>{evaluation.coordinatorFirstName} {evaluation.coordinatorLastName}</span>
                                                        </div>
                                                        {onEdit && (
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                onClick={() => {
                                                                    onEdit(evaluation.evaluationId);
                                                                    onOpenChange(false); // Close history dialog when editing
                                                                }}
                                                                className="h-7 w-7 text-slate-400 hover:text-white hover:bg-slate-700 rounded-md ml-2"
                                                                title="Bewerken"
                                                            >
                                                                <Pencil className="h-3.5 w-3.5" />
                                                            </Button>
                                                        )}
                                                    </div>
                                                </div>
                                            </CardHeader>
                                            <CardContent className="p-4 pt-0 space-y-3">
                                                {/* Goals Progress */}
                                                <div className="space-y-2">
                                                    {evaluation.goals.map((goal) => {
                                                        const status = goal.status as GoalProgressStatus;
                                                        const colors = GoalProgressStatusColors[status] || {
                                                            color: 'text-slate-400',
                                                            bgColor: 'bg-slate-500/10',
                                                            borderColor: 'border-slate-500/30'
                                                        };

                                                        return (
                                                            <div
                                                                key={goal.goalId}
                                                                className="flex items-start gap-3 p-2 rounded-lg bg-slate-800/50"
                                                            >
                                                                {getStatusIcon(goal.status)}
                                                                <div className="flex-1 min-w-0">
                                                                    <div className="flex items-center gap-2">
                                                                        <span className="text-sm text-white font-medium truncate">
                                                                            {goal.goalTitle}
                                                                        </span>
                                                                        <Badge className={`${colors.bgColor} ${colors.color} ${colors.borderColor} text-xs`}>
                                                                            {GoalProgressStatusLabels[status] || goal.status}
                                                                        </Badge>
                                                                    </div>
                                                                    {goal.progressNotes && (
                                                                        <p className="text-xs text-slate-400 mt-1">
                                                                            {goal.progressNotes}
                                                                        </p>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                </div>

                                                {/* Overall Notes */}
                                                {evaluation.overallNotes && (
                                                    <div className="p-3 bg-slate-800/30 rounded-lg">
                                                        <p className="text-sm text-slate-300">
                                                            <span className="text-slate-500">Opmerkingen: </span>
                                                            {evaluation.overallNotes}
                                                        </p>
                                                    </div>
                                                )}
                                            </CardContent>
                                        </Card>
                                    </motion.div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                <div className="flex justify-end pt-2">
                    <Button
                        onClick={() => onOpenChange(false)}
                        variant="outline"
                        className="border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800"
                    >
                        <XCircle className="h-4 w-4 mr-2" />
                        Sluiten
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
