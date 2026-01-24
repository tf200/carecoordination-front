"use client";

import { useState, useEffect } from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import {
    Calendar,
    User,
    Building,
    MapPin,
    Clock,
    FileText,
    Target,
    Loader2,
    AlertCircle,
    CheckCircle,
    HelpCircle,
} from "lucide-react";
import { Intake, GetIntakeFormResponse } from "../types";
import { getIntake } from "@/lib/services/intakes";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

interface ViewIntakeDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    intake: Intake | undefined | null;
}

const formatDate = (dateString: string) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString("nl-NL", {
        day: "numeric",
        month: "long",
        year: "numeric",
    });
};

const getInitials = (firstName: string, lastName: string) => {
    return `${firstName?.[0] || ''}${lastName?.[0] || ''}`.toUpperCase();
};

export function ViewIntakeDialog({
    open,
    onOpenChange,
    intake,
}: ViewIntakeDialogProps) {
    const [details, setDetails] = useState<GetIntakeFormResponse | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (open && intake?.id) {
            setIsLoading(true);
            setError(null);
            getIntake(intake.id)
                .then((data) => {
                    setDetails(data);
                })
                .catch((err) => {
                    console.error("Failed to load intake details:", err);
                    setError("Kon intake details niet laden.");
                })
                .finally(() => {
                    setIsLoading(false);
                });
        } else if (!open) {
            setDetails(null);
        }
    }, [open, intake]);

    if (!intake) return null;

    const initials = getInitials(intake.clientFirstName, intake.clientLastName);
    const displayIntake = details || intake; // Fallback to list item if details fail/loading (though details has more fields)

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[700px] h-[85vh] p-0 gap-0 bg-card border-border overflow-scroll flex flex-col">
                <DialogHeader className="p-6 pb-4 border-b border-border bg-muted/20">
                    <div className="flex items-start gap-4">
                        <Avatar className="h-16 w-16 border-2 border-primary/20">
                            <AvatarFallback className="bg-primary/10 text-primary text-xl font-bold">
                                {initials}
                            </AvatarFallback>
                        </Avatar>
                        <div className="space-y-1">
                            <DialogTitle className="text-2xl font-bold">
                                {intake.clientFirstName} {intake.clientLastName}
                            </DialogTitle>
                            <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
                                <Badge variant={intake.status === 'completed' ? 'default' : 'secondary'} className={intake.status === 'pending' ? 'bg-amber-500/10 text-amber-500 hover:bg-amber-500/20' : 'bg-green-500/10 text-green-500 hover:bg-green-500/20'}>
                                    {intake.status === 'pending' ? <Clock className="h-3 w-3 mr-1" /> : <CheckCircle className="h-3 w-3 mr-1" />}
                                    {intake.status === 'pending' ? 'In Afwachting' : 'Afgerond'}
                                </Badge>
                                <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full border border-border bg-background">
                                    <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                                    {formatDate(intake.intakeDate)}
                                </div>
                                <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full border border-border bg-background">
                                    <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                                    {intake.intakeTime}
                                </div>
                            </div>
                        </div>
                    </div>
                </DialogHeader>

                <ScrollArea className="flex-1">
                    {isLoading ? (
                        <div className="flex flex-col items-center justify-center h-40 space-y-3">
                            <Loader2 className="h-8 w-8 animate-spin text-primary" />
                            <p className="text-sm text-muted-foreground">Details laden...</p>
                        </div>
                    ) : error ? (
                        <div className="flex flex-col items-center justify-center h-40 space-y-3">
                            <AlertCircle className="h-8 w-8 text-destructive" />
                            <p className="text-sm text-destructive">{error}</p>
                        </div>
                    ) : details ? (
                        <div className="p-6 space-y-8">
                            {/* Algemene Info */}
                            <section className="space-y-3">
                                <div className="flex items-center gap-2 text-sm font-semibold text-primary uppercase tracking-wider">
                                    <Building className="h-4 w-4" />
                                    Algemene Informatie
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-muted/30 p-4 rounded-lg border border-border">
                                    <div className="space-y-1">
                                        <p className="text-xs text-muted-foreground">Locatie</p>
                                        <div className="flex items-center gap-2 font-medium text-foreground">
                                            <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
                                            {details.locationName}
                                        </div>
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-xs text-muted-foreground">Coördinator</p>
                                        <div className="flex items-center gap-2 font-medium text-foreground">
                                            <User className="h-3.5 w-3.5 text-muted-foreground" />
                                            {details.coordinatorFirstName} {details.coordinatorLastName}
                                        </div>
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-xs text-muted-foreground">Hoofdaanbieder</p>
                                        <p className="font-medium text-foreground">{details.mainProvider || "-"}</p>
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-xs text-muted-foreground">Evaluatie Interval</p>
                                        <p className="font-medium text-foreground">{details.evaluationIntervalWeeks} weken</p>
                                    </div>
                                </div>
                            </section>

                            <Separator className="bg-border" />

                            {/* Aanvullende Info */}
                            <section className="space-y-3">
                                <div className="flex items-center gap-2 text-sm font-semibold text-blue-500 uppercase tracking-wider">
                                    <FileText className="h-4 w-4" />
                                    Aanvullende Informatie
                                </div>
                                <div className="space-y-4 bg-blue-500/5 p-4 rounded-lg border border-blue-500/20">
                                    <div className="space-y-1">
                                        <p className="text-sm font-medium text-foreground">Gezinssituatie</p>
                                        <p className="text-sm text-muted-foreground leading-relaxed">{details.familySituation || "-"}</p>
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-sm font-medium text-foreground">Aandachtsgebieden</p>
                                        <p className="text-sm text-muted-foreground leading-relaxed">{details.focusAreas || "-"}</p>
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-sm font-medium text-foreground">Beperkingen</p>
                                        <p className="text-sm text-muted-foreground leading-relaxed">{details.limitations || "-"}</p>
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-sm font-medium text-foreground">Notities</p>
                                        <p className="text-sm text-muted-foreground leading-relaxed italic">{details.notes ? `"${details.notes}"` : "-"}</p>
                                    </div>
                                </div>
                            </section>

                            <Separator className="bg-border" />

                            {/* Doelen */}
                            <section className="space-y-3">
                                <div className="flex items-center gap-2 text-sm font-semibold text-purple-500 uppercase tracking-wider">
                                    <Target className="h-4 w-4" />
                                    Zorgdoelen
                                </div>

                                {(!details.goals || details.goals.length === 0) ? (
                                    <div className="text-sm text-muted-foreground italic">Geen doelen vastgelegd.</div>
                                ) : (
                                    <div className="grid gap-3">
                                        {details.goals.map((goal, index) => (
                                            <div key={index} className="p-3 bg-purple-500/5 border border-purple-500/10 rounded-lg">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <Badge variant="outline" className="h-5 w-5 rounded-full p-0 flex items-center justify-center border-purple-500/30 text-purple-500 text-[10px]">
                                                        {index + 1}
                                                    </Badge>
                                                    <span className="font-semibold text-foreground text-sm">{goal.title}</span>
                                                </div>
                                                {goal.description && (
                                                    <p className="text-sm text-muted-foreground pl-7">{goal.description}</p>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </section>
                        </div>
                    ) : null}
                </ScrollArea>
            </DialogContent>
        </Dialog>
    );
}
