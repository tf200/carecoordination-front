"use client";

import { useState, useEffect } from "react";
import { format } from "date-fns";
import { useSnackbar } from "notistack";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/ui/command";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { Calendar, Bell, Loader2, MapPin, Clock, FileText, Users, X, Check, ChevronsUpDown } from "lucide-react";
import { createAppointment, createReminder } from "@/lib/services/calendar";
import { getEmployees } from "@/lib/services/employees";
import { getInCareClients } from "@/lib/services/in-care";
import type { AppointmentType, AppointmentStatus, Participant, ParticipantType } from "../types";
import { cn } from "@/lib/utils";

interface CreateEventDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSuccess?: () => void;
}

export function CreateEventDialog({ open, onOpenChange, onSuccess }: CreateEventDialogProps) {
    const { enqueueSnackbar } = useSnackbar();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [eventType, setEventType] = useState<"appointment" | "reminder">("appointment");

    // Appointment form state
    const [appointmentTitle, setAppointmentTitle] = useState("");
    const [appointmentDescription, setAppointmentDescription] = useState("");
    const [appointmentStartTime, setAppointmentStartTime] = useState("");
    const [appointmentEndTime, setAppointmentEndTime] = useState("");
    const [appointmentLocation, setAppointmentLocation] = useState("");
    const [appointmentType, setAppointmentType] = useState<AppointmentType>("general");
    const [appointmentStatus, setAppointmentStatus] = useState<AppointmentStatus>("confirmed");
    const [selectedParticipants, setSelectedParticipants] = useState<Participant[]>([]);
    const [coordinatorsOpen, setCoordinatorsOpen] = useState(false);
    const [clientsOpen, setClientsOpen] = useState(false);

    // Participants data
    interface ParticipantOption {
        id: string;
        name: string;
        type: ParticipantType;
    }
    const [participantOptions, setParticipantOptions] = useState<ParticipantOption[]>([]);
    const [isLoadingParticipants, setIsLoadingParticipants] = useState(false);

    // Reminder form state
    const [reminderTitle, setReminderTitle] = useState("");
    const [reminderDescription, setReminderDescription] = useState("");
    const [reminderDueTime, setReminderDueTime] = useState("");

    const resetForm = () => {
        setAppointmentTitle("");
        setAppointmentDescription("");
        setAppointmentStartTime("");
        setAppointmentEndTime("");
        setAppointmentLocation("");
        setAppointmentType("general");
        setAppointmentStatus("confirmed");
        setSelectedParticipants([]);
        setReminderTitle("");
        setReminderDescription("");
        setReminderDueTime("");
    };

    // Fetch participants when dialog opens
    useEffect(() => {
        if (open && participantOptions.length === 0) {
            setIsLoadingParticipants(true);
            Promise.all([
                getEmployees({ page: 1, page_size: 100 }),
                getInCareClients({ page: 1, page_size: 100 }),
            ])
                .then(([employeesRes, clientsRes]) => {
                    const employees: ParticipantOption[] = (employeesRes.data || []).map((e) => ({
                        id: e.id,
                        name: `${e.firstName} ${e.lastName}`,
                        type: "employee" as ParticipantType,
                    }));
                    const clients: ParticipantOption[] = (clientsRes.data || []).map((c) => ({
                        id: c.id,
                        name: `${c.firstName} ${c.lastName}`,
                        type: "client" as ParticipantType,
                    }));
                    setParticipantOptions([...employees, ...clients]);
                })
                .catch(console.error)
                .finally(() => setIsLoadingParticipants(false));
        }
    }, [open, participantOptions.length]);

    const toggleParticipant = (participant: ParticipantOption) => {
        setSelectedParticipants((prev) => {
            const exists = prev.some((p) => p.id === participant.id && p.type === participant.type);
            if (exists) {
                return prev.filter((p) => !(p.id === participant.id && p.type === participant.type));
            }
            return [...prev, { id: participant.id, type: participant.type }];
        });
    };

    const removeParticipant = (participant: Participant) => {
        setSelectedParticipants((prev) =>
            prev.filter((p) => !(p.id === participant.id && p.type === participant.type))
        );
    };

    const getParticipantName = (participant: Participant): string => {
        const found = participantOptions.find((p) => p.id === participant.id && p.type === participant.type);
        return found?.name || participant.id;
    };

    const handleSubmitAppointment = async () => {
        if (!appointmentTitle || !appointmentStartTime || !appointmentEndTime) {
            enqueueSnackbar("Vul alle verplichte velden in", { variant: "warning" });
            return;
        }

        setIsSubmitting(true);
        try {
            await createAppointment({
                title: appointmentTitle,
                description: appointmentDescription || undefined,
                startTime: new Date(appointmentStartTime).toISOString(),
                endTime: new Date(appointmentEndTime).toISOString(),
                location: appointmentLocation || undefined,
                type: appointmentType,
                status: appointmentStatus,
                participants: selectedParticipants.length > 0 ? selectedParticipants : undefined,
            });
            enqueueSnackbar("Afspraak succesvol aangemaakt!", { variant: "success" });
            resetForm();
            onOpenChange(false);
            onSuccess?.();
        } catch (error) {
            console.error("Failed to create appointment:", error);
            enqueueSnackbar("Kon afspraak niet aanmaken", { variant: "error" });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleSubmitReminder = async () => {
        if (!reminderTitle || !reminderDueTime) {
            enqueueSnackbar("Vul alle verplichte velden in", { variant: "warning" });
            return;
        }

        setIsSubmitting(true);
        try {
            await createReminder({
                title: reminderTitle,
                description: reminderDescription || undefined,
                dueTime: new Date(reminderDueTime).toISOString(),
            });
            enqueueSnackbar("Herinnering succesvol aangemaakt!", { variant: "success" });
            resetForm();
            onOpenChange(false);
            onSuccess?.();
        } catch (error) {
            console.error("Failed to create reminder:", error);
            enqueueSnackbar("Kon herinnering niet aanmaken", { variant: "error" });
        } finally {
            setIsSubmitting(false);
        }
    };

    const appointmentTypeLabels: Record<AppointmentType, string> = {
        general: "Algemeen",
        meeting: "Vergadering",
        evaluation: "Evaluatie",
        intake: "Intake",
        visit: "Huisbezoek",
    };

    const appointmentStatusLabels: Record<AppointmentStatus, string> = {
        confirmed: "Bevestigd",
        tentative: "Onder voorbehoud",
        cancelled: "Geannuleerd",
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[550px] bg-background border-border">
                <DialogHeader>
                    <DialogTitle className="text-xl font-bold text-foreground">
                        Nieuwe Agenda Item
                    </DialogTitle>
                    <DialogDescription className="text-muted-foreground">
                        Maak een nieuwe afspraak of herinnering aan
                    </DialogDescription>
                </DialogHeader>

                <Tabs value={eventType} onValueChange={(v) => setEventType(v as "appointment" | "reminder")} className="mt-4">
                    <TabsList className="grid w-full grid-cols-2 bg-muted">
                        <TabsTrigger value="appointment" className="data-[state=active]:bg-purple-600 data-[state=active]:text-white">
                            <Calendar className="h-4 w-4 mr-2" />
                            Afspraak
                        </TabsTrigger>
                        <TabsTrigger value="reminder" className="data-[state=active]:bg-amber-600 data-[state=active]:text-white">
                            <Bell className="h-4 w-4 mr-2" />
                            Herinnering
                        </TabsTrigger>
                    </TabsList>

                    {/* Appointment Form */}
                    <TabsContent value="appointment" className="space-y-4 mt-4">
                        <div className="space-y-2">
                            <Label htmlFor="apt-title" className="text-sm font-medium text-foreground">
                                Titel *
                            </Label>
                            <Input
                                id="apt-title"
                                placeholder="Bijv. Team vergadering"
                                value={appointmentTitle}
                                onChange={(e) => setAppointmentTitle(e.target.value)}
                                className="bg-muted/50 border-input"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="apt-start" className="text-sm font-medium text-foreground">
                                    <Clock className="h-3 w-3 inline mr-1" />
                                    Starttijd *
                                </Label>
                                <Input
                                    id="apt-start"
                                    type="datetime-local"
                                    value={appointmentStartTime}
                                    onChange={(e) => setAppointmentStartTime(e.target.value)}
                                    className="bg-muted/50 border-input"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="apt-end" className="text-sm font-medium text-foreground">
                                    <Clock className="h-3 w-3 inline mr-1" />
                                    Eindtijd *
                                </Label>
                                <Input
                                    id="apt-end"
                                    type="datetime-local"
                                    value={appointmentEndTime}
                                    onChange={(e) => setAppointmentEndTime(e.target.value)}
                                    className="bg-muted/50 border-input"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="apt-location" className="text-sm font-medium text-foreground">
                                <MapPin className="h-3 w-3 inline mr-1" />
                                Locatie
                            </Label>
                            <Input
                                id="apt-location"
                                placeholder="Bijv. Kantoor Noord"
                                value={appointmentLocation}
                                onChange={(e) => setAppointmentLocation(e.target.value)}
                                className="bg-muted/50 border-input"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="apt-type" className="text-sm font-medium text-foreground">
                                    Type
                                </Label>
                                <Select value={appointmentType} onValueChange={(v) => setAppointmentType(v as AppointmentType)}>
                                    <SelectTrigger className="bg-muted/50 border-input">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent className="bg-popover border-border">
                                        {(Object.entries(appointmentTypeLabels) as [AppointmentType, string][]).map(([value, label]) => (
                                            <SelectItem key={value} value={value}>{label}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="apt-status" className="text-sm font-medium text-foreground">
                                    Status
                                </Label>
                                <Select value={appointmentStatus} onValueChange={(v) => setAppointmentStatus(v as AppointmentStatus)}>
                                    <SelectTrigger className="bg-muted/50 border-input">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent className="bg-popover border-border">
                                        {(Object.entries(appointmentStatusLabels) as [AppointmentStatus, string][]).map(([value, label]) => (
                                            <SelectItem key={value} value={value}>{label}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        {/* Coordinators Select */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label className="text-sm font-medium text-foreground">
                                    <Users className="h-3 w-3 inline mr-1" />
                                    Coördinatoren
                                </Label>
                                <Popover open={coordinatorsOpen} onOpenChange={setCoordinatorsOpen}>
                                    <PopoverTrigger asChild>
                                        <Button
                                            variant="outline"
                                            role="combobox"
                                            aria-expanded={coordinatorsOpen}
                                            className="w-full justify-between bg-muted/50 border-input text-foreground hover:bg-muted"
                                        >
                                            {selectedParticipants.filter(p => p.type === "employee").length === 0
                                                ? "Selecteer..."
                                                : `${selectedParticipants.filter(p => p.type === "employee").length} geselecteerd`}
                                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-[300px] p-0 bg-popover border-border">
                                        <Command className="bg-transparent">
                                            <CommandInput placeholder="Zoek coördinator..." className="h-10" />
                                            <CommandList className="max-h-[200px]">
                                                <CommandEmpty>
                                                    {isLoadingParticipants ? "Laden..." : "Geen resultaten."}
                                                </CommandEmpty>
                                                <CommandGroup>
                                                    {participantOptions
                                                        .filter((p) => p.type === "employee")
                                                        .map((participant) => {
                                                            const isSelected = selectedParticipants.some(
                                                                (p) => p.id === participant.id && p.type === participant.type
                                                            );
                                                            return (
                                                                <CommandItem
                                                                    key={`employee-${participant.id}`}
                                                                    value={participant.name}
                                                                    onSelect={() => toggleParticipant(participant)}
                                                                    className="cursor-pointer"
                                                                >
                                                                    <Check
                                                                        className={cn(
                                                                            "mr-2 h-4 w-4",
                                                                            isSelected ? "opacity-100" : "opacity-0"
                                                                        )}
                                                                    />
                                                                    <span>{participant.name}</span>
                                                                </CommandItem>
                                                            );
                                                        })}
                                                </CommandGroup>
                                            </CommandList>
                                        </Command>
                                    </PopoverContent>
                                </Popover>
                                {selectedParticipants.filter(p => p.type === "employee").length > 0 && (
                                    <div className="flex flex-wrap gap-1 mt-2">
                                        {selectedParticipants.filter(p => p.type === "employee").map((p) => (
                                            <Badge
                                                key={`employee-${p.id}`}
                                                variant="secondary"
                                                className="flex items-center gap-1 bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-200 dark:border-purple-500/20 text-xs"
                                            >
                                                {getParticipantName(p)}
                                                <button type="button" onClick={() => removeParticipant(p)} className="ml-1 hover:text-destructive">
                                                    <X className="h-3 w-3" />
                                                </button>
                                            </Badge>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Clients Select */}
                            <div className="space-y-2">
                                <Label className="text-sm font-medium text-foreground">
                                    <Users className="h-3 w-3 inline mr-1" />
                                    Cliënten
                                </Label>
                                <Popover open={clientsOpen} onOpenChange={setClientsOpen}>
                                    <PopoverTrigger asChild>
                                        <Button
                                            variant="outline"
                                            role="combobox"
                                            aria-expanded={clientsOpen}
                                            className="w-full justify-between bg-muted/50 border-input text-foreground hover:bg-muted"
                                        >
                                            {selectedParticipants.filter(p => p.type === "client").length === 0
                                                ? "Selecteer..."
                                                : `${selectedParticipants.filter(p => p.type === "client").length} geselecteerd`}
                                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-[300px] p-0 bg-popover border-border">
                                        <Command className="bg-transparent">
                                            <CommandInput placeholder="Zoek cliënt..." className="h-10" />
                                            <CommandList className="max-h-[200px]">
                                                <CommandEmpty>
                                                    {isLoadingParticipants ? "Laden..." : "Geen resultaten."}
                                                </CommandEmpty>
                                                <CommandGroup>
                                                    {participantOptions
                                                        .filter((p) => p.type === "client")
                                                        .map((participant) => {
                                                            const isSelected = selectedParticipants.some(
                                                                (p) => p.id === participant.id && p.type === participant.type
                                                            );
                                                            return (
                                                                <CommandItem
                                                                    key={`client-${participant.id}`}
                                                                    value={participant.name}
                                                                    onSelect={() => toggleParticipant(participant)}
                                                                    className="cursor-pointer"
                                                                >
                                                                    <Check
                                                                        className={cn(
                                                                            "mr-2 h-4 w-4",
                                                                            isSelected ? "opacity-100" : "opacity-0"
                                                                        )}
                                                                    />
                                                                    <span>{participant.name}</span>
                                                                </CommandItem>
                                                            );
                                                        })}
                                                </CommandGroup>
                                            </CommandList>
                                        </Command>
                                    </PopoverContent>
                                </Popover>
                                {selectedParticipants.filter(p => p.type === "client").length > 0 && (
                                    <div className="flex flex-wrap gap-1 mt-2">
                                        {selectedParticipants.filter(p => p.type === "client").map((p) => (
                                            <Badge
                                                key={`client-${p.id}`}
                                                variant="secondary"
                                                className="flex items-center gap-1 bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-500/20 text-xs"
                                            >
                                                {getParticipantName(p)}
                                                <button type="button" onClick={() => removeParticipant(p)} className="ml-1 hover:text-destructive">
                                                    <X className="h-3 w-3" />
                                                </button>
                                            </Badge>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="apt-desc" className="text-sm font-medium text-foreground">
                                <FileText className="h-3 w-3 inline mr-1" />
                                Beschrijving
                            </Label>
                            <Textarea
                                id="apt-desc"
                                placeholder="Voeg een beschrijving toe..."
                                value={appointmentDescription}
                                onChange={(e) => setAppointmentDescription(e.target.value)}
                                className="bg-muted/50 border-input min-h-[80px]"
                            />
                        </div>

                        <div className="flex justify-end gap-3 pt-4">
                            <Button
                                variant="outline"
                                onClick={() => onOpenChange(false)}
                                disabled={isSubmitting}
                                className="border-border text-muted-foreground hover:bg-accent"
                            >
                                Annuleren
                            </Button>
                            <Button
                                onClick={handleSubmitAppointment}
                                disabled={isSubmitting || !appointmentTitle || !appointmentStartTime || !appointmentEndTime}
                                className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white"
                            >
                                {isSubmitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                                Afspraak Aanmaken
                            </Button>
                        </div>
                    </TabsContent>

                    {/* Reminder Form */}
                    <TabsContent value="reminder" className="space-y-4 mt-4">
                        <div className="space-y-2">
                            <Label htmlFor="rem-title" className="text-sm font-medium text-foreground">
                                Titel *
                            </Label>
                            <Input
                                id="rem-title"
                                placeholder="Bijv. Documenten voorbereiden"
                                value={reminderTitle}
                                onChange={(e) => setReminderTitle(e.target.value)}
                                className="bg-muted/50 border-input"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="rem-due" className="text-sm font-medium text-foreground">
                                <Clock className="h-3 w-3 inline mr-1" />
                                Deadline *
                            </Label>
                            <Input
                                id="rem-due"
                                type="datetime-local"
                                value={reminderDueTime}
                                onChange={(e) => setReminderDueTime(e.target.value)}
                                className="bg-muted/50 border-input"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="rem-desc" className="text-sm font-medium text-foreground">
                                <FileText className="h-3 w-3 inline mr-1" />
                                Beschrijving
                            </Label>
                            <Textarea
                                id="rem-desc"
                                placeholder="Voeg een beschrijving toe..."
                                value={reminderDescription}
                                onChange={(e) => setReminderDescription(e.target.value)}
                                className="bg-muted/50 border-input min-h-[80px]"
                            />
                        </div>

                        <div className="flex justify-end gap-3 pt-4">
                            <Button
                                variant="outline"
                                onClick={() => onOpenChange(false)}
                                disabled={isSubmitting}
                                className="border-border text-muted-foreground hover:bg-accent"
                            >
                                Annuleren
                            </Button>
                            <Button
                                onClick={handleSubmitReminder}
                                disabled={isSubmitting || !reminderTitle || !reminderDueTime}
                                className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white"
                            >
                                {isSubmitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                                Herinnering Aanmaken
                            </Button>
                        </div>
                    </TabsContent>
                </Tabs>
            </DialogContent>
        </Dialog>
    );
}
