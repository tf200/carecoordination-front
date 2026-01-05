"use client";

import { useState, useEffect, useCallback } from "react";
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
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    ClipboardCheck, Calendar, User, Target, CheckCircle, XCircle,
    Sparkles, Loader2, Search, Save, Send
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useSnackbar } from "notistack";
import { Card, CardContent } from "@/components/ui/card";

// Services
import { createEvaluation, saveDraft } from "@/lib/services/evaluations";
import { getInCareClients, getClientGoals } from "@/lib/services/in-care";

// Types
import {
    GoalProgressDTO,
    GoalProgressStatus,
    GoalProgressStatusLabels,
    GoalProgressStatusColors,
    CreateEvaluationRequest,
} from "../types";
import { InCareClient, getFullName, ClientGoal } from "@/app/(dashboard)/inzorg/types";

interface EvaluationDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    preselectedClient?: { id: string; firstName: string; lastName: string };
    onSuccess?: () => void;
}

interface GoalProgressFormData {
    goalId: string;
    goalTitle: string;
    status: GoalProgressStatus;
    progressNotes: string;
}

export function EvaluationDialog({
    open,
    onOpenChange,
    preselectedClient,
    onSuccess,
}: EvaluationDialogProps) {
    const { enqueueSnackbar } = useSnackbar();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [success, setSuccess] = useState(false);
    const [loadingData, setLoadingData] = useState(true);
    const [loadingGoals, setLoadingGoals] = useState(false);

    // Form state
    const [clients, setClients] = useState<InCareClient[]>([]);
    const [selectedClient, setSelectedClient] = useState<InCareClient | null>(null);
    const [clientSearch, setClientSearch] = useState("");
    const [showClientList, setShowClientList] = useState(false);
    const [evaluationDate, setEvaluationDate] = useState(new Date().toISOString().split('T')[0]);
    const [overallNotes, setOverallNotes] = useState("");
    const [goalProgress, setGoalProgress] = useState<GoalProgressFormData[]>([]);

    // Load clients
    const loadClients = useCallback(async () => {
        try {
            setLoadingData(true);
            const response = await getInCareClients({ page: 1, page_size: 100 });
            setClients(response.data || []);
        } catch (error) {
            console.error("Error loading clients:", error);
            enqueueSnackbar("Fout bij laden van cliënten", { variant: "error" });
        } finally {
            setLoadingData(false);
        }
    }, [enqueueSnackbar]);

    useEffect(() => {
        if (open) {
            loadClients();
            setSuccess(false);
            setEvaluationDate(new Date().toISOString().split('T')[0]);
            setOverallNotes("");
            setGoalProgress([]);

            if (preselectedClient) {
                // Find the client in the list to get full details including goals
                const client = clients.find(c => c.id === preselectedClient.id);
                if (client) {
                    handleClientSelect(client);
                } else {
                    setClientSearch(`${preselectedClient.firstName} ${preselectedClient.lastName}`);
                }
            } else {
                setSelectedClient(null);
                setClientSearch("");
            }
        }
    }, [open, preselectedClient, loadClients]);

    // Effect to handle preselected client after clients are loaded
    useEffect(() => {
        if (preselectedClient && clients.length > 0 && !selectedClient) {
            const client = clients.find(c => c.id === preselectedClient.id);
            if (client) {
                handleClientSelect(client);
            }
        }
    }, [clients, preselectedClient, selectedClient]);

    // Filter clients based on search
    const filteredClients = clients.filter(client => {
        const fullName = getFullName(client).toLowerCase();
        return fullName.includes(clientSearch.toLowerCase());
    });

    const handleClientSelect = async (client: InCareClient) => {
        setSelectedClient(client);
        setShowClientList(false);
        setClientSearch(getFullName(client));
        setGoalProgress([]);

        // Fetch fresh goals from API
        try {
            setLoadingGoals(true);
            const goals = await getClientGoals(client.id);

            if (goals && goals.length > 0) {
                const initialProgress: GoalProgressFormData[] = goals.map(goal => ({
                    goalId: goal.id,
                    goalTitle: goal.title,
                    status: 'on_track' as GoalProgressStatus,
                    progressNotes: '',
                }));
                setGoalProgress(initialProgress);
            } else if (client.goals && client.goals.length > 0) {
                // Fallback to client's goals if API returns empty but client object has them
                const initialProgress: GoalProgressFormData[] = client.goals.map((goal: ClientGoal) => ({
                    goalId: goal.id,
                    goalTitle: goal.title,
                    status: 'on_track' as GoalProgressStatus,
                    progressNotes: '',
                }));
                setGoalProgress(initialProgress);
            }
        } catch (error) {
            console.error("Error fetching client goals:", error);
            // If fetching fails but client has goals, use those
            if (client.goals && client.goals.length > 0) {
                const initialProgress: GoalProgressFormData[] = client.goals.map((goal: ClientGoal) => ({
                    goalId: goal.id,
                    goalTitle: goal.title,
                    status: 'on_track' as GoalProgressStatus,
                    progressNotes: '',
                }));
                setGoalProgress(initialProgress);
            }
        } finally {
            setLoadingGoals(false);
        }
    };

    const handleGoalStatusChange = (goalId: string, status: GoalProgressStatus) => {
        setGoalProgress(prev => prev.map(g =>
            g.goalId === goalId ? { ...g, status } : g
        ));
    };

    const handleGoalNotesChange = (goalId: string, notes: string) => {
        setGoalProgress(prev => prev.map(g =>
            g.goalId === goalId ? { ...g, progressNotes: notes } : g
        ));
    };

    const handleSubmit = async (asDraft: boolean) => {
        if (!selectedClient) {
            enqueueSnackbar("Selecteer eerst een cliënt", { variant: "error" });
            return;
        }

        if (goalProgress.length === 0) {
            enqueueSnackbar("Cliënt heeft geen doelen om te evalueren", { variant: "error" });
            return;
        }

        try {
            setIsSubmitting(true);

            const progressLogs: GoalProgressDTO[] = goalProgress.map(g => ({
                goalId: g.goalId,
                status: g.status,
                progressNotes: g.progressNotes || undefined,
            }));

            if (asDraft) {
                await saveDraft({
                    clientId: selectedClient.id,
                    coordinatorId: selectedClient.coordinatorId,
                    evaluationDate,
                    overallNotes: overallNotes || undefined,
                    progressLogs,
                });
            } else {
                const request: CreateEvaluationRequest = {
                    clientId: selectedClient.id,
                    coordinatorId: selectedClient.coordinatorId,
                    evaluationDate,
                    overallNotes: overallNotes || undefined,
                    progressLogs,
                };
                await createEvaluation(request);
            }

            setSuccess(true);
            setTimeout(() => {
                setSuccess(false);
                enqueueSnackbar(
                    asDraft
                        ? `Concept voor ${getFullName(selectedClient)} opgeslagen`
                        : `Evaluatie voor ${getFullName(selectedClient)} ingediend`,
                    { variant: "success" }
                );
                onOpenChange(false);
                onSuccess?.();
                setIsSubmitting(false);
            }, 1200);
        } catch (error: any) {
            console.error("Error saving evaluation:", error);
            enqueueSnackbar(
                error?.response?.data?.message || error?.message || "Kon evaluatie niet opslaan",
                { variant: "error" }
            );
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto bg-background border-border">
                <AnimatePresence mode="wait">
                    {success ? (
                        <motion.div
                            key="success"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            className="py-12 text-center space-y-6"
                        >
                            <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ type: "spring", duration: 0.5 }}
                                className="mx-auto w-20 h-20 rounded-full bg-gradient-to-r from-green-500/20 to-emerald-500/20 flex items-center justify-center"
                            >
                                <CheckCircle className="h-10 w-10 text-emerald-400" />
                            </motion.div>
                            <div className="space-y-2">
                                <h3 className="text-2xl font-bold text-foreground">Evaluatie opgeslagen!</h3>
                                <p className="text-muted-foreground">De evaluatie is succesvol verwerkt.</p>
                            </div>
                            <Sparkles className="h-6 w-6 text-amber-400 mx-auto" />
                        </motion.div>
                    ) : (
                        <motion.div
                            key="form"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="space-y-6"
                        >
                            <DialogHeader>
                                <div className="flex items-center gap-3">
                                    <div className="p-2.5 rounded-xl bg-gradient-to-r from-purple-500/20 to-pink-500/20">
                                        <ClipboardCheck className="w-6 h-6 text-purple-400" />
                                    </div>
                                    <div>
                                        <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-foreground to-purple-400/50 bg-clip-text text-transparent">
                                            Nieuwe Evaluatie
                                        </DialogTitle>
                                        <DialogDescription className="text-muted-foreground mt-1">
                                            Evalueer de voortgang van cliëntdoelen
                                        </DialogDescription>
                                    </div>
                                </div>
                            </DialogHeader>

                            <Separator className="bg-border" />

                            {loadingData ? (
                                <div className="py-12 text-center">
                                    <Loader2 className="h-8 w-8 text-purple-400 animate-spin mx-auto mb-4" />
                                    <p className="text-muted-foreground">Gegevens laden...</p>
                                </div>
                            ) : (
                                <div className="space-y-6">
                                    {/* Client Selection */}
                                    <div className="space-y-3">
                                        <div className="flex items-center gap-2">
                                            <User className="h-4 w-4 text-blue-400" />
                                            <Label className="text-sm font-medium text-muted-foreground">
                                                Selecteer Cliënt *
                                            </Label>
                                        </div>

                                        <div className="relative">
                                            <Input
                                                placeholder="Zoek cliënt op naam..."
                                                value={clientSearch}
                                                onChange={(e) => setClientSearch(e.target.value)}
                                                onFocus={() => setShowClientList(true)}
                                                className="bg-muted/50 border-input text-foreground placeholder:text-muted-foreground h-11 pl-10"
                                                disabled={isSubmitting}
                                            />
                                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />

                                            {showClientList && filteredClients.length > 0 && (
                                                <div className="absolute z-10 w-full mt-1 bg-popover border border-border rounded-lg shadow-lg max-h-60 overflow-y-auto">
                                                    {filteredClients.slice(0, 10).map((client) => (
                                                        <button
                                                            key={client.id}
                                                            type="button"
                                                            className="w-full text-left p-3 hover:bg-accent border-b border-border last:border-b-0 transition-colors"
                                                            onClick={() => handleClientSelect(client)}
                                                        >
                                                            <div className="flex items-center justify-between">
                                                                <span className="text-foreground font-medium">
                                                                    {getFullName(client)}
                                                                </span>
                                                                <span className="text-xs text-muted-foreground">
                                                                    {client.locationName}
                                                                </span>
                                                            </div>
                                                            {client.goals && (
                                                                <span className="text-xs text-purple-400">
                                                                    {client.goals.length} doelen
                                                                </span>
                                                            )}
                                                        </button>
                                                    ))}
                                                </div>
                                            )}
                                        </div>

                                        {selectedClient && (
                                            <div className="p-3 bg-gradient-to-r from-green-500/10 to-emerald-500/10 rounded-lg border border-green-500/20">
                                                <p className="text-sm text-green-400 flex items-center gap-2">
                                                    <CheckCircle className="h-4 w-4" />
                                                    Cliënt: {getFullName(selectedClient)} - {selectedClient.locationName}
                                                </p>
                                            </div>
                                        )}
                                    </div>

                                    {/* Evaluation Date */}
                                    <div className="space-y-2">
                                        <Label className="text-sm font-medium text-muted-foreground">
                                            <div className="flex items-center gap-2">
                                                <Calendar className="h-4 w-4 text-blue-400" />
                                                Evaluatiedatum *
                                            </div>
                                        </Label>
                                        <Input
                                            type="date"
                                            value={evaluationDate}
                                            onChange={(e) => setEvaluationDate(e.target.value)}
                                            className="bg-muted/50 border-input text-foreground h-11 [color-scheme:dark]"
                                            disabled={isSubmitting}
                                        />
                                    </div>

                                    {/* Goal Progress Section */}
                                    {selectedClient && goalProgress.length > 0 && (
                                        <div className="space-y-4">
                                            <div className="flex items-center gap-2">
                                                <Target className="h-4 w-4 text-purple-400" />
                                                <Label className="text-sm font-medium text-muted-foreground">
                                                    Doelen Voortgang ({goalProgress.length})
                                                </Label>
                                            </div>

                                            <div className="space-y-4">
                                                {goalProgress.map((goal, index) => {
                                                    const statusColors = GoalProgressStatusColors[goal.status];
                                                    return (
                                                        <Card key={goal.goalId} className="bg-muted/30 border-border">
                                                            <CardContent className="p-4 space-y-3">
                                                                <div className="flex items-start justify-between gap-4">
                                                                    <div className="flex-1">
                                                                        <p className="font-medium text-foreground">{goal.goalTitle}</p>
                                                                    </div>
                                                                    <Select
                                                                        value={goal.status}
                                                                        onValueChange={(value) => handleGoalStatusChange(goal.goalId, value as GoalProgressStatus)}
                                                                        disabled={isSubmitting}
                                                                    >
                                                                        <SelectTrigger className={`w-[140px] border ${statusColors.borderColor} ${statusColors.bgColor} text-foreground h-9`}>
                                                                            <SelectValue />
                                                                        </SelectTrigger>
                                                                        <SelectContent className="bg-popover border-border">
                                                                            {(Object.keys(GoalProgressStatusLabels) as GoalProgressStatus[]).map((status) => {
                                                                                const colors = GoalProgressStatusColors[status];
                                                                                return (
                                                                                    <SelectItem
                                                                                        key={status}
                                                                                        value={status}
                                                                                        className="text-foreground hover:bg-accent"
                                                                                    >
                                                                                        <span className={colors.color}>
                                                                                            {GoalProgressStatusLabels[status]}
                                                                                        </span>
                                                                                    </SelectItem>
                                                                                );
                                                                            })}
                                                                        </SelectContent>
                                                                    </Select>
                                                                </div>

                                                                <Textarea
                                                                    placeholder="Notities over voortgang..."
                                                                    value={goal.progressNotes}
                                                                    onChange={(e) => handleGoalNotesChange(goal.goalId, e.target.value)}
                                                                    className="min-h-[60px] bg-muted/50 border-input text-foreground placeholder:text-muted-foreground resize-none text-sm"
                                                                    disabled={isSubmitting}
                                                                />
                                                            </CardContent>
                                                        </Card>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    )}

                                    {selectedClient && loadingGoals && (
                                        <div className="p-4 text-center">
                                            <Loader2 className="h-6 w-6 text-purple-400 animate-spin mx-auto mb-2" />
                                            <p className="text-sm text-muted-foreground">Doelen laden...</p>
                                        </div>
                                    )}

                                    {selectedClient && !loadingGoals && goalProgress.length === 0 && (
                                        <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-lg">
                                            <p className="text-amber-400 text-sm">
                                                Geen doelen gevonden voor deze cliënt. Er is mogelijk nog geen intake of eerdere evaluatie afgerond.
                                            </p>
                                        </div>
                                    )}

                                    {/* Overall Notes */}
                                    <div className="space-y-2">
                                        <Label className="text-sm font-medium text-muted-foreground">
                                            Algemene Opmerkingen
                                        </Label>
                                        <Textarea
                                            placeholder="Algemene observaties en opmerkingen..."
                                            value={overallNotes}
                                            onChange={(e) => setOverallNotes(e.target.value)}
                                            className="min-h-[80px] bg-muted/50 border-input text-foreground placeholder:text-muted-foreground resize-none"
                                            disabled={isSubmitting}
                                        />
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="flex justify-end gap-3 pt-2">
                                        <Button
                                            type="button"
                                            onClick={() => onOpenChange(false)}
                                            variant="outline"
                                            disabled={isSubmitting}
                                            className="border-input text-muted-foreground hover:text-foreground hover:bg-accent"
                                        >
                                            <XCircle className="h-4 w-4 mr-2" />
                                            Annuleren
                                        </Button>
                                        <Button
                                            type="button"
                                            onClick={() => handleSubmit(true)}
                                            variant="outline"
                                            disabled={isSubmitting || !selectedClient || goalProgress.length === 0}
                                            className="border-amber-500/30 text-amber-400 hover:bg-amber-500/10"
                                        >
                                            {isSubmitting ? (
                                                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                            ) : (
                                                <Save className="h-4 w-4 mr-2" />
                                            )}
                                            Opslaan als Concept
                                        </Button>
                                        <Button
                                            type="button"
                                            onClick={() => handleSubmit(false)}
                                            disabled={isSubmitting || !selectedClient || goalProgress.length === 0}
                                            className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white"
                                        >
                                            {isSubmitting ? (
                                                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                            ) : (
                                                <Send className="h-4 w-4 mr-2" />
                                            )}
                                            Indienen
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>
            </DialogContent>
        </Dialog>
    );
}
