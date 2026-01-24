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
import {
    Calendar,
    User,
    Building,
    MapPin,
    Clock,
    FileText,
    Target,
    Shield,
    Home,
    Users,
    Stethoscope,
    Phone,
    FileUser,
    CheckCircle,
    AlertCircle,
    Loader2,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
    InCareClient,
    ClientGoal,
    careTypeConfig,
    genderConfig,
    getFullName,
    getCoordinatorFullName,
    getInitials,
    formatDate,
    getCareEndStatus,
    getDaysUntilEnd,
    usesHours,
} from "../types";
import { getClientGoals } from "@/lib/services/in-care";

interface ViewInCareDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    client: InCareClient | null;
}

export function ViewInCareDialog({
    open,
    onOpenChange,
    client,
}: ViewInCareDialogProps) {
    const [goals, setGoals] = useState<ClientGoal[]>([]);
    const [loadingGoals, setLoadingGoals] = useState(false);

    useEffect(() => {
        if (open && client?.id) {
            setLoadingGoals(true);
            getClientGoals(client.id)
                .then(setGoals)
                .catch((err) => {
                    console.error("Failed to load goals", err);
                    setGoals([]);
                })
                .finally(() => setLoadingGoals(false));
        } else {
            setGoals([]);
        }
    }, [open, client]);

    if (!client) return null;

    const careTypeConf = careTypeConfig[client.careType];
    const CareTypeIcon = {
        protected_living: Shield,
        semi_independent_living: Home,
        independent_assisted_living: Users,
        ambulatory_care: Stethoscope,
    }[client.careType] || Shield;

    const initials = getInitials(client.firstName, client.lastName);
    const daysUntilEnd = getDaysUntilEnd(client.careEndDate);
    const endStatus = getCareEndStatus(daysUntilEnd);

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
                                {getFullName(client)}
                            </DialogTitle>
                            <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
                                <Badge className={`${careTypeConf.bgColor} ${careTypeConf.color} gap-1.5 hover:bg-opacity-80`}>
                                    <CareTypeIcon className="h-3.5 w-3.5" />
                                    {careTypeConf.label}
                                </Badge>
                                <Badge
                                    variant="outline"
                                    className={`border ${endStatus.color.replace("text", "border")}/30 ${endStatus.color} gap-1.5 px-3 py-1`}
                                >
                                    {daysUntilEnd <= 0 ? (
                                        <AlertCircle className="h-3.5 w-3.5" />
                                    ) : (
                                        <CheckCircle className="h-3.5 w-3.5" />
                                    )}
                                    {endStatus.label}
                                </Badge>
                            </div>
                        </div>
                    </div>
                </DialogHeader>

                <ScrollArea className="flex-1">
                    <div className="p-6 space-y-8">
                        {/* Persoonlijke Gegevens */}
                        <section className="space-y-3">
                            <div className="flex items-center gap-2 text-sm font-semibold text-primary uppercase tracking-wider">
                                <User className="h-4 w-4" />
                                Persoonlijke Gegevens
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-muted/30 p-4 rounded-lg border border-border">
                                <div className="space-y-1">
                                    <p className="text-xs text-muted-foreground">Naam</p>
                                    <p className="font-medium text-foreground">{getFullName(client)}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-xs text-muted-foreground">BSN</p>
                                    <div className="flex items-center gap-2 font-medium text-foreground">
                                        <FileUser className="h-3.5 w-3.5 text-muted-foreground" />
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
                                    <p className="text-xs text-muted-foreground">Geslacht</p>
                                    <p className="font-medium text-foreground">{genderConfig[client.gender].label}</p>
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

                        {/* Zorg Detail */}
                        <section className="space-y-3">
                            <div className="flex items-center gap-2 text-sm font-semibold text-blue-500 uppercase tracking-wider">
                                <Building className="h-4 w-4" />
                                Zorg details
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-blue-500/5 p-4 rounded-lg border border-blue-500/20">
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
                                        {getCoordinatorFullName(client)}
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-xs text-muted-foreground">Start Zorg</p>
                                    <p className="font-medium text-foreground">{formatDate(client.careStartDate)}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-xs text-muted-foreground">Einde Zorg</p>
                                    <p className="font-medium text-foreground">{formatDate(client.careEndDate)}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-xs text-muted-foreground">Verwijzer</p>
                                    <p className="font-medium text-foreground">{client.referringOrgName || "-"}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-xs text-muted-foreground">{usesHours(client.careType) ? "Verbruik" : "Verblijfsduur"}</p>
                                    <div className="flex items-center gap-2 font-medium text-foreground">
                                        <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                                        {usesHours(client.careType) ? `${client.usedAmbulatoryHours || 0} uur` : `${client.weeksInAccommodation || 0} weken`}
                                    </div>
                                </div>
                            </div>
                        </section>

                        <Separator className="bg-border" />

                        {/* Doelen */}
                        <section className="space-y-3">
                            <div className="flex items-center gap-2 text-sm font-semibold text-purple-500 uppercase tracking-wider">
                                <Target className="h-4 w-4" />
                                Actieve Zorgdoelen
                            </div>

                            {loadingGoals ? (
                                <div className="flex items-center justify-center p-4">
                                    <Loader2 className="h-5 w-5 animate-spin text-purple-500" />
                                </div>
                            ) : (!goals || goals.length === 0) ? (
                                <div className="text-sm text-muted-foreground italic">Geen doelen vastgelegd.</div>
                            ) : (
                                <div className="grid gap-3">
                                    {goals.map((goal, index) => (
                                        <div key={goal.id} className="p-3 bg-purple-500/5 border border-purple-500/10 rounded-lg">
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
                </ScrollArea>
            </DialogContent>
        </Dialog>
    );
}
