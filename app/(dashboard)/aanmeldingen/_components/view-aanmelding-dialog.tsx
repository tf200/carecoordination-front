"use client";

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
    User,
    Building,
    Calendar,
    Phone,
    Mail,
    FileCheck,
    Shield,
    Heart,
    Home,
    BookOpen,
    Clock,
    MapPin,
} from "lucide-react";
import { Registration } from "@/lib/types/registrations";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

interface ViewAanmeldingDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    aanmelding: Registration | null;
}

const CareTypeLabels: Record<string, string> = {
    protected_living: "Beschermd Wonen",
    semi_independent_living: "Semi-zelfstandig Wonen",
    independent_assisted_living: "Begeleid Zelfstandig Wonen",
    ambulatory_care: "Ambulante Zorg",
};

const CareTypeIcons: Record<string, any> = {
    protected_living: Shield,
    semi_independent_living: Home,
    independent_assisted_living: Heart,
    ambulatory_care: BookOpen,
};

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

export function ViewAanmeldingDialog({
    open,
    onOpenChange,
    aanmelding,
}: ViewAanmeldingDialogProps) {
    if (!aanmelding) return null;

    const CareIcon = CareTypeIcons[aanmelding.careType] || Heart;
    const initials = getInitials(aanmelding.firstName, aanmelding.lastName);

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
                                {aanmelding.firstName} {aanmelding.lastName}
                            </DialogTitle>
                            <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
                                <Badge variant="outline" className="bg-primary/5 border-primary/20 text-primary hover:bg-primary/10 gap-1.5">
                                    <CareIcon className="h-3.5 w-3.5" />
                                    {CareTypeLabels[aanmelding.careType] || aanmelding.careType}
                                </Badge>
                                <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full border border-border bg-background">
                                    <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                                    Aangemeld op {formatDate(aanmelding.registrationDate)}
                                </div>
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
                                Persoonsgegevens
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-muted/30 p-4 rounded-lg border border-border">
                                <div className="space-y-1">
                                    <p className="text-xs text-muted-foreground">Naam</p>
                                    <p className="font-medium text-foreground">{aanmelding.firstName} {aanmelding.lastName}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-xs text-muted-foreground">BSN</p>
                                    <p className="font-medium text-foreground">{aanmelding.bsn}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-xs text-muted-foreground">Geboortedatum</p>
                                    <p className="font-medium text-foreground">{formatDate(aanmelding.dateOfBirth)}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-xs text-muted-foreground">Geslacht</p>
                                    <p className="font-medium text-foreground capitalize">{aanmelding.gender === 'male' ? 'Man' : aanmelding.gender === 'female' ? 'Vrouw' : 'Anders'}</p>
                                </div>
                            </div>
                        </section>

                        <Separator className="bg-border" />

                        {/* Verwijzer Gegevens */}
                        <section className="space-y-3">
                            <div className="flex items-center gap-2 text-sm font-semibold text-blue-500 uppercase tracking-wider">
                                <Building className="h-4 w-4" />
                                Verwijzende Instantie
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-blue-500/5 p-4 rounded-lg border border-blue-500/20">
                                <div className="space-y-1 md:col-span-2">
                                    <p className="text-xs text-muted-foreground">Organisatie</p>
                                    <p className="font-medium text-foreground">{aanmelding.orgName || "Onbekend"}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-xs text-muted-foreground">Contactpersoon</p>
                                    <div className="flex items-center gap-2 text-foreground">
                                        <User className="h-3.5 w-3.5 text-muted-foreground" />
                                        <span className="font-medium">{aanmelding.orgContactPerson || "-"}</span>
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-xs text-muted-foreground">Contactgegevens</p>
                                    <div className="space-y-1">
                                        {aanmelding.orgEmail && (
                                            <div className="flex items-center gap-2 text-foreground text-sm">
                                                <Mail className="h-3.5 w-3.5 text-muted-foreground" />
                                                <a href={`mailto:${aanmelding.orgEmail}`} className="hover:underline">{aanmelding.orgEmail}</a>
                                            </div>
                                        )}
                                        {aanmelding.orgPhoneNumber && (
                                            <div className="flex items-center gap-2 text-foreground text-sm">
                                                <Phone className="h-3.5 w-3.5 text-muted-foreground" />
                                                <a href={`tel:${aanmelding.orgPhoneNumber}`} className="hover:underline">{aanmelding.orgPhoneNumber}</a>
                                            </div>
                                        )}
                                        {(!aanmelding.orgEmail && !aanmelding.orgPhoneNumber) && <span className="text-foreground font-medium">-</span>}
                                    </div>
                                </div>
                            </div>
                        </section>

                        <Separator className="bg-border" />

                        {/* Aanmelding Details */}
                        <section className="space-y-3">
                            <div className="flex items-center gap-2 text-sm font-semibold text-purple-500 uppercase tracking-wider">
                                <FileCheck className="h-4 w-4" />
                                Aanmelding Details
                            </div>
                            <div className="space-y-4 bg-purple-500/5 p-4 rounded-lg border border-purple-500/20">
                                <div className="space-y-1">
                                    <p className="text-sm font-medium text-foreground">Reden van aanmelding</p>
                                    <div className="p-3 bg-background/50 rounded-md border border-border/50 text-sm leading-relaxed text-muted-foreground">
                                        {aanmelding.registrationReason}
                                    </div>
                                </div>

                                {aanmelding.additionalNotes && (
                                    <div className="space-y-1">
                                        <p className="text-sm font-medium text-foreground">Extra notities</p>
                                        <div className="p-3 bg-background/50 rounded-md border border-border/50 text-sm leading-relaxed text-muted-foreground italic">
                                            "{aanmelding.additionalNotes}"
                                        </div>
                                    </div>
                                )}

                                <div className="flex flex-wrap gap-2 pt-2">
                                    <Badge variant="secondary" className="bg-background border-border">
                                        {aanmelding.numberOfAttachments} Bijlage(s)
                                    </Badge>
                                    <Badge variant={aanmelding.intakeCompleted ? "default" : "secondary"} className={aanmelding.intakeCompleted ? "bg-emerald-600 hover:bg-emerald-700" : ""}>
                                        {aanmelding.intakeCompleted ? "Intake Voltooid" : "Intake Openstaand"}
                                    </Badge>
                                    <Badge variant="outline">
                                        Status: {aanmelding.status}
                                    </Badge>
                                </div>
                            </div>
                        </section>
                    </div>
                </ScrollArea>
            </DialogContent>
        </Dialog>
    );
}
