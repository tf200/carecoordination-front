"use client";

import withAuth from "@/common/hocs/with-auth";
import { useState, useMemo, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Clock,
  AlertCircle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  FileText,
  Users,
  Calendar,
  MapPin,
  Shield,
  Home,
  Heart,
  Stethoscope,
  Filter,
  ChevronDown,
  Phone,
  User,
  ExternalLink,
  FileUser,
  UserPlus,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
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
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { EmptyState, LoadingState, ErrorState } from "@/components/ui/list-states";
import { PaginationFooter } from "@/components/ui/pagination-footer";
import { getWaitingListClients, getWaitingListStats } from "@/lib/services/waiting-list";
import {
  WaitingListClient,
  WaitlistStats,
  CareType,
  WaitingListPriority,
  careTypeConfig,
  genderConfig,
  priorityConfig,
  getFullName,
  getCoordinatorFullName,
  getInitials,
  formatDate,
  getDaysSinceCreated,
} from "./types";
import { MoveToCareDialog } from "./_components/move-to-care-dialog";

// Icon mapping for care types
const careTypeIcons: Record<CareType, typeof Shield> = {
  protected_living: Shield,
  semi_independent_living: Home,
  independent_assisted_living: Users,
  ambulatory_care: Stethoscope,
};

// Icon mapping for priorities
const priorityIcons: Record<WaitingListPriority, typeof AlertCircle> = {
  high: AlertCircle,
  normal: Clock,
  low: CheckCircle2,
};

// Helper to get wait time color
const getWaitTimeColor = (days: number): string => {
  if (days > 60) return "text-red-400";
  if (days > 30) return "text-amber-400";
  return "text-blue-400";
};

const getWaitTimeLabel = (days: number): string => {
  if (days > 60) return "Lange wachttijd";
  if (days > 30) return "Gemiddelde wachttijd";
  return "Korte wachttijd";
};

function WachtlijstPage() {
  // API state
  const [clients, setClients] = useState<WaitingListClient[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 10,
    totalCount: 0,
    totalPages: 0,
  });
  const [moveInCareClient, setMoveInCareClient] = useState<WaitingListClient | null>(null);
  const [statsData, setStatsData] = useState<WaitlistStats | null>(null);

  // Filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const [careTypeFilter, setCareTypeFilter] = useState<string>("all");

  // Fetch waiting list clients from API
  const fetchClients = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await getWaitingListClients({
        page: pagination.page,
        page_size: pagination.pageSize,
        search: searchQuery || undefined,
        priority: priorityFilter === "all" ? undefined : (priorityFilter as WaitingListPriority),
        care_type: careTypeFilter === "all" ? undefined : (careTypeFilter as CareType),
      });
      setClients(response.data || []);
      setPagination((prev) => ({
        ...prev,
        totalCount: response.totalCount,
        totalPages: response.totalPages,
      }));
    } catch (err) {
      console.error("Failed to fetch waiting list clients:", err);
      setError("Er is een fout opgetreden bij het ophalen van de wachtlijst.");
      setClients([]);
    } finally {
      setIsLoading(false);
    }
  }, [pagination.page, pagination.pageSize, searchQuery, priorityFilter, careTypeFilter]);


  // Fetch stats separately
  const fetchStats = useCallback(async () => {
    try {
      const stats = await getWaitingListStats();
      setStatsData(stats);
    } catch (err) {
      console.error("Failed to fetch waiting list stats:", err);
    }
  }, []);

  // Fetch on mount and when filters change
  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      fetchClients();
    }, 300);
    return () => clearTimeout(debounceTimer);
  }, [fetchClients]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  // Reset page when filters change
  useEffect(() => {
    setPagination((prev) => ({ ...prev, page: 1 }));
  }, [searchQuery, priorityFilter, careTypeFilter]);

  // Calculate statistics from current page data
  // Calculate statistics
  const stats = useMemo(() => {
    if (statsData) {
      return {
        total: statsData.totalCount,
        high: statsData.countsByPriority.high,
        normal: statsData.countsByPriority.normal,
        low: statsData.countsByPriority.low,
        avgWaitDays: statsData.averageDaysWaiting,
        highPercentage:
          statsData.totalCount > 0
            ? Math.round((statsData.countsByPriority.high / statsData.totalCount) * 100)
            : 0,
      };
    }

    const high = clients.filter((i) => i.waitingListPriority === "high").length;
    const normal = clients.filter((i) => i.waitingListPriority === "normal").length;
    const low = clients.filter((i) => i.waitingListPriority === "low").length;

    const avgWaitDays =
      clients.length > 0
        ? Math.round(
          clients.reduce((sum, i) => sum + getDaysSinceCreated(i.createdAt), 0) /
          clients.length
        )
        : 0;

    return {
      total: pagination.totalCount,
      high,
      normal,
      low,
      avgWaitDays,
      highPercentage:
        pagination.totalCount > 0
          ? Math.round((high / clients.length) * 100)
          : 0,
    };
  }, [clients, pagination.totalCount, statsData]);

  const handlePageChange = (newPage: number) => {
    setPagination((prev) => ({ ...prev, page: newPage }));
  };

  const handleExport = (type: "excel" | "pdf") => {
    const dataToExport = clients.map((item) => ({
      Naam: getFullName(item),
      BSN: item.bsn,
      Geboortedatum: formatDate(item.dateOfBirth),
      Geslacht: genderConfig[item.gender].label,
      Telefoon: item.phoneNumber || "-",
      Zorgvorm: careTypeConfig[item.careType].label,
      Prioriteit: priorityConfig[item.waitingListPriority].label,
      Locatie: item.locationName,
      Coördinator: getCoordinatorFullName(item),
      "Verwijzende Organisatie": item.referringOrgName || "-",
      "Op wachtlijst sinds": formatDate(item.createdAt),
      Aandachtsgebieden: item.focusAreas || "-",
    }));

    alert(
      `${type === "excel" ? "Excel" : "PDF"} export gestart voor ${dataToExport.length} items`
    );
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
            Wachtlijst Beheer
          </h1>
          <p className="text-muted-foreground mt-2">
            Overzicht van alle cliënten op de wachtlijst
          </p>
        </div>
        <div className="flex items-center gap-3">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                className="border-border text-foreground hover:bg-accent hover:text-accent-foreground"
              >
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
        </div>
      </motion.div>

      {/* Stats Overview */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        <Card className="bg-card border-border">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Totaal op Wachtlijst</p>
                <p className="text-3xl font-bold text-foreground mt-2">
                  {stats.total}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {clients.length} weergegeven
                </p>
              </div>
              <div className="p-3 rounded-xl bg-gradient-to-r from-blue-100 to-cyan-100 dark:from-blue-500/20 dark:to-cyan-500/20">
                <Users className="h-6 w-6 text-blue-500 dark:text-blue-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Gemiddelde Wachttijd</p>
                <p className="text-3xl font-bold text-foreground mt-2">
                  {stats.avgWaitDays}d
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <div className="h-1.5 flex-1 bg-muted/50 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{
                        width: `${Math.min(stats.avgWaitDays, 100)}%`,
                      }}
                      transition={{ duration: 1, delay: 0.3 }}
                      className="h-full bg-gradient-to-r from-amber-500 to-orange-500"
                    />
                  </div>
                  <span className="text-xs text-amber-500 dark:text-amber-400">
                    {(stats.avgWaitDays / 30).toFixed(1)} maand
                  </span>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-gradient-to-r from-amber-100 to-orange-100 dark:from-amber-500/20 dark:to-orange-500/20">
                <Clock className="h-6 w-6 text-amber-500 dark:text-amber-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Hoge Prioriteit</p>
                <p className="text-3xl font-bold text-foreground mt-2">
                  {stats.high}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <div className="h-1.5 flex-1 bg-muted/50 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${stats.highPercentage}%` }}
                      transition={{ duration: 1, delay: 0.4 }}
                      className="h-full bg-gradient-to-r from-red-500 to-pink-500"
                    />
                  </div>
                  <span className="text-xs text-red-500 dark:text-red-400">
                    {stats.highPercentage}%
                  </span>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-gradient-to-r from-red-100 to-pink-100 dark:from-red-500/20 dark:to-pink-500/20">
                <AlertCircle className="h-6 w-6 text-red-500 dark:text-red-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Per Prioriteit</p>
                <div className="flex items-center gap-3 mt-3">
                  <div className="text-center">
                    <p className="text-lg font-bold text-red-500 dark:text-red-400">
                      {stats.high}
                    </p>
                    <p className="text-xs text-muted-foreground">Hoog</p>
                  </div>
                  <div className="text-center">
                    <p className="text-lg font-bold text-blue-500 dark:text-blue-400">
                      {stats.normal}
                    </p>
                    <p className="text-xs text-muted-foreground">Normaal</p>
                  </div>
                  <div className="text-center">
                    <p className="text-lg font-bold text-muted-foreground">
                      {stats.low}
                    </p>
                    <p className="text-xs text-muted-foreground">Laag</p>
                  </div>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-gradient-to-r from-purple-100 to-pink-100 dark:from-purple-500/20 dark:to-pink-500/20">
                <Heart className="h-6 w-6 text-purple-500 dark:text-purple-400" />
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
              placeholder="Zoek op naam, BSN, locatie of verwijzer..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-muted/50 border-input text-foreground placeholder:text-muted-foreground"
            />
          </div>

          <div className="flex gap-3">
            <Select value={priorityFilter} onValueChange={setPriorityFilter}>
              <SelectTrigger className="w-full md:w-[180px] bg-muted/50 border-input text-foreground">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Prioriteit" />
              </SelectTrigger>
              <SelectContent className="bg-card border-border">
                <SelectItem
                  value="all"
                  className="text-foreground hover:bg-accent"
                >
                  Alle prioriteiten
                </SelectItem>
                <SelectItem
                  value="high"
                  className="text-foreground hover:bg-accent"
                >
                  Hoog
                </SelectItem>
                <SelectItem
                  value="normal"
                  className="text-foreground hover:bg-accent"
                >
                  Normaal
                </SelectItem>
                <SelectItem
                  value="low"
                  className="text-foreground hover:bg-accent"
                >
                  Laag
                </SelectItem>
              </SelectContent>
            </Select>

            <Select value={careTypeFilter} onValueChange={setCareTypeFilter}>
              <SelectTrigger className="w-full md:w-[220px] bg-muted/50 border-input text-foreground">
                <Heart className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Zorgtype" />
              </SelectTrigger>
              <SelectContent className="bg-card border-border">
                <SelectItem
                  value="all"
                  className="text-foreground hover:bg-accent"
                >
                  Alle zorgtypes
                </SelectItem>
                <SelectItem
                  value="protected_living"
                  className="text-foreground hover:bg-accent"
                >
                  Beschermd Wonen
                </SelectItem>
                <SelectItem
                  value="semi_independent_living"
                  className="text-foreground hover:bg-accent"
                >
                  Semi-zelfstandig Wonen
                </SelectItem>
                <SelectItem
                  value="independent_assisted_living"
                  className="text-foreground hover:bg-accent"
                >
                  Begeleid Zelfstandig Wonen
                </SelectItem>
                <SelectItem
                  value="ambulatory_care"
                  className="text-foreground hover:bg-accent"
                >
                  Ambulante Zorg
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </motion.div>

      {/* Wachtlijst Items Grid */}
      <AnimatePresence>
        <div className="grid grid-cols-1 gap-4">
          {isLoading ? (
            <LoadingState
              title="Laden..."
              description="Wachtlijst wordt opgehaald"
            />
          ) : error ? (
            <ErrorState message={error} onRetry={fetchClients} />
          ) : clients.length === 0 ? (
            <EmptyState
              icon={Clock}
              title="Geen cliënten gevonden"
              description="Er zijn geen cliënten die aan de filters voldoen"
            />
          ) : (
            clients.map((item, index) => {
              const priorityConf = priorityConfig[item.waitingListPriority];
              const careTypeConf = careTypeConfig[item.careType];
              const PriorityIcon = priorityIcons[item.waitingListPriority];
              const CareTypeIcon = careTypeIcons[item.careType];
              const initials = getInitials(item.firstName, item.lastName);
              const waitDays = getDaysSinceCreated(item.createdAt);
              const avatarColors = [
                "from-purple-600 to-pink-600",
                "from-blue-600 to-cyan-600",
                "from-emerald-600 to-green-600",
                "from-amber-600 to-orange-600",
              ];
              const colorIndex =
                (item.firstName.charCodeAt(0) + item.lastName.charCodeAt(0)) %
                avatarColors.length;

              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.03 }}
                  whileHover={{ y: -3 }}
                  className="group"
                >
                  <Card className="bg-card border-border overflow-hidden hover:border-sidebar-primary/50 transition-all duration-300">
                    <CardContent className="p-0">
                      <div className="flex">
                        {/* Priority Sidebar */}
                        <div className={`w-1.5 ${priorityConf.bgColor}`} />

                        {/* Main Content */}
                        <div className="flex-1 p-4">
                          <div className="flex flex-col lg:flex-row gap-4">
                            {/* Client Info - Left Column */}
                            <div className="flex-1 space-y-3">
                              <div className="flex items-start justify-between">
                                <div className="space-y-2 w-full">
                                  <div className="flex items-center gap-3">
                                    <Avatar className="h-12 w-12 border-2 border-purple-500/30">
                                      <AvatarFallback
                                        className={`bg-gradient-to-r ${avatarColors[colorIndex]} text-white font-semibold text-sm`}
                                      >
                                        {initials}
                                      </AvatarFallback>
                                    </Avatar>
                                    <div>
                                      <div className="flex items-center gap-2 flex-wrap">
                                        <h3 className="text-lg font-semibold text-foreground group-hover:text-primary transition-colors leading-none">
                                          {getFullName(item)}
                                        </h3>
                                        <Badge
                                          variant="outline"
                                          className={`border ${priorityConf.borderColor} ${priorityConf.color} gap-1 px-2 py-0.5 text-xs h-5`}
                                        >
                                          <PriorityIcon className="h-3 w-3" />
                                          {priorityConf.label}
                                        </Badge>
                                        <Badge
                                          variant="outline"
                                          className="border-border text-muted-foreground text-xs px-2 py-0.5 h-5"
                                        >
                                          {genderConfig[item.gender].label}
                                        </Badge>
                                      </div>

                                      <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                          <FileUser className="h-3 w-3" />
                                          <span className="tabular-nums">{item.bsn}</span>
                                        </div>
                                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                          <Calendar className="h-3 w-3" />
                                          {formatDate(item.dateOfBirth)}
                                        </div>
                                        <div className="w-px h-3 bg-border mx-1" />
                                        <Badge
                                          className={`${careTypeConf.bgColor} ${careTypeConf.color} gap-1 px-2 py-0 text-[10px] h-5`}
                                        >
                                          <CareTypeIcon className="h-3 w-3" />
                                          {careTypeConf.label}
                                        </Badge>
                                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                          <MapPin className="h-3 w-3" />
                                          {item.locationName}
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>

                              {/* Details Grid */}
                              <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-2 pt-2">
                                <div className="space-y-0.5">
                                  <p className="text-[10px] uppercase font-bold text-muted-foreground flex items-center gap-1.5">
                                    <Phone className="h-3 w-3" />
                                    Telefoon
                                  </p>
                                  <p className="text-sm font-medium text-foreground">
                                    {item.phoneNumber || "-"}
                                  </p>
                                </div>
                                <div className="space-y-0.5">
                                  <p className="text-[10px] uppercase font-bold text-muted-foreground flex items-center gap-1.5">
                                    <User className="h-3 w-3" />
                                    Coördinator
                                  </p>
                                  <p className="text-sm font-medium text-foreground">
                                    {getCoordinatorFullName(item)}
                                  </p>
                                </div>
                                <div className="space-y-0.5">
                                  <p className="text-[10px] uppercase font-bold text-muted-foreground flex items-center gap-1.5">
                                    <ExternalLink className="h-3 w-3" />
                                    Verwijzer
                                  </p>
                                  <p className="text-sm font-medium text-foreground">
                                    {item.referringOrgName || "-"}
                                  </p>
                                </div>
                                <div className="space-y-0.5">
                                  <p className="text-[10px] uppercase font-bold text-muted-foreground flex items-center gap-1.5">
                                    <Clock className="h-3 w-3" />
                                    Aangemeld
                                  </p>
                                  <p className="text-sm font-medium text-foreground">
                                    {formatDate(item.createdAt)}
                                  </p>
                                </div>
                              </div>

                              {/* Focus Areas and Notes Blocks */}
                              {(item.focusAreas || item.notes) && (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-border">
                                  {item.focusAreas && (
                                    <div>
                                      <p className="text-[10px] uppercase font-bold text-muted-foreground mb-0.5">
                                        Aandachtsgebieden
                                      </p>
                                      <p className="text-xs text-purple-300 line-clamp-1">
                                        {item.focusAreas}
                                      </p>
                                    </div>
                                  )}
                                  {item.notes && (
                                    <div>
                                      <p className="text-[10px] uppercase font-bold text-muted-foreground mb-0.5">
                                        Opmerkingen
                                      </p>
                                      <p className="text-xs text-amber-300 line-clamp-1">
                                        {item.notes}
                                      </p>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>

                            {/* Right Column: Compact Actions and Wait Time */}
                            <div className="flex flex-col gap-3 lg:w-[200px] lg:shrink-0 lg:border-l lg:border-border lg:pl-4 justify-center">
                              <Button
                                size="sm"
                                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 shadow-sm shadow-purple-500/20 h-9"
                                onClick={() => setMoveInCareClient(item)}
                              >
                                <UserPlus className="h-3.5 w-3.5 mr-2" />
                                Naar Zorg
                              </Button>

                              <div className="bg-muted/30 rounded-lg p-2 border border-border">
                                <div className="flex items-center justify-between mb-1">
                                  <span className="text-[10px] uppercase font-bold text-muted-foreground flex items-center gap-1">
                                    <Clock className="h-3 w-3" /> Wachttijd
                                  </span>
                                  <span className={`text-sm font-bold ${getWaitTimeColor(waitDays)}`}>
                                    {waitDays} dgn
                                  </span>
                                </div>
                                <div className="w-full bg-muted h-1.5 rounded-full overflow-hidden">
                                  <div
                                    className={`h-full ${waitDays > 60 ? 'bg-red-500' : waitDays > 30 ? 'bg-amber-500' : 'bg-blue-500'}`}
                                    style={{ width: `${Math.min(waitDays, 100)}%` }}
                                  />
                                </div>
                                <p className={`text-[10px] mt-1 text-center ${getWaitTimeColor(waitDays)} opacity-80`}>
                                  {getWaitTimeLabel(waitDays)}
                                </p>
                              </div>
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

      <MoveToCareDialog
        open={!!moveInCareClient}
        onOpenChange={(open) => !open && setMoveInCareClient(null)}
        client={moveInCareClient}
        onSuccess={() => {
          fetchClients();
          fetchStats();
        }}
      />

      {/* Pagination Footer */}
      {!isLoading && !error && (
        <PaginationFooter
          currentPage={pagination.page}
          totalPages={pagination.totalPages}
          totalItems={pagination.totalCount}
          itemsOnPage={clients.length}
          onPageChange={handlePageChange}
          itemLabel="cliënten"
        />
      )}
    </div>
  );
}

export default withAuth(WachtlijstPage);