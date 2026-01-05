"use client";

import { useState, useMemo, useEffect } from "react";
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
import { ChevronsUpDown, Check, X } from "lucide-react";
import { cn } from "@/lib/utils";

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
        {
            id: "8",
            title: "Evaluatie: Maria Hendriks",
            startTime: format(addDays(addHours(today, 11), 2), "yyyy-MM-dd'T'HH:mm:ss"),
            endTime: format(addDays(addHours(today, 12), 2), "yyyy-MM-dd'T'HH:mm:ss"),
            type: "evaluation",
            clientName: "Maria Hendriks",
            location: "Locatie Noord",
        },
    ];
};

const coordinators = [
    { id: "all", name: "Alle Coördinatoren" },
    { id: "1", name: "Maria Janssen" },
    { id: "2", name: "Peter de Groot" },
    { id: "3", name: "Anna Smit" },
];

// ===========================================
// Styling Helpers
// ===========================================

const eventTypeConfig: Record<EventType, { color: string; bgColor: string; borderColor: string; accentColor: string; label: string }> = {
    evaluation: {
        color: "text-purple-300",
        bgColor: "bg-purple-900/30",
        borderColor: "border-purple-500/30",
        accentColor: "bg-purple-500",
        label: "Evaluatie",
    },
    intake: {
        color: "text-blue-300",
        bgColor: "bg-blue-900/30",
        borderColor: "border-blue-500/30",
        accentColor: "bg-blue-500",
        label: "Intake",
    },
    meeting: {
        color: "text-amber-300",
        bgColor: "bg-amber-900/30",
        borderColor: "border-amber-500/30",
        accentColor: "bg-amber-500",
        label: "Overleg",
    },
    visit: {
        color: "text-emerald-300",
        bgColor: "bg-emerald-900/30",
        borderColor: "border-emerald-500/30",
        accentColor: "bg-emerald-500",
        label: "Huisbezoek",
    },
    other: {
        color: "text-slate-300",
        bgColor: "bg-slate-900/30",
        borderColor: "border-slate-500/30",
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
    onClick?: () => void;
}

function EventCard({ event, compact = false, onClick }: EventCardProps) {
    const config = eventTypeConfig[event.type];
    const startDate = parseISO(event.startTime);
    const endDate = parseISO(event.endTime);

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
            className={`relative p-3 rounded-xl border backdrop-blur-md cursor-pointer ${config.bgColor} ${config.borderColor} hover:shadow-lg hover:shadow-black/20 transition-all overflow-hidden group`}
        >
            <div className={`absolute left-0 top-0 bottom-0 w-1 ${config.accentColor}`} />
            <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                    <p className={`font-bold text-sm tracking-tight ${config.color} truncate group-hover:text-white transition-colors`}>
                        {event.title}
                    </p>
                    <div className="flex items-center gap-3 mt-2 text-[11px] text-slate-400">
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
}

function EventDetailDialog({ event, open, onOpenChange }: EventDetailDialogProps) {
    if (!event) return null;

    const config = eventTypeConfig[event.type];
    const startDate = parseISO(event.startTime);
    const endDate = parseISO(event.endTime);
    const colorIndex = event.clientName ? event.clientName.charCodeAt(0) % avatarColors.length : 0;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="bg-slate-900/90 backdrop-blur-2xl border-white/10 max-w-md shadow-2xl rounded-3xl p-0 overflow-hidden">
                <div className={`h-2 w-full ${config.accentColor}`} />
                <div className="p-8">
                    <DialogHeader className="mb-8">
                        <DialogTitle className="flex items-center gap-4">
                            <div className={`p-3 rounded-2xl ${config.bgColor} border ${config.borderColor} shadow-lg shadow-black/20`}>
                                <CalendarIcon className={`h-6 w-6 ${config.color}`} />
                            </div>
                            <div className="text-left">
                                <span className="text-2xl font-bold text-white tracking-tight leading-tight">{event.title}</span>
                                <div className="mt-1 flex items-center gap-2">
                                    <Badge variant="outline" className={`${config.bgColor} ${config.color} ${config.borderColor} text-[10px] font-bold uppercase tracking-widest`}>
                                        {config.label}
                                    </Badge>
                                </div>
                            </div>
                        </DialogTitle>
                    </DialogHeader>
                    <div className="space-y-6">
                        <div className="flex items-start gap-4 group">
                            <div className="p-2 rounded-xl bg-slate-950/50 border border-white/5 mt-0.5 group-hover:border-purple-500/30 transition-colors">
                                <Clock className="h-4 w-4 text-slate-400 group-hover:text-purple-400 transition-colors" />
                            </div>
                            <div>
                                <p className="font-bold text-slate-100">{format(startDate, "EEEE, d MMMM yyyy", { locale: nl })}</p>
                                <p className="text-sm text-slate-400 font-medium">
                                    {format(startDate, "HH:mm")} - {format(endDate, "HH:mm")}
                                </p>
                            </div>
                        </div>

                        {event.description && (
                            <div className="flex items-start gap-4 group">
                                <div className="p-2 rounded-xl bg-slate-950/50 border border-white/5 mt-0.5 group-hover:border-purple-500/30 transition-colors">
                                    <List className="h-4 w-4 text-slate-400 group-hover:text-purple-400 transition-colors" />
                                </div>
                                <p className="text-sm text-slate-300 leading-relaxed font-medium">{event.description}</p>
                            </div>
                        )}

                        {event.location && (
                            <div className="flex items-start gap-4 group">
                                <div className="p-2 rounded-xl bg-slate-950/50 border border-white/5 mt-0.5 group-hover:border-purple-500/30 transition-colors">
                                    <MapPin className="h-4 w-4 text-slate-400 group-hover:text-purple-400 transition-colors" />
                                </div>
                                <p className="text-sm text-slate-300 font-medium leading-relaxed">{event.location}</p>
                            </div>
                        )}

                        {event.clientName && (
                            <div className="flex items-start gap-4 group">
                                <div className="p-2 rounded-xl bg-slate-950/50 border border-white/5 mt-0.5 group-hover:border-purple-500/30 transition-colors">
                                    <User className="h-4 w-4 text-slate-400 group-hover:text-purple-400 transition-colors" />
                                </div>
                                <div className="flex items-center gap-3">
                                    <Avatar className="h-10 w-10 border-2 border-white/5 shadow-lg group-hover:border-purple-500/30 transition-all">
                                        <AvatarFallback className={`bg-gradient-to-br ${avatarColors[colorIndex]} text-white text-sm font-bold`}>
                                            {getInitials(event.clientName)}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <p className="text-sm font-bold text-slate-100 group-hover:text-purple-300 transition-colors">{event.clientName}</p>
                                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Client</p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {event.participants && event.participants.length > 0 && (
                            <div className="flex items-start gap-4 group">
                                <div className="p-2 rounded-xl bg-slate-950/50 border border-white/5 mt-0.5 group-hover:border-purple-500/30 transition-colors">
                                    <Users className="h-4 w-4 text-slate-400 group-hover:text-purple-400 transition-colors" />
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {event.participants.map((participant, idx) => (
                                        <Badge key={idx} variant="outline" className="bg-white/5 text-slate-300 border-white/10 text-[10px] font-bold rounded-lg px-3 py-1 hover:bg-white/10 transition-colors">
                                            {participant}
                                        </Badge>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                    <div className="mt-10 flex gap-3">
                        <Button className="flex-1 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white border-0 shadow-lg shadow-purple-900/40 font-bold rounded-2xl h-12">
                            Aanpassen
                        </Button>
                        <Button variant="outline" className="flex-1 border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white font-bold rounded-2xl h-12">
                            Sluiten
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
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
            <div className="grid grid-cols-7 border-b border-slate-700">
                {weekDays.map((day) => (
                    <div key={day} className="p-3 text-center text-sm font-medium text-slate-400">
                        {day}
                    </div>
                ))}
            </div>

            {/* Calendar Grid */}
            <div className="flex-1 grid grid-rows-6">
                {weeks.map((week, weekIdx) => (
                    <div key={weekIdx} className="grid grid-cols-7 border-b border-slate-800 last:border-b-0">
                        {week.map((date, dayIdx) => {
                            const dayEvents = getEventsForDay(date);
                            const isCurrentMonth = isSameMonth(date, currentDate);
                            const isCurrentDay = isToday(date);
                            const isWeekend = dayIdx >= 5;

                            return (
                                <motion.div
                                    key={dayIdx}
                                    whileHover={{ backgroundColor: "rgba(30, 41, 59, 0.4)" }}
                                    onClick={() => onDayClick(date)}
                                    className={`min-h-[120px] p-3 border-r border-slate-800 last:border-r-0 cursor-pointer transition-all relative group/cell ${!isCurrentMonth ? "bg-slate-950/20" : isWeekend ? "bg-slate-900/10" : "bg-transparent"
                                        }`}
                                >
                                    <div className="flex items-center justify-between mb-3">
                                        <span
                                            className={`text-sm font-bold w-8 h-8 flex items-center justify-center rounded-xl transition-all ${isCurrentDay
                                                ? "bg-gradient-to-br from-purple-500 to-indigo-600 text-white shadow-lg shadow-purple-500/30 scale-110"
                                                : isCurrentMonth
                                                    ? "text-slate-200 group-hover/cell:text-white"
                                                    : "text-slate-600"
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
                                            <p className="text-[10px] font-bold text-slate-500 px-2 uppercase tracking-tight group-hover/cell:text-purple-400 transition-colors">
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
            <div className="grid grid-cols-8 border-b border-slate-700 shrink-0">
                <div className="p-3 border-r border-slate-800" /> {/* Empty corner */}
                {weekDays.map((day) => (
                    <div key={day.toISOString()} className="p-3 text-center border-r border-slate-800 last:border-r-0">
                        <p className="text-xs text-slate-500 uppercase">{format(day, "EEE", { locale: nl })}</p>
                        <p
                            className={`text-lg font-semibold mt-1 ${isToday(day) ? "text-purple-400" : "text-white"
                                }`}
                        >
                            {format(day, "d")}
                        </p>
                    </div>
                ))}
            </div>

            {/* Time grid */}
            <ScrollArea className="flex-1">
                <div className="grid grid-cols-8 bg-slate-900/20">
                    {hours.map((hour) => (
                        <div key={hour} className="contents">
                            {/* Time label */}
                            <div className="p-4 text-xs font-bold text-slate-500 border-r border-b border-slate-800/50 text-right pr-6 bg-slate-950/20">
                                {hour}:00
                            </div>
                            {/* Day cells */}
                            {weekDays.map((day) => {
                                const hourEvents = getEventsForDayAndHour(day, hour);
                                return (
                                    <div
                                        key={`${day.toISOString()}-${hour}`}
                                        className="min-h-[80px] p-2 border-r border-b border-slate-800/50 last:border-r-0 hover:bg-white/[0.02] transition-colors relative"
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
            <div className="p-4 border-b border-slate-700 shrink-0">
                <p className="text-lg font-semibold text-white">
                    {format(currentDate, "EEEE, d MMMM yyyy", { locale: nl })}
                </p>
                <p className="text-sm text-slate-400 mt-1">{dayEvents.length} afspraken vandaag</p>
            </div>

            {/* Time slots */}
            <ScrollArea className="flex-1">
                <div className="divide-y divide-slate-800/50 bg-slate-900/20">
                    {hours.map((hour) => {
                        const hourEvents = getEventsForHour(hour);
                        return (
                            <div key={hour} className="flex min-h-[100px] hover:bg-white/[0.02] transition-colors group">
                                <div className="w-24 p-6 text-sm font-bold text-slate-500 border-r border-slate-800/50 shrink-0 text-right pr-8 group-hover:text-slate-300 transition-colors bg-slate-950/20">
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

export default function AgendaPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const pathname = usePathname();

    // Sync state with URL search params
    const initialView = (searchParams.get("view") as ViewType) || "month";
    const dateParam = searchParams.get("date");
    const initialDate = dateParam ? parse(dateParam, "yyyy-MM-dd", new Date()) : new Date();

    const [currentDate, setCurrentDate] = useState(isValid(initialDate) ? initialDate : new Date());
    const [view, setView] = useState<ViewType>(initialView);
    const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
    const [eventDialogOpen, setEventDialogOpen] = useState(false);
    const [selectedCoordinator, setSelectedCoordinator] = useState("all");
    const [coordinatorOpen, setCoordinatorOpen] = useState(false);

    // Admin state (hardcoded for UI setup as requested)
    const isAdmin = true;

    // Update state when URL search params change (Browser back/forward)
    useEffect(() => {
        const viewParam = (searchParams.get("view") as ViewType) || "month";
        const dParam = searchParams.get("date");
        const parsedDate = dParam ? parse(dParam, "yyyy-MM-dd", new Date()) : new Date();

        if (viewParam !== view) setView(viewParam);
        if (isValid(parsedDate) && format(parsedDate, "yyyy-MM-dd") !== format(currentDate, "yyyy-MM-dd")) {
            setCurrentDate(parsedDate);
        }
    }, [searchParams]);

    // Update URL when state changes
    const updateUrl = (newView: ViewType, newDate: Date) => {
        const params = new URLSearchParams(searchParams.toString());
        params.set("view", newView);
        params.set("date", format(newDate, "yyyy-MM-dd"));
        router.push(`${pathname}?${params.toString()}`, { scroll: false });
    };

    const events = useMemo(() => generateDemoEvents(), []);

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
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-purple-200 bg-clip-text text-transparent">
                        Agenda
                    </h1>
                    <p className="text-slate-400 mt-2">Beheer uw afspraken en planning</p>
                </div>
                <div className="flex items-center gap-3">
                    <Button className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-lg shadow-purple-900/20 border border-white/10">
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
                <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-slate-400">Vandaag</p>
                                <p className="text-2xl font-bold text-white mt-1">{todayEvents.length}</p>
                            </div>
                            <div className="p-2.5 rounded-xl bg-gradient-to-r from-purple-500/20 to-pink-500/20">
                                <CalendarIcon className="h-5 w-5 text-purple-400" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-slate-400">Evaluaties</p>
                                <p className="text-2xl font-bold text-purple-400 mt-1">
                                    {events.filter((e) => e.type === "evaluation").length}
                                </p>
                            </div>
                            <div className="p-2.5 rounded-xl bg-purple-500/20">
                                <User className="h-5 w-5 text-purple-400" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-slate-400">Intakes</p>
                                <p className="text-2xl font-bold text-blue-400 mt-1">
                                    {events.filter((e) => e.type === "intake").length}
                                </p>
                            </div>
                            <div className="p-2.5 rounded-xl bg-blue-500/20">
                                <User className="h-5 w-5 text-blue-400" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-slate-400">Huisbezoeken</p>
                                <p className="text-2xl font-bold text-emerald-400 mt-1">
                                    {events.filter((e) => e.type === "visit").length}
                                </p>
                            </div>
                            <div className="p-2.5 rounded-xl bg-emerald-500/20">
                                <MapPin className="h-5 w-5 text-emerald-400" />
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
                <Card className="bg-slate-900/40 backdrop-blur-xl border-slate-800/50 h-full flex flex-col shadow-2xl">
                    <CardHeader className="border-b border-slate-800/50 pb-6 pt-6">
                        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6">
                            {/* Navigation */}
                            <div className="flex items-center gap-4">
                                {view !== "month" && (
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => handleViewChange("month")}
                                        className="text-slate-400 hover:text-purple-400 hover:bg-purple-500/10 rounded-xl transition-all gap-2"
                                    >
                                        <ArrowLeft className="h-4 w-4" />
                                        <span className="hidden sm:inline font-bold text-xs uppercase tracking-widest">Maand</span>
                                    </Button>
                                )}
                                <div className="flex items-center bg-slate-950/50 border border-white/5 rounded-2xl p-1 shadow-inner">
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => navigateDate("prev")}
                                        className="h-10 w-10 text-slate-400 hover:text-white hover:bg-white/5 rounded-xl transition-all"
                                    >
                                        <ChevronLeft className="h-5 w-5" />
                                    </Button>
                                    <h2 className="text-xl font-bold text-white px-6 min-w-[240px] text-center capitalize tracking-tight">
                                        {getHeaderTitle()}
                                    </h2>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => navigateDate("next")}
                                        className="h-10 w-10 text-slate-400 hover:text-white hover:bg-white/5 rounded-xl transition-all"
                                    >
                                        <ChevronRight className="h-5 w-5" />
                                    </Button>
                                </div>
                                {isAdmin && (
                                    <div className="flex items-center gap-2">
                                        <div className="h-4 w-[1px] bg-white/10 mx-2 hidden sm:block" />
                                        <Popover open={coordinatorOpen} onOpenChange={setCoordinatorOpen}>
                                            <div className="flex items-center gap-2">
                                                <PopoverTrigger asChild>
                                                    <Button
                                                        variant="ghost"
                                                        role="combobox"
                                                        aria-expanded={coordinatorOpen}
                                                        className="w-[200px] justify-between bg-slate-950/50 border border-white/5 text-slate-300 rounded-xl h-10 shadow-inner hover:bg-white/5 hover:text-white transition-all px-4"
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
                                                        onClick={() => setSelectedCoordinator("all")}
                                                        className="h-10 w-10 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-all"
                                                        title="Filter wissen"
                                                    >
                                                        <X className="h-4 w-4" />
                                                    </Button>
                                                )}
                                            </div>
                                            <PopoverContent className="w-[200px] p-0 bg-slate-900/95 backdrop-blur-xl border-white/10 shadow-2xl rounded-2xl overflow-hidden">
                                                <Command className="bg-transparent">
                                                    <CommandInput
                                                        placeholder="Zoek coördinator..."
                                                        className="h-10 text-slate-200 border-none focus:ring-0 placeholder:text-slate-500"
                                                    />
                                                    <CommandList className="max-h-[220px]">
                                                        <CommandEmpty className="py-4 text-center text-sm text-slate-500">
                                                            Geen resultaten gevonden.
                                                        </CommandEmpty>
                                                        <CommandGroup>
                                                            {coordinators.map((c) => (
                                                                <CommandItem
                                                                    key={c.id}
                                                                    value={c.name}
                                                                    onSelect={() => {
                                                                        setSelectedCoordinator(c.id);
                                                                        setCoordinatorOpen(false);
                                                                    }}
                                                                    className="flex items-center gap-2 px-3 py-2.5 cursor-pointer aria-selected:bg-purple-500/10 aria-selected:text-purple-300 text-slate-400 font-medium transition-colors"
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
                                    className="border-purple-500/20 bg-purple-500/5 text-purple-400 hover:bg-purple-500/10 hover:text-purple-300 rounded-xl px-4 h-10 font-semibold transition-all"
                                >
                                    Vandaag
                                </Button>
                            </div>

                            {/* View Toggle */}
                            <Tabs value={view} onValueChange={(v) => handleViewChange(v as ViewType)} className="w-full xl:w-auto">
                                <TabsList className="bg-slate-950/50 border border-white/5 p-1 h-12 rounded-2xl w-full xl:w-auto">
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
            <EventDetailDialog event={selectedEvent} open={eventDialogOpen} onOpenChange={setEventDialogOpen} />
        </div>
    );
}
