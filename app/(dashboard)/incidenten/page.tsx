"use client";

import withAuth from "@/common/hocs/with-auth";
import { useState, useMemo, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus, Search, Download, AlertTriangle, Shield, Activity, Pill,
  Calendar, Clock, MapPin, User, FileText, Filter,
  ChevronDown, Eye, Edit, BadgeCheck, HelpCircle, Trash2
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { IncidentDialog } from "./_components/IncidentDialog";
import { ViewIncidentDialog } from "./_components/ViewIncidentDialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useSnackbar } from "notistack";
import { LoadingState, EmptyState, ErrorState } from "@/components/ui/list-states";
import { DeleteConfirmDialog } from "@/components/ui/delete-confirm-dialog";
import { getIncidents, getIncidentStats, deleteIncident, IncidentsParams } from "@/lib/services/incidents";
import {
  Incident,
  IncidentStats,
  IncidentType,
  IncidentSeverity,
  IncidentStatus,
  IncidentTypeLabels,
  IncidentSeverityLabels,
  IncidentStatusLabels,
  getClientFullName,
  getCoordinatorFullName,
  formatShortDate,
} from "./types";

// Type config for UI display
const typeConfig: Record<IncidentType, {
  label: string;
  icon: typeof AlertTriangle;
  color: string;
  bgColor: string;
  borderColor: string;
  gradient: string;
}> = {
  aggression: {
    label: IncidentTypeLabels.aggression,
    icon: AlertTriangle,
    color: "text-red-400",
    bgColor: "bg-red-500/10",
    borderColor: "border-red-500/30",
    gradient: "from-red-500/20 to-orange-500/20"
  },
  medical_emergency: {
    label: IncidentTypeLabels.medical_emergency,
    icon: Pill,
    color: "text-blue-400",
    bgColor: "bg-blue-500/10",
    borderColor: "border-blue-500/30",
    gradient: "from-blue-500/20 to-cyan-500/20"
  },
  safety_concern: {
    label: IncidentTypeLabels.safety_concern,
    icon: Shield,
    color: "text-orange-400",
    bgColor: "bg-orange-500/10",
    borderColor: "border-orange-500/30",
    gradient: "from-orange-500/20 to-amber-500/20"
  },
  unwanted_behavior: {
    label: IncidentTypeLabels.unwanted_behavior,
    icon: Activity,
    color: "text-purple-400",
    bgColor: "bg-purple-500/10",
    borderColor: "border-purple-500/30",
    gradient: "from-purple-500/20 to-pink-500/20"
  },
  other: {
    label: IncidentTypeLabels.other,
    icon: HelpCircle,
    color: "text-muted-foreground",
    bgColor: "bg-muted/10",
    borderColor: "border-muted/30",
    gradient: "from-muted/20 to-muted/20"
  },
};

// Severity config for UI display
const severityConfig: Record<IncidentSeverity, {
  label: string;
  variant: "outline" | "secondary" | "destructive";
  color: string;
  bgColor: string;
  borderColor: string;
}> = {
  minor: {
    label: IncidentSeverityLabels.minor,
    variant: "outline",
    color: "text-green-400",
    bgColor: "bg-green-500/10",
    borderColor: "border-green-500/30"
  },
  moderate: {
    label: IncidentSeverityLabels.moderate,
    variant: "secondary",
    color: "text-amber-400",
    bgColor: "bg-amber-500/10",
    borderColor: "border-amber-500/30"
  },
  severe: {
    label: IncidentSeverityLabels.severe,
    variant: "destructive",
    color: "text-red-400",
    bgColor: "bg-red-500/10",
    borderColor: "border-red-500/30"
  },
};

// Status config for UI display
const statusConfig: Record<IncidentStatus, {
  label: string;
  variant: "default" | "secondary" | "outline";
  color: string;
  bgColor: string;
  borderColor: string;
}> = {
  pending: {
    label: IncidentStatusLabels.pending,
    variant: "default",
    color: "text-blue-400",
    bgColor: "bg-blue-500/10",
    borderColor: "border-blue-500/30"
  },
  under_investigation: {
    label: IncidentStatusLabels.under_investigation,
    variant: "secondary",
    color: "text-amber-400",
    bgColor: "bg-amber-500/10",
    borderColor: "border-amber-500/30"
  },
  completed: {
    label: IncidentStatusLabels.completed,
    variant: "outline",
    color: "text-green-400",
    bgColor: "bg-green-500/10",
    borderColor: "border-green-500/30"
  },
};

function IncidentenTab() {
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("alle");
  const [severityFilter, setSeverityFilter] = useState<string>("alle");
  const [statusFilter, setStatusFilter] = useState<string>("alle");
  const [activeTab, setActiveTab] = useState("alle");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [selectedIncident, setSelectedIncident] = useState<Incident | undefined>();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [incidentToDelete, setIncidentToDelete] = useState<Incident | null>(null);

  // Data state
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 10,
    totalCount: 0,
    totalPages: 0,
  });
  const [statsData, setStatsData] = useState<IncidentStats | null>(null);

  const { enqueueSnackbar } = useSnackbar();

  // Fetch data from API
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const params: IncidentsParams = {
        page: pagination.page,
        page_size: pagination.pageSize,
        search: debouncedSearch || undefined,
        status: statusFilter !== "alle" ? statusFilter as IncidentStatus : undefined,
      };

      const response = await getIncidents(params);
      setIncidents(response.data || []);
      setPagination(prev => ({
        ...prev,
        totalCount: response.totalCount,
        totalPages: response.totalPages,
      }));
    } catch (err) {
      console.error("Error fetching incidents:", err);
      setError("Kon incidenten niet ophalen");
      enqueueSnackbar("Fout bij ophalen van incidenten", { variant: "error" });
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.pageSize, debouncedSearch, statusFilter, enqueueSnackbar]);

  const fetchStats = useCallback(async () => {
    try {
      const stats = await getIncidentStats();
      setStatsData(stats);
    } catch (err) {
      console.error("Error fetching incident stats:", err);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setPagination(prev => ({ ...prev, page: 1 }));
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Client-side filtering for type and severity (since API may not support these filters)
  const filteredIncidents = useMemo(() => {
    return incidents.filter((incident) => {
      const matchesType = typeFilter === "alle" || incident.incidentType === typeFilter;
      const matchesSeverity = severityFilter === "alle" || incident.incidentSeverity === severityFilter;
      const matchesTab = activeTab === "alle" || incident.incidentSeverity === activeTab;
      return matchesType && matchesSeverity && matchesTab;
    });
  }, [incidents, typeFilter, severityFilter, activeTab]);

  // Calculate stats
  const stats = useMemo(() => {
    if (statsData) {
      return {
        totalCount: statsData.totalCount,
        countsBySeverity: statsData.countsBySeverity,
        countsByStatus: statsData.countsByStatus,
        countsByType: statsData.countsByType,
      };
    }

    const countsBySeverity = {
      minor: filteredIncidents.filter(i => i.incidentSeverity === "minor").length,
      moderate: filteredIncidents.filter(i => i.incidentSeverity === "moderate").length,
      severe: filteredIncidents.filter(i => i.incidentSeverity === "severe").length,
    };

    const countsByStatus = {
      pending: filteredIncidents.filter(i => i.status === "pending").length,
      underInvestigation: filteredIncidents.filter(i => i.status === "under_investigation").length,
      completed: filteredIncidents.filter(i => i.status === "completed").length,
    };

    const countsByType = {
      aggression: filteredIncidents.filter(i => i.incidentType === "aggression").length,
      medicalEmergency: filteredIncidents.filter(i => i.incidentType === "medical_emergency").length,
      safetyConcern: filteredIncidents.filter(i => i.incidentType === "safety_concern").length,
      unwantedBehavior: filteredIncidents.filter(i => i.incidentType === "unwanted_behavior").length,
      other: filteredIncidents.filter(i => i.incidentType === "other").length,
    };

    return {
      totalCount: filteredIncidents.length,
      countsBySeverity,
      countsByStatus,
      countsByType,
    };
  }, [filteredIncidents, statsData]);

  const handleExport = (type: "excel" | "pdf") => {
    const dataToExport = filteredIncidents.map((incident) => ({
      "Cliënt": getClientFullName(incident),
      "Datum": formatShortDate(incident.incidentDate),
      "Tijd": incident.incidentTime,
      "Type": typeConfig[incident.incidentType]?.label || incident.incidentType,
      "Ernst": severityConfig[incident.incidentSeverity]?.label || incident.incidentSeverity,
      "Status": statusConfig[incident.status]?.label || incident.status,
      "Locatie": incident.locationName,
      "Coördinator": getCoordinatorFullName(incident),
      "Beschrijving": incident.incidentDescription,
      "Genomen Actie": incident.actionTaken,
    }));

    alert(`${type === "excel" ? "Excel" : "PDF"} export gestart voor ${dataToExport.length} incidenten`);
    console.log("Export data:", dataToExport);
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
            Incident Management
          </h1>
          <p className="text-muted-foreground mt-2">
            Overzicht van alle geregistreerde incidenten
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
                <FileText className="h-4 w-4 mr-2" />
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
              setSelectedIncident(undefined);
              setDialogOpen(true);
            }}
            className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white"
          >
            <Plus className="h-4 w-4 mr-2" />
            Nieuw Incident
          </Button>
        </div>
      </motion.div>

      {/* Stats Overview */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        {/* Total Count */}
        <Card className="bg-card border-border">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-sm text-muted-foreground">Totaal Incidenten</p>
                <p className="text-3xl font-bold text-foreground mt-1">{stats.totalCount}</p>
              </div>
              <div className="p-3 rounded-xl bg-orange-500/20">
                <AlertTriangle className="h-6 w-6 text-orange-400" />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Bekijk alle incidenten</span>
                <span>100%</span>
              </div>
              <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-orange-500 to-amber-500 w-full" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Severity Breakdown */}
        <Card className="bg-card border-border">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-muted-foreground font-medium">Ernst Verdeling</p>
              <Shield className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="space-y-3">
              {[
                { label: "Laag", count: stats.countsBySeverity.minor, color: "bg-green-500" },
                { label: "Middel", count: stats.countsBySeverity.moderate, color: "bg-yellow-500" },
                { label: "Hoog", count: stats.countsBySeverity.severe, color: "bg-red-500" },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${item.color}`} />
                    <span className="text-sm text-muted-foreground">{item.label}</span>
                  </div>
                  <span className="text-sm font-bold text-foreground">{item.count}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Status Breakdown */}
        <Card className="bg-card border-border">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-muted-foreground font-medium">Status Verdeling</p>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="space-y-3">
              {[
                { label: "Nieuw", count: stats.countsByStatus.pending, color: "bg-blue-500" },
                { label: "In Onderzoek", count: stats.countsByStatus.underInvestigation, color: "bg-amber-500" },
                { label: "Afgerond", count: stats.countsByStatus.completed, color: "bg-green-500" },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${item.color}`} />
                    <span className="text-sm text-muted-foreground">{item.label}</span>
                  </div>
                  <span className="text-sm font-bold text-foreground">{item.count}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Type Breakdown */}
        <Card className="bg-card border-border">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-muted-foreground font-medium">Type Verdeling</p>
              <Filter className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="space-y-2 max-h-[160px] overflow-y-auto pr-2 custom-scrollbar">
              {[
                { label: "Agressie", count: stats.countsByType.aggression },
                { label: "Medisch", count: stats.countsByType.medicalEmergency },
                { label: "Veiligheid", count: stats.countsByType.safetyConcern },
                { label: "Ongewenst", count: stats.countsByType.unwantedBehavior },
                { label: "Anders", count: stats.countsByType.other },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between py-1">
                  <span className="text-xs text-muted-foreground">{item.label}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-16 h-1.5 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-slate-500 rounded-full"
                        style={{ width: `${stats.totalCount > 0 ? (item.count / stats.totalCount) * 100 : 0}%` }}
                      />
                    </div>
                    <span className="text-xs font-bold text-foreground w-4 text-right">{item.count}</span>
                  </div>
                </div>
              ))}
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
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-full md:w-[180px] bg-muted/50 border-input text-foreground">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent className="bg-card border-border">
                <SelectItem value="alle" className="text-foreground hover:bg-accent hover:text-accent-foreground">
                  Alle types
                </SelectItem>
                {Object.entries(typeConfig).map(([key, config]) => (
                  <SelectItem key={key} value={key} className="text-foreground hover:bg-accent hover:text-accent-foreground">
                    <div className="flex items-center gap-2">
                      <config.icon className={`h-4 w-4 ${config.color}`} />
                      {config.label}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={severityFilter} onValueChange={setSeverityFilter}>
              <SelectTrigger className="w-full md:w-[180px] bg-muted/50 border-input text-foreground">
                <AlertTriangle className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Ernst" />
              </SelectTrigger>
              <SelectContent className="bg-card border-border">
                <SelectItem value="alle" className="text-foreground hover:bg-accent hover:text-accent-foreground">
                  Alle ernst
                </SelectItem>
                {Object.entries(severityConfig).map(([key, config]) => (
                  <SelectItem key={key} value={key} className="text-foreground hover:bg-accent hover:text-accent-foreground">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${config.bgColor.replace('/10', '')}`} />
                      {config.label}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={statusFilter}
              onValueChange={(value) => {
                setStatusFilter(value);
                setPagination(prev => ({ ...prev, page: 1 }));
              }}
            >
              <SelectTrigger className="w-full md:w-[180px] bg-muted/50 border-input text-foreground">
                <Activity className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent className="bg-card border-border">
                <SelectItem value="alle" className="text-foreground hover:bg-accent hover:text-accent-foreground">
                  Alle statussen
                </SelectItem>
                {Object.entries(statusConfig).map(([key, config]) => (
                  <SelectItem key={key} value={key} className="text-foreground hover:bg-accent hover:text-accent-foreground">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${config.bgColor.replace('/10', '')}`} />
                      {config.label}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </motion.div>

      {/* Loading State */}
      {loading && (
        <LoadingState
          title="Incidenten laden..."
          description="Gegevens worden opgehaald"
        />
      )}

      {/* Error State */}
      {error && !loading && (
        <ErrorState
          message={error}
          onRetry={fetchData}
          retryLabel="Opnieuw proberen"
        />
      )}

      {/* Empty State */}
      {!loading && !error && filteredIncidents.length === 0 && (
        <EmptyState
          icon={AlertTriangle}
          title="Geen incidenten gevonden"
          description="Probeer andere zoektermen of filters"
          actionLabel="Nieuw Incident"
          onAction={() => {
            setSelectedIncident(undefined);
            setDialogOpen(true);
          }}
        />
      )}

      {/* Incidents List */}
      {!loading && !error && filteredIncidents.length > 0 && (
        <AnimatePresence>
          <div className="grid grid-cols-1 gap-6">
            {filteredIncidents.map((incident, index) => {
              const typeConf = typeConfig[incident.incidentType];
              const severityConf = severityConfig[incident.incidentSeverity];
              const statusConf = statusConfig[incident.status];
              const TypeIcon = typeConf?.icon || AlertTriangle;

              return (
                <motion.div
                  key={incident.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ y: -5 }}
                  className="group"
                >
                  <Card className="bg-card border-border overflow-hidden hover:border-orange-500/30 transition-all duration-300">
                    <CardContent className="p-0">
                      <div className="flex">
                        {/* Severity Sidebar */}
                        <div className={`w-1.5 ${severityConf?.bgColor || 'bg-muted'}`} />

                        {/* Main Content */}
                        <div className="flex-1 p-6">
                          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                            {/* Main Content */}
                            <div className="flex-1 space-y-4">
                              {/* Header Section */}
                              <div className="space-y-3">
                                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                                  <div className="space-y-2">
                                    <div className="flex items-center gap-3 flex-wrap">
                                      <h3 className="text-xl font-semibold text-foreground group-hover:text-primary transition-colors">
                                        {getClientFullName(incident)}
                                      </h3>
                                      <Badge
                                        variant="outline"
                                        className={`border ${typeConf?.borderColor || ''} ${typeConf?.color || ''} gap-1.5 px-3 py-1`}
                                      >
                                        <TypeIcon className="h-3.5 w-3.5" />
                                        {typeConf?.label || incident.incidentType}
                                      </Badge>
                                      <Badge
                                        variant="outline"
                                        className={`border ${severityConf?.borderColor || ''} ${severityConf?.color || ''} gap-1.5`}
                                      >
                                        Ernst: {severityConf?.label || incident.incidentSeverity}
                                      </Badge>
                                      <Badge
                                        variant="outline"
                                        className={`border ${statusConf?.borderColor || ''} ${statusConf?.color || ''} gap-1.5`}
                                      >
                                        {statusConf?.label || incident.status}
                                      </Badge>
                                    </div>
                                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                      <div className="flex items-center gap-1">
                                        <Calendar className="h-3.5 w-3.5" />
                                        {formatShortDate(incident.incidentDate)}
                                      </div>
                                      <Separator orientation="vertical" className="h-4 bg-border" />
                                      <div className="flex items-center gap-1">
                                        <Clock className="h-3.5 w-3.5" />
                                        {incident.incidentTime}
                                      </div>
                                      <Separator orientation="vertical" className="h-4 bg-border" />
                                      <div className="flex items-center gap-1">
                                        <MapPin className="h-3.5 w-3.5" />
                                        {incident.locationName}
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>

                              {/* Details Grid */}
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-3">
                                  <div className="space-y-2">
                                    <div className="flex items-center gap-2">
                                      <User className="h-4 w-4 text-blue-400" />
                                      <p className="text-sm font-medium text-muted-foreground">Coördinator</p>
                                    </div>
                                    <p className="font-semibold text-foreground">{getCoordinatorFullName(incident)}</p>
                                  </div>

                                  <div className="space-y-2">
                                    <div className="flex items-center gap-2">
                                      <FileText className="h-4 w-4 text-blue-400" />
                                      <p className="text-sm font-medium text-muted-foreground">Beschrijving</p>
                                    </div>
                                    <div className="p-3 bg-muted/50 rounded-lg border border-border">
                                      <p className="text-muted-foreground text-sm leading-relaxed line-clamp-3">
                                        {incident.incidentDescription}
                                      </p>
                                    </div>
                                  </div>
                                </div>

                                <div className="space-y-3">
                                  {incident.otherParties && (
                                    <div className="space-y-2">
                                      <div className="flex items-center gap-2">
                                        <User className="h-4 w-4 text-purple-400" />
                                        <p className="text-sm font-medium text-muted-foreground">Andere Betrokkenen</p>
                                      </div>
                                      <p className="text-muted-foreground text-sm">{incident.otherParties}</p>
                                    </div>
                                  )}

                                  <div className="space-y-2">
                                    <div className="flex items-center gap-2">
                                      <BadgeCheck className="h-4 w-4 text-green-400" />
                                      <p className="text-sm font-medium text-muted-foreground">Genomen Actie</p>
                                    </div>
                                    <div className="p-3 bg-muted/50 rounded-lg border border-border">
                                      <p className="text-muted-foreground text-sm leading-relaxed line-clamp-3">
                                        {incident.actionTaken}
                                      </p>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex lg:flex-col gap-2 lg:min-w-[120px]">
                              <Button
                                onClick={() => {
                                  setSelectedIncident(incident);
                                  setViewDialogOpen(true);
                                }}
                                variant="outline"
                                size="sm"
                                className="flex-1 lg:flex-none border-blue-500/30 text-blue-400 hover:bg-blue-500/10 hover:text-blue-300"
                              >
                                <Eye className="h-3.5 w-3.5 mr-2" />
                                Details
                              </Button>
                              <Button
                                onClick={() => {
                                  setSelectedIncident(incident);
                                  setDialogOpen(true);
                                }}
                                variant="outline"
                                size="sm"
                                className="flex-1 lg:flex-none bg-muted/50 text-muted-foreground border-border hover:bg-muted hover:text-foreground"
                              >
                                <Edit className="h-3.5 w-3.5 mr-2" />
                                Bewerken
                              </Button>
                              <Button
                                onClick={() => {
                                  setIncidentToDelete(incident);
                                  setDeleteDialogOpen(true);
                                }}
                                variant="outline"
                                size="sm"
                                className="flex-1 lg:flex-none bg-red-500/10 text-red-400 border-red-500/30 hover:bg-red-500/20 hover:text-red-300"
                              >
                                <Trash2 className="h-3.5 w-3.5 mr-2" />
                                Verwijder
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </AnimatePresence>
      )}

      {/* Pagination */}
      {!loading && !error && pagination.totalPages > 1 && (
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
            className="border-border text-foreground bg-card"
          >
            Vorige
          </Button>
          <span className="text-muted-foreground px-4">
            Pagina {pagination.page} van {pagination.totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
            disabled={pagination.page >= pagination.totalPages}
            className="border-border text-foreground bg-card"
          >
            Volgende
          </Button>
        </motion.div>
      )}

      <IncidentDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        incident={selectedIncident as any}
        onSuccess={() => {
          fetchData();
          fetchStats();
        }}
      />

      <ViewIncidentDialog
        open={viewDialogOpen}
        onOpenChange={setViewDialogOpen}
        incidentId={selectedIncident?.id}
      />

      <DeleteConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title="Incident verwijderen"
        description="Weet je zeker dat je dit incident wilt verwijderen? Deze actie kan niet ongedaan worden gemaakt."
        itemName={incidentToDelete ? `Incident voor ${getClientFullName(incidentToDelete)}` : undefined}
        onConfirm={async () => {
          if (incidentToDelete) {
            await deleteIncident(incidentToDelete.id);
          }
        }}
        onSuccess={() => {
          setIncidentToDelete(null);
          fetchData();
          fetchStats();
        }}
      />
    </div>
  );
}

export default withAuth(IncidentenTab);