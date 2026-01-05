"use client";

import { useState, useEffect, useMemo } from "react";
import { useSnackbar } from "notistack";
import { motion } from "framer-motion";
import {
    Download,
    FileSpreadsheet,
    FileText,
    ChevronDown,
    ChevronRight,
    MapPin,
    User,
    Clock,
    Target,
    CheckCircle2,
    AlertCircle,
    AlertTriangle,
    ClipboardCheck,
    PlayCircle,
    Eye,
    Zap,
    Plus,
    LayoutDashboard,
    ChevronLeft,
} from "lucide-react";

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
import { Skeleton } from "@/components/ui/skeleton";

import { EvaluationModal } from "./_components/evaluation-modal";
import { EvaluationHistoryDialog } from "./_components/EvaluationHistoryDialog";
import {
    getCriticalEvaluations,
    getRecentEvaluations,
    getDrafts,
    getUpcomingEvaluations,
} from "@/lib/services/evaluations";
import {
    Evaluation,
    EvaluationStatus,
    DraftEvaluationListItemDTO,
    UpcomingEvaluationDTO,
    CompletedEvaluationDTO,
    getClientFullName,
    getCoordinatorFullName,
    getInitials,
    formatShortDate,
    getDaysUntilDue,
    getDaysOverdue,
    getAchievementPercentage,
    formatDate
} from "./types";
import { format } from "date-fns";
import { nl } from "date-fns/locale";
import withAuth from "@/common/hocs/with-auth";

// ===========================================
// Components from page-design.tsx
// ===========================================

const avatarColors = [
    "from-purple-600 to-pink-600",
    "from-blue-600 to-cyan-600",
    "from-emerald-600 to-green-600",
    "from-amber-600 to-orange-600",
];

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
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    stroke="currentColor"
                    strokeWidth={strokeWidth}
                    fill="none"
                    className="text-muted/30 dark:text-muted/20"
                />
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
                <span className="text-2xl font-bold text-foreground">{Math.round(progress)}%</span>
                <span className="text-xs text-muted-foreground">Voltooid</span>
            </div>
        </div>
    );
}

function TablePagination({
    currentPage,
    totalPages,
    onPageChange,
    isDisabled = false,
}: {
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
    isDisabled?: boolean;
}) {
    if (totalPages <= 1) return null;

    return (
        <div className="flex items-center justify-between px-2 py-3 border-t border-border">
            <div className="text-xs text-muted-foreground">
                Pagina <span className="text-foreground">{currentPage}</span> van <span className="text-foreground">{totalPages}</span>
            </div>
            <div className="flex items-center gap-1">
                <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-muted-foreground hover:text-foreground hover:bg-accent rounded-md"
                    onClick={() => onPageChange(Math.max(1, currentPage - 1))}
                    disabled={currentPage === 1 || isDisabled}
                >
                    <ChevronLeft className="h-4 w-4" />
                </Button>
                <div className="flex items-center gap-1">
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                        let pageNum: number;
                        if (totalPages <= 5) {
                            pageNum = i + 1;
                        } else if (currentPage <= 3) {
                            pageNum = i + 1;
                        } else if (currentPage >= totalPages - 2) {
                            pageNum = totalPages - 4 + i;
                        } else {
                            pageNum = currentPage - 2 + i;
                        }

                        return (
                            <Button
                                key={pageNum}
                                variant={currentPage === pageNum ? "secondary" : "ghost"}
                                size="sm"
                                className={`h-7 w-7 p-0 text-xs rounded-md ${currentPage === pageNum
                                    ? "bg-primary text-primary-foreground hover:bg-primary/90"
                                    : "text-muted-foreground hover:text-foreground hover:bg-accent"
                                    }`}
                                onClick={() => onPageChange(pageNum)}
                                disabled={isDisabled}
                            >
                                {pageNum}
                            </Button>
                        );
                    })}
                </div>
                <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md"
                    onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
                    disabled={currentPage === totalPages || isDisabled}
                >
                    <ChevronRight className="h-4 w-4" />
                </Button>
            </div>
        </div>
    );
}

interface UpcomingEvaluationTableProps {
    evaluations: UpcomingEvaluationDTO[];
    type: "overdue" | "due_soon";
    onStart: (evaluation: UpcomingEvaluationDTO) => void;
    maxRows?: number;
    compact?: boolean;
    currentPage?: number;
    totalPages?: number;
    onPageChange?: (page: number) => void;
    isLoading?: boolean;
}

function UpcomingEvaluationTable({
    evaluations,
    type,
    onStart,
    maxRows = 5,
    compact = false,
    currentPage,
    totalPages,
    onPageChange,
    isLoading = false,
}: UpcomingEvaluationTableProps) {
    // If we have server pagination, we don't slice
    const displayEvaluations = (currentPage && totalPages) ? evaluations : (maxRows ? evaluations.slice(0, maxRows) : evaluations);
    const hasMoreLocal = evaluations.length > displayEvaluations.length;
    const isServerPaginated = currentPage !== undefined && totalPages !== undefined && onPageChange !== undefined;

    if (evaluations.length === 0) {
        return (
            <div className="text-center py-6 text-muted-foreground">
                <CheckCircle2 className="h-8 w-8 mx-auto mb-2 text-muted-foreground/50" />
                <p className="text-sm">Geen evaluaties</p>
            </div>
        );
    }

    return (
        <div className="space-y-2">
            <Table>
                <TableHeader>
                    <TableRow className="border-border hover:bg-transparent">
                        <TableHead className="text-muted-foreground text-xs">Cliënt</TableHead>
                        {!compact && <TableHead className="text-muted-foreground text-xs">Interval</TableHead>}
                        {!compact && <TableHead className="text-muted-foreground text-xs">Locatie</TableHead>}
                        {!compact && <TableHead className="text-muted-foreground text-xs">Coördinator</TableHead>}
                        <TableHead className="text-muted-foreground text-xs">Deadline</TableHead>
                        <TableHead className="text-muted-foreground text-xs text-center">Status</TableHead>
                        <TableHead className="text-muted-foreground text-xs text-right">Actie</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {displayEvaluations.map((evaluation) => {
                        const initials = getInitials(evaluation.firstName, evaluation.lastName);
                        const colorIndex = (evaluation.firstName.charCodeAt(0) + evaluation.lastName.charCodeAt(0)) % avatarColors.length;
                        const daysUntil = getDaysUntilDue(evaluation.nextEvaluationDate);
                        const daysOverdue = getDaysOverdue(evaluation.nextEvaluationDate);

                        return (
                            <TableRow key={evaluation.id} className="border-border hover:bg-muted/50">
                                <TableCell className="py-3">
                                    <div className="flex items-center gap-2">
                                        <Avatar className="h-7 w-7 border border-purple-500/30">
                                            <AvatarFallback className={`bg-gradient-to-r ${avatarColors[colorIndex]} text-white text-xs font-semibold`}>
                                                {initials}
                                            </AvatarFallback>
                                        </Avatar>
                                        <div className="min-w-0">
                                            <p className="text-foreground text-sm font-medium truncate">
                                                {getClientFullName({ clientFirstName: evaluation.firstName, clientLastName: evaluation.lastName } as any)}
                                            </p>
                                            {compact && (
                                                <>
                                                    <p className="text-xs text-primary/70 truncate">{evaluation.evaluationIntervalWeeks} weken</p>
                                                    <div className="flex items-center gap-2 text-muted-foreground mt-0.5">
                                                        <span className="flex items-center gap-1 truncate"><MapPin className="h-2.5 w-2.5" />{evaluation.locationName}</span>
                                                        <span className="flex items-center gap-1 truncate"><User className="h-2.5 w-2.5" />{getCoordinatorFullName({ coordinatorFirstName: evaluation.coordinatorFirstName, coordinatorLastName: evaluation.coordinatorLastName } as any)}</span>
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </TableCell>
                                {!compact && (
                                    <>
                                        <TableCell className="py-3"><div className="flex items-center gap-1.5"><Clock className="h-3 w-3 text-primary" /><span className="text-muted-foreground text-sm">{evaluation.evaluationIntervalWeeks} weken</span></div></TableCell>
                                        <TableCell className="py-3"><div className="flex items-center gap-1.5 text-muted-foreground"><MapPin className="h-3 w-3" /><span className="text-sm truncate">{evaluation.locationName}</span></div></TableCell>
                                        <TableCell className="py-3"><div className="flex items-center gap-1.5 text-muted-foreground"><User className="h-3 w-3" /><span className="text-sm truncate">{getCoordinatorFullName({ coordinatorFirstName: evaluation.coordinatorFirstName, coordinatorLastName: evaluation.coordinatorLastName } as any)}</span></div></TableCell>
                                    </>
                                )}
                                <TableCell className="py-3"><span className="text-muted-foreground text-sm">{formatShortDate(evaluation.nextEvaluationDate)}</span></TableCell>
                                <TableCell className="py-3 text-center">
                                    {type === "overdue" ? (
                                        <Badge className="bg-red-500/20 text-red-400 border-red-500/30 text-xs">{daysOverdue}d</Badge>
                                    ) : (
                                        <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30 text-xs">{daysUntil}d</Badge>
                                    )}
                                </TableCell>
                                <TableCell className="py-3 text-right">
                                    <Button variant="ghost" size="sm" onClick={() => onStart(evaluation)} className="h-7 px-2 text-primary hover:text-primary hover:bg-primary/10">
                                        <PlayCircle className="h-3.5 w-3.5" />
                                    </Button>
                                </TableCell>
                            </TableRow>
                        );
                    })}
                </TableBody>
            </Table>

            {isServerPaginated ? (
                <TablePagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={onPageChange}
                    isDisabled={isLoading}
                />
            ) : hasMoreLocal && (
                <div className="text-center pt-1">
                    <Button variant="ghost" size="sm" className="text-xs text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white h-7">
                        <Eye className="h-3 w-3 mr-1" />Alle {evaluations.length} bekijken
                    </Button>
                </div>
            )}
        </div>
    );
}

interface CompletedEvaluationTableProps {
    evaluations: CompletedEvaluationDTO[];
    onView: (evaluation: CompletedEvaluationDTO) => void;
    maxRows?: number;
    compact?: boolean;
    currentPage?: number;
    totalPages?: number;
    onPageChange?: (page: number) => void;
    isLoading?: boolean;
}

function CompletedEvaluationTable({
    evaluations,
    onView,
    maxRows = 6,
    compact = false,
    currentPage,
    totalPages,
    onPageChange,
    isLoading = false,
}: CompletedEvaluationTableProps) {
    // If we have server pagination, we don't slice
    const displayEvaluations = (currentPage && totalPages) ? evaluations : (maxRows ? evaluations.slice(0, maxRows) : evaluations);
    const hasMoreLocal = evaluations.length > displayEvaluations.length;
    const isServerPaginated = currentPage !== undefined && totalPages !== undefined && onPageChange !== undefined;

    if (evaluations.length === 0) {
        return (
            <div className="text-center py-6 text-muted-foreground">
                <CheckCircle2 className="h-8 w-8 mx-auto mb-2 text-muted-foreground/50" />
                <p className="text-sm">Geen voltooide evaluaties</p>
            </div>
        );
    }

    return (
        <div className="space-y-2">
            <Table>
                <TableHeader>
                    <TableRow className="border-border hover:bg-transparent">
                        <TableHead className="text-muted-foreground text-xs">Cliënt</TableHead>
                        {!compact && <TableHead className="text-muted-foreground text-xs">Coördinator</TableHead>}
                        <TableHead className="text-muted-foreground text-xs">Afgerond</TableHead>
                        <TableHead className="text-muted-foreground text-xs">Doelen</TableHead>
                        <TableHead className="text-muted-foreground text-xs text-center">Voortgang</TableHead>
                        <TableHead className="text-muted-foreground text-xs text-right">Actie</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {displayEvaluations.map((evaluation) => {
                        const initials = getInitials(evaluation.clientFirstName, evaluation.clientLastName);
                        const colorIndex = (evaluation.clientFirstName.charCodeAt(0) + evaluation.clientLastName.charCodeAt(0)) % avatarColors.length;
                        const achievementPercentage = getAchievementPercentage(evaluation.goalsAchieved, evaluation.totalGoals);

                        return (
                            <TableRow key={evaluation.evaluationId} className="border-border hover:bg-muted/50">
                                <TableCell className="py-3">
                                    <div className="flex items-center gap-2">
                                        <Avatar className="h-7 w-7 border border-purple-500/30">
                                            <AvatarFallback className={`bg-gradient-to-r ${avatarColors[colorIndex]} text-white text-xs font-semibold`}>{initials}</AvatarFallback>
                                        </Avatar>
                                        <div className="min-w-0">
                                            <p className="text-foreground text-sm font-medium truncate">
                                                {getClientFullName({ clientFirstName: evaluation.clientFirstName, clientLastName: evaluation.clientLastName } as any)}
                                            </p>
                                            {compact && (
                                                <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
                                                    <User className="h-2.5 w-2.5" />
                                                    <span className="truncate">{getCoordinatorFullName({ coordinatorFirstName: evaluation.coordinatorFirstName, coordinatorLastName: evaluation.coordinatorLastName } as any)}</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </TableCell>
                                {!compact && (
                                    <TableCell className="py-3">
                                        <div className="flex items-center gap-1.5 text-muted-foreground"><User className="h-3 w-3" /><span className="text-sm truncate">{getCoordinatorFullName({ coordinatorFirstName: evaluation.coordinatorFirstName, coordinatorLastName: evaluation.coordinatorLastName } as any)}</span></div>
                                    </TableCell>
                                )}
                                <TableCell className="py-3"><span className="text-muted-foreground text-sm">{formatShortDate(evaluation.evaluationDate)}</span></TableCell>
                                <TableCell className="py-3"><div className="flex items-center gap-1.5"><Target className="h-3 w-3 text-emerald-500" /><span className="text-muted-foreground text-sm">{evaluation.goalsAchieved}/{evaluation.totalGoals}</span></div></TableCell>
                                <TableCell className="py-3 text-center">
                                    <Badge className={`text-xs ${achievementPercentage >= 75 ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" : achievementPercentage >= 50 ? "bg-amber-500/20 text-amber-400 border-amber-500/30" : "bg-red-500/20 text-red-400 border-red-500/30"}`}>{achievementPercentage}%</Badge>
                                </TableCell>
                                <TableCell className="py-3 text-right">
                                    <Button variant="ghost" size="sm" onClick={() => onView(evaluation)} className="h-7 px-2 text-primary hover:text-primary hover:bg-primary/10">
                                        <Eye className="h-3.5 w-3.5" />
                                    </Button>
                                </TableCell>
                            </TableRow>
                        );
                    })}
                </TableBody>
            </Table>
            {isServerPaginated ? (
                <TablePagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={onPageChange}
                    isDisabled={isLoading}
                />
            ) : hasMoreLocal && (
                <div className="text-center pt-1">
                    <Button variant="ghost" size="sm" className="text-xs text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white h-7">
                        <Eye className="h-3 w-3 mr-1" />Alle {evaluations.length} bekijken
                    </Button>
                </div>
            )}
        </div>
    );
}

// ===========================================
// Page Component
// ===========================================

function EvaluatiesPage() {
    const [createDialogOpen, setCreateDialogOpen] = useState(false);
    const [historyDialogOpen, setHistoryDialogOpen] = useState(false);
    const [selectedClientForEval, setSelectedClientForEval] = useState<
        { id: string; firstName: string; lastName: string } | undefined
    >(undefined);
    const [selectedClientForHistory, setSelectedClientForHistory] = useState<
        { id: string; name: string } | undefined
    >(undefined);
    const [editEvaluationId, setEditEvaluationId] = useState<string | undefined>(undefined);
    const [draftId, setDraftId] = useState<string | undefined>(undefined);

    const [completedExpanded, setCompletedExpanded] = useState(true);
    const [draftsExpanded, setDraftsExpanded] = useState(true);

    const [isLoading, setIsLoading] = useState(true);

    // Data State
    const [criticalEvaluations, setCriticalEvaluations] = useState<UpcomingEvaluationDTO[]>([]);
    const [upcomingEvaluations, setUpcomingEvaluations] = useState<UpcomingEvaluationDTO[]>([]);
    const [recentEvaluations, setRecentEvaluations] = useState<CompletedEvaluationDTO[]>([]);
    const [drafts, setDrafts] = useState<DraftEvaluationListItemDTO[]>([]);

    // Pagination State
    const [criticalPage, setCriticalPage] = useState(1);
    const [criticalTotalPages, setCriticalTotalPages] = useState(1);
    const [upcomingPage, setUpcomingPage] = useState(1);
    const [upcomingTotalPages, setUpcomingTotalPages] = useState(1);
    const [recentPage, setRecentPage] = useState(1);
    const [recentTotalPages, setRecentTotalPages] = useState(1);
    const [draftsPage, setDraftsPage] = useState(1);
    const [draftsTotalPages, setDraftsTotalPages] = useState(1);

    const fetchCritical = async (page: number) => {
        try {
            const res = await getCriticalEvaluations({ page, page_size: 5 });
            setCriticalEvaluations(res.data || []);
            setCriticalTotalPages(res.totalPages || 1);
            setCriticalPage(page);
        } catch (error) {
            console.error("Error fetching critical evaluations:", error);
        }
    };

    const fetchRecent = async (page: number) => {
        try {
            const res = await getRecentEvaluations({ page, page_size: 10 });
            setRecentEvaluations((res.data || []).map((dto: any) => ({
                ...dto,
                clientId: dto.clientId || dto.client_id || dto.client?.id || dto.client?.uuid || dto.subjectId || dto.subject_id || dto.subject?.id || "unknown",
            })));
            setRecentTotalPages(res.totalPages || 1);
            setRecentPage(page);
        } catch (error) {
            console.error("Error fetching recent evaluations:", error);
        }
    };

    const fetchDrafts = async (page: number) => {
        try {
            const res = await getDrafts({ page, page_size: 5 });
            setDrafts(res.data || []);
            setDraftsTotalPages(res.totalPages || 1);
            setDraftsPage(page);
        } catch (error) {
            console.error("Error fetching drafts:", error);
        }
    };

    const fetchUpcoming = async (page: number) => {
        try {
            const res = await getUpcomingEvaluations({ page, page_size: 5 });
            setUpcomingEvaluations(res.data || []);
            setUpcomingTotalPages(res.totalPages || 1);
            setUpcomingPage(page);
        } catch (error) {
            console.error("Error fetching upcoming evaluations:", error);
        }
    };

    const fetchData = async () => {
        setIsLoading(true);
        await Promise.allSettled([
            fetchCritical(1),
            fetchRecent(1),
            fetchDrafts(1),
            fetchUpcoming(1)
        ]);
        setIsLoading(false);
    };

    useEffect(() => {
        fetchData();
    }, []);

    // Derived State
    const { overdueEvaluations, dueSoonEvaluations, stats } = useMemo(() => {
        const overdue = criticalEvaluations;
        const dueSoon = upcomingEvaluations;

        const total = criticalEvaluations.length + upcomingEvaluations.length + recentEvaluations.length;
        const completed = recentEvaluations.length;

        return {
            overdueEvaluations: overdue,
            dueSoonEvaluations: dueSoon,
            stats: {
                total,
                upToDate: completed,
                dueSoon: dueSoon.length,
                overdue: overdue.length,
                completionRate: total > 0 ? (completed / total) * 100 : 0
            }
        };
    }, [criticalEvaluations, upcomingEvaluations, recentEvaluations]);

    const handleStartEvaluation = (evaluation: UpcomingEvaluationDTO) => {
        if (evaluation.hasDraft && evaluation.draftId) {
            setDraftId(evaluation.draftId);
            setSelectedClientForEval({
                id: evaluation.id,
                firstName: evaluation.firstName,
                lastName: evaluation.lastName,
            });
            setCreateDialogOpen(true);
        } else {
            setSelectedClientForEval({
                id: evaluation.id,
                firstName: evaluation.firstName,
                lastName: evaluation.lastName,
            });
            setCreateDialogOpen(true);
        }
    };

    const handleContinueDraft = (draft: DraftEvaluationListItemDTO) => {
        setDraftId(draft.evaluationId);
        setSelectedClientForEval({
            id: draft.clientId,
            firstName: draft.clientFirstName,
            lastName: draft.clientLastName,
        });
        setCreateDialogOpen(true);
    };

    const handleViewEvaluation = (evaluation: CompletedEvaluationDTO) => {
        setSelectedClientForHistory({
            id: evaluation.clientId,
            name: `${evaluation.clientFirstName} ${evaluation.clientLastName}`,
        });
        setHistoryDialogOpen(true);
    };

    const handleExport = (type: "excel" | "pdf") => {
        alert(`${type === "excel" ? "Excel" : "PDF"} export gestart`);
    };

    const handleEditEvaluation = (evaluationId: string) => {
        setEditEvaluationId(evaluationId);
        setCreateDialogOpen(true);
    };

    return (
        <div className="p-6 space-y-6 min-h-screen">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
                <div>
                    <h1 className="text-3xl font-bold text-foreground">
                        Evaluaties
                    </h1>
                    <p className="text-muted-foreground mt-2">
                        Centrale controle over alle cliënt evaluaties
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <Button
                        onClick={() => {
                            setSelectedClientForEval(undefined);
                            setEditEvaluationId(undefined);
                            setDraftId(undefined);
                            setCreateDialogOpen(true);
                        }}
                        className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-lg shadow-purple-900/20 border border-white/10"
                    >
                        <Plus className="h-4 w-4 mr-2" />
                        Nieuwe Evaluatie
                    </Button>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" className="border-border text-foreground hover:bg-accent hover:text-accent-foreground">
                                <Download className="h-4 w-4 mr-2" />
                                Exporteren
                                <ChevronDown className="h-4 w-4 ml-2" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="bg-card border-border">
                            <DropdownMenuItem onClick={() => handleExport("excel")} className="text-foreground hover:bg-accent hover:text-accent-foreground">
                                <FileSpreadsheet className="h-4 w-4 mr-2" />Export naar Excel
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleExport("pdf")} className="text-foreground hover:bg-accent hover:text-accent-foreground">
                                <FileText className="h-4 w-4 mr-2" />Export naar PDF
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
                    className="bg-gradient-to-r from-red-100 to-red-50 dark:from-red-500/10 dark:to-red-600/5 border border-red-200 dark:border-red-500/30 rounded-xl p-4"
                >
                    <div className="flex items-center gap-4">
                        <div className="p-2 bg-red-200 dark:bg-red-500/20 rounded-lg">
                            <Zap className="h-5 w-5 text-red-500 dark:text-red-400" />
                        </div>
                        <div className="flex-1">
                            <p className="text-red-600 dark:text-red-400 font-semibold">
                                {stats.overdue} evaluaties achterstallig
                            </p>
                            <p className="text-slate-600 dark:text-slate-400 text-sm">
                                Deze evaluaties zijn over de deadline en vereisen onmiddellijke actie
                            </p>
                        </div>
                    </div>
                </motion.div>
            )}

            {/* Stats Overview */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="grid grid-cols-1 lg:grid-cols-5 gap-6"
            >
                {/* Progress Ring Card */}
                <Card className="bg-card border-border lg:row-span-2">
                    <CardContent className="p-6 flex flex-col items-center justify-center h-full">
                        {isLoading ? <Skeleton className="h-[140px] w-[140px] rounded-full" /> : <ProgressRing progress={stats.completionRate} size={140} strokeWidth={10} />}
                        <div className="mt-4 text-center">
                            <p className="text-sm text-foreground">Evaluatie Voortgang</p>
                            <p className="text-xs text-muted-foreground mt-1">
                                {stats.upToDate} van {stats.total} voltooid
                            </p>
                        </div>
                    </CardContent>
                </Card>

                {/* Stat Cards */}
                <Card className="bg-card border-border">
                    <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                            <div><p className="text-sm text-muted-foreground">Totaal</p><p className="text-4xl font-bold text-foreground mt-1">{stats.total}</p></div>
                            <div className="p-2.5 rounded-xl bg-gradient-to-r from-purple-100 to-pink-100 dark:from-purple-500/20 dark:to-pink-500/20"><ClipboardCheck className="h-5 w-5 text-purple-500 dark:text-purple-400" /></div>
                        </div>
                    </CardContent>
                </Card>
                <Card className="bg-card border-border">
                    <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                            <div><p className="text-sm text-muted-foreground">Voltooid</p><p className="text-4xl font-bold text-emerald-500 dark:text-emerald-400 mt-1">{stats.upToDate}</p></div>
                            <div className="p-2.5 rounded-xl bg-gradient-to-r from-emerald-100 to-green-100 dark:from-emerald-500/20 dark:to-green-500/20"><CheckCircle2 className="h-5 w-5 text-emerald-500 dark:text-emerald-400" /></div>
                        </div>
                    </CardContent>
                </Card>
                <Card className="bg-card border-border">
                    <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                            <div><p className="text-sm text-muted-foreground">Binnenkort</p><p className="text-4xl font-bold text-amber-500 dark:text-amber-400 mt-1">{stats.dueSoon}</p></div>
                            <div className="p-2.5 rounded-xl bg-gradient-to-r from-amber-100 to-orange-100 dark:from-amber-500/20 dark:to-orange-500/20"><Clock className="h-5 w-5 text-amber-500 dark:text-amber-400" /></div>
                        </div>
                    </CardContent>
                </Card>
                <Card className="bg-card border-border">
                    <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                            <div><p className="text-sm text-muted-foreground">Kritiek</p><p className="text-4xl font-bold text-red-500 dark:text-red-400 mt-1">{stats.overdue}</p></div>
                            <div className="p-2.5 rounded-xl bg-gradient-to-r from-red-100 to-pink-100 dark:from-red-500/20 dark:to-pink-500/20"><AlertCircle className="h-5 w-5 text-red-500 dark:text-red-400" /></div>
                        </div>
                    </CardContent>
                </Card>
            </motion.div>

            {/* Horizontal Tables Layout */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="space-y-6"
            >
                {/* Critical & Drafts - Side by Side (Swapped per user request) */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Overdue Section (Red) */}
                    <Card className="bg-card border-border border-l-4 border-l-red-500">
                        <CardHeader className="px-4 py-3">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <AlertCircle className="h-4 w-4 text-red-500 dark:text-red-400" />
                                    <CardTitle className="text-sm font-medium text-red-600 dark:text-red-400">Kritiek</CardTitle>
                                    <span className="text-xs text-muted-foreground">• Actie vereist</span>
                                </div>
                                <Badge className="bg-red-500/20 text-red-400 border-red-500/30 text-xs">
                                    {overdueEvaluations.length}
                                </Badge>
                            </div>
                        </CardHeader>
                        <CardContent className="px-4 pb-4 pt-0">
                            {isLoading ? <div className="space-y-2"><Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" /></div> :
                                <UpcomingEvaluationTable
                                    evaluations={overdueEvaluations}
                                    type="overdue"
                                    onStart={handleStartEvaluation}
                                    compact={true}
                                    currentPage={criticalPage}
                                    totalPages={criticalTotalPages}
                                    onPageChange={(page) => fetchCritical(page)}
                                    isLoading={isLoading}
                                />
                            }
                        </CardContent>
                    </Card>

                    {/* Drafts Section (Yellow/Amber - replaces Due Soon per request) */}
                    <Card className="bg-card border-border border-l-4 border-l-amber-500">
                        <CardHeader className="px-4 py-3">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <FileText className="h-4 w-4 text-amber-500 dark:text-amber-400" />
                                    <CardTitle className="text-sm font-medium text-amber-600 dark:text-amber-400">Concept Evaluaties</CardTitle>
                                    <span className="text-xs text-muted-foreground">• Niet afgerond</span>
                                </div>
                                <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30 text-xs">
                                    {drafts.length}
                                </Badge>
                            </div>
                        </CardHeader>
                        <CardContent className="px-4 pb-4 pt-0">
                            {isLoading ? <div className="space-y-2"><Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" /></div> :
                                (drafts.length === 0 ? (
                                    <div className="text-center py-6 text-muted-foreground">
                                        <FileText className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                                        <p className="text-sm">Geen concepten</p>
                                    </div>
                                ) : (
                                    <div className="space-y-2">
                                        <Table>
                                            <TableHeader>
                                                <TableRow className="border-border hover:bg-transparent">
                                                    <TableHead className="text-muted-foreground text-xs">Cliënt</TableHead>
                                                    <TableHead className="text-muted-foreground text-xs text-right">Actie</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {drafts.map((draft) => {
                                                    const initials = getInitials(draft.clientFirstName, draft.clientLastName);
                                                    const colorIndex = (draft.clientFirstName.charCodeAt(0) + draft.clientLastName.charCodeAt(0)) % avatarColors.length;

                                                    return (
                                                        <TableRow key={draft.evaluationId} className="border-border hover:bg-muted/50">
                                                            <TableCell className="py-3">
                                                                <div className="flex items-center gap-2">
                                                                    <Avatar className="h-7 w-7 border border-purple-500/30">
                                                                        <AvatarFallback className={`bg-gradient-to-r ${avatarColors[colorIndex]} text-white text-xs font-semibold`}>{initials}</AvatarFallback>
                                                                    </Avatar>
                                                                    <div className="flex flex-col">
                                                                        <span className="text-foreground text-sm font-medium truncate">{getClientFullName({ clientFirstName: draft.clientFirstName, clientLastName: draft.clientLastName } as any)}</span>
                                                                        <span className="text-xs text-muted-foreground">{format(new Date(draft.updatedAt), "d MMM", { locale: nl })} • {draft.goalsCount} doelen</span>
                                                                    </div>
                                                                </div>
                                                            </TableCell>
                                                            <TableCell className="py-3 text-right">
                                                                <Button variant="ghost" size="sm" onClick={() => handleContinueDraft(draft)} className="h-7 px-2 text-amber-400 hover:text-amber-300 hover:bg-amber-500/10">
                                                                    <PlayCircle className="h-3.5 w-3.5" />
                                                                </Button>
                                                            </TableCell>
                                                        </TableRow>
                                                    )
                                                })}
                                            </TableBody>
                                        </Table>
                                        <TablePagination
                                            currentPage={draftsPage}
                                            totalPages={draftsTotalPages}
                                            onPageChange={(page) => fetchDrafts(page)}
                                            isDisabled={isLoading}
                                        />
                                    </div>
                                ))
                            }
                        </CardContent>
                    </Card>
                </div>

                {/* Due Soon Section - Collapsible (Blue - was Yellow) */}
                {dueSoonEvaluations.length > 0 && (
                    <Card className="bg-card border-border border-l-4 border-l-blue-500">
                        <Collapsible open={draftsExpanded} onOpenChange={setDraftsExpanded}>
                            <CollapsibleTrigger className="w-full">
                                <CardHeader className="p-4 hover:bg-accent transition-colors">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-500/10">
                                                <Clock className="h-4 w-4 text-blue-500 dark:text-blue-400" />
                                            </div>
                                            <div className="text-left">
                                                <CardTitle className="text-base text-blue-600 dark:text-blue-400">Binnenkort</CardTitle>
                                                <p className="text-xs text-muted-foreground">Komende 7 dagen</p>
                                            </div>
                                            <Badge className="bg-blue-100 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-500/30 ml-2">{dueSoonEvaluations.length}</Badge>
                                        </div>
                                        <ChevronRight className={`h-5 w-5 text-muted-foreground transition-transform ${draftsExpanded ? "rotate-90" : ""}`} />
                                    </div>
                                </CardHeader>
                            </CollapsibleTrigger>
                            <CollapsibleContent>
                                <CardContent className="p-4 pt-0">
                                    {isLoading ? <div className="space-y-2"><Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" /></div> :
                                        <UpcomingEvaluationTable
                                            evaluations={dueSoonEvaluations}
                                            type="due_soon"
                                            onStart={handleStartEvaluation}
                                            compact={false}
                                            currentPage={upcomingPage}
                                            totalPages={upcomingTotalPages}
                                            onPageChange={(page) => fetchUpcoming(page)}
                                            isLoading={isLoading}
                                        />
                                    }
                                </CardContent>
                            </CollapsibleContent>
                        </Collapsible>
                    </Card>
                )}

                {/* Completed Section - Full Width */}
                <Card className="bg-card border-border border-l-4 border-l-emerald-500">
                    <Collapsible open={completedExpanded} onOpenChange={setCompletedExpanded}>
                        <CollapsibleTrigger className="w-full">
                            <CardHeader className="p-4 hover:bg-accent transition-colors">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 rounded-lg bg-emerald-100 dark:bg-emerald-500/10">
                                            <CheckCircle2 className="h-4 w-4 text-emerald-500 dark:text-emerald-400" />
                                        </div>
                                        <div className="text-left">
                                            <CardTitle className="text-base text-emerald-600 dark:text-emerald-400">
                                                Recent Afgerond
                                            </CardTitle>
                                            <p className="text-xs text-muted-foreground">Voltooide evaluaties</p>
                                        </div>
                                        <Badge className="bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/30 ml-2">
                                            {recentEvaluations.length}
                                        </Badge>
                                    </div>
                                    <ChevronRight className={`h-5 w-5 text-muted-foreground transition-transform ${completedExpanded ? "rotate-90" : ""}`} />
                                </div>
                            </CardHeader>
                        </CollapsibleTrigger>
                        <CollapsibleContent>
                            <CardContent className="p-4 pt-0">
                                {isLoading ? <div className="space-y-2"><Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" /></div> :
                                    <CompletedEvaluationTable
                                        evaluations={recentEvaluations}
                                        onView={handleViewEvaluation}
                                        compact={false}
                                        currentPage={recentPage}
                                        totalPages={recentTotalPages}
                                        onPageChange={(page) => fetchRecent(page)}
                                        isLoading={isLoading}
                                    />
                                }
                            </CardContent>
                        </CollapsibleContent>
                    </Collapsible>
                </Card>
            </motion.div>

            {/* Modals */}
            {/* Evaluation Create/Edit Dialog */}
            <EvaluationModal
                open={createDialogOpen}
                onOpenChange={(open) => {
                    setCreateDialogOpen(open);
                    if (!open) {
                        setEditEvaluationId(undefined);
                        setDraftId(undefined);
                        setSelectedClientForEval(undefined);
                    }
                }}
                clientId={selectedClientForEval?.id}
                clientFirstName={selectedClientForEval?.firstName}
                clientLastName={selectedClientForEval?.lastName}
                editEvaluationId={editEvaluationId}
                draftId={draftId}
                onSuccess={() => {
                    fetchData();
                    setEditEvaluationId(undefined);
                    setDraftId(undefined);
                }}
            />

            {/* History Dialog */}
            {selectedClientForHistory && (
                <EvaluationHistoryDialog
                    open={historyDialogOpen}
                    onOpenChange={setHistoryDialogOpen}
                    clientId={selectedClientForHistory.id}
                    clientName={selectedClientForHistory.name}
                    onEdit={handleEditEvaluation}
                />
            )}
        </div>
    );
}
export default withAuth(EvaluatiesPage);
