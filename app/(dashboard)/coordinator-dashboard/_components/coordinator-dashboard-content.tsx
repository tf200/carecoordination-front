"use client";

import { motion } from "framer-motion";
import {
    Users,
    Clock,
    AlertTriangle,
    Calendar,
    ClipboardList,
    AlertCircle,
    CheckCircle2,
    ChevronRight,
    Activity,
    Target,
    Home,
    FileText,
    Phone,
    MapPin,
    User,
    CalendarClock,
    Bell,
    TrendingUp,
    Award,
    ArrowUpRight,
    ArrowDownRight,
    Timer,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import Link from "next/link";

// ============================================================================
// STATIC DATA - Coordinator-specific data (filtered to their assigned clients)
// ============================================================================

// Current logged-in coordinator info (mock)
const currentCoordinator = {
    id: "coord-001",
    firstName: "Emma",
    lastName: "van der Berg",
    role: "Zorgcoördinator",
};

const personalStats = {
    myActiveClients: 18,
    myUpcomingEvaluations: 4,
    myPendingIntakes: 2,
    myWaitingListClients: 5,
};

const urgentAlerts = [
    {
        id: 1,
        type: "evaluation",
        title: "2 evaluaties achterstallig",
        client: "Jan de Vries, Maria Bakker",
        severity: "critical",
        link: "/evaluaties",
    },
    {
        id: 2,
        type: "contract",
        title: "Contract verloopt over 5 dagen",
        client: "Tom Smit",
        severity: "warning",
        link: "/inzorg",
    },
    {
        id: 3,
        type: "draft",
        title: "1 concept evaluatie niet afgerond",
        client: "Sophie Jansen",
        severity: "info",
        link: "/evaluaties",
    },
];

const todaySchedule = [
    { id: 1, time: "09:00", type: "evaluation", client: "Jan de Vries", location: "Locatie Amsterdam", status: "upcoming" },
    { id: 2, time: "10:30", type: "visit", client: "Emma Mulder", location: "Thuisadres", status: "upcoming" },
    { id: 3, time: "13:00", type: "intake", client: "Nieuwe cliënt", location: "Locatie Rotterdam", status: "upcoming" },
    { id: 4, time: "14:30", type: "evaluation", client: "Sophie Bakker", location: "Locatie Amsterdam", status: "upcoming" },
    { id: 5, time: "16:00", type: "meeting", client: "Teamoverleg", location: "Kantoor", status: "upcoming" },
];

const upcomingReminders = [
    { id: 1, title: "Herindicatie aanvragen", client: "Tom Smit", dueDate: "Vandaag", priority: "high" },
    { id: 2, title: "Zorgplan bijwerken", client: "Anne de Groot", dueDate: "Morgen", priority: "medium" },
    { id: 3, title: "Familie gesprek plannen", client: "Pieter Jansen", dueDate: "23 jan", priority: "low" },
    { id: 4, title: "Medicatie review", client: "Maria van Dijk", dueDate: "25 jan", priority: "medium" },
];

const myClients = [
    {
        id: 1,
        firstName: "Jan",
        lastName: "de Vries",
        careType: "Beschermd Wonen",
        location: "Amsterdam",
        daysUntilEnd: 45,
        status: "active",
        nextEvaluation: "Vandaag",
        evaluationStatus: "overdue",
    },
    {
        id: 2,
        firstName: "Sophie",
        lastName: "Bakker",
        careType: "Semi-zelfstandig",
        location: "Rotterdam",
        daysUntilEnd: 120,
        status: "active",
        nextEvaluation: "Vandaag",
        evaluationStatus: "due_soon",
    },
    {
        id: 3,
        firstName: "Emma",
        lastName: "Mulder",
        careType: "Ambulante Zorg",
        location: "Utrecht",
        daysUntilEnd: 90,
        status: "active",
        nextEvaluation: "3 dagen",
        evaluationStatus: "upcoming",
    },
    {
        id: 4,
        firstName: "Tom",
        lastName: "Smit",
        careType: "Begeleid Zelfstandig",
        location: "Den Haag",
        daysUntilEnd: 5,
        status: "expiring",
        nextEvaluation: "7 dagen",
        evaluationStatus: "upcoming",
    },
    {
        id: 5,
        firstName: "Anne",
        lastName: "de Groot",
        careType: "Beschermd Wonen",
        location: "Amsterdam",
        daysUntilEnd: 200,
        status: "active",
        nextEvaluation: "14 dagen",
        evaluationStatus: "upcoming",
    },
];

const myGoalsProgress = {
    onTrack: 24,
    delayed: 8,
    achieved: 15,
    notStarted: 5,
    total: 52,
};

const recentClientActivity = [
    { time: "10:42", action: "Evaluatie voltooid", client: "Maria van Dijk", type: "evaluation" },
    { time: "09:15", action: "Huisbezoek afgerond", client: "Pieter Jansen", type: "visit" },
    { time: "Gisteren", action: "Zorgdoel behaald", client: "Anne de Groot", type: "goal" },
    { time: "Gisteren", action: "Incident gemeld", client: "Tom Smit", type: "incident" },
    { time: "17 jan", action: "Notitie toegevoegd", client: "Emma Mulder", type: "note" },
];

const myIncidents = [
    { id: 1, client: "Tom Smit", type: "Veiligheid", severity: "moderate", date: "16 jan", status: "under_investigation" },
    { id: 2, client: "Jan de Vries", type: "Ongewenst gedrag", severity: "minor", date: "14 jan", status: "completed" },
];

const evaluationCalendar = [
    { week: "Deze week", count: 4, clients: ["Jan de Vries", "Sophie Bakker", "Emma Mulder", "Anna Peters"] },
    { week: "Volgende week", count: 3, clients: ["Tom Smit", "Pieter Jansen", "Maria van Dijk"] },
    { week: "Week 5", count: 2, clients: ["Anne de Groot", "Hendrik Visser"] },
    { week: "Week 6", count: 5, clients: ["Lisa Smeets", "Karel de Jong", "Eva Mulder", "Sanne Bakker", "Tim Jansen"] },
];

// ============================================================================
// COMPONENT
// ============================================================================

export default function CoordinatorDashboardContent() {
    const getInitials = (firstName: string, lastName: string) => {
        return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
    };

    return (
        <div className="space-y-6">
            {/* Header with Welcome */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
                <div className="flex items-center gap-4">
                    <Avatar className="h-14 w-14 border-2 border-purple-500/30">
                        <AvatarFallback className="bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold text-lg">
                            {getInitials(currentCoordinator.firstName, currentCoordinator.lastName)}
                        </AvatarFallback>
                    </Avatar>
                    <div>
                        <h1 className="text-2xl font-bold text-foreground">
                            Welkom terug, {currentCoordinator.firstName}!
                        </h1>
                        <p className="text-muted-foreground">
                            {currentCoordinator.role} • {new Date().toLocaleDateString("nl-NL", { weekday: "long", day: "numeric", month: "long" })}
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <Badge variant="outline" className="border-emerald-500/30 text-emerald-400 px-3 py-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5 mr-2" />
                        {personalStats.myActiveClients} cliënten onder uw zorg
                    </Badge>
                </div>
            </motion.div>

            {/* Personal Summary Stats */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 }}
                className="grid grid-cols-2 md:grid-cols-4 gap-4"
            >
                <Card className="bg-card border-border hover:border-blue-500/30 transition-colors">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs text-muted-foreground">Mijn Cliënten</p>
                                <p className="text-3xl font-bold text-foreground mt-1">{personalStats.myActiveClients}</p>
                                <p className="text-xs text-muted-foreground mt-1">In zorg</p>
                            </div>
                            <div className="p-2.5 rounded-lg bg-blue-500/20">
                                <Users className="h-5 w-5 text-blue-400" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-card border-border hover:border-purple-500/30 transition-colors">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs text-muted-foreground">Evaluaties</p>
                                <p className="text-3xl font-bold text-foreground mt-1">{personalStats.myUpcomingEvaluations}</p>
                                <p className="text-xs text-muted-foreground mt-1">Deze week</p>
                            </div>
                            <div className="p-2.5 rounded-lg bg-purple-500/20">
                                <ClipboardList className="h-5 w-5 text-purple-400" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-card border-border hover:border-cyan-500/30 transition-colors">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs text-muted-foreground">Intakes Gepland</p>
                                <p className="text-3xl font-bold text-foreground mt-1">{personalStats.myPendingIntakes}</p>
                                <p className="text-xs text-muted-foreground mt-1">Komende week</p>
                            </div>
                            <div className="p-2.5 rounded-lg bg-cyan-500/20">
                                <CalendarClock className="h-5 w-5 text-cyan-400" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-card border-border hover:border-amber-500/30 transition-colors">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs text-muted-foreground">Wachtlijst</p>
                                <p className="text-3xl font-bold text-foreground mt-1">{personalStats.myWaitingListClients}</p>
                                <p className="text-xs text-muted-foreground mt-1">Mijn cliënten</p>
                            </div>
                            <div className="p-2.5 rounded-lg bg-amber-500/20">
                                <Clock className="h-5 w-5 text-amber-400" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </motion.div>

            {/* Urgent Alerts */}
            {urgentAlerts.length > 0 && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                >
                    <Card className="bg-gradient-to-r from-red-500/10 via-orange-500/10 to-amber-500/10 border-red-500/30">
                        <CardContent className="p-4">
                            <div className="flex items-center gap-3 mb-3">
                                <div className="p-2 rounded-lg bg-red-500/20">
                                    <Bell className="h-5 w-5 text-red-400" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-foreground">Aandacht Vereist</h3>
                                    <p className="text-sm text-muted-foreground">{urgentAlerts.length} items vereisen uw directe aandacht</p>
                                </div>
                            </div>
                            <div className="space-y-2">
                                {urgentAlerts.map((alert) => (
                                    <Link key={alert.id} href={alert.link}>
                                        <div className={`flex items-center justify-between p-3 rounded-lg border ${alert.severity === "critical" ? "border-red-500/30 bg-red-500/5" :
                                                alert.severity === "warning" ? "border-amber-500/30 bg-amber-500/5" :
                                                    "border-blue-500/30 bg-blue-500/5"
                                            } hover:border-primary/50 transition-colors cursor-pointer`}>
                                            <div className="flex items-center gap-3">
                                                {alert.severity === "critical" ? (
                                                    <AlertCircle className="h-4 w-4 text-red-400" />
                                                ) : alert.severity === "warning" ? (
                                                    <AlertTriangle className="h-4 w-4 text-amber-400" />
                                                ) : (
                                                    <FileText className="h-4 w-4 text-blue-400" />
                                                )}
                                                <div>
                                                    <span className="font-medium text-sm text-foreground">{alert.title}</span>
                                                    <p className="text-xs text-muted-foreground">{alert.client}</p>
                                                </div>
                                            </div>
                                            <ChevronRight className="h-4 w-4 text-muted-foreground" />
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>
            )}

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column - Today's Schedule (Primary Focus) */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Today's Schedule */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.15 }}
                    >
                        <Card className="bg-card border-border">
                            <CardHeader>
                                <div className="flex items-center justify-between">
                                    <div>
                                        <CardTitle className="text-foreground flex items-center gap-2">
                                            <Calendar className="h-5 w-5 text-primary" />
                                            Vandaag's Agenda
                                        </CardTitle>
                                        <CardDescription className="text-muted-foreground">
                                            {todaySchedule.length} afspraken gepland
                                        </CardDescription>
                                    </div>
                                    <Link href="/agenda">
                                        <Button variant="outline" size="sm" className="border-border text-muted-foreground hover:text-foreground">
                                            Volledige agenda
                                            <ChevronRight className="h-4 w-4 ml-1" />
                                        </Button>
                                    </Link>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="relative">
                                    {/* Timeline line */}
                                    <div className="absolute left-[52px] top-0 bottom-0 w-px bg-border" />

                                    <div className="space-y-4">
                                        {todaySchedule.map((item, index) => (
                                            <div key={item.id} className="flex items-start gap-4">
                                                {/* Time */}
                                                <div className="w-12 text-right">
                                                    <span className="text-sm font-medium text-foreground">{item.time}</span>
                                                </div>

                                                {/* Dot */}
                                                <div className={`relative z-10 w-3 h-3 rounded-full mt-1.5 ${item.type === "evaluation" ? "bg-purple-500" :
                                                        item.type === "visit" ? "bg-emerald-500" :
                                                            item.type === "intake" ? "bg-blue-500" :
                                                                "bg-amber-500"
                                                    }`} />

                                                {/* Content */}
                                                <div className="flex-1 p-3 rounded-lg border border-border bg-muted/30 hover:bg-muted/50 transition-colors">
                                                    <div className="flex items-center justify-between">
                                                        <div className="flex items-center gap-2">
                                                            <Badge variant="outline" className={`text-xs ${item.type === "evaluation" ? "border-purple-500/30 text-purple-400" :
                                                                    item.type === "visit" ? "border-emerald-500/30 text-emerald-400" :
                                                                        item.type === "intake" ? "border-blue-500/30 text-blue-400" :
                                                                            "border-amber-500/30 text-amber-400"
                                                                }`}>
                                                                {item.type === "evaluation" && "Evaluatie"}
                                                                {item.type === "visit" && "Huisbezoek"}
                                                                {item.type === "intake" && "Intake"}
                                                                {item.type === "meeting" && "Overleg"}
                                                            </Badge>
                                                            <span className="font-medium text-foreground">{item.client}</span>
                                                        </div>
                                                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                                            <MapPin className="h-3 w-3" />
                                                            {item.location}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>

                    {/* My Clients Quick Access */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                    >
                        <Card className="bg-card border-border">
                            <CardHeader>
                                <div className="flex items-center justify-between">
                                    <div>
                                        <CardTitle className="text-foreground flex items-center gap-2">
                                            <Users className="h-5 w-5 text-primary" />
                                            Mijn Cliënten
                                        </CardTitle>
                                        <CardDescription className="text-muted-foreground">
                                            Snel overzicht van uw toegewezen cliënten
                                        </CardDescription>
                                    </div>
                                    <Link href="/inzorg">
                                        <Button variant="outline" size="sm" className="border-border text-muted-foreground hover:text-foreground">
                                            Alle cliënten
                                            <ChevronRight className="h-4 w-4 ml-1" />
                                        </Button>
                                    </Link>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3">
                                    {myClients.map((client) => {
                                        const avatarColors = [
                                            "from-purple-600 to-pink-600",
                                            "from-blue-600 to-cyan-600",
                                            "from-emerald-600 to-green-600",
                                            "from-amber-600 to-orange-600",
                                            "from-rose-600 to-pink-600",
                                        ];
                                        const colorIndex = (client.firstName.charCodeAt(0) + client.lastName.charCodeAt(0)) % avatarColors.length;

                                        return (
                                            <div
                                                key={client.id}
                                                className="flex items-center gap-4 p-3 rounded-lg border border-border hover:border-primary/30 hover:bg-muted/50 transition-colors cursor-pointer"
                                            >
                                                <Avatar className="h-10 w-10 border border-border">
                                                    <AvatarFallback className={`bg-gradient-to-r ${avatarColors[colorIndex]} text-white font-medium text-sm`}>
                                                        {getInitials(client.firstName, client.lastName)}
                                                    </AvatarFallback>
                                                </Avatar>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-2">
                                                        <span className="font-medium text-foreground">{client.firstName} {client.lastName}</span>
                                                        {client.status === "expiring" && (
                                                            <Badge variant="outline" className="border-red-500/30 text-red-400 text-xs">
                                                                <AlertCircle className="h-3 w-3 mr-1" />
                                                                Verloopt
                                                            </Badge>
                                                        )}
                                                    </div>
                                                    <div className="flex items-center gap-3 text-xs text-muted-foreground mt-0.5">
                                                        <span>{client.careType}</span>
                                                        <span>•</span>
                                                        <span>{client.location}</span>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <Badge variant="outline" className={`text-xs ${client.evaluationStatus === "overdue" ? "border-red-500/30 text-red-400" :
                                                            client.evaluationStatus === "due_soon" ? "border-amber-500/30 text-amber-400" :
                                                                "border-muted text-muted-foreground"
                                                        }`}>
                                                        <ClipboardList className="h-3 w-3 mr-1" />
                                                        {client.nextEvaluation}
                                                    </Badge>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>

                    {/* Goals Progress & Incidents Row */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Goals Progress */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.25 }}
                        >
                            <Card className="bg-card border-border h-full">
                                <CardHeader>
                                    <CardTitle className="text-foreground text-base flex items-center gap-2">
                                        <Target className="h-4 w-4 text-primary" />
                                        Cliënt Doelen Overzicht
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-center">
                                            <div className="flex items-center justify-center gap-1">
                                                <TrendingUp className="h-4 w-4 text-emerald-400" />
                                                <p className="text-2xl font-bold text-emerald-400">{myGoalsProgress.onTrack}</p>
                                            </div>
                                            <p className="text-xs text-muted-foreground mt-1">Op schema</p>
                                        </div>
                                        <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-center">
                                            <div className="flex items-center justify-center gap-1">
                                                <Timer className="h-4 w-4 text-amber-400" />
                                                <p className="text-2xl font-bold text-amber-400">{myGoalsProgress.delayed}</p>
                                            </div>
                                            <p className="text-xs text-muted-foreground mt-1">Vertraagd</p>
                                        </div>
                                        <div className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/20 text-center">
                                            <div className="flex items-center justify-center gap-1">
                                                <Award className="h-4 w-4 text-blue-400" />
                                                <p className="text-2xl font-bold text-blue-400">{myGoalsProgress.achieved}</p>
                                            </div>
                                            <p className="text-xs text-muted-foreground mt-1">Behaald</p>
                                        </div>
                                        <div className="p-3 rounded-lg bg-muted/50 border border-border text-center">
                                            <p className="text-2xl font-bold text-muted-foreground">{myGoalsProgress.notStarted}</p>
                                            <p className="text-xs text-muted-foreground mt-1">Niet gestart</p>
                                        </div>
                                    </div>
                                    <div className="mt-4 pt-3 border-t border-border">
                                        <div className="flex items-center justify-between text-sm">
                                            <span className="text-muted-foreground">Totaal doelen</span>
                                            <span className="font-medium text-foreground">{myGoalsProgress.total}</span>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </motion.div>

                        {/* My Clients Incidents */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                        >
                            <Card className="bg-card border-border h-full">
                                <CardHeader>
                                    <div className="flex items-center justify-between">
                                        <CardTitle className="text-foreground text-base flex items-center gap-2">
                                            <AlertTriangle className="h-4 w-4 text-primary" />
                                            Incidenten Mijn Cliënten
                                        </CardTitle>
                                        <Link href="/incidenten">
                                            <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground h-8 px-2">
                                                <ChevronRight className="h-4 w-4" />
                                            </Button>
                                        </Link>
                                    </div>
                                </CardHeader>
                                <CardContent className="space-y-3">
                                    {myIncidents.length === 0 ? (
                                        <div className="text-center py-6">
                                            <CheckCircle2 className="h-8 w-8 text-emerald-400 mx-auto mb-2" />
                                            <p className="text-sm text-muted-foreground">Geen actieve incidenten</p>
                                        </div>
                                    ) : (
                                        myIncidents.map((incident) => (
                                            <div
                                                key={incident.id}
                                                className={`p-3 rounded-lg border ${incident.status === "under_investigation"
                                                        ? "border-amber-500/30 bg-amber-500/5"
                                                        : "border-border bg-muted/30"
                                                    }`}
                                            >
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-2">
                                                        <Badge variant="outline" className={`text-xs ${incident.severity === "moderate" ? "border-amber-500/30 text-amber-400" :
                                                                incident.severity === "severe" ? "border-red-500/30 text-red-400" :
                                                                    "border-muted text-muted-foreground"
                                                            }`}>
                                                            {incident.type}
                                                        </Badge>
                                                        <span className="font-medium text-foreground text-sm">{incident.client}</span>
                                                    </div>
                                                    <span className="text-xs text-muted-foreground">{incident.date}</span>
                                                </div>
                                                <div className="flex items-center gap-1 mt-2">
                                                    {incident.status === "under_investigation" ? (
                                                        <>
                                                            <Activity className="h-3 w-3 text-amber-400" />
                                                            <span className="text-xs text-amber-400">In onderzoek</span>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                                                            <span className="text-xs text-emerald-400">Afgerond</span>
                                                        </>
                                                    )}
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </CardContent>
                            </Card>
                        </motion.div>
                    </div>
                </div>

                {/* Right Column */}
                <div className="space-y-6">
                    {/* Reminders */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                    >
                        <Card className="bg-card border-border">
                            <CardHeader>
                                <CardTitle className="text-foreground flex items-center gap-2">
                                    <Bell className="h-5 w-5 text-primary" />
                                    Herinneringen
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                {upcomingReminders.map((reminder) => (
                                    <div
                                        key={reminder.id}
                                        className={`p-3 rounded-lg border ${reminder.priority === "high"
                                                ? "border-red-500/30 bg-red-500/5"
                                                : reminder.priority === "medium"
                                                    ? "border-amber-500/30 bg-amber-500/5"
                                                    : "border-border bg-muted/30"
                                            }`}
                                    >
                                        <div className="flex items-start justify-between">
                                            <div>
                                                <p className="font-medium text-foreground text-sm">{reminder.title}</p>
                                                <p className="text-xs text-muted-foreground mt-0.5">{reminder.client}</p>
                                            </div>
                                            <Badge variant="outline" className={`text-xs ${reminder.dueDate === "Vandaag"
                                                    ? "border-red-500/30 text-red-400"
                                                    : reminder.dueDate === "Morgen"
                                                        ? "border-amber-500/30 text-amber-400"
                                                        : "border-muted text-muted-foreground"
                                                }`}>
                                                {reminder.dueDate}
                                            </Badge>
                                        </div>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                    </motion.div>

                    {/* Evaluation Schedule Mini Calendar */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.25 }}
                    >
                        <Card className="bg-card border-border">
                            <CardHeader>
                                <div className="flex items-center justify-between">
                                    <CardTitle className="text-foreground flex items-center gap-2">
                                        <ClipboardList className="h-5 w-5 text-primary" />
                                        Evaluatie Planning
                                    </CardTitle>
                                    <Link href="/evaluaties">
                                        <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground h-8 px-2">
                                            <ChevronRight className="h-4 w-4" />
                                        </Button>
                                    </Link>
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                {evaluationCalendar.map((week) => (
                                    <div key={week.week} className="p-3 rounded-lg border border-border bg-muted/30">
                                        <div className="flex items-center justify-between mb-2">
                                            <span className="font-medium text-foreground text-sm">{week.week}</span>
                                            <Badge variant="secondary" className="bg-purple-500/20 text-purple-400">
                                                {week.count} evaluaties
                                            </Badge>
                                        </div>
                                        <p className="text-xs text-muted-foreground truncate">
                                            {week.clients.slice(0, 3).join(", ")}
                                            {week.clients.length > 3 && ` +${week.clients.length - 3}`}
                                        </p>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                    </motion.div>

                    {/* Recent Activity */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                    >
                        <Card className="bg-card border-border">
                            <CardHeader>
                                <CardTitle className="text-foreground flex items-center gap-2">
                                    <Activity className="h-5 w-5 text-primary" />
                                    Recente Activiteit
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                {recentClientActivity.map((activity, index) => (
                                    <div
                                        key={index}
                                        className="flex items-start gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors"
                                    >
                                        <div className={`p-1.5 rounded-lg mt-0.5 ${activity.type === "evaluation" ? "bg-purple-500/20" :
                                                activity.type === "visit" ? "bg-emerald-500/20" :
                                                    activity.type === "goal" ? "bg-blue-500/20" :
                                                        activity.type === "incident" ? "bg-red-500/20" :
                                                            "bg-muted"
                                            }`}>
                                            {activity.type === "evaluation" && <ClipboardList className="h-3 w-3 text-purple-400" />}
                                            {activity.type === "visit" && <Home className="h-3 w-3 text-emerald-400" />}
                                            {activity.type === "goal" && <Award className="h-3 w-3 text-blue-400" />}
                                            {activity.type === "incident" && <AlertTriangle className="h-3 w-3 text-red-400" />}
                                            {activity.type === "note" && <FileText className="h-3 w-3 text-muted-foreground" />}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm text-foreground">{activity.action}</p>
                                            <div className="flex items-center gap-2 mt-0.5">
                                                <span className="text-xs text-muted-foreground truncate">{activity.client}</span>
                                                <span className="text-xs text-muted-foreground">•</span>
                                                <span className="text-xs text-muted-foreground">{activity.time}</span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                    </motion.div>
                </div>
            </div>
        </div>
    );
}
