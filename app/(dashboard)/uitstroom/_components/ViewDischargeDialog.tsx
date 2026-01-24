"use client";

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
    Calendar,
    User,
    MapPin,
    FileText,
    AlertTriangle,
    CheckCircle,
    Building2,
    Phone,
    Clock,
    Activity,
    LogOut,
    Mail,
    Shield,
    FileSpreadsheet
} from "lucide-react";
import {
    DischargedClient,
    DischargeReason,
    DischargeStatus,
    DischargeReasonLabels,
    DischargeStatusLabels,
    CareTypeLabels
} from "@/lib/types/discharged";

interface ViewDischargeDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    client: DischargedClient | null;
}

export function ViewDischargeDialog({
    open,
    onOpenChange,
    client,
}: ViewDischargeDialogProps) {
    if (!client) return null;

    const formatDate = (dateString?: string) => {
        if (!dateString) return "-";
        return new Date(dateString).toLocaleDateString('nl-NL', { day: '2-digit', month: '2-digit', year: 'numeric' });
    };

    const getStatusBadge = (status: DischargeStatus) => {
        const config = {
            in_progress: {
                label: DischargeStatusLabels.in_progress,
                className: "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-500/20 dark:text-amber-400 dark:border-amber-500/30",
                icon: Activity
            },
            completed: {
                label: DischargeStatusLabels.completed,
                className: "bg-green-100 text-green-700 border-green-200 dark:bg-green-500/20 dark:text-green-400 dark:border-green-500/30",
                icon: CheckCircle
            }
        };
        const statusConfig = config[status] || config.in_progress;
        const Icon = statusConfig.icon;

        return (
            <Badge variant="outline" className={`${statusConfig.className} gap-1.5`}>
                <Icon className="h-3.5 w-3.5" />
                {statusConfig.label}
            </Badge>
        );
    };

    const getReasonBadge = (reason: DischargeReason) => {
        // Simplified mapping for brevity, matching the page usually
        const isCompleted = reason === 'treatment_completed';
        const isTerminated = reason.startsWith('terminated');

        let className = "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-500/20 dark:text-slate-400 dark:border-slate-500/30";
        let Icon = FileText;

        if (isCompleted) {
            className = "bg-green-100 text-green-700 border-green-200 dark:bg-green-500/20 dark:text-green-400 dark:border-green-500/30";
            Icon = CheckCircle;
        } else if (isTerminated) {
            className = "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-500/20 dark:text-amber-400 dark:border-amber-500/30";
            Icon = AlertTriangle;
        }

        return (
            <Badge variant="outline" className={`${className} gap-1.5`}>
                <Icon className="h-3.5 w-3.5" />
                {DischargeReasonLabels[reason] || reason}
            </Badge>
        );
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[700px] h-[85vh] p-0 gap-0 bg-background border-border overflow-scroll flex flex-col">
                <DialogHeader className="p-6 pb-4 border-b border-border bg-muted/20">
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex items-center gap-4">
                            <div className="h-16 w-16 rounded-full bg-red-100 dark:bg-red-500/20 flex items-center justify-center border-2 border-red-200 dark:border-red-500/30">
                                <LogOut className="h-8 w-8 text-red-600 dark:text-red-400" />
                            </div>
                            <div className="space-y-1">
                                <DialogTitle className="text-2xl font-bold text-foreground">
                                    {client.firstName} {client.lastName}
                                </DialogTitle>
                                <div className="flex flex-wrap gap-2">
                                    {getStatusBadge(client.dischargeStatus)}
                                    {getReasonBadge(client.reasonForDischarge)}
                                </div>
                            </div>
                        </div>
                    </div>
                    <DialogDescription className="hidden">
                        Details van uitstroomdossier van {client.firstName} {client.lastName}
                    </DialogDescription>
                </DialogHeader>

                <ScrollArea className="flex-1">
                    <div className="p-6 space-y-8">
                        {/* Persoonlijke Gegevens */}
                        <section className="space-y-3">
                            <div className="flex items-center gap-2 text-sm font-semibold text-foreground uppercase tracking-wider">
                                <User className="h-4 w-4 text-blue-500" />
                                Persoonlijke Gegevens
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-muted/30 p-4 rounded-lg border border-border">
                                <div className="space-y-1">
                                    <p className="text-xs text-muted-foreground">Volledige Naam</p>
                                    <p className="font-medium text-foreground">{client.firstName} {client.lastName}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-xs text-muted-foreground">BSN</p>
                                    <div className="flex items-center gap-2 font-medium text-foreground">
                                        <Shield className="h-3.5 w-3.5 text-muted-foreground" />
                                        {client.bsn}
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-xs text-muted-foreground">Geboortedatum</p>
                                    <div className="flex items-center gap-2 font-medium text-foreground">
                                        <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                                        {formatDate(client.dateOfBirth)}
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-xs text-muted-foreground">Telefoonnummer</p>
                                    <div className="flex items-center gap-2 font-medium text-foreground">
                                        <Phone className="h-3.5 w-3.5 text-muted-foreground" />
                                        {client.phoneNumber || "-"}
                                    </div>
                                </div>
                            </div>
                        </section>

                        <Separator className="bg-border" />

                        {/* Uitstroom Details */}
                        <section className="space-y-3">
                            <div className="flex items-center gap-2 text-sm font-semibold text-foreground uppercase tracking-wider">
                                <LogOut className="h-4 w-4 text-red-500" />
                                Uitstroom Details
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-red-50/50 dark:bg-red-500/5 p-4 rounded-lg border border-red-100 dark:border-red-500/20">
                                <div className="space-y-1">
                                    <p className="text-xs text-muted-foreground">Uitstroomdatum</p>
                                    <div className="flex items-center gap-2 font-medium text-foreground">
                                        <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                                        {formatDate(client.dischargeDate)}
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-xs text-muted-foreground">Reden van uitstroom</p>
                                    <p className="font-medium text-foreground">{DischargeReasonLabels[client.reasonForDischarge] || client.reasonForDischarge}</p>
                                </div>
                                <div className="space-y-1 md:col-span-2">
                                    <p className="text-xs text-muted-foreground">Toelichting</p>
                                    <p className="text-sm text-foreground/80 mt-1 italic">
                                        {/* Assuming we might have a description field, currently using placeholder if not in types */}
                                        Geen aanvullende toelichting beschikbaar.
                                    </p>
                                </div>
                            </div>
                        </section>

                        <Separator className="bg-border" />

                        {/* Zorg Achtergrond */}
                        <section className="space-y-3">
                            <div className="flex items-center gap-2 text-sm font-semibold text-foreground uppercase tracking-wider">
                                <Building2 className="h-4 w-4 text-purple-500" />
                                Zorg Achtergrond
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-muted/30 p-4 rounded-lg border border-border">
                                <div className="space-y-1">
                                    <p className="text-xs text-muted-foreground">Locatie</p>
                                    <div className="flex items-center gap-2 font-medium text-foreground">
                                        <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
                                        {client.locationName}
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-xs text-muted-foreground">Coördinator</p>
                                    <div className="flex items-center gap-2 font-medium text-foreground">
                                        <User className="h-3.5 w-3.5 text-muted-foreground" />
                                        {client.coordinatorFirstName} {client.coordinatorLastName}
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-xs text-muted-foreground">Zorgtype</p>
                                    <p className="font-medium text-foreground">{CareTypeLabels[client.careType] || client.careType}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-xs text-muted-foreground">Verwijzende Instantie</p>
                                    <p className="font-medium text-foreground">{client.referringOrgName || "-"}</p>
                                </div>
                            </div>
                        </section>

                        <Separator className="bg-border" />

                        {/* Documentatie Status */}
                        <section className="space-y-3">
                            <div className="flex items-center gap-2 text-sm font-semibold text-foreground uppercase tracking-wider">
                                <FileSpreadsheet className="h-4 w-4 text-green-500" />
                                Documentatie
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className={`p-4 rounded-lg border flex items-start gap-3 ${client.evaluationReport ? 'bg-green-50/50 dark:bg-green-500/5 border-green-200 dark:border-green-500/20' : 'bg-muted/30 border-border'}`}>
                                    <div className={`mt-0.5 p-1.5 rounded-full ${client.evaluationReport ? 'bg-green-100 text-green-600 dark:bg-green-500/20 dark:text-green-400' : 'bg-muted text-muted-foreground'}`}>
                                        {client.evaluationReport ? <CheckCircle className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
                                    </div>
                                    <div>
                                        <p className="font-semibold text-foreground">Evaluatierapport</p>
                                        <p className="text-xs text-muted-foreground mt-1">
                                            {client.evaluationReport ? "Rapport is aanwezig en verwerkt." : "Nog niet beschikbaar."}
                                        </p>
                                    </div>
                                </div>

                                <div className={`p-4 rounded-lg border flex items-start gap-3 ${client.closingReport ? 'bg-green-50/50 dark:bg-green-500/5 border-green-200 dark:border-green-500/20' : 'bg-muted/30 border-border'}`}>
                                    <div className={`mt-0.5 p-1.5 rounded-full ${client.closingReport ? 'bg-green-100 text-green-600 dark:bg-green-500/20 dark:text-green-400' : 'bg-muted text-muted-foreground'}`}>
                                        {client.closingReport ? <CheckCircle className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
                                    </div>
                                    <div>
                                        <p className="font-semibold text-foreground">Afsluitrapport</p>
                                        <p className="text-xs text-muted-foreground mt-1">
                                            {client.closingReport ? "Rapport is aanwezig en verwerkt." : "Nog niet beschikbaar."}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </section>

                    </div>
                </ScrollArea>
            </DialogContent>
        </Dialog>
    );
}
