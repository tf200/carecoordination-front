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
    Building2,
    Calendar,
    Clock,
    Mail,
    Phone,
    User,
    CheckCircle,
    Users,
    Activity
} from "lucide-react";
import { ReferringOrganization } from "@/lib/types/registrations";

interface ViewReferringOrgDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    organization: ReferringOrganization | undefined;
}

export function ViewReferringOrgDialog({
    open,
    onOpenChange,
    organization,
}: ViewReferringOrgDialogProps) {
    if (!organization) return null;

    const formatDate = (dateString?: string) => {
        if (!dateString) return "-";
        return new Date(dateString).toLocaleDateString("nl-NL", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
        });
    };

    const totalClients = (organization.inCareCount || 0) + (organization.waitingListCount || 0) + (organization.dischargedCount || 0);

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[700px] bg-background border-border overflow-scroll flex flex-col max-h-[85vh] p-0 gap-0">
                <DialogHeader className="p-6 pb-4 border-b border-border bg-muted/20">
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex items-center gap-4">
                            <div className="h-16 w-16 rounded-full bg-indigo-100 dark:bg-indigo-500/20 flex items-center justify-center border-2 border-indigo-200 dark:border-indigo-500/30">
                                <Building2 className="h-8 w-8 text-indigo-600 dark:text-indigo-400" />
                            </div>
                            <div className="space-y-1">
                                <DialogTitle className="text-2xl font-bold text-foreground">
                                    {organization.name}
                                </DialogTitle>
                                <div className="flex flex-wrap gap-2 text-sm text-foreground">
                                    <span className="text-muted-foreground flex items-center gap-1">
                                        <Calendar className="h-3.5 w-3.5" /> Aangemaakt: {formatDate(organization.createdAt)}
                                    </span>
                                </div>
                            </div>
                        </div>
                        <Badge variant="outline" className="bg-indigo-100 text-indigo-700 border-indigo-200 dark:bg-indigo-500/20 dark:text-indigo-400 dark:border-indigo-500/30 gap-1.5 h-7">
                            <Activity className="h-3.5 w-3.5" />
                            Actief
                        </Badge>
                    </div>
                    <DialogDescription className="hidden">
                        Details van organisatie {organization.name}
                    </DialogDescription>
                </DialogHeader>

                <ScrollArea className="flex-1">
                    <div className="p-6 space-y-8">

                        {/* Contact Information */}
                        <section className="space-y-3">
                            <div className="flex items-center gap-2 text-sm font-semibold text-foreground uppercase tracking-wider">
                                <User className="h-4 w-4 text-purple-500" />
                                Contactinformatie
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-muted/30 p-4 rounded-lg border border-border">
                                <div className="space-y-1">
                                    <p className="text-xs text-muted-foreground">Contactpersoon</p>
                                    <p className="font-medium text-foreground flex items-center gap-2">
                                        {organization.contactPerson || "-"}
                                    </p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-xs text-muted-foreground">Emailadres</p>
                                    <p className="font-medium text-foreground flex items-center gap-2">
                                        <Mail className="h-3.5 w-3.5 text-muted-foreground" />
                                        {organization.email || "-"}
                                    </p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-xs text-muted-foreground">Telefoonnummer</p>
                                    <p className="font-medium text-foreground flex items-center gap-2">
                                        <Phone className="h-3.5 w-3.5 text-muted-foreground" />
                                        {organization.phoneNumber || "-"}
                                    </p>
                                </div>
                            </div>
                        </section>

                        <Separator className="bg-border" />

                        {/* Statistics */}
                        <section className="space-y-3">
                            <div className="flex items-center gap-2 text-sm font-semibold text-foreground uppercase tracking-wider">
                                <Activity className="h-4 w-4 text-blue-500" />
                                Statistieken
                            </div>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                <div className="bg-green-50/50 dark:bg-green-500/5 p-4 rounded-lg border border-green-200 dark:border-green-500/20 text-center">
                                    <div className="bg-green-100 dark:bg-green-500/20 p-2 rounded-full w-8 h-8 flex items-center justify-center mx-auto mb-2">
                                        <Users className="h-4 w-4 text-green-600 dark:text-green-400" />
                                    </div>
                                    <p className="text-2xl font-bold text-green-700 dark:text-green-400">{organization.inCareCount || 0}</p>
                                    <p className="text-xs text-green-600/80 dark:text-green-400/80 font-medium">In Zorg</p>
                                </div>

                                <div className="bg-amber-50/50 dark:bg-amber-500/5 p-4 rounded-lg border border-amber-200 dark:border-amber-500/20 text-center">
                                    <div className="bg-amber-100 dark:bg-amber-500/20 p-2 rounded-full w-8 h-8 flex items-center justify-center mx-auto mb-2">
                                        <Clock className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                                    </div>
                                    <p className="text-2xl font-bold text-amber-700 dark:text-amber-400">{organization.waitingListCount || 0}</p>
                                    <p className="text-xs text-amber-600/80 dark:text-amber-400/80 font-medium">Wachtlijst</p>
                                </div>

                                <div className="bg-blue-50/50 dark:bg-blue-500/5 p-4 rounded-lg border border-blue-200 dark:border-blue-500/20 text-center">
                                    <div className="bg-blue-100 dark:bg-blue-500/20 p-2 rounded-full w-8 h-8 flex items-center justify-center mx-auto mb-2">
                                        <CheckCircle className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                                    </div>
                                    <p className="text-2xl font-bold text-blue-700 dark:text-blue-400">{organization.dischargedCount || 0}</p>
                                    <p className="text-xs text-blue-600/80 dark:text-blue-400/80 font-medium">Uitgestroomd</p>
                                </div>

                                <div className="bg-muted/50 p-4 rounded-lg border border-border text-center">
                                    <div className="bg-muted p-2 rounded-full w-8 h-8 flex items-center justify-center mx-auto mb-2">
                                        <Activity className="h-4 w-4 text-muted-foreground" />
                                    </div>
                                    <p className="text-2xl font-bold text-foreground">{totalClients}</p>
                                    <p className="text-xs text-muted-foreground font-medium">Totaal</p>
                                </div>
                            </div>
                        </section>

                    </div>
                </ScrollArea>
            </DialogContent>
        </Dialog>
    );
}
