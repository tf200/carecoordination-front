"use client";

import { useState, useMemo, useEffect, Suspense, useRef } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
    ChevronLeft,
    ChevronRight,
    Plus,
    Calendar as CalendarIcon,
    Clock,
    MapPin,
    User,
    Users,
    LayoutGrid,
    List,
    CalendarDays,
    ArrowLeft,
    Trash2,
} from "lucide-react";
import {
    format,
    startOfMonth,
    endOfMonth,
    startOfWeek,
    endOfWeek,
    addDays,
    addMonths,
    addWeeks,
    subMonths,
    subWeeks,
    isSameMonth,
    isSameDay,
    isToday,
    parseISO,
    getHours,
    getMinutes,
    startOfDay,
    addHours,
    parse,
    isValid,
} from "date-fns";
import { nl } from "date-fns/locale";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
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
import { ChevronsUpDown, Check, X, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { getCalendarView, getAppointment, getReminder, updateAppointment, updateReminder, deleteAppointment, deleteReminder } from "@/lib/services/calendar";
import { CalendarEventDTO, AppointmentDetail, ReminderDetail, AppointmentStatus, AppointmentType, Participant, ParticipantType } from "./types";
import { CreateEventDialog } from "./_components/CreateEventDialog";
import { useSnackbar } from "notistack";
import { getEmployees } from "@/lib/services/employees";
import { getInCareClients } from "@/lib/services/in-care";
import withAuth from "@/common/hocs/with-auth";

// ===========================================
// Types
// ===========================================

type ViewType = "month" | "week" | "day";

type EventType = "evaluation" | "intake" | "meeting" | "visit" | "other";

interface CalendarEvent {
    id: string;
    title: string;
    description?: string;
    startTime: string;
    endTime: string;
    type: EventType;
    apiType?: string; // "appointment" | "reminder" from API
    clientName?: string;
    location?: string;
    participants?: string[];
}

// ===========================================
// Static Demo Data
// ===========================================

const generateDemoEvents = (): CalendarEvent[] => {
    const today = new Date();
    const baseDate = startOfMonth(today);

    return [
        {
            id: "1",
            title: "Evaluatie: Jan de Vries",
            description: "Halfjaarlijkse evaluatie voor Jan",
            startTime: format(addDays(addHours(baseDate, 9), 5), "yyyy-MM-dd'T'HH:mm:ss"),
            endTime: format(addDays(addHours(baseDate, 10), 5), "yyyy-MM-dd'T'HH:mm:ss"),
            type: "evaluation",
            clientName: "Jan de Vries",
            location: "Locatie Noord",
            participants: ["Maria Janssen"],
        },
        {
            id: "2",
            title: "Intake: Sophie Bakker",
            description: "Eerste kennismaking en intakegesprek",
            startTime: format(addDays(addHours(baseDate, 11), 8), "yyyy-MM-dd'T'HH:mm:ss"),
            endTime: format(addDays(addHours(baseDate, 12), 8), "yyyy-MM-dd'T'HH:mm:ss"),
            type: "intake",
            clientName: "Sophie Bakker",
            location: "Locatie Zuid",
            participants: ["Peter de Groot"],
        },
        {
            id: "3",
            title: "Team Overleg",
            description: "Wekelijkse teambespreking",
            startTime: format(addDays(addHours(baseDate, 14), 10), "yyyy-MM-dd'T'HH:mm:ss"),
            endTime: format(addDays(addHours(baseDate, 15), 10), "yyyy-MM-dd'T'HH:mm:ss"),
            type: "meeting",
            location: "Kantoor",
            participants: ["Maria Janssen", "Peter de Groot", "Anna Smit"],
        },
        {
            id: "4",
            title: "Huisbezoek: Emma Mulder",
            description: "Regulier huisbezoek",
            startTime: format(addDays(addHours(baseDate, 10), 12), "yyyy-MM-dd'T'HH:mm:ss"),
            endTime: format(addDays(addHours(baseDate, 11), 12), "yyyy-MM-dd'T'HH:mm:ss"),
            type: "visit",
            clientName: "Emma Mulder",
            location: "Thuisadres",
        },
        {
            id: "5",
            title: "Evaluatie: Pieter Jansen",
            description: "Kwartaal evaluatie",
            startTime: format(addDays(addHours(today, 9), 0), "yyyy-MM-dd'T'HH:mm:ss"),
            endTime: format(addDays(addHours(today, 10), 0), "yyyy-MM-dd'T'HH:mm:ss"),
            type: "evaluation",
            clientName: "Pieter Jansen",
            location: "Locatie Oost",
            participants: ["Maria Janssen"],
        },
        {
            id: "6",
            title: "Intake: Lisa van Dijk",
            startTime: format(addDays(addHours(today, 13), 0), "yyyy-MM-dd'T'HH:mm:ss"),
            endTime: format(addDays(addHours(today, 14), 0), "yyyy-MM-dd'T'HH:mm:ss"),
            type: "intake",
            clientName: "Lisa van Dijk",
            location: "Locatie West",
        },
        {
            id: "7",
            title: "Huisbezoek: Karel Smit",
            startTime: format(addDays(addHours(today, 15), 1), "yyyy-MM-dd'T'HH:mm:ss"),
            endTime: format(addDays(addHours(today, 16), 1), "yyyy-MM-dd'T'HH:mm:ss"),
            type: "visit",
            clientName: "Karel Smit",
            location: "Thuisadres",
        },
    ];
};

// Helper to map API event type to internal EventType
const mapEventType = (apiType?: string): EventType => {
    const typeMap: Record<string, EventType> = {
        evaluation: "evaluation",
        intake: "intake",
        meeting: "meeting",
        visit: "visit",
    };
    return typeMap[apiType?.toLowerCase() || ""] || "other";
};

// Helper to map CalendarEventDTO to CalendarEvent
const mapDTOToEvent = (dto: CalendarEventDTO): CalendarEvent => ({
    id: dto.id,
    title: dto.title,
    description: dto.extendedProps?.description,
    startTime: dto.start,
    endTime: dto.end,
    type: mapEventType(dto.extendedProps?.type || dto.type),
    apiType: dto.type, // Capture the original API type
    location: dto.extendedProps?.location,
    clientName: undefined,
    participants: undefined,
});



// ===========================================
// Styling Helpers
// ===========================================

const eventTypeConfig: Record<EventType, { color: string; bgColor: string; borderColor: string; accentColor: string; label: string }> = {
    evaluation: {
        color: "text-purple-700 dark:text-purple-300",
        bgColor: "bg-purple-50 dark:bg-purple-900/30",
        borderColor: "border-purple-200 dark:border-purple-500/30",
        accentColor: "bg-purple-500",
        label: "Evaluatie",
    },
    intake: {
        color: "text-blue-700 dark:text-blue-300",
        bgColor: "bg-blue-50 dark:bg-blue-900/30",
        borderColor: "border-blue-200 dark:border-blue-500/30",
        accentColor: "bg-blue-500",
        label: "Intake",
    },
    meeting: {
        color: "text-amber-700 dark:text-amber-300",
        bgColor: "bg-amber-50 dark:bg-amber-900/30",
        borderColor: "border-amber-200 dark:border-amber-500/30",
        accentColor: "bg-amber-500",
        label: "Overleg",
    },
    visit: {
        color: "text-emerald-700 dark:text-emerald-300",
        bgColor: "bg-emerald-50 dark:bg-emerald-900/30",
        borderColor: "border-emerald-200 dark:border-emerald-500/30",
        accentColor: "bg-emerald-500",
        label: "Huisbezoek",
    },
    other: {
        color: "text-slate-700 dark:text-slate-300",
        bgColor: "bg-slate-100 dark:bg-slate-900/30",
        borderColor: "border-slate-200 dark:border-slate-500/30",
        accentColor: "bg-slate-500",
        label: "Overig",
    },
};

const avatarColors = [
    "from-purple-600 to-pink-600",
    "from-blue-600 to-cyan-600",
    "from-emerald-600 to-green-600",
    "from-amber-600 to-orange-600",
];

function getInitials(name: string): string {
    return name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);
}

// ===========================================
// Components
// ===========================================

interface EventCardProps {
    event: CalendarEvent;
    compact?: boolean;
    onClick?: (e?: React.MouseEvent) => void;
}

function EventCard({ event, compact = false, onClick }: EventCardProps) {
    const config = eventTypeConfig[event.type];
    const startDate = parseISO(event.startTime || new Date().toISOString());
    const endDate = parseISO(event.endTime || event.startTime || new Date().toISOString());

    if (compact) {
        return (
            <motion.div
                whileHover={{ scale: 1.02 }}
                onClick={onClick}
                className={`group relative pl-2 pr-2 py-1 rounded-r text-xs truncate cursor-pointer ${config.bgColor} ${config.color} border-l-2 ${config.borderColor.replace('border-', 'border-l-')} hover:bg-opacity-40 transition-all`}
            >
                <div className={`absolute left-0 top-0 bottom-0 w-0.5 ${config.accentColor}`} />
                <span className="font-semibold mr-1">{format(startDate, "HH:mm")}</span>
                {event.title}
            </motion.div>
        );
    }

    return (
        <motion.div
            whileHover={{ scale: 1.01, translateY: -2 }}
            onClick={onClick}
            className={`relative p-3 rounded-xl border backdrop-blur-md cursor-pointer ${config.bgColor} ${config.borderColor} hover:shadow-lg dark:hover:shadow-black/20 transition-all overflow-hidden group`}
        >
            <div className={`absolute left-0 top-0 bottom-0 w-1 ${config.accentColor}`} />
            <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                    <p className={`font-bold text-sm tracking-tight ${config.color} truncate transition-colors`}>
                        {event.title}
                    </p>
                    <div className="flex items-center gap-3 mt-2 text-[11px] text-muted-foreground">
                        <div className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            <span>
                                {format(startDate, "HH:mm")} - {format(endDate, "HH:mm")}
                            </span>
                        </div>
                        {event.location && (
                            <div className="flex items-center gap-1">
                                <MapPin className="h-3 w-3" />
                                <span className="truncate max-w-[120px]">{event.location}</span>
                            </div>
                        )}
                    </div>
                </div>
                <Badge variant="outline" className={`${config.bgColor} ${config.color} ${config.borderColor} text-[10px] px-2 py-0 h-5 font-medium uppercase tracking-wider shrink-0`}>
                    {config.label}
                </Badge>
            </div>
        </motion.div>
    );
}

interface EventDetailDialogProps {
    event: CalendarEvent | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSuccess?: () => void;
}

function EventDetailDialog({ event, open, onOpenChange, onSuccess }: EventDetailDialogProps) {
    const { enqueueSnackbar } = useSnackbar();
    const [isLoading, setIsLoading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [appointmentData, setAppointmentData] = useState<AppointmentDetail | null>(null);
    const [reminderData, setReminderData] = useState<ReminderDetail | null>(null);

    // Edit form state
    const [editTitle, setEditTitle] = useState("");
    const [editDescription, setEditDescription] = useState("");
    const [editStartTime, setEditStartTime] = useState("");
    const [editEndTime, setEditEndTime] = useState("");
    const [editLocation, setEditLocation] = useState("");
    const [editStatus, setEditStatus] = useState<AppointmentStatus>("confirmed");
    const [editType, setEditType] = useState<AppointmentType>("general");
    const [editParticipants, setEditParticipants] = useState<Participant[]>([]);
    const [coordinatorsOpen, setCoordinatorsOpen] = useState(false);
    const [clientsOpen, setClientsOpen] = useState(false);
    const [editIsCompleted, setEditIsCompleted] = useState(false);

    // Participants data
    interface ParticipantOption {
        id: string;
        name: string;
        type: ParticipantType;
    }
    const [participantOptions, setParticipantOptions] = useState<ParticipantOption[]>([]);
    const [isLoadingParticipants, setIsLoadingParticipants] = useState(false);

    const appointmentTypeLabels: Record<AppointmentType, string> = {
        general: "Algemeen",
        meeting: "Vergadering",
        evaluation: "Evaluatie",
        intake: "Intake",
        visit: "Huisbezoek",
    };

    const appointmentStatusLabels: Record<AppointmentStatus, string> = {
        confirmed: "Bevestigd",
        tentative: "Voorlopig",
        cancelled: "Geannuleerd",
    };

    // Fetch data when dialog opens
    useEffect(() => {
        if (open && event) {
            setIsLoading(true);
            setAppointmentData(null);
            setReminderData(null);
            setIsEditing(false);

            if (event.apiType === "reminder") {
                getReminder(event.id)
                    .then((data) => {
                        setReminderData(data);
                        // Pre-fill reminder edit form
                        setEditIsCompleted(data.isCompleted || false);
                    })
                    .catch(console.error)
                    .finally(() => setIsLoading(false));
            } else {
                getAppointment(event.id)
                    .then((data) => {
                        setAppointmentData(data);
                        // Pre-fill edit form
                        setEditTitle(data.title || "");
                        setEditDescription(data.description || "");
                        setEditStartTime(data.startTime ? new Date(data.startTime).toISOString().slice(0, 16) : "");
                        setEditEndTime(data.endTime ? new Date(data.endTime).toISOString().slice(0, 16) : "");
                        setEditLocation(data.location || "");
                        setEditStatus(data.status || "confirmed");
                        setEditType(data.type || "general");
                        setEditParticipants(data.participants || []);
                    })
                    .catch(console.error)
                    .finally(() => setIsLoading(false));
            }

            // Fetch participant options
            if (participantOptions.length === 0) {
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
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, event?.id, event?.apiType]);

    const toggleParticipant = (participant: ParticipantOption) => {
        setEditParticipants((prev) => {
            const exists = prev.some((p) => p.id === participant.id && p.type === participant.type);
            if (exists) {
                return prev.filter((p) => !(p.id === participant.id && p.type === participant.type));
            }
            return [...prev, { id: participant.id, type: participant.type }];
        });
    };

    const removeParticipant = (participant: Participant) => {
        setEditParticipants((prev) =>
            prev.filter((p) => !(p.id === participant.id && p.type === participant.type))
        );
    };

    const getParticipantName = (participant: Participant): string => {
        const found = participantOptions.find((p) => p.id === participant.id && p.type === participant.type);
        return found?.name || participant.id;
    };

    const handleSave = async () => {
        if (!event || !appointmentData) return;

        setIsSaving(true);
        try {
            await updateAppointment(event.id, {
                title: editTitle,
                description: editDescription || undefined,
                startTime: new Date(editStartTime).toISOString(),
                endTime: new Date(editEndTime).toISOString(),
                location: editLocation || undefined,
                status: editStatus,
                type: editType,
                participants: editParticipants.length > 0 ? editParticipants : undefined,
            });
            enqueueSnackbar("Afspraak succesvol bijgewerkt!", { variant: "success" });
            setIsEditing(false);
            onOpenChange(false);
            onSuccess?.();
        } catch (error) {
            console.error("Failed to update appointment:", error);
            enqueueSnackbar("Kon afspraak niet bijwerken", { variant: "error" });
        } finally {
            setIsSaving(false);
        }
    };

    const handleSaveReminder = async () => {
        if (!event || !reminderData) return;

        setIsSaving(true);
        try {
            await updateReminder(event.id, {
                isCompleted: editIsCompleted,
            });
            enqueueSnackbar("Herinnering succesvol bijgewerkt!", { variant: "success" });
            setIsEditing(false);
            onOpenChange(false);
            onSuccess?.();
        } catch (error) {
            console.error("Failed to update reminder:", error);
            enqueueSnackbar("Kon herinnering niet bijwerken", { variant: "error" });
        } finally {
            setIsSaving(false);
        }
    };

    const handleCancelEdit = () => {
        if (appointmentData) {
            setEditTitle(appointmentData.title || "");
            setEditDescription(appointmentData.description || "");
            setEditStartTime(appointmentData.startTime ? new Date(appointmentData.startTime).toISOString().slice(0, 16) : "");
            setEditEndTime(appointmentData.endTime ? new Date(appointmentData.endTime).toISOString().slice(0, 16) : "");
            setEditLocation(appointmentData.location || "");
            setEditStatus(appointmentData.status || "confirmed");
            setEditType(appointmentData.type || "general");
            setEditParticipants(appointmentData.participants || []);
        }
        if (reminderData) {
            setEditIsCompleted(reminderData.isCompleted || false);
        }
        setIsEditing(false);
    };

    const handleDeleteConfirm = async () => {
        if (!event) return;

        setIsDeleting(true);
        try {
            if (event.apiType === "reminder") {
                await deleteReminder(event.id);
                enqueueSnackbar("Herinnering succesvol verwijderd!", { variant: "success" });
            } else {
                await deleteAppointment(event.id);
                enqueueSnackbar("Afspraak succesvol verwijderd!", { variant: "success" });
            }
            setShowDeleteConfirm(false);
            onOpenChange(false);
            onSuccess?.();
        } catch (error) {
            console.error("Failed to delete:", error);
            enqueueSnackbar(event.apiType === "reminder" ? "Kon herinnering niet verwijderen" : "Kon afspraak niet verwijderen", { variant: "error" });
        } finally {
            setIsDeleting(false);
        }
    };

    if (!event) return null;

    const config = eventTypeConfig[event.type];
    const isReminder = event.apiType === "reminder";

    // Display data from API or fallback to event data
    const displayData = {
        title: (isReminder ? reminderData?.title : appointmentData?.title) || event.title,
        description: (isReminder ? reminderData?.description : appointmentData?.description) || event.description,
        startTime: isReminder ? reminderData?.dueTime : appointmentData?.startTime || event.startTime,
        endTime: isReminder ? reminderData?.dueTime : appointmentData?.endTime || event.endTime,
        location: appointmentData?.location || event.location,
        status: appointmentData?.status,
        type: appointmentData?.type,
        isCompleted: reminderData?.isCompleted,
        participants: appointmentData?.participants,
        organizerId: appointmentData?.organizerId,
        createdAt: appointmentData?.createdAt || reminderData?.createdAt,
        updatedAt: appointmentData?.updatedAt || reminderData?.updatedAt,
    };

    const startDate = parseISO(displayData.startTime || event.startTime || new Date().toISOString());
    const endDate = parseISO(displayData.endTime || event.endTime || event.startTime || new Date().toISOString());

    return (
        <>
            <Dialog open={open} onOpenChange={onOpenChange}>
                <DialogContent className="bg-background/95 backdrop-blur-2xl border-border max-w-lg shadow-2xl rounded-3xl p-0 overflow-hidden max-h-[90vh] overflow-y-auto">
                    <div className={`h-2 w-full ${config.accentColor}`} />
                    <div className="p-8">
                        {isLoading ? (
                            <div className="flex items-center justify-center py-12">
                                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                            </div>
                        ) : isEditing && !isReminder ? (
                            // Edit Mode for Appointments
                            <>
                                <DialogHeader className="mb-6">
                                    <DialogTitle className="text-xl font-bold text-foreground">Afspraak Bewerken</DialogTitle>
                                </DialogHeader>
                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <Label className="text-sm font-medium text-foreground">Titel *</Label>
                                        <Input
                                            value={editTitle}
                                            onChange={(e) => setEditTitle(e.target.value)}
                                            className="bg-muted/50 border-input"
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label className="text-sm font-medium text-foreground">Starttijd *</Label>
                                            <Input
                                                type="datetime-local"
                                                value={editStartTime}
                                                onChange={(e) => setEditStartTime(e.target.value)}
                                                className="bg-muted/50 border-input"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-sm font-medium text-foreground">Eindtijd *</Label>
                                            <Input
                                                type="datetime-local"
                                                value={editEndTime}
                                                onChange={(e) => setEditEndTime(e.target.value)}
                                                className="bg-muted/50 border-input"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-sm font-medium text-foreground">Locatie</Label>
                                        <Input
                                            value={editLocation}
                                            onChange={(e) => setEditLocation(e.target.value)}
                                            className="bg-muted/50 border-input"
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label className="text-sm font-medium text-foreground">Type</Label>
                                            <Select value={editType} onValueChange={(v) => setEditType(v as AppointmentType)}>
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
                                            <Label className="text-sm font-medium text-foreground">Status</Label>
                                            <Select value={editStatus} onValueChange={(v) => setEditStatus(v as AppointmentStatus)}>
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
                                    <div className="space-y-2">
                                        <Label className="text-sm font-medium text-foreground">Beschrijving</Label>
                                        <Textarea
                                            value={editDescription}
                                            onChange={(e) => setEditDescription(e.target.value)}
                                            className="bg-muted/50 border-input min-h-[80px]"
                                        />
                                    </div>

                                    {/* Participants Selection */}
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label className="text-sm font-medium text-foreground">Coördinatoren</Label>
                                            <Popover open={coordinatorsOpen} onOpenChange={setCoordinatorsOpen}>
                                                <PopoverTrigger asChild>
                                                    <Button
                                                        variant="outline"
                                                        role="combobox"
                                                        aria-expanded={coordinatorsOpen}
                                                        className="w-full justify-between bg-muted/50 border-input h-10 text-foreground"
                                                        disabled={isLoadingParticipants}
                                                    >
                                                        {isLoadingParticipants ? "Laden..." : "Selecteer medewerkers"}
                                                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                                    </Button>
                                                </PopoverTrigger>
                                                <PopoverContent className="w-full p-0 bg-popover border-border" align="start">
                                                    <Command>
                                                        <CommandInput placeholder="Zoek medewerker..." />
                                                        <CommandList>
                                                            <CommandEmpty>Geen medewerkers gevonden.</CommandEmpty>
                                                            <CommandGroup>
                                                                {participantOptions.filter(p => p.type === "employee").map((employee) => (
                                                                    <CommandItem
                                                                        key={employee.id}
                                                                        value={employee.name}
                                                                        onSelect={() => toggleParticipant(employee)}
                                                                        className="cursor-pointer"
                                                                    >
                                                                        <Check className={cn("mr-2 h-4 w-4", editParticipants.some(p => p.id === employee.id && p.type === "employee") ? "opacity-100" : "opacity-0")} />
                                                                        {employee.name}
                                                                    </CommandItem>
                                                                ))}
                                                            </CommandGroup>
                                                        </CommandList>
                                                    </Command>
                                                </PopoverContent>
                                            </Popover>
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-sm font-medium text-foreground">Cliënten</Label>
                                            <Popover open={clientsOpen} onOpenChange={setClientsOpen}>
                                                <PopoverTrigger asChild>
                                                    <Button
                                                        variant="outline"
                                                        role="combobox"
                                                        aria-expanded={clientsOpen}
                                                        className="w-full justify-between bg-muted/50 border-input h-10 text-foreground"
                                                        disabled={isLoadingParticipants}
                                                    >
                                                        {isLoadingParticipants ? "Laden..." : "Selecteer cliënten"}
                                                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                                    </Button>
                                                </PopoverTrigger>
                                                <PopoverContent className="w-full p-0 bg-popover border-border" align="start">
                                                    <Command>
                                                        <CommandInput placeholder="Zoek cliënt..." />
                                                        <CommandList>
                                                            <CommandEmpty>Geen cliënten gevonden.</CommandEmpty>
                                                            <CommandGroup>
                                                                {participantOptions.filter(p => p.type === "client").map((client) => (
                                                                    <CommandItem
                                                                        key={client.id}
                                                                        value={client.name}
                                                                        onSelect={() => toggleParticipant(client)}
                                                                        className="cursor-pointer"
                                                                    >
                                                                        <Check className={cn("mr-2 h-4 w-4", editParticipants.some(p => p.id === client.id && p.type === "client") ? "opacity-100" : "opacity-0")} />
                                                                        {client.name}
                                                                    </CommandItem>
                                                                ))}
                                                            </CommandGroup>
                                                        </CommandList>
                                                    </Command>
                                                </PopoverContent>
                                            </Popover>
                                        </div>
                                    </div>

                                    {/* Selected Participants Display */}
                                    {editParticipants.length > 0 && (
                                        <div className="flex flex-wrap gap-2">
                                            {editParticipants.map((p, idx) => (
                                                <Badge
                                                    key={`${p.type}-${p.id}-${idx}`}
                                                    variant="outline"
                                                    className={`${p.type === "employee" ? "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-200 dark:border-purple-500/20" : "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-500/20"} flex items-center gap-1`}
                                                >
                                                    {getParticipantName(p)}
                                                    <button
                                                        type="button"
                                                        onClick={() => removeParticipant(p)}
                                                        className="ml-1 hover:opacity-70"
                                                    >
                                                        <X className="h-3 w-3" />
                                                    </button>
                                                </Badge>
                                            ))}
                                        </div>
                                    )}
                                </div>
                                <div className="mt-6 flex gap-3">
                                    <Button
                                        onClick={handleSave}
                                        disabled={isSaving || !editTitle || !editStartTime || !editEndTime}
                                        className="flex-1 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white border-0 shadow-lg shadow-purple-900/40 font-bold rounded-2xl h-12"
                                    >
                                        {isSaving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                                        Opslaan
                                    </Button>
                                    <Button
                                        variant="outline"
                                        onClick={handleCancelEdit}
                                        disabled={isSaving}
                                        className="flex-1 border-border bg-secondary/50 text-muted-foreground hover:bg-secondary hover:text-foreground font-bold rounded-2xl h-12"
                                    >
                                        Annuleren
                                    </Button>
                                </div>
                            </>
                        ) : isEditing && isReminder ? (
                            // Edit Mode for Reminders
                            <>
                                <DialogHeader className="mb-6">
                                    <DialogTitle className="text-xl font-bold text-foreground">Herinnering Bewerken</DialogTitle>
                                </DialogHeader>
                                <div className="space-y-6">
                                    <div className="p-4 rounded-xl bg-muted/50 border border-border">
                                        <p className="text-lg font-bold text-foreground mb-2">{reminderData?.title}</p>
                                        {reminderData?.description && (
                                            <p className="text-sm text-muted-foreground mb-4">{reminderData.description}</p>
                                        )}
                                        <div className="flex items-center gap-3 text-sm text-muted-foreground">
                                            <Clock className="h-4 w-4" />
                                            <span>Deadline: {reminderData?.dueTime ? format(parseISO(reminderData.dueTime), "d MMM yyyy HH:mm", { locale: nl }) : "-"}</span>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between p-4 rounded-xl bg-muted/50 border border-border">
                                        <div>
                                            <Label className="text-sm font-medium text-foreground">Status</Label>
                                            <p className="text-xs text-muted-foreground mt-1">Markeer als voltooid of nog open</p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => setEditIsCompleted(!editIsCompleted)}
                                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-background ${editIsCompleted ? 'bg-green-500' : 'bg-slate-300 dark:bg-slate-700'}`}
                                        >
                                            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${editIsCompleted ? 'translate-x-6' : 'translate-x-1'}`} />
                                        </button>
                                    </div>

                                    <div className={`p-3 rounded-xl ${editIsCompleted ? 'bg-green-500/10 border-green-500/20' : 'bg-amber-500/10 border-amber-500/20'} border flex items-center gap-3`}>
                                        {editIsCompleted ? (
                                            <>
                                                <Check className="h-5 w-5 text-green-500" />
                                                <span className="text-green-600 dark:text-green-400 font-medium">Herinnering wordt als voltooid gemarkeerd</span>
                                            </>
                                        ) : (
                                            <>
                                                <Clock className="h-5 w-5 text-amber-500" />
                                                <span className="text-amber-600 dark:text-amber-400 font-medium">Herinnering blijft open</span>
                                            </>
                                        )}
                                    </div>
                                </div>
                                <div className="mt-6 flex gap-3">
                                    <Button
                                        onClick={handleSaveReminder}
                                        disabled={isSaving}
                                        className="flex-1 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white border-0 shadow-lg shadow-purple-900/40 font-bold rounded-2xl h-12"
                                    >
                                        {isSaving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                                        Opslaan
                                    </Button>
                                    <Button
                                        variant="outline"
                                        onClick={handleCancelEdit}
                                        disabled={isSaving}
                                        className="flex-1 border-border bg-secondary/50 text-muted-foreground hover:bg-secondary hover:text-foreground font-bold rounded-2xl h-12"
                                    >
                                        Annuleren
                                    </Button>
                                </div>
                            </>
                        ) : (
                            // View Mode
                            <>
                                <DialogHeader className="mb-8">
                                    <DialogTitle className="flex items-center gap-4">
                                        <div className={`p-3 rounded-2xl ${config.bgColor} border ${config.borderColor} shadow-lg shadow-black/5 dark:shadow-black/20`}>
                                            <CalendarIcon className={`h-6 w-6 ${config.color}`} />
                                        </div>
                                        <div className="text-left">
                                            <span className="text-2xl font-bold text-foreground tracking-tight leading-tight">{displayData.title}</span>
                                            <div className="mt-1 flex items-center gap-2 flex-wrap">
                                                <Badge variant="outline" className={`${config.bgColor} ${config.color} ${config.borderColor} text-[10px] font-bold uppercase tracking-widest`}>
                                                    {isReminder ? "Herinnering" : config.label}
                                                </Badge>
                                                {displayData.status && (
                                                    <Badge variant="outline" className="bg-secondary/50 text-muted-foreground border-border text-[10px] font-bold">
                                                        {appointmentStatusLabels[displayData.status] || displayData.status}
                                                    </Badge>
                                                )}
                                                {displayData.type && !isReminder && (
                                                    <Badge variant="outline" className="bg-secondary/50 text-muted-foreground border-border text-[10px] font-bold">
                                                        {appointmentTypeLabels[displayData.type] || displayData.type}
                                                    </Badge>
                                                )}
                                                {displayData.isCompleted !== undefined && (
                                                    <Badge variant="outline" className={displayData.isCompleted ? "bg-green-500/10 text-green-600 dark:text-green-400 border-green-200 dark:border-green-500/20" : "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-500/20"}>
                                                        {displayData.isCompleted ? "Voltooid" : "Open"}
                                                    </Badge>
                                                )}
                                            </div>
                                        </div>
                                    </DialogTitle>
                                </DialogHeader>
                                <div className="space-y-4">
                                    {/* Time */}
                                    <div className="flex items-start gap-4 group">
                                        <div className="p-2 rounded-xl bg-muted/50 border border-border/50 mt-0.5 group-hover:border-purple-500/30 transition-colors">
                                            <Clock className="h-4 w-4 text-muted-foreground group-hover:text-purple-500 transition-colors" />
                                        </div>
                                        <div>
                                            <p className="font-bold text-foreground">{format(startDate, "EEEE, d MMMM yyyy", { locale: nl })}</p>
                                            {isReminder ? (
                                                <p className="text-sm text-muted-foreground font-medium">Deadline: {format(startDate, "HH:mm")}</p>
                                            ) : (
                                                <p className="text-sm text-muted-foreground font-medium">
                                                    {format(startDate, "HH:mm")} - {format(endDate, "HH:mm")}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    {/* Description */}
                                    {displayData.description && (
                                        <div className="flex items-start gap-4 group">
                                            <div className="p-2 rounded-xl bg-muted/50 border border-border/50 mt-0.5 group-hover:border-purple-500/30 transition-colors">
                                                <List className="h-4 w-4 text-muted-foreground group-hover:text-purple-500 transition-colors" />
                                            </div>
                                            <p className="text-sm text-muted-foreground leading-relaxed font-medium">{displayData.description}</p>
                                        </div>
                                    )}

                                    {/* Location */}
                                    {displayData.location && (
                                        <div className="flex items-start gap-4 group">
                                            <div className="p-2 rounded-xl bg-muted/50 border border-border/50 mt-0.5 group-hover:border-purple-500/30 transition-colors">
                                                <MapPin className="h-4 w-4 text-muted-foreground group-hover:text-purple-500 transition-colors" />
                                            </div>
                                            <p className="text-sm text-muted-foreground font-medium leading-relaxed">{displayData.location}</p>
                                        </div>
                                    )}

                                    {/* Participants */}
                                    {displayData.participants && displayData.participants.length > 0 && (
                                        <div className="flex items-start gap-4 group">
                                            <div className="p-2 rounded-xl bg-muted/50 border border-border/50 mt-0.5 group-hover:border-purple-500/30 transition-colors">
                                                <Users className="h-4 w-4 text-muted-foreground group-hover:text-purple-500 transition-colors" />
                                            </div>
                                            <div className="flex flex-wrap gap-2">
                                                {displayData.participants.map((participant, idx) => (
                                                    <Badge key={idx} variant="outline" className={`text-[10px] font-bold rounded-lg px-3 py-1 ${participant.type === 'employee' ? 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-200 dark:border-purple-500/20' : 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-500/20'}`}>
                                                        {participant.type === 'employee' ? 'Medewerker' : 'Cliënt'}: {participant.id}
                                                    </Badge>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Organizer */}
                                    {displayData.organizerId && (
                                        <div className="flex items-start gap-4 group">
                                            <div className="p-2 rounded-xl bg-muted/50 border border-border/50 mt-0.5 group-hover:border-purple-500/30 transition-colors">
                                                <User className="h-4 w-4 text-muted-foreground group-hover:text-purple-500 transition-colors" />
                                            </div>
                                            <div>
                                                <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">Organisator</p>
                                                <p className="text-sm text-foreground font-medium">{displayData.organizerId}</p>
                                            </div>
                                        </div>
                                    )}

                                    {/* Timestamps */}
                                    {(displayData.createdAt || displayData.updatedAt) && (
                                        <div className="pt-4 border-t border-border/50">
                                            <div className="flex gap-6 text-xs text-muted-foreground">
                                                {displayData.createdAt && (
                                                    <span>Aangemaakt: {format(parseISO(displayData.createdAt), "d MMM yyyy HH:mm", { locale: nl })}</span>
                                                )}
                                                {displayData.updatedAt && (
                                                    <span>Bijgewerkt: {format(parseISO(displayData.updatedAt), "d MMM yyyy HH:mm", { locale: nl })}</span>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>
                                <div className="mt-8 space-y-3">
                                    <div className="flex gap-3">
                                        <Button
                                            onClick={() => setIsEditing(true)}
                                            className="flex-1 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white border-0 shadow-lg shadow-purple-900/40 font-bold rounded-2xl h-12"
                                        >
                                            Aanpassen
                                        </Button>
                                        <Button variant="outline" onClick={() => onOpenChange(false)} className="flex-1 border-border bg-secondary/50 text-muted-foreground hover:bg-secondary hover:text-foreground font-bold rounded-2xl h-12">
                                            Sluiten
                                        </Button>
                                    </div>
                                    <Button
                                        variant="outline"
                                        onClick={() => setShowDeleteConfirm(true)}
                                        className="w-full border-red-500/30 bg-red-500/10 text-red-500 hover:bg-red-500/20 hover:text-red-400 font-bold rounded-2xl h-12"
                                    >
                                        <Trash2 className="h-4 w-4 mr-2" />
                                        Verwijderen
                                    </Button>
                                </div>
                            </>
                        )}
                    </div>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
                <DialogContent className="bg-background/95 backdrop-blur-2xl border-border max-w-md shadow-2xl rounded-3xl p-0 overflow-hidden">
                    <div className="h-1.5 w-full bg-gradient-to-r from-red-500 to-rose-500" />
                    <div className="p-8">
                        <DialogHeader className="mb-6">
                            <div className="mx-auto p-4 rounded-2xl bg-red-500/10 border border-red-500/20 w-fit mb-4">
                                <Trash2 className="h-8 w-8 text-red-500" />
                            </div>
                            <DialogTitle className="text-xl font-bold text-foreground text-center">
                                {isReminder ? "Herinnering Verwijderen" : "Afspraak Verwijderen"}
                            </DialogTitle>
                        </DialogHeader>
                        <p className="text-muted-foreground text-center mb-6">
                            {isReminder
                                ? "Weet u zeker dat u deze herinnering wilt verwijderen? Deze actie kan niet ongedaan worden gemaakt."
                                : "Weet u zeker dat u deze afspraak wilt verwijderen? Deze actie kan niet ongedaan worden gemaakt."}
                        </p>
                        <div className="flex gap-3">
                            <Button
                                variant="outline"
                                onClick={() => setShowDeleteConfirm(false)}
                                disabled={isDeleting}
                                className="flex-1 border-border bg-secondary/50 text-muted-foreground hover:bg-secondary hover:text-foreground font-bold rounded-2xl h-12"
                            >
                                Annuleren
                            </Button>
                            <Button
                                onClick={handleDeleteConfirm}
                                disabled={isDeleting}
                                className="flex-1 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white border-0 shadow-lg shadow-red-900/40 font-bold rounded-2xl h-12"
                            >
                                {isDeleting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                                Verwijderen
                            </Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}

// ===========================================
// Calendar Views
// ===========================================

interface MonthViewProps {
    currentDate: Date;
    events: CalendarEvent[];
    onEventClick: (event: CalendarEvent) => void;
    onDayClick: (date: Date) => void;
}

function MonthView({ currentDate, events, onEventClick, onDayClick }: MonthViewProps) {
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(currentDate);
    const startDate = startOfWeek(monthStart, { weekStartsOn: 1 });
    const endDate = endOfWeek(monthEnd, { weekStartsOn: 1 });

    const days: Date[] = [];
    let day = startDate;
    while (day <= endDate) {
        days.push(day);
        day = addDays(day, 1);
    }

    const weeks: Date[][] = [];
    for (let i = 0; i < days.length; i += 7) {
        weeks.push(days.slice(i, i + 7));
    }

    const getEventsForDay = (date: Date) => {
        return events.filter((event) => isSameDay(parseISO(event.startTime), date));
    };

    const weekDays = ["Ma", "Di", "Wo", "Do", "Vr", "Za", "Zo"];

    return (
        <div className="flex flex-col h-full">
            {/* Header */}
            <div className="grid grid-cols-7 border-b border-border">
                {weekDays.map((day) => (
                    <div key={day} className="p-3 text-center text-sm font-medium text-muted-foreground">
                        {day}
                    </div>
                ))}
            </div>

            {/* Calendar Grid */}
            <div className="flex-1 grid grid-rows-6">
                {weeks.map((week, weekIdx) => (
                    <div key={weekIdx} className="grid grid-cols-7 border-b border-border last:border-b-0">
                        {week.map((date, dayIdx) => {
                            const dayEvents = getEventsForDay(date);
                            const isCurrentMonth = isSameMonth(date, currentDate);
                            const isCurrentDay = isToday(date);
                            const isWeekend = dayIdx >= 5;

                            return (
                                <motion.div
                                    key={dayIdx}
                                    onClick={() => onDayClick(date)}
                                    className={`min-h-[120px] p-3 border-r border-border last:border-r-0 cursor-pointer transition-all relative group/cell hover:bg-slate-100 dark:hover:bg-slate-900/50 ${!isCurrentMonth ? "bg-slate-50 dark:bg-slate-950/20" : isWeekend ? "bg-slate-50/50 dark:bg-slate-900/10" : "bg-white dark:bg-transparent"
                                        }`}
                                >
                                    <div className="flex items-center justify-between mb-3">
                                        <span
                                            className={`text-sm font-bold w-8 h-8 flex items-center justify-center rounded-xl transition-all ${isCurrentDay
                                                ? "bg-gradient-to-br from-purple-500 to-indigo-600 text-white shadow-lg shadow-purple-500/30 scale-110"
                                                : isCurrentMonth
                                                    ? "text-foreground group-hover/cell:text-primary"
                                                    : "text-muted-foreground"
                                                }`}
                                        >
                                            {format(date, "d")}
                                        </span>
                                        {dayEvents.length > 0 && isCurrentMonth && (
                                            <div className="h-1.5 w-1.5 rounded-full bg-purple-500 shadow-[0_0_8px_rgba(168,85,247,0.5)]" />
                                        )}
                                    </div>
                                    <div className="space-y-1.5 relative z-10">
                                        {dayEvents.slice(0, 3).map((event) => (
                                            <EventCard
                                                key={event.id}
                                                event={event}
                                                compact
                                                onClick={(e) => {
                                                    e?.stopPropagation?.();
                                                    onEventClick(event);
                                                }}
                                            />
                                        ))}
                                        {dayEvents.length > 3 && (
                                            <p className="text-[10px] font-bold text-muted-foreground px-2 uppercase tracking-tight group-hover/cell:text-primary transition-colors">
                                                +{dayEvents.length - 3} afspraken
                                            </p>
                                        )}
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                ))}
            </div>
        </div>
    );
}

interface WeekViewProps {
    currentDate: Date;
    events: CalendarEvent[];
    onEventClick: (event: CalendarEvent) => void;
}

function WeekView({ currentDate, events, onEventClick }: WeekViewProps) {
    const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
    const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
    const hours = Array.from({ length: 12 }, (_, i) => i + 8); // 8:00 to 19:00

    const getEventsForDayAndHour = (date: Date, hour: number) => {
        return events.filter((event) => {
            const eventDate = parseISO(event.startTime);
            return isSameDay(eventDate, date) && getHours(eventDate) === hour;
        });
    };

    return (
        <div className="flex flex-col h-full overflow-hidden">
            {/* Header with days */}
            <div className="grid grid-cols-8 border-b border-border shrink-0">
                <div className="p-3 border-r border-border" /> {/* Empty corner */}
                {weekDays.map((day) => (
                    <div key={day.toISOString()} className="p-3 text-center border-r border-border last:border-r-0">
                        <p className="text-xs text-muted-foreground uppercase">{format(day, "EEE", { locale: nl })}</p>
                        <p
                            className={`text-lg font-semibold mt-1 ${isToday(day) ? "text-purple-600 dark:text-purple-400" : "text-foreground"
                                }`}
                        >
                            {format(day, "d")}
                        </p>
                    </div>
                ))}
            </div>

            {/* Time grid */}
            <ScrollArea className="flex-1">
                <div className="grid grid-cols-8 bg-slate-50 dark:bg-slate-900/20">
                    {hours.map((hour) => (
                        <div key={hour} className="contents">
                            {/* Time label */}
                            <div className="p-4 text-xs font-bold text-muted-foreground border-r border-b border-border/50 text-right pr-6 bg-muted/30">
                                {hour}:00
                            </div>
                            {/* Day cells */}
                            {weekDays.map((day) => {
                                const hourEvents = getEventsForDayAndHour(day, hour);
                                return (
                                    <div
                                        key={`${day.toISOString()}-${hour}`}
                                        className="min-h-[80px] p-2 border-r border-b border-border/50 last:border-r-0 hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors relative"
                                    >
                                        <div className="space-y-1.5">
                                            {hourEvents.map((event) => (
                                                <EventCard
                                                    key={event.id}
                                                    event={event}
                                                    compact
                                                    onClick={() => onEventClick(event)}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ))}
                </div>
            </ScrollArea>
        </div>
    );
}

interface DayViewProps {
    currentDate: Date;
    events: CalendarEvent[];
    onEventClick: (event: CalendarEvent) => void;
}

function DayView({ currentDate, events, onEventClick }: DayViewProps) {
    const hours = Array.from({ length: 14 }, (_, i) => i + 7); // 7:00 to 20:00

    const dayEvents = events.filter((event) => isSameDay(parseISO(event.startTime), currentDate));

    const getEventsForHour = (hour: number) => {
        return dayEvents.filter((event) => {
            const eventHour = getHours(parseISO(event.startTime));
            return eventHour === hour;
        });
    };

    return (
        <div className="flex flex-col h-full overflow-hidden">
            {/* Header */}
            <div className="p-4 border-b border-border shrink-0">
                <p className="text-lg font-semibold text-foreground">
                    {format(currentDate, "EEEE, d MMMM yyyy", { locale: nl })}
                </p>
                <p className="text-sm text-muted-foreground mt-1">{dayEvents.length} afspraken vandaag</p>
            </div>

            {/* Time slots */}
            <ScrollArea className="flex-1">
                <div className="divide-y divide-border/50 bg-slate-50 dark:bg-slate-900/20">
                    {hours.map((hour) => {
                        const hourEvents = getEventsForHour(hour);
                        return (
                            <div key={hour} className="flex min-h-[100px] hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors group">
                                <div className="w-24 p-6 text-sm font-bold text-muted-foreground border-r border-border/50 shrink-0 text-right pr-8 group-hover:text-foreground transition-colors bg-muted/30">
                                    {hour}:00
                                </div>
                                <div className="flex-1 p-4 space-y-3">
                                    {hourEvents.map((event) => (
                                        <EventCard key={event.id} event={event} onClick={() => onEventClick(event)} />
                                    ))}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </ScrollArea>
        </div>
    );
}

// ===========================================
// Main Page Component
// ===========================================

function AgendaContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const pathname = usePathname();
    const { enqueueSnackbar } = useSnackbar();

    // Sync state with URL search params
    const initialView = (searchParams.get("view") as ViewType) || "month";
    const dateParam = searchParams.get("date");
    const initialDate = dateParam ? parse(dateParam, "yyyy-MM-dd", new Date()) : new Date();
    const initialEmployeeId = searchParams.get("employeeId") || "all";

    const [currentDate, setCurrentDate] = useState(isValid(initialDate) ? initialDate : new Date());
    const [view, setView] = useState<ViewType>(initialView);
    const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
    const [eventDialogOpen, setEventDialogOpen] = useState(false);
    const [selectedCoordinator, setSelectedCoordinator] = useState(initialEmployeeId);
    const [coordinators, setCoordinators] = useState<{ id: string; name: string }[]>([
        { id: "all", name: "Alle Coördinatoren" }
    ]);
    const [coordinatorOpen, setCoordinatorOpen] = useState(false);
    const [createDialogOpen, setCreateDialogOpen] = useState(false);

    useEffect(() => {
        const fetchCoordinators = async () => {
            try {
                const response = await getEmployees({ page: 1, page_size: 100 });
                if (response.data) {
                    const employees = response.data.map((e: any) => ({
                        id: String(e.id),
                        name: `${e.firstName} ${e.lastName}`
                    }));
                    setCoordinators([
                        { id: "all", name: "Alle Coördinatoren" },
                        ...employees
                    ]);
                }
            } catch (error) {
                console.error("Failed to fetch coordinators:", error);
            }
        };
        fetchCoordinators();
    }, []);

    // Admin state (hardcoded for UI setup as requested)
    const isAdmin = true;

    // Update state when URL search params change (Browser back/forward)
    useEffect(() => {
        const viewParam = (searchParams.get("view") as ViewType) || "month";
        const dParam = searchParams.get("date");
        const eParam = searchParams.get("employeeId") || "all";
        const parsedDate = dParam ? parse(dParam, "yyyy-MM-dd", new Date()) : new Date();

        if (viewParam !== view) setView(viewParam);
        if (isValid(parsedDate) && format(parsedDate, "yyyy-MM-dd") !== format(currentDate, "yyyy-MM-dd")) {
            setCurrentDate(parsedDate);
        }
        if (eParam !== selectedCoordinator) {
            setSelectedCoordinator(eParam);
        }
    }, [searchParams, view, currentDate, selectedCoordinator]);

    // Update URL when state changes
    const updateUrl = (newView: ViewType, newDate: Date, newEmployeeId: string | null = null) => {
        const params = new URLSearchParams(searchParams.toString());
        params.set("view", newView);
        params.set("date", format(newDate, "yyyy-MM-dd"));

        // Use provided employeeId or current state
        const empId = newEmployeeId !== null ? newEmployeeId : selectedCoordinator;

        if (empId && empId !== "all") {
            params.set("employeeId", empId);
        } else {
            params.delete("employeeId");
        }

        router.push(`${pathname}?${params.toString()}`, { scroll: false });
    };

    // Events state
    const [events, setEvents] = useState<CalendarEvent[]>([]);
    const [isLoadingEvents, setIsLoadingEvents] = useState(false);
    const [refreshKey, setRefreshKey] = useState(0);

    // Calculate date range based on view
    const getDateRange = (date: Date, viewType: ViewType) => {
        let start: Date;
        let end: Date;
        if (viewType === "month") {
            start = startOfWeek(startOfMonth(date), { weekStartsOn: 1 });
            end = endOfWeek(endOfMonth(date), { weekStartsOn: 1 });
        } else if (viewType === "week") {
            start = startOfWeek(date, { weekStartsOn: 1 });
            end = endOfWeek(date, { weekStartsOn: 1 });
        } else {
            start = startOfDay(date);
            end = addDays(start, 1);
        }
        return { start, end };
    };

    // Fetch events from API
    useEffect(() => {
        const fetchEvents = async () => {
            setIsLoadingEvents(true);
            try {
                const { start, end } = getDateRange(currentDate, view);
                const startISO = start.toISOString();
                const endISO = end.toISOString();
                // Pass selectedCoordinator if it's not "all"
                const employeeId = selectedCoordinator === "all" ? undefined : selectedCoordinator;
                // Debug filter
                enqueueSnackbar(`Filtering by: ${employeeId || "ALL"}`, { variant: "info", autoHideDuration: 2000 });

                const data = await getCalendarView(startISO, endISO, employeeId);
                setEvents(data.map(mapDTOToEvent));
            } catch (error) {
                console.error("Failed to fetch calendar events:", error);
                setEvents([]);
            } finally {
                setIsLoadingEvents(false);
            }
        };
        fetchEvents();
    }, [currentDate, view, refreshKey, selectedCoordinator]);

    const handleRefreshEvents = () => {
        setRefreshKey((k) => k + 1);
    };

    const navigateDate = (direction: "prev" | "next") => {
        let newDate: Date;
        if (view === "month") {
            newDate = direction === "prev" ? subMonths(currentDate, 1) : addMonths(currentDate, 1);
        } else if (view === "week") {
            newDate = direction === "prev" ? subWeeks(currentDate, 1) : addWeeks(currentDate, 1);
        } else {
            newDate = direction === "prev" ? addDays(currentDate, -1) : addDays(currentDate, 1);
        }
        setCurrentDate(newDate);
        updateUrl(view, newDate);
    };

    const handleEventClick = (event: CalendarEvent) => {
        setSelectedEvent(event);
        setEventDialogOpen(true);
    };

    const handleDayClick = (date: Date) => {
        setCurrentDate(date);
        setView("day");
        updateUrl("day", date);
    };

    const handleViewChange = (newView: ViewType) => {
        setView(newView);
        updateUrl(newView, currentDate);
    };

    const getHeaderTitle = () => {
        if (view === "month") {
            return format(currentDate, "MMMM yyyy", { locale: nl });
        } else if (view === "week") {
            const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
            const weekEnd = endOfWeek(currentDate, { weekStartsOn: 1 });
            return `${format(weekStart, "d MMM", { locale: nl })} - ${format(weekEnd, "d MMM yyyy", { locale: nl })}`;
        } else {
            return format(currentDate, "EEEE, d MMMM yyyy", { locale: nl });
        }
    };

    // Stats for today
    const todayEvents = events.filter((e) => isSameDay(parseISO(e.startTime), new Date()));

    return (
        <div className="p-6 space-y-6 min-h-screen flex flex-col">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-900 to-purple-600 dark:from-white dark:to-purple-200 bg-clip-text text-transparent">
                        Agenda
                    </h1>
                    <p className="text-muted-foreground mt-2">Beheer uw afspraken en planning</p>
                </div>
                <div className="flex items-center gap-3">
                    <Button
                        onClick={() => setCreateDialogOpen(true)}
                        className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-lg shadow-purple-900/20 border border-white/10"
                    >
                        <Plus className="h-4 w-4 mr-2" />
                        Nieuwe Afspraak
                    </Button>
                </div>
            </motion.div>

            {/* Stats Cards */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="grid grid-cols-1 md:grid-cols-4 gap-4"
            >
                <Card className="bg-gradient-to-br from-white to-slate-50 dark:from-slate-900/50 dark:to-slate-800/50 backdrop-blur-sm border-slate-200 dark:border-slate-800">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground">Vandaag</p>
                                <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{todayEvents.length}</p>
                            </div>
                            <div className="p-2.5 rounded-xl bg-gradient-to-r from-purple-500/20 to-pink-500/20">
                                <CalendarIcon className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card className="bg-gradient-to-br from-white to-slate-50 dark:from-slate-900/50 dark:to-slate-800/50 backdrop-blur-sm border-slate-200 dark:border-slate-800">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground">Evaluaties</p>
                                <p className="text-2xl font-bold text-purple-600 dark:text-purple-400 mt-1">
                                    {events.filter((e) => e.type === "evaluation").length}
                                </p>
                            </div>
                            <div className="p-2.5 rounded-xl bg-purple-500/20">
                                <User className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card className="bg-gradient-to-br from-white to-slate-50 dark:from-slate-900/50 dark:to-slate-800/50 backdrop-blur-sm border-slate-200 dark:border-slate-800">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground">Intakes</p>
                                <p className="text-2xl font-bold text-blue-600 dark:text-blue-400 mt-1">
                                    {events.filter((e) => e.type === "intake").length}
                                </p>
                            </div>
                            <div className="p-2.5 rounded-xl bg-blue-500/20">
                                <User className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card className="bg-gradient-to-br from-white to-slate-50 dark:from-slate-900/50 dark:to-slate-800/50 backdrop-blur-sm border-slate-200 dark:border-slate-800">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground">Huisbezoeken</p>
                                <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                                    {events.filter((e) => e.type === "visit").length}
                                </p>
                            </div>
                            <div className="p-2.5 rounded-xl bg-emerald-500/20">
                                <MapPin className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </motion.div>

            {/* Calendar Card */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="flex-1"
            >
                <Card className="bg-white/80 dark:bg-slate-900/40 backdrop-blur-xl border-slate-200 dark:border-slate-800/50 h-full flex flex-col shadow-2xl">
                    <CardHeader className="border-b border-border pb-6 pt-6">
                        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6">
                            {/* Navigation */}
                            <div className="flex items-center gap-4">
                                {view !== "month" && (
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => handleViewChange("month")}
                                        className="text-muted-foreground hover:text-purple-600 dark:hover:text-purple-400 hover:bg-purple-500/10 rounded-xl transition-all gap-2"
                                    >
                                        <ArrowLeft className="h-4 w-4" />
                                        <span className="hidden sm:inline font-bold text-xs uppercase tracking-widest">Maand</span>
                                    </Button>
                                )}
                                <div className="flex items-center bg-white dark:bg-slate-950/50 border border-slate-200 dark:border-white/5 rounded-2xl p-1 shadow-inner">
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => navigateDate("prev")}
                                        className="h-10 w-10 text-muted-foreground hover:text-primary hover:bg-muted rounded-xl transition-all"
                                    >
                                        <ChevronLeft className="h-5 w-5" />
                                    </Button>
                                    <h2 className="text-xl font-bold text-foreground px-6 min-w-[240px] text-center capitalize tracking-tight">
                                        {getHeaderTitle()}
                                    </h2>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => navigateDate("next")}
                                        className="h-10 w-10 text-muted-foreground hover:text-primary hover:bg-muted rounded-xl transition-all"
                                    >
                                        <ChevronRight className="h-5 w-5" />
                                    </Button>
                                </div>
                                {isAdmin && (
                                    <div className="flex items-center gap-2">
                                        <div className="h-4 w-[1px] bg-border mx-2 hidden sm:block" />
                                        <Popover open={coordinatorOpen} onOpenChange={setCoordinatorOpen}>
                                            <div className="flex items-center gap-2">
                                                <PopoverTrigger asChild>
                                                    <Button
                                                        variant="ghost"
                                                        role="combobox"
                                                        aria-expanded={coordinatorOpen}
                                                        className="w-[200px] justify-between bg-white dark:bg-slate-950/50 border border-slate-200 dark:border-white/5 text-slate-700 dark:text-slate-300 rounded-xl h-10 shadow-inner hover:bg-muted hover:text-foreground transition-all px-4"
                                                    >
                                                        <span className="truncate">
                                                            {selectedCoordinator === "all"
                                                                ? "Alle Coördinatoren"
                                                                : coordinators.find((c) => c.id === selectedCoordinator)?.name}
                                                        </span>
                                                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                                    </Button>
                                                </PopoverTrigger>
                                                {selectedCoordinator !== "all" && (
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => updateUrl(view, currentDate, "all")}
                                                        className="h-10 w-10 text-muted-foreground hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-all"
                                                        title="Filter wissen"
                                                    >
                                                        <X className="h-4 w-4" />
                                                    </Button>
                                                )}
                                            </div>
                                            <PopoverContent className="w-[200px] p-0 bg-background/95 backdrop-blur-xl border-border shadow-2xl rounded-2xl overflow-hidden">
                                                <Command className="bg-transparent">
                                                    <CommandInput
                                                        placeholder="Zoek coördinator..."
                                                        className="h-10 text-foreground border-none focus:ring-0 placeholder:text-muted-foreground"
                                                    />
                                                    <CommandList className="max-h-[220px]">
                                                        <CommandEmpty className="py-4 text-center text-sm text-muted-foreground">
                                                            Geen resultaten gevonden.
                                                        </CommandEmpty>
                                                        <CommandGroup>
                                                            {coordinators.map((c) => (
                                                                <CommandItem
                                                                    key={c.id}
                                                                    value={c.name}
                                                                    onSelect={() => {
                                                                        updateUrl(view, currentDate, c.id);
                                                                        setCoordinatorOpen(false);
                                                                    }}
                                                                    className="flex items-center gap-2 px-3 py-2.5 cursor-pointer aria-selected:bg-purple-500/10 aria-selected:text-purple-600 dark:aria-selected:text-purple-300 text-muted-foreground font-medium transition-colors"
                                                                >
                                                                    <Check
                                                                        className={cn(
                                                                            "h-4 w-4",
                                                                            selectedCoordinator === c.id ? "opacity-100" : "opacity-0"
                                                                        )}
                                                                    />
                                                                    {c.name}
                                                                </CommandItem>
                                                            ))}
                                                        </CommandGroup>
                                                    </CommandList>
                                                </Command>
                                            </PopoverContent>
                                        </Popover>
                                    </div>
                                )}
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                        const today = new Date();
                                        setCurrentDate(today);
                                        updateUrl(view, today);
                                    }}
                                    className="border-purple-500/20 bg-purple-500/5 text-purple-600 dark:text-purple-400 hover:bg-purple-500/10 hover:text-purple-700 dark:hover:text-purple-300 rounded-xl px-4 h-10 font-semibold transition-all"
                                >
                                    Vandaag
                                </Button>
                            </div>

                            {/* View Toggle */}
                            <Tabs value={view} onValueChange={(v) => handleViewChange(v as ViewType)} className="w-full xl:w-auto">
                                <TabsList className="bg-white dark:bg-slate-950/50 border border-slate-200 dark:border-white/5 p-1 h-12 rounded-2xl w-full xl:w-auto">
                                    {[
                                        { value: "month", icon: LayoutGrid, label: "Maand" },
                                        { value: "week", icon: CalendarDays, label: "Week" },
                                        { value: "day", icon: List, label: "Dag" },
                                    ].map((t) => (
                                        <TabsTrigger
                                            key={t.value}
                                            value={t.value}
                                            className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white rounded-xl px-6 h-10 transition-all duration-300 font-semibold"
                                        >
                                            <t.icon className="h-4 w-4 mr-2" />
                                            {t.label}
                                        </TabsTrigger>
                                    ))}
                                </TabsList>
                            </Tabs>
                        </div>
                    </CardHeader>
                    <CardContent className="p-0 flex-1 overflow-hidden">
                        {view === "month" && (
                            <MonthView
                                currentDate={currentDate}
                                events={events}
                                onEventClick={handleEventClick}
                                onDayClick={handleDayClick}
                            />
                        )}
                        {view === "week" && (
                            <WeekView currentDate={currentDate} events={events} onEventClick={handleEventClick} />
                        )}
                        {view === "day" && (
                            <DayView currentDate={currentDate} events={events} onEventClick={handleEventClick} />
                        )}
                    </CardContent>
                </Card>
            </motion.div>

            {/* Event Detail Dialog */}
            <EventDetailDialog event={selectedEvent} open={eventDialogOpen} onOpenChange={setEventDialogOpen} onSuccess={handleRefreshEvents} />

            {/* Create Event Dialog */}
            <CreateEventDialog
                open={createDialogOpen}
                onOpenChange={setCreateDialogOpen}
                onSuccess={handleRefreshEvents}
            />
        </div>
    );
}

function AgendaPage() {
    return (
        <Suspense fallback={
            <div className="flex h-screen items-center justify-center bg-slate-950">
                <Loader2 className="h-8 w-8 animate-spin text-purple-500" />
            </div>
        }>
            <AgendaContent />
        </Suspense>
    );
}
export default withAuth(AgendaPage);