"use client";

import withAuth from "@/common/hocs/with-auth";
import { useState, useMemo, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus, Search, Download, LogOut, CheckCircle, FileText, FileSpreadsheet,
  Users, AlertTriangle, Calendar, User, ChevronDown,
  Sparkles, Eye, Edit, ChartBar, MapPin, Phone, Building2, Activity
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { UitstroomDialog } from "./_components/UitstroomDialog";
import { ViewDischargeDialog } from "./_components/ViewDischargeDialog";
import { StartDischargeDialog } from "./_components/StartDischargeDialog";
import { CompleteDischargeDialog } from "./_components/CompleteDischargeDialog";
import { exportToExcel, exportToPDF, exportAfsluitrapportToPDF } from "@/utils/pdfExportUtils";
import { useSnackbar } from "notistack";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

import { getDischargedClients, getDischargeStats, DischargedClientsParams } from "@/lib/services/discharged";
import {
  DischargedClient,
  DischargeReason,
  DischargeStatus,
  DischargeReasonLabels,
  DischargeStatusLabels,
  CareTypeLabels,
  DischargeStats,
} from "@/lib/types/discharged";
import { PaginatedResponse } from "@/lib/types/api";

// Config for discharge reasons
const redenConfig: Record<DischargeReason, {
  label: string;
  color: string;
  bgColor: string;
  borderColor: string;
  icon: typeof CheckCircle;
}> = {
  treatment_completed: {
    label: DischargeReasonLabels.treatment_completed,
    color: "text-green-400",
    bgColor: "bg-green-500/10",
    borderColor: "border-green-500/30",
    icon: CheckCircle
  },
  terminated_by_mutual_agreement: {
    label: DischargeReasonLabels.terminated_by_mutual_agreement,
    color: "text-blue-400",
    bgColor: "bg-blue-500/10",
    borderColor: "border-blue-500/30",
    icon: CheckCircle
  },
  terminated_by_client: {
    label: DischargeReasonLabels.terminated_by_client,
    color: "text-amber-400",
    bgColor: "bg-amber-500/10",
    borderColor: "border-amber-500/30",
    icon: AlertTriangle
  },
  terminated_by_provider: {
    label: DischargeReasonLabels.terminated_by_provider,
    color: "text-orange-400",
    bgColor: "bg-orange-500/10",
    borderColor: "border-orange-500/30",
    icon: AlertTriangle
  },
  terminated_due_to_external_factors: {
    label: DischargeReasonLabels.terminated_due_to_external_factors,
    color: "text-purple-400",
    bgColor: "bg-purple-500/10",
    borderColor: "border-purple-500/30",
    icon: AlertTriangle
  },
  other: {
    label: DischargeReasonLabels.other,
    color: "text-slate-400",
    bgColor: "bg-slate-500/10",
    borderColor: "border-slate-500/30",
    icon: FileText
  },
};

// Config for discharge status
const statusConfig: Record<DischargeStatus, {
  label: string;
  variant: "secondary" | "default";
  icon: typeof CheckCircle;
  color: string;
  bgColor: string;
}> = {
  in_progress: {
    label: DischargeStatusLabels.in_progress,
    variant: "secondary",
    icon: FileText,
    color: "text-amber-400",
    bgColor: "bg-amber-500/10"
  },
  completed: {
    label: DischargeStatusLabels.completed,
    variant: "default",
    icon: CheckCircle,
    color: "text-green-400",
    bgColor: "bg-green-500/10"
  },
};

// Helper function to format date
const formatDate = (dateString?: string): string => {
  if (!dateString) return "-";
  return new Date(dateString).toLocaleDateString('nl-NL', { day: '2-digit', month: '2-digit', year: 'numeric' });
};

function UitstroomTab() {
  const [searchQuery, setSearchQuery] = useState("");
  const [redenFilter, setRedenFilter] = useState<string>("alle");
  const [statusFilter, setStatusFilter] = useState<string>("alle");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [startDischargeDialogOpen, setStartDischargeDialogOpen] = useState(false);
  const [completeDischargeDialogOpen, setCompleteDischargeDialogOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [dischargedClients, setDischargedClients] = useState<DischargedClient[]>([]);
  const [selectedClient, setSelectedClient] = useState<DischargedClient | undefined>();
  const [statsData, setStatsData] = useState<DischargeStats | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 10,
    totalCount: 0,
    totalPages: 0,
  });
  const { enqueueSnackbar } = useSnackbar();

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const params: DischargedClientsParams = {
        page: pagination.page,
        page_size: pagination.pageSize,
        search: searchQuery || undefined,
        dischargeStatus: statusFilter !== "alle" ? statusFilter as DischargeStatus : undefined,
      };

      const response: PaginatedResponse<DischargedClient> = await getDischargedClients(params);
      setDischargedClients(response.data || []);
      setPagination(prev => ({
        ...prev,
        totalCount: response.totalCount,
        totalPages: response.totalPages,
      }));
    } catch (error) {
      console.error("Kon uitstroom data niet ophalen:", error);
      enqueueSnackbar("Fout bij ophalen van uitstroom data", { variant: "error" });
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.pageSize, searchQuery, statusFilter, enqueueSnackbar]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Fetch stats separately
  const fetchStats = useCallback(async () => {
    try {
      const stats = await getDischargeStats();
      setStatsData(stats);
    } catch (err) {
      console.error("Failed to fetch discharge stats:", err);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  // Handle refresh
  const handleRefresh = () => {
    fetchData();
    fetchStats();
  };

  // Filter clients by reason (client-side since API doesn't support reason filter)
  const filteredClients = useMemo(() => {
    return dischargedClients.filter((client) => {
      const matchesReden = redenFilter === "alle" || client.reasonForDischarge === redenFilter;
      return matchesReden;
    });
  }, [dischargedClients, redenFilter]);



  const stats = useMemo(() => {
    if (statsData) {
      return {
        totaal: statsData.totalCount,
        volgensPlan: statsData.completedDischarges,
        voortijdig: statsData.prematureDischarges,
        averageDays: Math.round(statsData.averageDaysInCare),
        volgensPlanPercentage: Math.round(statsData.dischargeCompletionRate * 100),
        voortijdigPercentage: statsData.totalCount > 0
          ? Math.round((statsData.prematureDischarges / statsData.totalCount) * 100)
          : 0,
        // Fallback/Legacy properties if needed or use new cards
        evaluationPercentage: 0,
        hasEvaluationReport: 0,
        hasClosingReport: 0,
        countsByStatus: statsData.countsByStatus || {
          in_progress: 0,
          completed: 0
        },
      };
    }

    // Client-side fallback (based on current page/filter)
    const totaal = filteredClients.length;
    const volgensPlan = filteredClients.filter(c => c.reasonForDischarge === "treatment_completed").length;
    const voortijdig = filteredClients.filter(c =>
      ["terminated_by_mutual_agreement", "terminated_by_client", "terminated_by_provider", "terminated_due_to_external_factors"].includes(c.reasonForDischarge)
    ).length;
    const afgerond = filteredClients.filter(c => c.dischargeStatus === "completed").length;
    const in_progress = filteredClients.filter(c => c.dischargeStatus === "in_progress").length;

    return {
      totaal,
      volgensPlan,
      voortijdig,
      averageDays: 0,
      afgerond,
      hasEvaluationReport: 0,
      hasClosingReport: 0,
      volgensPlanPercentage: totaal > 0 ? Math.round((volgensPlan / totaal) * 100) : 0,
      voortijdigPercentage: totaal > 0 ? Math.round((voortijdig / totaal) * 100) : 0,
      evaluationPercentage: 0,
      countsByStatus: {
        in_progress,
        completed: afgerond
      }
    };
  }, [filteredClients, statsData]);

  const handleExport = (type: "excel" | "pdf") => {
    const dataToExport = filteredClients.map((client) => ({
      "Cliënt": `${client.firstName} ${client.lastName}`,
      "BSN": client.bsn,
      "Uitstroomdatum": formatDate(client.dischargeDate),
      "Reden": redenConfig[client.reasonForDischarge]?.label || client.reasonForDischarge,
      "Status": statusConfig[client.dischargeStatus]?.label || client.dischargeStatus,
      "Coördinator": `${client.coordinatorFirstName} ${client.coordinatorLastName}`,
      "Locatie": client.locationName,
      "Zorgtype": CareTypeLabels[client.careType] || client.careType,
      "Evaluatierapport": client.evaluationReport ? "Aanwezig" : "Ontbreekt",
      "Afsluitrapport": client.closingReport ? "Aanwezig" : "Ontbreekt",
    }));

    const filename = `uitstroom-export-${new Date().toISOString().split('T')[0]}`;

    if (type === "excel") {
      exportToExcel(dataToExport, filename);
    } else {
      exportToPDF(dataToExport, filename, "Uitstroom Rapport");
    }

    enqueueSnackbar(
      `${type === "excel" ? "Excel" : "PDF"} export gestart voor ${dataToExport.length} uitstroom registraties`,
      { variant: "success" }
    );
  };

  const handleDownloadAfsluitrapport = async (client: DischargedClient) => {
    try {
      if (!client.closingReport && !client.evaluationReport) {
        enqueueSnackbar("Geen rapporten beschikbaar voor deze cliënt", { variant: "warning" });
        return;
      }

      // Prepare data for PDF export
      const uitstroomData = {
        id: client.id,
        clientNaam: `${client.firstName} ${client.lastName}`,
        uitstroomDatum: formatDate(client.dischargeDate),
        reden: client.reasonForDischarge,
        redenLabel: redenConfig[client.reasonForDischarge]?.label || client.reasonForDischarge,
        status: client.dischargeStatus,
        statusLabel: statusConfig[client.dischargeStatus]?.label || client.dischargeStatus,
        coordinator: `${client.coordinatorFirstName} ${client.coordinatorLastName}`,
        evaluatie: client.evaluationReport || "Geen evaluatie beschikbaar",
      };

      const clientData = {
        first_name: client.firstName,
        last_name: client.lastName,
        follow_up_plan: client.closingReport || "",
      };

      exportAfsluitrapportToPDF(uitstroomData, clientData as any);

      enqueueSnackbar(`Afsluitrapport voor ${client.firstName} ${client.lastName} gedownload`, { variant: "success" });
    } catch (error) {
      console.error('Error downloading afsluitrapport:', error);
      enqueueSnackbar("Fout bij downloaden van afsluitrapport", { variant: "error" });
    }
  };

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setPagination(prev => ({ ...prev, page: 1 }));
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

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
            Uitstroom Overzicht
          </h1>
          <p className="text-muted-foreground mt-2">
            Beheer afgesloten zorgtrajecten en evaluaties
          </p>
        </div>
        <div className="flex items-center gap-3">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="border-border text-foreground hover:bg-accent hover:text-accent-foreground">
                <Download className="h-4 w-4 mr-2" />
                Exporteren
                <ChevronDown className="h-4 w-4 ml-2" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="bg-card border-border">
              <DropdownMenuItem
                onClick={() => handleExport("excel")}
                className="text-foreground hover:bg-accent hover:text-accent-foreground"
              >
                <FileSpreadsheet className="h-4 w-4 mr-2" />
                Export naar Excel
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => handleExport("pdf")}
                className="text-foreground hover:bg-accent hover:text-accent-foreground"
              >
                <FileText className="h-4 w-4 mr-2" />
                Export naar PDF
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button
            onClick={() => {
              setStartDischargeDialogOpen(true);
            }}
            className="bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white"
          >
            <Plus className="h-4 w-4 mr-2" />
            Nieuwe Uitstroom
          </Button>
        </div>
      </motion.div>

      {/* Stats Overview */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-sm text-muted-foreground truncate">Totaal Uitstroom</p>
                <p className="text-4xl font-bold text-foreground mt-1">
                  {pagination.totalCount || stats.totaal}
                </p>
                <p className="text-[10px] text-muted-foreground truncate">
                  Afgesloten trajecten
                </p>
              </div>
              <div className="p-2 rounded-lg bg-muted/50 flex-shrink-0">
                <Users className="h-4 w-4 text-muted-foreground" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-sm text-muted-foreground truncate">Gemiddelde Zorgduur</p>
                <p className="text-4xl font-bold text-foreground mt-1">
                  {stats.averageDays}
                </p>
                <p className="text-[10px] text-muted-foreground truncate">
                  Dagen in zorg
                </p>
              </div>
              <div className="p-2 rounded-lg bg-gradient-to-r from-blue-100 to-cyan-100 dark:from-blue-500/20 dark:to-cyan-500/20 flex-shrink-0">
                <Calendar className="h-4 w-4 text-blue-500 dark:text-blue-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <p className="text-xs text-muted-foreground font-medium">Verdeling Reden</p>
                <Badge variant="outline" className="text-[10px] h-5 border-border text-muted-foreground">
                  {stats.totaal} totaal
                </Badge>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex items-center justify-between bg-muted/30 p-2 rounded-md">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-3 w-3 text-green-500" />
                    <span className="text-xs text-muted-foreground">Volgens Plan</span>
                  </div>
                  <span className="text-lg font-bold text-foreground">{stats.volgensPlan}</span>
                </div>
                <div className="flex items-center justify-between bg-muted/30 p-2 rounded-md">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-3 w-3 text-amber-500" />
                    <span className="text-xs text-muted-foreground">Voortijdig</span>
                  </div>
                  <span className="text-lg font-bold text-foreground">{stats.voortijdig}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <p className="text-xs text-muted-foreground font-medium">Status Verdeling</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex items-center justify-between bg-muted/30 p-2 rounded-md">
                  <div className="flex items-center gap-2">
                    <Activity className="h-3 w-3 text-blue-500" />
                    <span className="text-xs text-muted-foreground">Lopend</span>
                  </div>
                  <span className="text-lg font-bold text-foreground">{stats.countsByStatus?.in_progress || 0}</span>
                </div>
                <div className="flex items-center justify-between bg-muted/30 p-2 rounded-md">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-3 w-3 text-emerald-500" />
                    <span className="text-xs text-muted-foreground">Afgerond</span>
                  </div>
                  <span className="text-lg font-bold text-foreground">{stats.countsByStatus?.completed || 0}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Filters and Search */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="flex flex-col lg:flex-row gap-4"
      >
        <div className="flex-1 flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Zoek op cliënt naam..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-muted/50 border-input text-foreground placeholder:text-muted-foreground"
            />
          </div>

          <div className="flex gap-3">
            <Select value={redenFilter} onValueChange={setRedenFilter}>
              <SelectTrigger className="w-full md:w-[180px] bg-muted/50 border-input text-foreground">
                <AlertTriangle className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Reden" />
              </SelectTrigger>
              <SelectContent className="bg-card border-border">
                <SelectItem value="alle" className="text-foreground hover:bg-accent">
                  Alle redenen
                </SelectItem>
                {Object.entries(redenConfig).map(([key, config]) => (
                  <SelectItem key={key} value={key} className="text-foreground hover:bg-accent">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${config.bgColor.replace('bg-', 'bg-')}`} />
                      {config.label}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={statusFilter} onValueChange={(value) => {
              setStatusFilter(value);
              setPagination(prev => ({ ...prev, page: 1 }));
            }}>
              <SelectTrigger className="w-full md:w-[180px] bg-muted/50 border-input text-foreground">
                <ChartBar className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent className="bg-card border-border">
                <SelectItem value="alle" className="text-foreground hover:bg-accent">
                  Alle statussen
                </SelectItem>
                {Object.entries(statusConfig).map(([key, config]) => (
                  <SelectItem key={key} value={key} className="text-foreground hover:bg-accent">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${config.bgColor.replace('bg-', 'bg-')}`} />
                      {config.label}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </motion.div>

      {/* Uitstromen List */}
      <AnimatePresence>
        <div className="grid grid-cols-1 gap-6">
          {loading ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-20"
            >
              <div className="mx-auto w-24 h-24 bg-slate-800/50 rounded-full flex items-center justify-center mb-4">
                <LogOut className="h-12 w-12 text-slate-600 animate-spin" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Laden uitstroom data...</h3>
              <p className="text-slate-400">Even geduld alstublieft</p>
            </motion.div>
          ) : filteredClients.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-20"
            >
              <div className="mx-auto w-24 h-24 bg-muted/50 rounded-full flex items-center justify-center mb-4">
                <LogOut className="h-12 w-12 text-muted-foreground" />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-2">Geen uitstroom gevonden</h3>
              <p className="text-muted-foreground mb-6">Probeer andere zoektermen of filters</p>
            </motion.div>
          ) : (
            filteredClients.map((client, index) => {
              const redenConf = redenConfig[client.reasonForDischarge] || redenConfig.other;
              const statusConf = statusConfig[client.dischargeStatus] || statusConfig.in_progress;
              const RedenIcon = redenConf.icon;
              const StatusIcon = statusConf.icon;
              const hasEvaluationReport = !!client.evaluationReport;
              const hasClosingReport = !!client.closingReport;

              return (
                <motion.div
                  key={client.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ y: -5 }}
                  className="group"
                >
                  <Card className="bg-card border-border overflow-hidden hover:border-red-300 dark:hover:border-red-500/30 transition-all duration-300">
                    <CardContent className="p-0">
                      <div className="flex">
                        {/* Status Sidebar */}
                        <div className={`w-1.5 ${redenConf.bgColor}`} />

                        {/* Main Content */}
                        <div className="flex-1 p-6">
                          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                            {/* Main Content */}
                            <div className="flex-1 space-y-4">
                              {/* Header Section */}
                              <div className="space-y-3">
                                <div className="flex items-start justify-between flex-wrap gap-2">
                                  <div className="space-y-1">
                                    <div className="flex items-center gap-3 flex-wrap">
                                      <h3 className="text-xl font-semibold text-foreground group-hover:text-red-500 transition-colors">
                                        {client.firstName} {client.lastName}
                                      </h3>
                                      <Badge
                                        variant="outline"
                                        className={`border ${redenConf.borderColor} ${redenConf.color} gap-1.5 px-3 py-1`}
                                      >
                                        <RedenIcon className="h-3.5 w-3.5" />
                                        {redenConf.label}
                                      </Badge>
                                      <Badge
                                        variant="outline"
                                        className={`border ${statusConf.bgColor.replace('bg-', 'border-')} ${statusConf.color} gap-1.5`}
                                      >
                                        <StatusIcon className="h-3.5 w-3.5" />
                                        {statusConf.label}
                                      </Badge>
                                    </div>
                                    <div className="flex items-center gap-4 text-sm text-muted-foreground flex-wrap">
                                      <div className="flex items-center gap-1">
                                        <Calendar className="h-3.5 w-3.5" />
                                        Uitstroom: {formatDate(client.dischargeDate)}
                                      </div>
                                      <Separator orientation="vertical" className="h-4 bg-border" />
                                      <div className="flex items-center gap-1">
                                        <User className="h-3.5 w-3.5" />
                                        {client.coordinatorFirstName} {client.coordinatorLastName}
                                      </div>
                                      <Separator orientation="vertical" className="h-4 bg-border" />
                                      <div className="flex items-center gap-1">
                                        <MapPin className="h-3.5 w-3.5" />
                                        {client.locationName}
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>

                              {/* Details Grid */}
                              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                <div className="space-y-2">
                                  <p className="text-sm font-medium text-muted-foreground">Rapporten</p>
                                  <div className="flex gap-2">
                                    <Badge
                                      variant={hasEvaluationReport ? "default" : "destructive"}
                                      className={`gap-1.5 text-xs ${hasEvaluationReport ? 'bg-green-500/20 text-green-400 border-green-500/30' : 'bg-red-500/20 text-red-400 border-red-500/30'}`}
                                    >
                                      {hasEvaluationReport ? (
                                        <CheckCircle className="h-3 w-3" />
                                      ) : (
                                        <AlertTriangle className="h-3 w-3" />
                                      )}
                                      Evaluatie
                                    </Badge>
                                    <Badge
                                      variant={hasClosingReport ? "default" : "destructive"}
                                      className={`gap-1.5 text-xs ${hasClosingReport ? 'bg-green-500/20 text-green-400 border-green-500/30' : 'bg-red-500/20 text-red-400 border-red-500/30'}`}
                                    >
                                      {hasClosingReport ? (
                                        <CheckCircle className="h-3 w-3" />
                                      ) : (
                                        <AlertTriangle className="h-3 w-3" />
                                      )}
                                      Afsluiting
                                    </Badge>
                                  </div>
                                </div>

                                <div className="space-y-2">
                                  <p className="text-sm font-medium text-muted-foreground">Zorgtype</p>
                                  <p className="font-semibold text-foreground text-sm">
                                    {CareTypeLabels[client.careType] || client.careType}
                                  </p>
                                </div>

                                {client.referringOrgName && (
                                  <div className="space-y-2">
                                    <p className="text-sm font-medium text-muted-foreground">Verwijzende Organisatie</p>
                                    <div className="flex items-center gap-2">
                                      <Building2 className="h-4 w-4 text-blue-400" />
                                      <p className="font-semibold text-foreground text-sm">{client.referringOrgName}</p>
                                    </div>
                                  </div>
                                )}

                                <div className="space-y-2">
                                  <p className="text-sm font-medium text-muted-foreground">Contact</p>
                                  <div className="flex items-center gap-2">
                                    <Phone className="h-4 w-4 text-muted-foreground" />
                                    <p className="text-foreground text-sm">{client.phoneNumber || "-"}</p>
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex lg:flex-col gap-2 lg:min-w-[140px]">
                              <Button
                                onClick={() => handleDownloadAfsluitrapport(client)}
                                variant="outline"
                                size="sm"
                                disabled={!hasEvaluationReport && !hasClosingReport}
                                className="flex-1 lg:flex-none border-blue-500/30 text-blue-400 hover:bg-blue-500/10 hover:text-blue-300 disabled:opacity-50"
                              >
                                <Download className="h-3.5 w-3.5 mr-2" />
                                Rapport
                              </Button>
                              <Button
                                onClick={() => {
                                  setSelectedClient(client);
                                  if (client.dischargeStatus === "in_progress") {
                                    setCompleteDischargeDialogOpen(true);
                                  } else {
                                    setDialogOpen(true);
                                  }
                                }}
                                variant="outline"
                                size="sm"
                                className={`flex-1 lg:flex-none border-border hover:bg-accent hover:text-foreground ${client.dischargeStatus === "in_progress"
                                  ? "bg-green-500/10 text-green-400 border-green-500/30 hover:bg-green-500/20"
                                  : "bg-muted/50 text-muted-foreground"
                                  }`}
                              >
                                <Edit className="h-3.5 w-3.5 mr-2" />
                                {client.dischargeStatus === "in_progress" ? "Afronden" : "Bewerken"}
                              </Button>
                              <Button
                                onClick={() => {
                                  setSelectedClient(client);
                                  setViewDialogOpen(true);
                                }}
                                variant="outline"
                                size="sm"
                                className="flex-1 lg:flex-none bg-emerald-500/10 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20 hover:text-emerald-300"
                              >
                                <Eye className="h-3.5 w-3.5 mr-2" />
                                Details
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })
          )}
        </div>
      </AnimatePresence>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex items-center justify-center gap-2"
        >
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
            disabled={pagination.page <= 1}
            className="border-border text-muted-foreground hover:text-foreground hover:bg-accent"
          >
            Vorige
          </Button>
          <span className="text-sm text-muted-foreground px-4">
            Pagina {pagination.page} van {pagination.totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
            disabled={pagination.page >= pagination.totalPages}
            className="border-border text-muted-foreground hover:text-foreground hover:bg-accent"
          >
            Volgende
          </Button>
        </motion.div>
      )}

      {/* Summary Footer */}
      {filteredClients.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center justify-between pt-4 border-t border-border gap-4"
        >
          <div className="text-sm text-muted-foreground">
            Toon {filteredClients.length} van {pagination.totalCount} uitstromen
          </div>
          <div className="flex items-center gap-4">
            <div className="text-sm text-muted-foreground">
              {stats.hasEvaluationReport} evaluatie rapporten
            </div>
            <Separator orientation="vertical" className="h-4 bg-slate-700" />
            <div className="text-sm text-slate-400">
              Laatst bijgewerkt: {new Date().toLocaleDateString('nl-NL')}
            </div>
          </div>
        </motion.div>
      )}

      {/* Tip Box */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-gradient-to-r from-red-500/10 to-orange-500/10 border border-red-500/20 rounded-xl p-4"
      >
        <div className="flex items-start gap-3">
          <Sparkles className="h-5 w-5 text-red-400 flex-shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-medium text-white">Uitstroom Best Practices</p>
            <p className="text-sm text-slate-400">
              Zorg voor een volledig afsluitrapport binnen 30 dagen na uitstroom.
              Voeg altijd een evaluatie van het zorgtraject en aanbevelingen voor nazorg toe.
              Complete rapportage verbetert de zorgkwaliteit voor toekomstige cliënten.
            </p>
          </div>
        </div>
      </motion.div>

      <UitstroomDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        uitstroom={selectedClient ? {
          id: selectedClient.id,
          clientNaam: `${selectedClient.firstName} ${selectedClient.lastName}`,
          uitstroomDatum: formatDate(selectedClient.dischargeDate),
          reden: selectedClient.reasonForDischarge as any,
          status: selectedClient.dischargeStatus === "completed" ? "afgerond" : "in_behandeling",
          coordinator: `${selectedClient.coordinatorFirstName} ${selectedClient.coordinatorLastName}`,
          rapportStatus: selectedClient.evaluationReport ? "compleet" : "ontbreekt",
        } : undefined}
        onSuccess={() => {
          handleRefresh();
        }}
      />

      <ViewDischargeDialog
        open={viewDialogOpen}
        onOpenChange={setViewDialogOpen}
        client={selectedClient || null}
      />

      <StartDischargeDialog
        open={startDischargeDialogOpen}
        onOpenChange={setStartDischargeDialogOpen}
        onSuccess={() => {
          handleRefresh();
        }}
      />

      <CompleteDischargeDialog
        open={completeDischargeDialogOpen}
        onOpenChange={setCompleteDischargeDialogOpen}
        client={selectedClient || null}
        onSuccess={() => {
          handleRefresh();
        }}
      />
    </div>
  );
}

export default withAuth(UitstroomTab);