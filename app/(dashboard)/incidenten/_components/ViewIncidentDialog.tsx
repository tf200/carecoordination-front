"use client";

import { useState, useEffect } from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
    AlertTriangle,
    Calendar,
    Clock,
    MapPin,
    User,
    FileText,
    Shield,
    Activity,
    CheckCircle,
    HelpCircle,
    Pill,
    Loader2,
    AlertCircle,
    BadgeCheck
} from "lucide-react";
import {
    Incident,
    IncidentType,
    IncidentSeverity,
    IncidentStatus,
    IncidentTypeLabels,
    IncidentSeverityLabels,
    IncidentStatusLabels,
    getClientFullName,
    getCoordinatorFullName,
    formatDate
} from "../types";
import { getIncident } from "@/lib/services/incidents";

interface ViewIncidentDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    incidentId: string | undefined;
}

export function ViewIncidentDialog({
    open,
    onOpenChange,
    incidentId,
}: ViewIncidentDialogProps) {
    const [incident, setIncident] = useState<Incident | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (open && incidentId) {
            setLoading(true);
            setError(null);
            getIncident(incidentId)
                .then((data) => {
                    setIncident(data);
                })
                .catch((err) => {
                    console.error("Failed to fetch incident details:", err);
                    setError("Kon incident details niet ophalen");
                })
                .finally(() => {
                    setLoading(false);
                });
        } else if (!open) {
            setIncident(null);
        }
    }, [open, incidentId]);

    if (!open) return null;

    const getTypeIcon = (type: IncidentType) => {
        switch (type) {
            case "aggression": return AlertTriangle;
            case "medical_emergency": return Pill;
            case "safety_concern": return Shield;
            case "unwanted_behavior": return Activity;
            default: return HelpCircle;
        }
    };

    const getSeverityColor = (severity: IncidentSeverity) => {
        switch (severity) {
            case "minor": return "bg-green-100 text-green-700 border-green-200 dark:bg-green-500/20 dark:text-green-400 dark:border-green-500/30";
            case "moderate": return "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-500/20 dark:text-amber-400 dark:border-amber-500/30";
            case "severe": return "bg-red-100 text-red-700 border-red-200 dark:bg-red-500/20 dark:text-red-400 dark:border-red-500/30";
            default: return "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-500/20 dark:text-slate-400 dark:border-slate-500/30";
        }
    };

    const getStatusColor = (status: IncidentStatus) => {
        switch (status) {
            case "pending": return "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-500/20 dark:text-blue-400 dark:border-blue-500/30";
            case "under_investigation": return "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-500/20 dark:text-amber-400 dark:border-amber-500/30";
            case "completed": return "bg-green-100 text-green-700 border-green-200 dark:bg-green-500/20 dark:text-green-400 dark:border-green-500/30";
            default: return "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-500/20 dark:text-slate-400 dark:border-slate-500/30";
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[700px] h-[85vh] p-0 gap-0 bg-background border-border overflow-scroll flex flex-col">
                {loading ? (
                    <div className="flex flex-col items-center justify-center flex-1">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        <p className="mt-4 text-muted-foreground">Incident details laden...</p>
                    </div>
                ) : error ? (
                    <div className="flex flex-col items-center justify-center flex-1 text-center p-6">
                        <AlertCircle className="h-10 w-10 text-destructive mb-4" />
                        <h3 className="text-lg font-semibold text-foreground">Fout</h3>
                        <p className="text-muted-foreground mt-2">{error}</p>
                    </div>
                ) : incident ? (
                    <>
                        <DialogHeader className="p-6 pb-4 border-b border-border bg-muted/20">
                            <div className="flex items-start justify-between gap-4">
                                <div className="flex items-center gap-4">
                                    <div className={`h-16 w-16 rounded-full flex items-center justify-center border-2 border-background shadow-sm ${incident.incidentType === 'aggression' ? 'bg-red-100 text-red-600 dark:bg-red-500/20 dark:text-red-400' :
                                            incident.incidentType === 'medical_emergency' ? 'bg-blue-100 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400' :
                                                'bg-orange-100 text-orange-600 dark:bg-orange-500/20 dark:text-orange-400'
                                        }`}>
                                        {(() => {
                                            const Icon = getTypeIcon(incident.incidentType);
                                            return <Icon className="h-8 w-8" />;
                                        })()}
                                    </div>
                                    <div className="space-y-1">
                                        <DialogTitle className="text-2xl font-bold text-foreground">
                                            {IncidentTypeLabels[incident.incidentType]}
                                        </DialogTitle>
                                        <div className="flex flex-wrap gap-2 text-sm text-foreground">
                                            <span className="font-medium">{getClientFullName(incident)}</span>
                                            <span className="text-muted-foreground">•</span>
                                            <span className="text-muted-foreground">{formatDate(incident.incidentDate)}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex flex-col gap-2 items-end">
                                    <Badge variant="outline" className={`${getStatusColor(incident.status)} gap-1.5`}>
                                        {IncidentStatusLabels[incident.status]}
                                    </Badge>
                                    <Badge variant="outline" className={`${getSeverityColor(incident.incidentSeverity)} gap-1.5`}>
                                        Ernst: {IncidentSeverityLabels[incident.incidentSeverity]}
                                    </Badge>
                                </div>
                            </div>
                            <DialogDescription className="hidden">
                                Details van incident {incident.id}
                            </DialogDescription>
                        </DialogHeader>

                        <ScrollArea className="flex-1">
                            <div className="p-6 space-y-8">
                                {/* Details Grid */}
                                <section className="space-y-3">
                                    <div className="flex items-center gap-2 text-sm font-semibold text-foreground uppercase tracking-wider">
                                        <FileText className="h-4 w-4 text-blue-500" />
                                        Beschrijving
                                    </div>
                                    <div className="p-4 bg-muted/30 rounded-lg border border-border text-foreground leading-relaxed whitespace-pre-wrap">
                                        {incident.incidentDescription}
                                    </div>
                                </section>

                                <Separator className="bg-border" />

                                <section className="space-y-3">
                                    <div className="flex items-center gap-2 text-sm font-semibold text-foreground uppercase tracking-wider">
                                        <BadgeCheck className="h-4 w-4 text-green-500" />
                                        Genomen Actie
                                    </div>
                                    <div className="p-4 bg-muted/30 rounded-lg border border-border text-foreground leading-relaxed whitespace-pre-wrap">
                                        {incident.actionTaken}
                                    </div>
                                </section>

                                <Separator className="bg-border" />

                                {/* Metadata Grid */}
                                <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-3">
                                        <div className="flex items-center gap-2 text-sm font-semibold text-foreground uppercase tracking-wider">
                                            <MapPin className="h-4 w-4 text-purple-500" />
                                            Locatie & Tijd
                                        </div>
                                        <div className="bg-muted/30 p-4 rounded-lg border border-border space-y-3">
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm text-muted-foreground">Locatie</span>
                                                <span className="text-sm font-medium text-foreground">{incident.locationName}</span>
                                            </div>
                                            <Separator className="bg-border/50" />
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm text-muted-foreground">Datum</span>
                                                <span className="text-sm font-medium text-foreground">{formatDate(incident.incidentDate)}</span>
                                            </div>
                                            <Separator className="bg-border/50" />
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm text-muted-foreground">Tijdstip</span>
                                                <span className="text-sm font-medium text-foreground flex items-center gap-1">
                                                    <Clock className="h-3 w-3" /> {incident.incidentTime}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-3">
                                        <div className="flex items-center gap-2 text-sm font-semibold text-foreground uppercase tracking-wider">
                                            <User className="h-4 w-4 text-orange-500" />
                                            Betrokkenen
                                        </div>
                                        <div className="bg-muted/30 p-4 rounded-lg border border-border space-y-3">
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm text-muted-foreground">Coördinator</span>
                                                <span className="text-sm font-medium text-foreground">{getCoordinatorFullName(incident)}</span>
                                            </div>
                                            <Separator className="bg-border/50" />
                                            <div className="flex flex-col gap-1">
                                                <span className="text-sm text-muted-foreground">Andere Betrokkenen</span>
                                                <span className="text-sm font-medium text-foreground">{incident.otherParties || "Geen"}</span>
                                            </div>
                                        </div>
                                    </div>
                                </section>
                            </div>
                        </ScrollArea>
                    </>
                ) : null}
            </DialogContent>
        </Dialog>
    );
}
