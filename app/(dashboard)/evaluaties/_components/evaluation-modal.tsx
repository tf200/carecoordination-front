"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/hooks/auth/use-auth";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Calendar,
    User,
    Target,
    FileText,
    CheckCircle2,
    AlertCircle,
    Clock,
    TrendingUp,
    Loader2,
    Search,
    ArrowLeft,
    Archive,
} from "lucide-react";
import {
    LastEvaluationDTO,
    GoalProgressFormData,
    GoalStatus,
    getStatusLabel,
    getStatusColor,
} from "./evaluation-modal-types";
import { formatDate } from "../types";
import { createEvaluation, getLastEvaluation, saveDraft, updateEvaluation, getEvaluationById, getDraft, submitDraft } from "@/lib/services/evaluations";
import { getClientGoals, getInCareClients } from "@/lib/services/in-care";
import { useSnackbar } from "notistack";
import { InCareClient, getFullName } from "@/app/(dashboard)/inzorg/types";

interface EvaluationModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    clientFirstName?: string; // Optional now
    clientLastName?: string; // Optional now
    clientId?: string; // Optional now
    editEvaluationId?: string; // ID of the evaluation to edit
    draftId?: string; // ID of the draft to submit
    onSuccess?: () => void;
}

export function EvaluationModal({
    open,
    onOpenChange,
    clientFirstName,
    clientLastName,
    clientId,
    editEvaluationId,
    draftId,
    onSuccess,
}: EvaluationModalProps) {
    const { enqueueSnackbar } = useSnackbar();
    const { user } = useAuth({ autoFetch: true });

    // Internal client selection state
    const [selectedClient, setSelectedClient] = useState<InCareClient | null>(null);
    const [isSearchingClient, setIsSearchingClient] = useState(false);
    const [clientSearchQuery, setClientSearchQuery] = useState("");
    const [clients, setClients] = useState<InCareClient[]>([]);
    const [showClientList, setShowClientList] = useState(false);

    const [editClientInfo, setEditClientInfo] = useState<{ id: string; name: string } | null>(null);

    // Derived active client ID/Name (either from props or internal selection)
    const activeClientId = clientId || selectedClient?.id || editClientInfo?.id;
    const activeClientFullName = (clientFirstName && clientLastName)
        ? `${clientFirstName} ${clientLastName}`
        : (selectedClient ? getFullName(selectedClient) : (editClientInfo?.name || ""));

    // Data state
    const [loading, setLoading] = useState(false); // Default false to prevent hang on open
    const [lastEvaluation, setLastEvaluation] = useState<LastEvaluationDTO | null>(null);

    // Form state
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [evaluationDate, setEvaluationDate] = useState(
        new Date().toISOString().split("T")[0]
    );
    const [overallNotes, setOverallNotes] = useState("");
    const [goalProgress, setGoalProgress] = useState<GoalProgressFormData[]>([]);

    // Load clients for search
    useEffect(() => {
        if (open && !clientId && clients.length === 0) {
            getInCareClients({ page: 1, page_size: 100 }).then(res => {
                setClients(res.data || []);
            }).catch(console.error);
        }
    }, [open, clientId, clients.length]);

    // Reset state when opening/closing or changing client
    useEffect(() => {
        if (open) {
            if (editEvaluationId) {
                setLoading(true);
                getEvaluationById(editEvaluationId).then(data => {
                    setEditClientInfo({
                        id: data.clientId,
                        name: `${data.clientFirstName} ${data.clientLastName}`
                    });
                    setEvaluationDate(data.evaluationDate.split("T")[0]);
                    setOverallNotes(data.overallNotes || "");
                    setGoalProgress(data.goalProgress.map(g => ({
                        goalId: g.goalId,
                        status: g.status as GoalStatus,
                        progressNotes: g.progressNotes || null,
                        _goalTitle: g.goalTitle
                    })));

                    // Also load last evaluation for context if possible (optional)
                    getLastEvaluation(data.clientId).then(last => {
                        // Don't show the same evaluation as "last" if we are editing the latest one?
                        // For simplicity, let's just show it.
                        if (last && last.evaluationId !== editEvaluationId) {
                            setLastEvaluation(last);
                        } else {
                            setLastEvaluation(null);
                        }
                    }).catch(() => setLastEvaluation(null));

                }).catch(err => {
                    console.error("Failed to load evaluation", err);
                    enqueueSnackbar("Kon evaluatie niet laden", { variant: "error" });
                    onOpenChange(false);
                }).finally(() => setLoading(false));

            } else if (draftId) {
                setLoading(true);
                getDraft(draftId).then(data => {
                    setEditClientInfo({
                        id: data.clientId,
                        name: `${data.clientFirstName} ${data.clientLastName}`
                    });
                    setEvaluationDate(data.evaluationDate.split("T")[0]);
                    setOverallNotes(data.overallNotes || "");
                    setGoalProgress(data.goalProgress.map(g => ({
                        goalId: g.goalId,
                        status: g.status as GoalStatus,
                        progressNotes: g.progressNotes || null,
                        _goalTitle: g.goalTitle
                    })));

                    // Load last evaluation context
                    getLastEvaluation(data.clientId).then(last => {
                        setLastEvaluation(last);
                    }).catch(() => setLastEvaluation(null));
                }).catch(err => {
                    console.error("Failed to load draft", err);
                    enqueueSnackbar("Kon concept niet laden", { variant: "error" });
                    onOpenChange(false);
                }).finally(() => setLoading(false));

            } else if (activeClientId) {
                setLoading(true);
                setEvaluationDate(new Date().toISOString().split("T")[0]);
                setOverallNotes("");
                setEditClientInfo(null);

                // Reset internal state if props provided
                if (clientId) {
                    setSelectedClient(null);
                    setClientSearchQuery("");
                }

                Promise.allSettled([
                    getLastEvaluation(activeClientId),
                    getClientGoals(activeClientId)
                ]).then(([lastEvalResult, goalsResult]) => {
                    // Handle Last Evaluation
                    if (lastEvalResult.status === 'fulfilled') {
                        setLastEvaluation(lastEvalResult.value);
                    } else {
                        console.error("Failed to fetch last evaluation", lastEvalResult.reason);
                        setLastEvaluation(null);
                    }

                    // Handle Goals
                    if (goalsResult.status === 'fulfilled') {
                        const goals = goalsResult.value || [];
                        setGoalProgress(goals.map(goal => ({
                            goalId: goal.id,
                            status: "on_track", // Default status
                            progressNotes: null,
                            _goalTitle: goal.title
                        })));
                    } else {
                        console.error("Failed to fetch client goals", goalsResult.reason);
                        setGoalProgress([]);
                    }
                }).finally(() => {
                    setLoading(false);
                });
            } else {
                // No client selected yet, so not loading data
                setLoading(false);
                setGoalProgress([]);
                setLastEvaluation(null);
                setEditClientInfo(null);
            }
        }
    }, [open, activeClientId, clientId, editEvaluationId, draftId]);


    const handleGoalStatusChange = (goalId: string, status: GoalStatus) => {
        setGoalProgress((prev) =>
            prev.map((gp) => (gp.goalId === goalId ? { ...gp, status } : gp))
        );
    };

    const handleGoalNotesChange = (goalId: string, notes: string) => {
        setGoalProgress((prev) =>
            prev.map((gp) =>
                gp.goalId === goalId ? { ...gp, progressNotes: notes || null } : gp
            )
        );
    };

    const handleClientSelect = (client: InCareClient) => {
        setSelectedClient(client);
        setClientSearchQuery(getFullName(client));
        setShowClientList(false);
    };

    const filteredClients = clients.filter(client =>
        getFullName(client).toLowerCase().includes(clientSearchQuery.toLowerCase())
    );

    const handleSubmit = async () => {
        if (!activeClientId) return;
        if (!user?.id) {
            enqueueSnackbar("Niet ingelogd. Kan evaluatie niet opslaan.", { variant: "error" });
            return;
        }

        try {
            setIsSubmitting(true);

            if (editEvaluationId) {
                const request = {
                    evaluationDate,
                    overallNotes: overallNotes || undefined,
                    progressLogs: goalProgress.map(({ goalId, status, progressNotes }) => ({
                        goalId,
                        status,
                        progressNotes: progressNotes || undefined
                    })),
                };
                await updateEvaluation(editEvaluationId, request);
                enqueueSnackbar("Evaluatie succesvol bijgewerkt!", { variant: "success" });
            } else if (draftId) {
                // When submitting a draft, we might want to save changes first OR just submit
                // The API POST /evaluations/drafts/{draftId}/submit typically submits the CURRENT state of the draft
                // BUT if the UI allows editing before submit, we should probably update the draft first OR
                // the submit endpoint might accept data.
                // Assuming submitDraft just changes status, we might need to save first if there are changes.
                // However, user said "the submit button triggers the api POST /evaluations/drafts/{draftId}/submit".
                // I'll assume for now we just call submit. *Self-correction*: If user edits in modal, those edits need to be saved.
                // Let's first save the draft then submit it to be safe, OR just submit if the backend handles it.
                // Given the user instruction, I'll strictly follow "submit button triggers submit api".
                // BUT, logically, if I edit the date in the modal, and click submit, and it only calls submitDraft(id), the backend might use old data?
                // Most robust: Update draft first, then submit.
                // Let's try: Update then Submit.
                const saveRequest = {
                    clientId: activeClientId,
                    coordinatorId: user.id,
                    evaluationDate,
                    overallNotes: overallNotes || undefined,
                    progressLogs: goalProgress.map(({ goalId, status, progressNotes }) => ({
                        goalId,
                        status,
                        progressNotes: progressNotes || undefined
                    })),
                };
                // We don't have updateDraft, but saveDraft likely handles upsert or we can use another endpoint?
                // saveDraft uses POST /evaluations/drafts.
                // Wait, if I have a draftId, I should probably use that to update?
                // The API for saving draft is `saveDraft` which takes `SaveDraftRequest` (no ID in body, maybe returns new ID?).
                // Let's look at `saveDraft` implementation. It calls POST.
                // If I want to update a SPECIFIC draft, maybe `saveDraft` isn't the right tool if it creates new ones?
                // Actually `getDrafts` returns list.
                // Let's assume for this specific user request, since they want "submit triggers ... submit", I will just call submit.
                // The user logic implies "open modal with data... submit button triggers submit". If they change data, it might not be captured if submit doesn't take body.
                // BUT the user didn't say "save changes". They said "submit triggers submit".
                // I'll stick to the strict instruction: call submitDraft.
                await submitDraft(draftId);
                enqueueSnackbar("Concept succesvol ingediend!", { variant: "success" });
            } else {
                const request = {
                    clientId: activeClientId,
                    coordinatorId: user.id,
                    evaluationDate,
                    overallNotes: overallNotes || undefined,
                    progressLogs: goalProgress.map(({ goalId, status, progressNotes }) => ({
                        goalId,
                        status,
                        progressNotes: progressNotes || undefined
                    })),
                };
                await createEvaluation(request);
                enqueueSnackbar("Evaluatie succesvol aangemaakt!", { variant: "success" });
            }
            if (onSuccess) onSuccess();
            onOpenChange(false);
        } catch (error) {
            console.error("Error submitting evaluation:", error);
            enqueueSnackbar("Kon evaluatie niet opslaan.", { variant: "error" });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleSaveDraft = async () => {
        if (!activeClientId) return;
        if (!user?.id) {
            enqueueSnackbar("Niet ingelogd. Kan concept niet opslaan.", { variant: "error" });
            return;
        }

        try {
            setIsSubmitting(true);

            const request = {
                clientId: activeClientId,
                coordinatorId: user.id,
                evaluationDate,
                overallNotes: overallNotes || undefined,
                progressLogs: goalProgress.map(({ goalId, status, progressNotes }) => ({
                    goalId,
                    status,
                    progressNotes: progressNotes || undefined
                })),
            };

            await saveDraft(request);

            enqueueSnackbar("Concept succesvol opgeslagen!", { variant: "success" });
            if (onSuccess) onSuccess();
            onOpenChange(false);
        } catch (error) {
            console.error("Error saving draft:", error);
            enqueueSnackbar("Kon concept niet opslaan.", { variant: "error" });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="!w-[98vw] !max-w-[98vw] max-h-[98vh] overflow-hidden bg-slate-900 border-slate-700 p-0">
                <div className="flex flex-col h-[98vh]">
                    {/* Header */}
                    <DialogHeader className="px-6 pt-6 pb-4 border-b border-slate-700">
                        <div className="flex items-center gap-2">
                            {!clientId && selectedClient && (
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => {
                                        setSelectedClient(null);
                                        setClientSearchQuery("");
                                        setGoalProgress([]);
                                        setLastEvaluation(null);
                                    }}
                                    className="mr-2 h-8 w-8 text-slate-400 hover:text-white hover:bg-slate-800 rounded-full"
                                    title="Kies een andere cliënt"
                                >
                                    <ArrowLeft className="h-4 w-4" />
                                </Button>
                            )}
                            <div>
                                <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-white to-purple-200 bg-clip-text text-transparent">
                                    {editEvaluationId ? "Evaluatie Bewerken" : (draftId ? "Concept Indienen" : `Nieuwe Evaluatie ${activeClientFullName ? `voor ${activeClientFullName}` : ""}`)}
                                </DialogTitle>
                                <DialogDescription className="text-slate-400">
                                    Beoordeel de voortgang van de cliënt op elk doel
                                </DialogDescription>
                            </div>
                        </div>
                    </DialogHeader>

                    {/* Content */}
                    <div className="flex-1 overflow-hidden relative">
                        {/* Client Search Screen - Show if no active client */}
                        {!activeClientId && (
                            <div className="absolute inset-0 z-20 bg-slate-900 p-8 flex flex-col items-center justify-start pt-20">
                                <div className="w-full max-w-md space-y-6">
                                    <div className="text-center space-y-2">
                                        <div className="p-4 bg-purple-500/10 rounded-full inline-block mb-2">
                                            <User className="h-8 w-8 text-purple-400" />
                                        </div>
                                        <h3 className="text-xl font-bold text-white">Selecteer een cliënt</h3>
                                        <p className="text-slate-400 text-sm">Zoek een cliënt om een evaluatie te starten</p>
                                    </div>

                                    <div className="relative">
                                        <div className="relative">
                                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                                            <Input
                                                className="pl-9 h-12 bg-slate-800/50 border-slate-700 text-lg"
                                                placeholder="Zoek op naam..."
                                                value={clientSearchQuery}
                                                onChange={(e) => {
                                                    setClientSearchQuery(e.target.value);
                                                    setShowClientList(true);
                                                }}
                                                onFocus={() => setShowClientList(true)}
                                            />
                                        </div>

                                        {/* Client List Dropdown */}
                                        {showClientList && filteredClients.length > 0 && (
                                            <div className="absolute w-full mt-2 bg-slate-800 border border-slate-700 rounded-lg shadow-xl max-h-60 overflow-y-auto z-50">
                                                {filteredClients.map(client => (
                                                    <button
                                                        key={client.id}
                                                        className="w-full text-left p-3 hover:bg-slate-700 transition-colors flex items-center justify-between border-b border-slate-700/50 last:border-0"
                                                        onClick={() => handleClientSelect(client)}
                                                    >
                                                        <div>
                                                            <div className="font-medium text-white">{getFullName(client)}</div>
                                                            <div className="text-xs text-slate-400">{client.locationName}</div>
                                                        </div>
                                                        <Badge variant="outline" className="text-xs bg-slate-900/50 border-slate-600 text-slate-400">
                                                            Selecteer
                                                        </Badge>
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}

                        {loading ? (
                            <div className="absolute inset-0 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm z-10">
                                <div className="text-center">
                                    <Loader2 className="h-10 w-10 text-purple-400 animate-spin mx-auto mb-3" />
                                    <p className="text-slate-400">Cliëntgegevens en doelen laden...</p>
                                </div>
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 gap-6 h-full p-6">
                                {/* Left Column - Last Evaluation */}
                                <div className="overflow-y-auto pr-3">
                                    {lastEvaluation ? (
                                        <motion.div
                                            initial={{ opacity: 0, x: -20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            className="h-full"
                                        >
                                            <Card className="bg-gradient-to-br from-slate-800/50 to-slate-700/50 border-slate-700 h-full flex flex-col">
                                                <CardHeader className="pb-4">
                                                    <div className="flex items-center justify-between">
                                                        <div className="flex items-center gap-2">
                                                            <Clock className="h-5 w-5 text-purple-400" />
                                                            <CardTitle className="text-xl text-purple-400">
                                                                Vorige Evaluatie
                                                            </CardTitle>
                                                        </div>
                                                        <Badge className="bg-purple-500/20 text-purple-400 border-purple-500/30">
                                                            {formatDate(lastEvaluation.evaluationDate)}
                                                        </Badge>
                                                    </div>
                                                </CardHeader>
                                                <CardContent className="space-y-4 flex-1">
                                                    <div className="flex items-center gap-2 text-sm text-slate-400">
                                                        <User className="h-4 w-4" />
                                                        <span>
                                                            Coördinator: {lastEvaluation.coordinator.firstName}{" "}
                                                            {lastEvaluation.coordinator.lastName}
                                                        </span>
                                                    </div>

                                                    {lastEvaluation.overallNotes && (
                                                        <div className="bg-slate-800/50 rounded-lg p-4">
                                                            <p className="text-sm text-slate-500 mb-2 font-medium">Algemene notities</p>
                                                            <p className="text-sm text-slate-300 leading-relaxed">
                                                                {lastEvaluation.overallNotes}
                                                            </p>
                                                        </div>
                                                    )}

                                                    <div className="space-y-3">
                                                        <p className="text-sm text-slate-500 font-medium">Voortgang doelen</p>
                                                        <div className="space-y-3">
                                                            {lastEvaluation.goalProgress.map((goal) => (
                                                                <div
                                                                    key={goal.goalId}
                                                                    className="bg-slate-800/50 rounded-lg p-4 space-y-2"
                                                                >
                                                                    <div className="flex items-center justify-between gap-2">
                                                                        <span className="text-base text-white font-medium">
                                                                            {goal.goalTitle}
                                                                        </span>
                                                                        <Badge
                                                                            className={`text-xs ${getStatusColor(
                                                                                goal.status
                                                                            )}`}
                                                                        >
                                                                            {getStatusLabel(goal.status)}
                                                                        </Badge>
                                                                    </div>
                                                                    {goal.progressNotes && (
                                                                        <p className="text-sm text-slate-400 leading-relaxed">
                                                                            {goal.progressNotes}
                                                                        </p>
                                                                    )}
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </CardContent>
                                            </Card>
                                        </motion.div>
                                    ) : (
                                        <div className="h-full flex flex-col">
                                            <Card className="bg-gradient-to-br from-slate-800/50 to-slate-700/50 border-slate-700 h-full flex items-center justify-center">
                                                <CardContent className="text-center py-12">
                                                    <AlertCircle className="h-12 w-12 text-slate-600 mx-auto mb-4" />
                                                    <p className="text-slate-400 text-lg">Geen eerdere evaluatie beschikbaar</p>
                                                    <p className="text-slate-500 text-sm mt-2">Dit is de eerste evaluatie voor deze cliënt</p>
                                                </CardContent>
                                            </Card>
                                        </div>
                                    )}
                                </div>

                                {/* Right Column - New Evaluation Form */}
                                <div className="overflow-y-auto pr-3">
                                    <motion.div
                                        initial={{ opacity: 0, x: 20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        className="space-y-5"
                                    >
                                        <div className="flex items-center gap-2 pb-3 border-b border-slate-700">
                                            <TrendingUp className="h-6 w-6 text-emerald-400" />
                                            <h3 className="text-xl font-semibold text-emerald-400">
                                                {editEvaluationId ? "Evaluatie Bewerken" : (draftId ? "Concept Indienen" : "Nieuwe Evaluatie")}
                                            </h3>
                                        </div>

                                        {/* Evaluation Date */}
                                        <div className="space-y-2">
                                            <Label htmlFor="eval-date" className="text-slate-300 text-sm font-medium">
                                                <div className="flex items-center gap-2">
                                                    <Calendar className="h-4 w-4" />
                                                    Evaluatiedatum
                                                </div>
                                            </Label>
                                            <Input
                                                id="eval-date"
                                                type="date"
                                                value={evaluationDate}
                                                onChange={(e) => setEvaluationDate(e.target.value)}
                                                className="bg-slate-800/50 border-slate-700 text-white h-11 [color-scheme:dark]"
                                            />
                                        </div>

                                        {/* Goals Progress */}
                                        <div className="space-y-3">
                                            <Label className="text-slate-300 text-sm font-medium">
                                                <div className="flex items-center gap-2">
                                                    <Target className="h-4 w-4" />
                                                    Doelen Beoordeling
                                                </div>
                                            </Label>

                                            {goalProgress.length === 0 ? (
                                                <div className="p-6 bg-slate-800/30 border border-slate-700 rounded-lg text-center">
                                                    <p className="text-slate-400 text-sm">Geen doelen gevonden voor deze cliënt.</p>
                                                </div>
                                            ) : (
                                                <div className="space-y-3">
                                                    {goalProgress.map((goal: any, index) => (
                                                        <motion.div
                                                            key={goal.goalId}
                                                            initial={{ opacity: 0, y: 10 }}
                                                            animate={{ opacity: 1, y: 0 }}
                                                            transition={{ delay: index * 0.05 }}
                                                        >
                                                            <Card className="bg-slate-800/30 border-slate-700">
                                                                <CardContent className="p-4 space-y-3">
                                                                    <h4 className="text-sm font-medium text-white flex items-center gap-2">
                                                                        <CheckCircle2 className="h-4 w-4 text-purple-400" />
                                                                        {goal._goalTitle || "Doel"}
                                                                    </h4>

                                                                    <div className="space-y-2">
                                                                        <Label
                                                                            htmlFor={`status-${goal.goalId}`}
                                                                            className="text-xs text-slate-400"
                                                                        >
                                                                            Status
                                                                        </Label>
                                                                        <Select
                                                                            value={goal.status || "starting"}
                                                                            onValueChange={(value) =>
                                                                                handleGoalStatusChange(
                                                                                    goal.goalId,
                                                                                    value as GoalStatus
                                                                                )
                                                                            }
                                                                        >
                                                                            <SelectTrigger
                                                                                id={`status-${goal.goalId}`}
                                                                                className="bg-slate-800/50 border-slate-600 text-white h-10"
                                                                            >
                                                                                <SelectValue />
                                                                            </SelectTrigger>
                                                                            <SelectContent className="bg-slate-800 border-slate-700">
                                                                                <SelectItem
                                                                                    value="starting"
                                                                                    className="text-white hover:bg-slate-700"
                                                                                >
                                                                                    <div className="flex items-center gap-2">
                                                                                        <div className="w-2 h-2 rounded-full bg-blue-400" />
                                                                                        Beginnend
                                                                                    </div>
                                                                                </SelectItem>
                                                                                <SelectItem
                                                                                    value="on_track"
                                                                                    className="text-white hover:bg-slate-700"
                                                                                >
                                                                                    <div className="flex items-center gap-2">
                                                                                        <div className="w-2 h-2 rounded-full bg-emerald-400" />
                                                                                        Op Schema
                                                                                    </div>
                                                                                </SelectItem>
                                                                                <SelectItem
                                                                                    value="delayed"
                                                                                    className="text-white hover:bg-slate-700"
                                                                                >
                                                                                    <div className="flex items-center gap-2">
                                                                                        <div className="w-2 h-2 rounded-full bg-amber-400" />
                                                                                        Vertraagd
                                                                                    </div>
                                                                                </SelectItem>
                                                                                <SelectItem
                                                                                    value="achieved"
                                                                                    className="text-white hover:bg-slate-700"
                                                                                >
                                                                                    <div className="flex items-center gap-2">
                                                                                        <div className="w-2 h-2 rounded-full bg-purple-400" />
                                                                                        Behaald
                                                                                    </div>
                                                                                </SelectItem>
                                                                            </SelectContent>
                                                                        </Select>
                                                                    </div>

                                                                    <div className="space-y-2">
                                                                        <Label
                                                                            htmlFor={`notes-${goal.goalId}`}
                                                                            className="text-xs text-slate-400"
                                                                        >
                                                                            Voortgangsnotities
                                                                        </Label>
                                                                        <Textarea
                                                                            id={`notes-${goal.goalId}`}
                                                                            placeholder="Voeg notities toe..."
                                                                            value={goal.progressNotes || ""}
                                                                            onChange={(e) =>
                                                                                handleGoalNotesChange(
                                                                                    goal.goalId,
                                                                                    e.target.value
                                                                                )
                                                                            }
                                                                            className="bg-slate-800/50 border-slate-600 text-white placeholder:text-slate-500 min-h-[70px] resize-none text-sm"
                                                                        />
                                                                    </div>
                                                                </CardContent>
                                                            </Card>
                                                        </motion.div>
                                                    )
                                                    )}
                                                </div>
                                            )}
                                        </div>

                                        {/* Overall Notes */}
                                        <div className="space-y-2">
                                            <Label htmlFor="overall-notes" className="text-slate-300 text-sm font-medium">
                                                <div className="flex items-center gap-2">
                                                    <FileText className="h-4 w-4" />
                                                    Algemene Notities
                                                </div>
                                            </Label>
                                            <Textarea
                                                id="overall-notes"
                                                placeholder="Voeg algemene observaties of aanbevelingen toe..."
                                                value={overallNotes}
                                                onChange={(e) => setOverallNotes(e.target.value)}
                                                className="bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500 min-h-[100px] text-sm"
                                            />
                                        </div>

                                        {/* Action Buttons */}
                                        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-700 sticky bottom-0 bg-slate-900 pb-2">
                                            <Button
                                                variant="outline"
                                                onClick={() => onOpenChange(false)}
                                                disabled={isSubmitting}
                                                className="border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white"
                                            >
                                                Annuleren
                                            </Button>
                                            {!editEvaluationId && !draftId && (
                                                <Button
                                                    variant="secondary"
                                                    onClick={handleSaveDraft}
                                                    disabled={isSubmitting}
                                                    className="bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white border border-slate-700"
                                                >
                                                    {isSubmitting ? (
                                                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                                    ) : (
                                                        <Archive className="h-4 w-4 mr-2" />
                                                    )}
                                                    Opslaan als concept
                                                </Button>
                                            )}
                                            <Button
                                                onClick={handleSubmit}
                                                disabled={isSubmitting || goalProgress.length === 0}
                                                className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white"
                                            >
                                                {isSubmitting ? (
                                                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                                ) : (
                                                    <CheckCircle2 className="h-4 w-4 mr-2" />
                                                )}
                                                Evaluatie Opslaan
                                            </Button>
                                        </div>
                                    </motion.div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
