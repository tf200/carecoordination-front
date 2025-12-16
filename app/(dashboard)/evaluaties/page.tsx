"use client";

import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import {
    Search,
    Download,
    Filter,
    FileSpreadsheet,
    FileText,
    ChevronDown,
    ChevronRight,
    MapPin,
    User,
    Calendar,
    Clock,
    Target,
    CheckCircle2,
    AlertCircle,
    AlertTriangle,
    ClipboardCheck,
    PlayCircle,
    Eye,
    TrendingUp,
    Zap,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
    Evaluation,
    EvaluationStatus,
    mockEvaluations,
    evaluationTypeConfig,
    getClientFullName,
    getCoordinatorFullName,
    getInitials,
    formatShortDate,
    getDaysUntilDue,
    getDaysOverdue,
} from "./types";

// Avatar colors
const avatarColors = [
    "from-purple-600 to-pink-600",
    "from-blue-600 to-cyan-600",
    "from-emerald-600 to-green-600",
    "from-amber-600 to-orange-600",
];

// Progress Ring Component
function ProgressRing({
    progress,
    size = 120,
    strokeWidth = 8,
}: {
    progress: number;
    size?: number;
    strokeWidth?: number;
}) {
    const radius = (size - strokeWidth) / 2;
    const circumference = radius * 2 * Math.PI;
    const offset = circumference - (progress / 100) * circumference;

    return (
        <div className="relative" style={{ width: size, height: size }}>
            <svg className="transform -rotate-90" width={size} height={size}>
                {/* Background circle */}
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    stroke="currentColor"
                    strokeWidth={strokeWidth}
                    fill="none"
                    className="text-slate-700"
                />
                {/* Progress circle */}
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    stroke="url(#progressGradient)"
                    strokeWidth={strokeWidth}
                    fill="none"
                    strokeLinecap="round"
                    style={{
                        strokeDasharray: circumference,
                        strokeDashoffset: offset,
                        transition: "stroke-dashoffset 0.5s ease-in-out",
                    }}
                />
                <defs>
                    <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#a855f7" />
                        <stop offset="100%" stopColor="#ec4899" />
                    </linearGradient>
                </defs>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold text-white">{Math.round(progress)}%</span>
                <span className="text-xs text-slate-400">Voltooid</span>
            </div>
        </div>
    );
}

interface EvaluationTableProps {
    evaluations: Evaluation[];
    status: EvaluationStatus;
    onStart: (evaluation: Evaluation) => void;
    maxRows?: number;
    compact?: boolean;
}

function EvaluationTable({
    evaluations,
    status,
    onStart,
    maxRows = 5,
    compact = false,
}: EvaluationTableProps) {
    const displayEvaluations = maxRows ? evaluations.slice(0, maxRows) : evaluations;
    const hasMore = evaluations.length > displayEvaluations.length;

    if (evaluations.length === 0) {
        return (
            <div className="text-center py-6 text-slate-500">
                <CheckCircle2 className="h-8 w-8 mx-auto mb-2 text-slate-600" />
                <p className="text-sm">Geen evaluaties</p>
            </div>
        );
    }

    return (
        <div className="space-y-2">
            <Table>
                <TableHeader>
                    <TableRow className="border-slate-700 hover:bg-transparent">
                        <TableHead className="text-slate-400 text-xs">Cliënt</TableHead>
                        {!compact && <TableHead className="text-slate-400 text-xs">Doel</TableHead>}
                        {!compact && <TableHead className="text-slate-400 text-xs">Locatie</TableHead>}
                        {!compact && <TableHead className="text-slate-400 text-xs">Coördinator</TableHead>}
                        <TableHead className="text-slate-400 text-xs">
                            {status === "up_to_date" ? "Afgerond" : "Deadline"}
                        </TableHead>
                        <TableHead className="text-slate-400 text-xs text-center">
                            {status === "up_to_date" ? "Score" : "Status"}
                        </TableHead>
                        {status !== "up_to_date" && (
                            <TableHead className="text-slate-400 text-xs text-right">Actie</TableHead>
                        )}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {displayEvaluations.map((evaluation) => {
                        const initials = getInitials(
                            evaluation.clientFirstName,
                            evaluation.clientLastName
                        );
                        const colorIndex =
                            (evaluation.clientFirstName.charCodeAt(0) +
                                evaluation.clientLastName.charCodeAt(0)) %
                            avatarColors.length;
                        const daysUntil = getDaysUntilDue(evaluation.dueDate);
                        const daysOverdue = getDaysOverdue(evaluation.dueDate);

                        return (
                            <TableRow
                                key={evaluation.id}
                                className="border-slate-800 hover:bg-slate-800/50"
                            >
                                {/* Client */}
                                <TableCell className="py-3">
                                    <div className="flex items-center gap-2">
                                        <Avatar className="h-7 w-7 border border-purple-500/30">
                                            <AvatarFallback
                                                className={`bg-gradient-to-r ${avatarColors[colorIndex]} text-white text-xs font-semibold`}
                                            >
                                                {initials}
                                            </AvatarFallback>
                                        </Avatar>
                                        <div className="min-w-0">
                                            <p className="text-white text-sm font-medium truncate">
                                                {getClientFullName(evaluation)}
                                            </p>
                                            {compact && (
                                                <>
                                                    <p className="text-xs text-purple-400 truncate">
                                                        {evaluation.goalName}
                                                    </p>
                                                    <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                                                        <span className="flex items-center gap-1 truncate">
                                                            <MapPin className="h-2.5 w-2.5" />
                                                            {evaluation.clientLocation}
                                                        </span>
                                                        <span className="flex items-center gap-1 truncate">
                                                            <User className="h-2.5 w-2.5" />
                                                            {getCoordinatorFullName(evaluation)}
                                                        </span>
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </TableCell>

                                {/* Goal (not shown in compact mode) */}
                                {!compact && (
                                    <TableCell className="py-3">
                                        <div className="flex items-center gap-1.5">
                                            <Target className="h-3 w-3 text-purple-400" />
                                            <span className="text-slate-300 text-sm truncate max-w-[150px]">
                                                {evaluation.goalName}
                                            </span>
                                        </div>
                                    </TableCell>
                                )}

                                {/* Location (not shown in compact mode) */}
                                {!compact && (
                                    <TableCell className="py-3">
                                        <div className="flex items-center gap-1.5 text-slate-400">
                                            <MapPin className="h-3 w-3" />
                                            <span className="text-sm truncate">
                                                {evaluation.clientLocation}
                                            </span>
                                        </div>
                                    </TableCell>
                                )}

                                {/* Coordinator (not shown in compact mode) */}
                                {!compact && (
                                    <TableCell className="py-3">
                                        <div className="flex items-center gap-1.5 text-slate-400">
                                            <User className="h-3 w-3" />
                                            <span className="text-sm truncate">
                                                {getCoordinatorFullName(evaluation)}
                                            </span>
                                        </div>
                                    </TableCell>
                                )}

                                {/* Date */}
                                <TableCell className="py-3">
                                    <span className="text-slate-400 text-sm">
                                        {status === "up_to_date" && evaluation.completedDate
                                            ? formatShortDate(evaluation.completedDate)
                                            : formatShortDate(evaluation.dueDate)}
                                    </span>
                                </TableCell>

                                {/* Days/Score */}
                                <TableCell className="py-3 text-center">
                                    {status === "overdue" ? (
                                        <Badge className="bg-red-500/20 text-red-400 border-red-500/30 text-xs">
                                            {daysOverdue}d
                                        </Badge>
                                    ) : status === "due_soon" ? (
                                        <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30 text-xs">
                                            {daysUntil}d
                                        </Badge>
                                    ) : evaluation.score !== null ? (
                                        <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30 text-xs">
                                            {evaluation.score}
                                        </Badge>
                                    ) : (
                                        <span className="text-slate-500">-</span>
                                    )}
                                </TableCell>

                                {/* Action */}
                                {status !== "up_to_date" && (
                                    <TableCell className="py-3 text-right">
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => onStart(evaluation)}
                                            className="h-7 px-2 text-purple-400 hover:text-purple-300 hover:bg-purple-500/10"
                                        >
                                            <PlayCircle className="h-3.5 w-3.5" />
                                        </Button>
                                    </TableCell>
                                )}
                            </TableRow>
                        );
                    })}
                </TableBody>
            </Table>

            {hasMore && (
                <div className="text-center pt-1">
                    <Button
                        variant="ghost"
                        size="sm"
                        className="text-xs text-slate-400 hover:text-white h-7"
                    >
                        <Eye className="h-3 w-3 mr-1" />
                        Alle {evaluations.length} bekijken
                    </Button>
                </div>
            )}
        </div>
    );
}

export default function EvaluatiesPage() {
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState<string>("all");
    const [completedExpanded, setCompletedExpanded] = useState(true);

    // Filter evaluations based on search and status
    const filteredEvaluations = useMemo(() => {
        return mockEvaluations.filter((evaluation) => {
            const matchesSearch =
                searchQuery === "" ||
                getClientFullName(evaluation)
                    .toLowerCase()
                    .includes(searchQuery.toLowerCase()) ||
                evaluation.goalName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                getCoordinatorFullName(evaluation)
                    .toLowerCase()
                    .includes(searchQuery.toLowerCase()) ||
                evaluation.clientLocation.toLowerCase().includes(searchQuery.toLowerCase());

            const matchesStatus =
                statusFilter === "all" || evaluation.status === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [searchQuery, statusFilter]);

    // Group evaluations by status
    const evaluationsByStatus = useMemo(() => {
        return {
            overdue: filteredEvaluations
                .filter((e) => e.status === "overdue")
                .sort((a, b) => getDaysOverdue(b.dueDate) - getDaysOverdue(a.dueDate)),
            due_soon: filteredEvaluations
                .filter((e) => e.status === "due_soon")
                .sort((a, b) => getDaysUntilDue(a.dueDate) - getDaysUntilDue(b.dueDate)),
            up_to_date: filteredEvaluations
                .filter((e) => e.status === "up_to_date")
                .sort(
                    (a, b) =>
                        new Date(b.completedDate || 0).getTime() -
                        new Date(a.completedDate || 0).getTime()
                ),
        };
    }, [filteredEvaluations]);

    // Statistics
    const stats = useMemo(() => {
        const completed = mockEvaluations.filter((e) => e.status === "up_to_date").length;
        const total = mockEvaluations.length;
        return {
            total,
            upToDate: completed,
            dueSoon: mockEvaluations.filter((e) => e.status === "due_soon").length,
            overdue: mockEvaluations.filter((e) => e.status === "overdue").length,
            completionRate: total > 0 ? (completed / total) * 100 : 0,
            avgScore:
                mockEvaluations.filter((e) => e.score !== null).length > 0
                    ? Math.round(
                        (mockEvaluations
                            .filter((e) => e.score !== null)
                            .reduce((sum, e) => sum + (e.score || 0), 0) /
                            mockEvaluations.filter((e) => e.score !== null).length) *
                        10
                    ) / 10
                    : 0,
        };
    }, []);

    const handleExport = (type: "excel" | "pdf") => {
        alert(`${type === "excel" ? "Excel" : "PDF"} export gestart`);
    };

    const handleStartEvaluation = (evaluation: Evaluation) => {
        alert(
            `Evaluatie starten voor ${getClientFullName(evaluation)} - ${evaluation.goalName}`
        );
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-purple-200 bg-clip-text text-transparent">
                        Evaluaties
                    </h1>
                    <p className="text-slate-400 mt-2">
                        Centrale controle over alle cliënt evaluaties
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button
                                variant="outline"
                                className="border-slate-700 text-slate-300 hover:text-white"
                            >
                                <Download className="h-4 w-4 mr-2" />
                                Exporteren
                                <ChevronDown className="h-4 w-4 ml-2" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="bg-slate-900 border-slate-700">
                            <DropdownMenuItem
                                onClick={() => handleExport("excel")}
                                className="text-slate-300 hover:text-white hover:bg-slate-800"
                            >
                                <FileSpreadsheet className="h-4 w-4 mr-2" />
                                Export naar Excel
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                onClick={() => handleExport("pdf")}
                                className="text-slate-300 hover:text-white hover:bg-slate-800"
                            >
                                <FileText className="h-4 w-4 mr-2" />
                                Export naar PDF
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </motion.div>

            {/* Priority Alert Banner */}
            {stats.overdue > 0 && (
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-gradient-to-r from-red-500/10 to-red-600/5 border border-red-500/30 rounded-xl p-4"
                >
                    <div className="flex items-center gap-4">
                        <div className="p-2 bg-red-500/20 rounded-lg">
                            <Zap className="h-5 w-5 text-red-400" />
                        </div>
                        <div className="flex-1">
                            <p className="text-red-400 font-semibold">
                                {stats.overdue} evaluatie{stats.overdue !== 1 ? "s" : ""} achterstallig
                            </p>
                            <p className="text-slate-400 text-sm">
                                Deze evaluaties zijn over de deadline en vereisen onmiddellijke actie
                            </p>
                        </div>
                        <Button
                            variant="outline"
                            size="sm"
                            className="border-red-500/30 text-red-400 hover:bg-red-500/10 hover:text-red-300"
                        >
                            Bekijk alle
                            <ChevronRight className="h-4 w-4 ml-1" />
                        </Button>
                    </div>
                </motion.div>
            )}

            {/* Stats Overview with Progress Ring */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="grid grid-cols-1 lg:grid-cols-5 gap-6"
            >
                {/* Progress Ring Card */}
                <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800 lg:row-span-2">
                    <CardContent className="p-6 flex flex-col items-center justify-center h-full">
                        <ProgressRing progress={stats.completionRate} size={140} strokeWidth={10} />
                        <div className="mt-4 text-center">
                            <p className="text-sm text-slate-400">Evaluatie Voortgang</p>
                            <p className="text-xs text-slate-500 mt-1">
                                {stats.upToDate} van {stats.total} voltooid
                            </p>
                        </div>
                    </CardContent>
                </Card>

                {/* Stats Cards */}
                <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800">
                    <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs text-slate-400">Totaal</p>
                                <p className="text-2xl font-bold text-white mt-1">{stats.total}</p>
                            </div>
                            <div className="p-2.5 rounded-xl bg-gradient-to-r from-purple-500/20 to-pink-500/20">
                                <ClipboardCheck className="h-5 w-5 text-purple-400" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800">
                    <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs text-slate-400">Voltooid</p>
                                <p className="text-2xl font-bold text-emerald-400 mt-1">{stats.upToDate}</p>
                            </div>
                            <div className="p-2.5 rounded-xl bg-gradient-to-r from-emerald-500/20 to-green-500/20">
                                <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800">
                    <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs text-slate-400">Binnenkort</p>
                                <p className="text-2xl font-bold text-amber-400 mt-1">{stats.dueSoon}</p>
                            </div>
                            <div className="p-2.5 rounded-xl bg-gradient-to-r from-amber-500/20 to-orange-500/20">
                                <Clock className="h-5 w-5 text-amber-400" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800">
                    <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs text-slate-400">Achterstallig</p>
                                <p className="text-2xl font-bold text-red-400 mt-1">{stats.overdue}</p>
                            </div>
                            <div className="p-2.5 rounded-xl bg-gradient-to-r from-red-500/20 to-pink-500/20">
                                <AlertCircle className="h-5 w-5 text-red-400" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800">
                    <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs text-slate-400">Gem. Score</p>
                                <p className="text-2xl font-bold text-blue-400 mt-1">{stats.avgScore}</p>
                            </div>
                            <div className="p-2.5 rounded-xl bg-gradient-to-r from-blue-500/20 to-cyan-500/20">
                                <TrendingUp className="h-5 w-5 text-blue-400" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </motion.div>

            {/* Filters */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="flex flex-col lg:flex-row gap-4"
            >
                <div className="flex-1 flex flex-col md:flex-row gap-4">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                        <Input
                            placeholder="Zoek op cliënt, doel, locatie of coördinator..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-10 bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500"
                        />
                    </div>

                    <div className="flex gap-3">
                        <Select value={statusFilter} onValueChange={setStatusFilter}>
                            <SelectTrigger className="w-full md:w-[180px] bg-slate-800/50 border-slate-700 text-white">
                                <Filter className="h-4 w-4 mr-2" />
                                <SelectValue placeholder="Status" />
                            </SelectTrigger>
                            <SelectContent className="bg-slate-900 border-slate-700">
                                <SelectItem value="all" className="text-white hover:bg-slate-800">
                                    Alle statussen
                                </SelectItem>
                                <SelectItem value="overdue" className="text-white hover:bg-slate-800">
                                    Achterstallig
                                </SelectItem>
                                <SelectItem value="due_soon" className="text-white hover:bg-slate-800">
                                    Binnenkort
                                </SelectItem>
                                <SelectItem value="up_to_date" className="text-white hover:bg-slate-800">
                                    Voltooid
                                </SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
            </motion.div>

            {/* Horizontal Tables Layout */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="space-y-6"
            >
                {/* Overdue & Due Soon - Side by Side */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Overdue Section */}
                    <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800 border-l-4 border-l-red-500">
                        <CardHeader className="px-4 py-3">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <AlertCircle className="h-4 w-4 text-red-400" />
                                    <CardTitle className="text-sm font-medium text-red-400">Achterstallig</CardTitle>
                                    <span className="text-xs text-slate-500">• Actie vereist</span>
                                </div>
                                <Badge className="bg-red-500/20 text-red-400 border-red-500/30 text-xs">
                                    {evaluationsByStatus.overdue.length}
                                </Badge>
                            </div>
                        </CardHeader>
                        <CardContent className="px-4 pb-4 pt-0">
                            <EvaluationTable
                                evaluations={evaluationsByStatus.overdue}
                                status="overdue"
                                onStart={handleStartEvaluation}
                                maxRows={4}
                                compact={true}
                            />
                        </CardContent>
                    </Card>

                    {/* Due Soon Section */}
                    <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800 border-l-4 border-l-amber-500">
                        <CardHeader className="px-4 py-3">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <AlertTriangle className="h-4 w-4 text-amber-400" />
                                    <CardTitle className="text-sm font-medium text-amber-400">Binnenkort</CardTitle>
                                    <span className="text-xs text-slate-500">• Binnen 7 dagen</span>
                                </div>
                                <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30 text-xs">
                                    {evaluationsByStatus.due_soon.length}
                                </Badge>
                            </div>
                        </CardHeader>
                        <CardContent className="px-4 pb-4 pt-0">
                            <EvaluationTable
                                evaluations={evaluationsByStatus.due_soon}
                                status="due_soon"
                                onStart={handleStartEvaluation}
                                maxRows={4}
                                compact={true}
                            />
                        </CardContent>
                    </Card>
                </div>

                {/* Completed Section - Full Width */}
                <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800 border-l-4 border-l-emerald-500">
                    <Collapsible open={completedExpanded} onOpenChange={setCompletedExpanded}>
                        <CollapsibleTrigger className="w-full">
                            <CardHeader className="p-4 hover:bg-slate-800/30 transition-colors">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 rounded-lg bg-emerald-500/10">
                                            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                                        </div>
                                        <div className="text-left">
                                            <CardTitle className="text-base text-emerald-400">
                                                Recent Afgerond
                                            </CardTitle>
                                            <p className="text-xs text-slate-500">Voltooide evaluaties</p>
                                        </div>
                                        <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30 ml-2">
                                            {evaluationsByStatus.up_to_date.length}
                                        </Badge>
                                    </div>
                                    <ChevronRight
                                        className={`h-5 w-5 text-slate-400 transition-transform ${completedExpanded ? "rotate-90" : ""
                                            }`}
                                    />
                                </div>
                            </CardHeader>
                        </CollapsibleTrigger>
                        <CollapsibleContent>
                            <CardContent className="p-4 pt-0">
                                <EvaluationTable
                                    evaluations={evaluationsByStatus.up_to_date}
                                    status="up_to_date"
                                    onStart={handleStartEvaluation}
                                    maxRows={6}
                                    compact={false}
                                />
                            </CardContent>
                        </CollapsibleContent>
                    </Collapsible>
                </Card>
            </motion.div>
        </div>
    );
}
