"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus, Search, Download, AlertTriangle, Shield, Activity, Pill,
  Calendar, Clock, MapPin, User, FileText, Filter,
  ChevronDown, Eye, Edit, BadgeCheck, HelpCircle
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { IncidentDialog } from "./_components/IncidentDialog";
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
import { getIncidents, IncidentsParams } from "@/lib/services/incidents";
import {
  Incident,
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
    color: "text-slate-400",
    bgColor: "bg-slate-500/10",
    borderColor: "border-slate-500/30",
    gradient: "from-slate-500/20 to-gray-500/20"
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

export default function IncidentenTab() {
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("alle");
  const [severityFilter, setSeverityFilter] = useState<string>("alle");
  const [statusFilter, setStatusFilter] = useState<string>("alle");
  const [activeTab, setActiveTab] = useState("alle");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedIncident, setSelectedIncident] = useState<Incident | undefined>();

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

  useEffect(() => {
    fetchData();
  }, [fetchData]);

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
    const totaal = filteredIncidents.length;
    const severe = filteredIncidents.filter(i => i.incidentSeverity === "severe").length;
    const moderate = filteredIncidents.filter(i => i.incidentSeverity === "moderate").length;
    const minor = filteredIncidents.filter(i => i.incidentSeverity === "minor").length;
    const pending = filteredIncidents.filter(i => i.status === "pending").length;
    const underInvestigation = filteredIncidents.filter(i => i.status === "under_investigation").length;
    const completed = filteredIncidents.filter(i => i.status === "completed").length;

    return {
      totaal,
      severe,
      moderate,
      minor,
      pending,
      underInvestigation,
      completed,
      severePercentage: totaal > 0 ? Math.round((severe / totaal) * 100) : 0,
      moderatePercentage: totaal > 0 ? Math.round((moderate / totaal) * 100) : 0,
      minorPercentage: totaal > 0 ? Math.round((minor / totaal) * 100) : 0,
      openPercentage: totaal > 0 ? Math.round(((pending + underInvestigation) / totaal) * 100) : 0,
    };
  }, [filteredIncidents]);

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
          <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-orange-200 bg-clip-text text-transparent">
            Incident Management
          </h1>
          <p className="text-slate-400 mt-2">
            Overzicht van alle geregistreerde incidenten
          </p>
        </div>
        <div className="flex items-center gap-3">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="border-slate-700 text-slate-300 hover:text-white">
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
                <FileText className="h-4 w-4 mr-2" />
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
        <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400">Totaal Incidenten</p>
                <p className="text-3xl font-bold text-white mt-2">{pagination.totalCount || stats.totaal}</p>
                <p className="text-xs text-slate-500 mt-1">{stats.pending} nieuwe</p>
              </div>
              <div className="p-3 rounded-xl bg-gradient-to-r from-orange-500/20 to-amber-500/20">
                <AlertTriangle className="h-6 w-6 text-orange-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400">Hoge Ernst</p>
                <p className="text-3xl font-bold text-white mt-2">{stats.severe}</p>
                <div className="flex items-center gap-2 mt-1">
                  <div className="h-1.5 flex-1 bg-slate-800 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${stats.severePercentage}%` }}
                      transition={{ duration: 1, delay: 0.3 }}
                      className="h-full bg-gradient-to-r from-red-500 to-orange-500"
                    />
                  </div>
                  <span className="text-xs text-red-400">{stats.severePercentage}%</span>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-gradient-to-r from-red-500/20 to-orange-500/20">
                <Shield className="h-6 w-6 text-red-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400">In Onderzoek</p>
                <p className="text-3xl font-bold text-white mt-2">{stats.underInvestigation}</p>
                <div className="flex items-center gap-2 mt-1">
                  <div className="h-1.5 flex-1 bg-slate-800 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${stats.openPercentage}%` }}
                      transition={{ duration: 1, delay: 0.4 }}
                      className="h-full bg-gradient-to-r from-amber-500 to-yellow-500"
                    />
                  </div>
                  <span className="text-xs text-amber-400">{stats.openPercentage}%</span>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-gradient-to-r from-amber-500/20 to-yellow-500/20">
                <Activity className="h-6 w-6 text-amber-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400">Afgerond</p>
                <p className="text-3xl font-bold text-white mt-2">{stats.completed}</p>
                <p className="text-xs text-slate-500 mt-1">
                  {stats.totaal > 0 ? Math.round((stats.completed / stats.totaal) * 100) : 0}% opgelost
                </p>
              </div>
              <div className="p-3 rounded-xl bg-gradient-to-r from-green-500/20 to-emerald-500/20">
                <BadgeCheck className="h-6 w-6 text-green-400" />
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
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
            <Input
              placeholder="Zoek op cliënt naam..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500"
            />
          </div>

          <div className="flex gap-3">
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-full md:w-[180px] bg-slate-800/50 border-slate-700 text-white">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent className="bg-slate-900 border-slate-700">
                <SelectItem value="alle" className="text-white hover:bg-slate-800">
                  Alle types
                </SelectItem>
                {Object.entries(typeConfig).map(([key, config]) => (
                  <SelectItem key={key} value={key} className="text-white hover:bg-slate-800">
                    <div className="flex items-center gap-2">
                      <config.icon className={`h-4 w-4 ${config.color}`} />
                      {config.label}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={severityFilter} onValueChange={setSeverityFilter}>
              <SelectTrigger className="w-full md:w-[180px] bg-slate-800/50 border-slate-700 text-white">
                <AlertTriangle className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Ernst" />
              </SelectTrigger>
              <SelectContent className="bg-slate-900 border-slate-700">
                <SelectItem value="alle" className="text-white hover:bg-slate-800">
                  Alle ernst
                </SelectItem>
                {Object.entries(severityConfig).map(([key, config]) => (
                  <SelectItem key={key} value={key} className="text-white hover:bg-slate-800">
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
              <SelectTrigger className="w-full md:w-[180px] bg-slate-800/50 border-slate-700 text-white">
                <Activity className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent className="bg-slate-900 border-slate-700">
                <SelectItem value="alle" className="text-white hover:bg-slate-800">
                  Alle statussen
                </SelectItem>
                {Object.entries(statusConfig).map(([key, config]) => (
                  <SelectItem key={key} value={key} className="text-white hover:bg-slate-800">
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
                  <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800 overflow-hidden hover:border-orange-500/30 transition-all duration-300">
                    <CardContent className="p-0">
                      <div className="flex">
                        {/* Severity Sidebar */}
                        <div className={`w-1.5 ${severityConf?.bgColor || 'bg-slate-500/10'}`} />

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
                                      <h3 className="text-xl font-semibold text-white group-hover:text-orange-300 transition-colors">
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
                                    <div className="flex items-center gap-4 text-sm text-slate-400">
                                      <div className="flex items-center gap-1">
                                        <Calendar className="h-3.5 w-3.5" />
                                        {formatShortDate(incident.incidentDate)}
                                      </div>
                                      <Separator orientation="vertical" className="h-4 bg-slate-700" />
                                      <div className="flex items-center gap-1">
                                        <Clock className="h-3.5 w-3.5" />
                                        {incident.incidentTime}
                                      </div>
                                      <Separator orientation="vertical" className="h-4 bg-slate-700" />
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
                                      <p className="text-sm font-medium text-slate-400">Coördinator</p>
                                    </div>
                                    <p className="font-semibold text-white">{getCoordinatorFullName(incident)}</p>
                                  </div>

                                  <div className="space-y-2">
                                    <div className="flex items-center gap-2">
                                      <FileText className="h-4 w-4 text-blue-400" />
                                      <p className="text-sm font-medium text-slate-400">Beschrijving</p>
                                    </div>
                                    <div className="p-3 bg-slate-800/30 rounded-lg border border-slate-700">
                                      <p className="text-slate-300 text-sm leading-relaxed line-clamp-3">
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
                                        <p className="text-sm font-medium text-slate-400">Andere Betrokkenen</p>
                                      </div>
                                      <p className="text-slate-300 text-sm">{incident.otherParties}</p>
                                    </div>
                                  )}

                                  <div className="space-y-2">
                                    <div className="flex items-center gap-2">
                                      <BadgeCheck className="h-4 w-4 text-green-400" />
                                      <p className="text-sm font-medium text-slate-400">Genomen Actie</p>
                                    </div>
                                    <div className="p-3 bg-slate-800/30 rounded-lg border border-slate-700">
                                      <p className="text-slate-300 text-sm leading-relaxed line-clamp-3">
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
                                  setDialogOpen(true);
                                }}
                                variant="outline"
                                size="sm"
                                className="flex-1 lg:flex-none bg-slate-800/50 text-slate-300 border-slate-700 hover:bg-slate-700 hover:text-white"
                              >
                                <Edit className="h-3.5 w-3.5 mr-2" />
                                Bewerken
                              </Button>
                              <Button
                                onClick={() => alert(`Details voor ${getClientFullName(incident)}`)}
                                variant="outline"
                                size="sm"
                                className="flex-1 lg:flex-none bg-slate-800/50 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/10 hover:text-emerald-300"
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
            className="border-slate-700 text-slate-300"
          >
            Vorige
          </Button>
          <span className="text-slate-400 px-4">
            Pagina {pagination.page} van {pagination.totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
            disabled={pagination.page >= pagination.totalPages}
            className="border-slate-700 text-slate-300"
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
        }}
      />
    </div>
  );
}