"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    History,
    Search,
    Filter,
    Calendar,
    User,
    FileText,
    Loader2,
    ChevronDown,
    ChevronUp,
    Activity,
    Eye,
    Plus,
    Pencil,
    Trash2,
    AlertCircle,
    CheckCircle,
    XCircle,
    RefreshCw,
    ExternalLink,
    Clock,
    Globe,
    Hash,
    Shield,
    X,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
import { Badge } from "@/components/ui/badge";
import { PaginationFooter } from "@/components/ui/pagination-footer";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { getAuditLogs, getAuditStats, getAuditLog } from "@/lib/services/audit-logs";
import { AuditLog, AuditLogListParams, AuditStats } from "@/lib/types/audit-logs";
import withAuth from "@/common/hocs/with-auth";

// Action type icons and colors
const actionConfig: Record<string, { icon: React.ElementType; color: string; label: string }> = {
    read: { icon: Eye, color: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20", label: "Bekeken" },
    create: { icon: Plus, color: "bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20", label: "Aangemaakt" },
    update: { icon: Pencil, color: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20", label: "Gewijzigd" },
    delete: { icon: Trash2, color: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20", label: "Verwijderd" },
};

// Status icons and colors
const statusConfig: Record<string, { icon: React.ElementType; color: string }> = {
    success: { icon: CheckCircle, color: "text-green-500" },
    failure: { icon: XCircle, color: "text-red-500" },
    pending: { icon: AlertCircle, color: "text-amber-500" },
};

// Resource type labels
const resourceTypeLabels: Record<string, string> = {
    client: "Cliënt",
    intake_form: "Intake Formulier",
    user: "Gebruiker",
    role: "Rol",
    permission: "Permissie",
    evaluation: "Evaluatie",
    incident: "Incident",
    location: "Locatie",
    registration: "Aanmelding",
};

function AuditLogsPage() {
    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize] = useState(15);
    const [totalPages, setTotalPages] = useState(1);
    const [totalCount, setTotalCount] = useState(0);

    // Filter state
    const [actionFilter, setActionFilter] = useState<string>("all");
    const [resourceTypeFilter, setResourceTypeFilter] = useState<string>("all");
    const [startDate, setStartDate] = useState<string>("");
    const [endDate, setEndDate] = useState<string>("");

    // Data state
    const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [stats, setStats] = useState<AuditStats>({
        total_logs: 0,
        read_count: 0,
        create_count: 0,
        update_count: 0,
        delete_count: 0,
        failure_count: 0,
    });
    const [expandedRow, setExpandedRow] = useState<string | null>(null);

    // Dialog state
    const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isLoadingDetail, setIsLoadingDetail] = useState(false);

    // Fetch audit logs
    const fetchAuditLogs = useCallback(async () => {
        setIsLoading(true);
        try {
            const params: AuditLogListParams = {
                page: currentPage,
                page_size: pageSize,
            };

            if (actionFilter && actionFilter !== "all") {
                params.action = actionFilter;
            }
            if (resourceTypeFilter && resourceTypeFilter !== "all") {
                params.resource_type = resourceTypeFilter;
            }
            if (startDate) {
                params.start_date = new Date(startDate).toISOString();
            }
            if (endDate) {
                params.end_date = new Date(endDate).toISOString();
            }

            const response = await getAuditLogs(params);
            setAuditLogs(response.data || []);
            setTotalPages(response.totalPages || 1);
            setTotalCount(response.totalCount || 0);
        } catch (error) {
            console.error("Failed to fetch audit logs:", error);
            setAuditLogs([]);
        } finally {
            setIsLoading(false);
        }
    }, [currentPage, pageSize, actionFilter, resourceTypeFilter, startDate, endDate]);

    // Fetch audit stats (24 hours)
    const fetchStats = useCallback(async () => {
        try {
            const statsData = await getAuditStats();
            setStats(statsData);
        } catch (error) {
            console.error("Failed to fetch audit stats:", error);
        }
    }, []);

    useEffect(() => {
        fetchAuditLogs();
        fetchStats();
    }, [fetchAuditLogs, fetchStats]);

    // Reset to first page when filters change
    useEffect(() => {
        setCurrentPage(1);
    }, [actionFilter, resourceTypeFilter, startDate, endDate]);

    // Format date for display
    const formatDate = (dateString: string) => {
        if (!dateString) return "-";
        const date = new Date(dateString);
        return new Intl.DateTimeFormat("nl-NL", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        }).format(date);
    };

    // Get action badge
    const getActionBadge = (action: string) => {
        const config = actionConfig[action.toLowerCase()] || {
            icon: Activity,
            color: "bg-gray-500/10 text-gray-600 dark:text-gray-400 border-gray-500/20",
            label: action
        };
        const Icon = config.icon;
        return (
            <Badge variant="outline" className={`${config.color} font-medium`}>
                <Icon className="h-3 w-3 mr-1" />
                {config.label}
            </Badge>
        );
    };

    // Get status icon
    const getStatusIcon = (status: string) => {
        const config = statusConfig[status?.toLowerCase()] || statusConfig.pending;
        const Icon = config.icon;
        return <Icon className={`h-4 w-4 ${config.color}`} />;
    };

    // Clear all filters
    const clearFilters = () => {
        setActionFilter("all");
        setResourceTypeFilter("all");
        setStartDate("");
        setEndDate("");
    };

    // Toggle row expansion
    const toggleRowExpansion = (logId: string) => {
        setExpandedRow(expandedRow === logId ? null : logId);
    };

    // Refresh handler for both logs and stats
    const handleRefresh = () => {
        fetchAuditLogs();
        fetchStats();
    };

    // Open detail dialog
    const openDetailDialog = async (log: AuditLog, e: React.MouseEvent) => {
        e.stopPropagation();
        setIsLoadingDetail(true);
        setIsDialogOpen(true);
        try {
            const detailedLog = await getAuditLog(log.id);
            setSelectedLog(detailedLog);
        } catch (error) {
            console.error("Failed to fetch audit log details:", error);
            setSelectedLog(log); // Fallback to existing data
        } finally {
            setIsLoadingDetail(false);
        }
    };

    // Close detail dialog
    const closeDetailDialog = () => {
        setIsDialogOpen(false);
        setSelectedLog(null);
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
                    <h1 className="text-3xl font-bold text-foreground">
                        Audit Logs
                    </h1>
                    <p className="text-muted-foreground mt-2">
                        Bekijk alle systeemactiviteiten en wijzigingen
                    </p>
                </div>
                <Button
                    onClick={handleRefresh}
                    variant="outline"
                    className="border-border"
                    disabled={isLoading}
                >
                    <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                    Verversen
                </Button>
            </motion.div>

            {/* Stats Cards */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="grid grid-cols-2 md:grid-cols-4 gap-4"
            >
                <Card className="bg-card border-border">
                    <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground">Totaal (24u)</p>
                                <p className="text-2xl font-bold text-foreground mt-1">
                                    {stats.total_logs}
                                </p>
                            </div>
                            <div className="p-2.5 rounded-xl bg-gradient-to-r from-purple-500/20 to-pink-500/20">
                                <History className="h-5 w-5 text-purple-400" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-card border-border">
                    <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground">Aangemaakt (24u)</p>
                                <p className="text-2xl font-bold text-foreground mt-1">
                                    {stats.create_count}
                                </p>
                            </div>
                            <div className="p-2.5 rounded-xl bg-gradient-to-r from-green-500/20 to-emerald-500/20">
                                <Plus className="h-5 w-5 text-green-400" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-card border-border">
                    <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground">Gewijzigd (24u)</p>
                                <p className="text-2xl font-bold text-foreground mt-1">
                                    {stats.update_count}
                                </p>
                            </div>
                            <div className="p-2.5 rounded-xl bg-gradient-to-r from-amber-500/20 to-orange-500/20">
                                <Pencil className="h-5 w-5 text-amber-400" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-card border-border">
                    <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground">Verwijderd (24u)</p>
                                <p className="text-2xl font-bold text-foreground mt-1">
                                    {stats.delete_count}
                                </p>
                            </div>
                            <div className="p-2.5 rounded-xl bg-gradient-to-r from-red-500/20 to-rose-500/20">
                                <Trash2 className="h-5 w-5 text-red-400" />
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
            >
                <Card className="bg-card border-border">
                    <CardContent className="p-4">
                        <div className="flex flex-wrap items-center gap-4">
                            <div className="flex items-center gap-2 text-muted-foreground">
                                <Filter className="h-4 w-4" />
                                <span className="text-sm font-medium">Filters:</span>
                            </div>

                            {/* Action Filter */}
                            <Select value={actionFilter} onValueChange={setActionFilter}>
                                <SelectTrigger className="w-[160px] bg-background border-border">
                                    <SelectValue placeholder="Actie" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Alle Acties</SelectItem>
                                    <SelectItem value="read">Bekeken</SelectItem>
                                    <SelectItem value="create">Aangemaakt</SelectItem>
                                    <SelectItem value="update">Gewijzigd</SelectItem>
                                    <SelectItem value="delete">Verwijderd</SelectItem>
                                </SelectContent>
                            </Select>

                            {/* Resource Type Filter */}
                            <Select value={resourceTypeFilter} onValueChange={setResourceTypeFilter}>
                                <SelectTrigger className="w-[180px] bg-background border-border">
                                    <SelectValue placeholder="Resource Type" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Alle Types</SelectItem>
                                    <SelectItem value="client">Cliënt</SelectItem>
                                    <SelectItem value="intake_form">Intake Formulier</SelectItem>
                                    <SelectItem value="user">Gebruiker</SelectItem>
                                    <SelectItem value="role">Rol</SelectItem>
                                    <SelectItem value="permission">Permissie</SelectItem>
                                    <SelectItem value="evaluation">Evaluatie</SelectItem>
                                    <SelectItem value="incident">Incident</SelectItem>
                                </SelectContent>
                            </Select>

                            {/* Date Range */}
                            <div className="flex items-center gap-2">
                                <Calendar className="h-4 w-4 text-muted-foreground" />
                                <Input
                                    type="date"
                                    value={startDate}
                                    onChange={(e) => setStartDate(e.target.value)}
                                    className="w-[140px] bg-background border-border"
                                    placeholder="Vanaf"
                                />
                                <span className="text-muted-foreground">-</span>
                                <Input
                                    type="date"
                                    value={endDate}
                                    onChange={(e) => setEndDate(e.target.value)}
                                    className="w-[140px] bg-background border-border"
                                    placeholder="Tot"
                                />
                            </div>

                            {/* Clear Filters */}
                            {(actionFilter !== "all" || resourceTypeFilter !== "all" || startDate || endDate) && (
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={clearFilters}
                                    className="text-muted-foreground hover:text-foreground"
                                >
                                    Filters wissen
                                </Button>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </motion.div>

            {/* Audit Logs Table */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
            >
                <Card className="bg-card border-border overflow-hidden">
                    <CardContent className="p-0">
                        {isLoading ? (
                            <div className="flex items-center justify-center py-16">
                                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                                <span className="ml-2 text-muted-foreground">Logs laden...</span>
                            </div>
                        ) : auditLogs.length === 0 ? (
                            <div className="text-center py-16">
                                <History className="h-12 w-12 text-muted-foreground/50 mx-auto mb-4" />
                                <h3 className="text-lg font-medium text-muted-foreground">
                                    Geen audit logs gevonden
                                </h3>
                                <p className="text-muted-foreground/80 mt-1">
                                    Pas de filters aan of probeer later opnieuw
                                </p>
                            </div>
                        ) : (
                            <Table>
                                <TableHeader>
                                    <TableRow className="border-b border-border hover:bg-transparent">
                                        <TableHead className="w-[50px]"></TableHead>
                                        <TableHead>Tijdstip</TableHead>
                                        <TableHead>Gebruiker</TableHead>
                                        <TableHead>Actie</TableHead>
                                        <TableHead>Resource Type</TableHead>
                                        <TableHead>Resource</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>IP Adres</TableHead>
                                        <TableHead className="w-[80px]">Acties</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {auditLogs.map((log) => (
                                        <>
                                            <TableRow
                                                key={log.id}
                                                className="border-b border-border cursor-pointer hover:bg-muted/50"
                                                onClick={() => toggleRowExpansion(log.id)}
                                            >
                                                <TableCell>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        className="h-6 w-6 p-0"
                                                    >
                                                        {expandedRow === log.id ? (
                                                            <ChevronUp className="h-4 w-4" />
                                                        ) : (
                                                            <ChevronDown className="h-4 w-4" />
                                                        )}
                                                    </Button>
                                                </TableCell>
                                                <TableCell className="font-medium">
                                                    {formatDate(log.created_at)}
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-2">
                                                        <div className="h-7 w-7 rounded-full bg-primary/10 flex items-center justify-center">
                                                            <User className="h-3.5 w-3.5 text-primary" />
                                                        </div>
                                                        <div className="flex flex-col">
                                                            <span className="text-sm font-medium">
                                                                {log.employee_name || log.user_email || "-"}
                                                            </span>
                                                            {log.user_email && log.employee_name && (
                                                                <span className="text-xs text-muted-foreground">
                                                                    {log.user_email}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    {getActionBadge(log.action)}
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-2">
                                                        <FileText className="h-4 w-4 text-muted-foreground" />
                                                        <span>
                                                            {resourceTypeLabels[log.resource_type] || log.resource_type}
                                                        </span>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <code className="px-2 py-1 bg-muted rounded text-xs">
                                                        {log.client_name || log.resource_id?.slice(0, 8) || "-"}
                                                    </code>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-2">
                                                        {getStatusIcon(log.status)}
                                                        <span className="capitalize">
                                                            {log.status || "success"}
                                                        </span>
                                                    </div>
                                                </TableCell>
                                                <TableCell className="text-muted-foreground">
                                                    {log.ip_address || "-"}
                                                </TableCell>
                                                <TableCell>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        className="h-7 px-2 text-purple-600 hover:text-purple-700 hover:bg-purple-500/10"
                                                        onClick={(e) => openDetailDialog(log, e)}
                                                    >
                                                        <Eye className="h-3.5 w-3.5 mr-1" />
                                                        Bekijk
                                                    </Button>
                                                </TableCell>
                                            </TableRow>

                                            {/* Expanded Row Details */}
                                            <AnimatePresence>
                                                {expandedRow === log.id && (
                                                    <TableRow className="bg-muted/30 hover:bg-muted/30">
                                                        <TableCell colSpan={9} className="p-0">
                                                            <motion.div
                                                                initial={{ height: 0, opacity: 0 }}
                                                                animate={{ height: "auto", opacity: 1 }}
                                                                exit={{ height: 0, opacity: 0 }}
                                                                transition={{ duration: 0.2 }}
                                                                className="overflow-hidden"
                                                            >
                                                                <div className="p-4 space-y-4">
                                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                                        {/* Old Value */}
                                                                        {log.old_value && Object.keys(log.old_value).length > 0 && (
                                                                            <div>
                                                                                <h4 className="text-sm font-semibold text-muted-foreground mb-2">
                                                                                    Oude Waarde
                                                                                </h4>
                                                                                <pre className="bg-red-500/5 border border-red-500/20 rounded-lg p-3 text-xs overflow-x-auto max-h-48">
                                                                                    {JSON.stringify(log.old_value, null, 2)}
                                                                                </pre>
                                                                            </div>
                                                                        )}

                                                                        {/* New Value */}
                                                                        {log.new_value && Object.keys(log.new_value).length > 0 && (
                                                                            <div>
                                                                                <h4 className="text-sm font-semibold text-muted-foreground mb-2">
                                                                                    Nieuwe Waarde
                                                                                </h4>
                                                                                <pre className="bg-green-500/5 border border-green-500/20 rounded-lg p-3 text-xs overflow-x-auto max-h-48">
                                                                                    {JSON.stringify(log.new_value, null, 2)}
                                                                                </pre>
                                                                            </div>
                                                                        )}
                                                                    </div>

                                                                    {/* Additional Details */}
                                                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                                                        <div>
                                                                            <span className="text-muted-foreground">Request ID:</span>
                                                                            <p className="font-mono text-xs mt-1">{log.request_id || "-"}</p>
                                                                        </div>
                                                                        <div>
                                                                            <span className="text-muted-foreground">Resource ID:</span>
                                                                            <p className="font-mono text-xs mt-1">{log.resource_id || "-"}</p>
                                                                        </div>
                                                                        <div>
                                                                            <span className="text-muted-foreground">User Agent:</span>
                                                                            <p className="font-mono text-xs mt-1 truncate" title={log.user_agent}>
                                                                                {log.user_agent || "-"}
                                                                            </p>
                                                                        </div>
                                                                        {log.failure_reason && (
                                                                            <div>
                                                                                <span className="text-muted-foreground">Fout Reden:</span>
                                                                                <p className="text-red-500 text-xs mt-1">{log.failure_reason}</p>
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            </motion.div>
                                                        </TableCell>
                                                    </TableRow>
                                                )}
                                            </AnimatePresence>
                                        </>
                                    ))}
                                </TableBody>
                            </Table>
                        )}
                    </CardContent>

                    {/* Pagination */}
                    {!isLoading && auditLogs.length > 0 && (
                        <div className="p-4 border-t border-border">
                            <PaginationFooter
                                currentPage={currentPage}
                                totalPages={totalPages}
                                totalItems={totalCount}
                                itemsOnPage={auditLogs.length}
                                onPageChange={setCurrentPage}
                                itemLabel="logs"
                            />
                        </div>
                    )}
                </Card>
            </motion.div>

            {/* Detail Dialog */}
            <Dialog open={isDialogOpen} onOpenChange={closeDetailDialog}>
                <DialogContent className="max-w-5xl max-h-[90vh] p-0 bg-card border-border">
                    <DialogHeader className="p-6 pb-0">
                        <div className="flex items-center justify-between">
                            <DialogTitle className="text-xl font-bold text-foreground flex items-center gap-2">
                                <History className="h-5 w-5 text-purple-400" />
                                Audit Log Details
                            </DialogTitle>
                        </div>
                    </DialogHeader>

                    {isLoadingDetail ? (
                        <div className="flex items-center justify-center py-16">
                            <Loader2 className="h-8 w-8 animate-spin text-primary" />
                            <span className="ml-2 text-muted-foreground">Details laden...</span>
                        </div>
                    ) : selectedLog ? (
                        <ScrollArea className="max-h-[calc(90vh-100px)]">
                            <div className="p-6 pt-4 space-y-6">
                                {/* Action & Status Header */}
                                <div className="flex flex-wrap items-center gap-4">
                                    {getActionBadge(selectedLog.action)}
                                    <div className="flex items-center gap-2">
                                        {getStatusIcon(selectedLog.status)}
                                        <span className="capitalize text-sm">
                                            {selectedLog.status || "success"}
                                        </span>
                                    </div>
                                    <span className="text-sm text-muted-foreground">
                                        <Clock className="h-3.5 w-3.5 inline mr-1" />
                                        {formatDate(selectedLog.created_at)}
                                    </span>
                                </div>

                                <Separator />

                                {/* User Info */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-4">
                                        <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
                                            <User className="h-4 w-4 text-purple-400" />
                                            Gebruiker Informatie
                                        </h4>
                                        <div className="space-y-3 text-sm">
                                            <div className="flex justify-between">
                                                <span className="text-muted-foreground">Naam:</span>
                                                <span className="font-medium">{selectedLog.employee_name || "-"}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-muted-foreground">Email:</span>
                                                <span className="font-medium">{selectedLog.user_email || "-"}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-muted-foreground">User ID:</span>
                                                <code className="text-xs bg-muted px-2 py-0.5 rounded">
                                                    {selectedLog.user_id || "-"}
                                                </code>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-muted-foreground">Employee ID:</span>
                                                <code className="text-xs bg-muted px-2 py-0.5 rounded">
                                                    {selectedLog.employee_id || "-"}
                                                </code>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
                                            <FileText className="h-4 w-4 text-purple-400" />
                                            Resource Informatie
                                        </h4>
                                        <div className="space-y-3 text-sm">
                                            <div className="flex justify-between">
                                                <span className="text-muted-foreground">Type:</span>
                                                <span className="font-medium">
                                                    {resourceTypeLabels[selectedLog.resource_type] || selectedLog.resource_type}
                                                </span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-muted-foreground">Resource ID:</span>
                                                <code className="text-xs bg-muted px-2 py-0.5 rounded">
                                                    {selectedLog.resource_id || "-"}
                                                </code>
                                            </div>
                                            {selectedLog.client_name && (
                                                <div className="flex justify-between">
                                                    <span className="text-muted-foreground">Cliënt:</span>
                                                    <span className="font-medium">{selectedLog.client_name}</span>
                                                </div>
                                            )}
                                            {selectedLog.client_id && (
                                                <div className="flex justify-between">
                                                    <span className="text-muted-foreground">Cliënt ID:</span>
                                                    <code className="text-xs bg-muted px-2 py-0.5 rounded">
                                                        {selectedLog.client_id}
                                                    </code>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <Separator />

                                {/* Technical Details */}
                                <div className="space-y-4">
                                    <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
                                        <Globe className="h-4 w-4 text-purple-400" />
                                        Technische Details
                                    </h4>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                        <div className="flex justify-between">
                                            <span className="text-muted-foreground">IP Adres:</span>
                                            <span className="font-mono">{selectedLog.ip_address || "-"}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-muted-foreground">Request ID:</span>
                                            <code className="text-xs bg-muted px-2 py-0.5 rounded">
                                                {selectedLog.request_id || "-"}
                                            </code>
                                        </div>
                                        <div className="col-span-2">
                                            <span className="text-muted-foreground">User Agent:</span>
                                            <p className="font-mono text-xs mt-1 bg-muted p-2 rounded break-all">
                                                {selectedLog.user_agent || "-"}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <Separator />

                                {/* Integrity Info */}
                                <div className="space-y-4">
                                    <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
                                        <Shield className="h-4 w-4 text-purple-400" />
                                        Integriteit
                                    </h4>
                                    <div className="grid grid-cols-1 gap-3 text-sm">
                                        <div>
                                            <span className="text-muted-foreground">Sequence Number:</span>
                                            <span className="ml-2 font-mono">{selectedLog.sequence_number}</span>
                                        </div>
                                        <div>
                                            <span className="text-muted-foreground">Current Hash:</span>
                                            <code className="block mt-1 text-xs bg-muted p-2 rounded break-all">
                                                {selectedLog.current_hash || "-"}
                                            </code>
                                        </div>
                                        <div>
                                            <span className="text-muted-foreground">Previous Hash:</span>
                                            <code className="block mt-1 text-xs bg-muted p-2 rounded break-all">
                                                {selectedLog.prev_hash || "-"}
                                            </code>
                                        </div>
                                    </div>
                                </div>

                                {/* Old/New Values */}
                                {(selectedLog.old_value || selectedLog.new_value) && (
                                    <>
                                        <Separator />
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {selectedLog.old_value && Object.keys(selectedLog.old_value).length > 0 && (
                                                <div className="space-y-2">
                                                    <h4 className="text-sm font-semibold text-muted-foreground">
                                                        Oude Waarde
                                                    </h4>
                                                    <pre className="bg-red-500/5 border border-red-500/20 rounded-lg p-3 text-xs overflow-x-auto max-h-64">
                                                        {JSON.stringify(selectedLog.old_value, null, 2)}
                                                    </pre>
                                                </div>
                                            )}
                                            {selectedLog.new_value && Object.keys(selectedLog.new_value).length > 0 && (
                                                <div className="space-y-2">
                                                    <h4 className="text-sm font-semibold text-muted-foreground">
                                                        Nieuwe Waarde
                                                    </h4>
                                                    <pre className="bg-green-500/5 border border-green-500/20 rounded-lg p-3 text-xs overflow-x-auto max-h-64">
                                                        {JSON.stringify(selectedLog.new_value, null, 2)}
                                                    </pre>
                                                </div>
                                            )}
                                        </div>
                                    </>
                                )}

                                {/* Failure Reason */}
                                {selectedLog.failure_reason && (
                                    <>
                                        <Separator />
                                        <div className="space-y-2">
                                            <h4 className="text-sm font-semibold text-red-500 flex items-center gap-2">
                                                <XCircle className="h-4 w-4" />
                                                Fout Reden
                                            </h4>
                                            <p className="text-sm bg-red-500/10 border border-red-500/20 rounded-lg p-3 text-red-600 dark:text-red-400">
                                                {selectedLog.failure_reason}
                                            </p>
                                        </div>
                                    </>
                                )}
                            </div>
                        </ScrollArea>
                    ) : null}
                </DialogContent>
            </Dialog>
        </div>
    );
}
export default withAuth(AuditLogsPage);
