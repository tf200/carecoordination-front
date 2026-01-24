"use client";

import withAuth from "@/common/hocs/with-auth";
import { useState, useMemo, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Download,
  Users,
  MapPin,
  Filter,
  FileSpreadsheet,
  FileText,
  Eye,
  Calendar,
  Clock,
  Shield,
  Home,
  Heart,
  Stethoscope,
  ChevronDown,
  Phone,
  User,
  ExternalLink,
  FileUser,
  AlertCircle,
  CheckCircle,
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
import {
  InCareClient,
  CareType,
  careTypeConfig,
  genderConfig,
  getFullName,
  getCoordinatorFullName,
  getInitials,
  formatDate,
  getDaysInCare,
  getWeeksInCare,
  getDaysUntilEnd,
  getCareEndStatus,
  usesWeeks,
  usesHours,
  InCareStats,
} from "./types";
import { getInCareClients, getInCareStats } from "@/lib/services/in-care";
import { ViewInCareDialog } from "./_components/view-in-care-dialog";

// Icon mapping for care types
const careTypeIcons: Record<CareType, typeof Shield> = {
  protected_living: Shield,
  semi_independent_living: Home,
  independent_assisted_living: Users,
  ambulatory_care: Stethoscope,
};

// Helper for duration display
const getDurationColor = (days: number): string => {
  if (days > 365) return "text-purple-400";
  if (days > 180) return "text-blue-400";
  if (days > 90) return "text-emerald-400";
  return "text-muted-foreground";
};

function InZorgPage() {
  // API state
  const [clients, setClients] = useState<InCareClient[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 10,
    totalCount: 0,
    totalPages: 0,
  });
  const [statsData, setStatsData] = useState<InCareStats | null>(null);

  // Filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [careTypeFilter, setCareTypeFilter] = useState<string>("all");

  // Dialog state
  const [viewDetailsOpen, setViewDetailsOpen] = useState(false);
  const [selectedClient, setSelectedClient] = useState<InCareClient | null>(null);

  // Fetch clients from API
  const fetchClients = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await getInCareClients({
        page: pagination.page,
        page_size: pagination.pageSize,
        search: searchQuery || undefined,
        care_type: careTypeFilter === "all" ? undefined : (careTypeFilter as CareType),
      });
      setClients(response.data || []);
      setPagination((prev) => ({
        ...prev,
        totalCount: response.totalCount,
        totalPages: response.totalPages,
      }));
    } catch (err) {
      console.error("Failed to fetch in-care clients:", err);
      setError("Er is een fout opgetreden bij het ophalen van cliënten in zorg.");
      setClients([]);
    } finally {
      setIsLoading(false);
    }
  }, [pagination.page, pagination.pageSize, searchQuery, careTypeFilter]);

  // Fetch stats separately
  const fetchStats = useCallback(async () => {
    try {
      const stats = await getInCareStats();
      setStatsData(stats);
    } catch (err) {
      console.error("Failed to fetch in-care stats:", err);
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
  }, [searchQuery, careTypeFilter]);

  // Calculate statistics from current page data
  const stats = useMemo(() => {
    if (statsData) {
      return {
        total: statsData.totalCount,
        accommodationClients:
          statsData.countsByCareType.protectedLiving +
          statsData.countsByCareType.semiIndependentLiving +
          statsData.countsByCareType.independentAssistedLiving,
        ambulatoryClients: statsData.countsByCareType.ambulatoryCare,
        avgWeeks: 0, // Not provided by API explicitly, could calculate or remove
        avgHours: 0, // Not provided by API explicitly
        averageDays: Math.round(statsData.averageDaysInCare),
        totalWeeks: 0,
        totalHours: 0,
        endingSoon: 0, // Not provided by API
        expired: 0, // Not provided by API
        byCareType: {
          protected_living: statsData.countsByCareType.protectedLiving,
          semi_independent_living: statsData.countsByCareType.semiIndependentLiving,
          independent_assisted_living: statsData.countsByCareType.independentAssistedLiving,
          ambulatory_care: statsData.countsByCareType.ambulatoryCare,
        }
      };
    }

    const accommodationClients = clients.filter((c) => usesWeeks(c.careType));
    const ambulatoryClients = clients.filter((c) => usesHours(c.careType));

    const totalWeeks = accommodationClients.reduce(
      (sum, c) => sum + (c.weeksInAccommodation || 0),
      0
    );
    const avgWeeks =
      accommodationClients.length > 0
        ? Math.round(totalWeeks / accommodationClients.length)
        : 0;

    const totalHours = ambulatoryClients.reduce(
      (sum, c) => sum + (c.usedAmbulatoryHours || 0),
      0
    );
    const avgHours =
      ambulatoryClients.length > 0
        ? Math.round(totalHours / ambulatoryClients.length)
        : 0;

    const endingSoon = clients.filter((c) => {
      const daysUntil = getDaysUntilEnd(c.careEndDate);
      return daysUntil > 0 && daysUntil <= 30;
    }).length;

    const expired = clients.filter((c) => getDaysUntilEnd(c.careEndDate) <= 0).length;

    const byCareType = {
      protected_living: clients.filter((c) => c.careType === "protected_living").length,
      semi_independent_living: clients.filter(
        (c) => c.careType === "semi_independent_living"
      ).length,
      independent_assisted_living: clients.filter(
        (c) => c.careType === "independent_assisted_living"
      ).length,
      ambulatory_care: clients.filter((c) => c.careType === "ambulatory_care").length,
    };

    return {
      total: pagination.totalCount,
      accommodationClients: accommodationClients.length,
      ambulatoryClients: ambulatoryClients.length,
      avgWeeks,
      avgHours,
      averageDays: 0,
      totalWeeks,
      totalHours,
      endingSoon,
      expired,
      byCareType,
    };
  }, [clients, pagination.totalCount, statsData]);

  const handlePageChange = (newPage: number) => {
    setPagination((prev) => ({ ...prev, page: newPage }));
  };

  const handleExport = (type: "excel" | "pdf") => {
    const dataToExport = clients.map((client) => ({
      Naam: getFullName(client),
      BSN: client.bsn,
      Geboortedatum: formatDate(client.dateOfBirth),
      Geslacht: genderConfig[client.gender].label,
      Telefoon: client.phoneNumber || "-",
      Zorgtype: careTypeConfig[client.careType].label,
      "Start Zorg": formatDate(client.careStartDate),
      "Einde Zorg": formatDate(client.careEndDate),
      Locatie: client.locationName,
      Coördinator: getCoordinatorFullName(client),
      Verwijzer: client.referringOrgName || "-",
      "Weken in Zorg": client.weeksInAccommodation || "-",
      "Gebruikte Uren": client.usedAmbulatoryHours || "-",
    }));

    alert(
      `${type === "excel" ? "Excel" : "PDF"} export gestart voor ${dataToExport.length} cliënten`
    );
    console.log("Export data:", dataToExport);
  };

  const handleViewDetails = (client: InCareClient) => {
    setSelectedClient(client);
    setViewDetailsOpen(true);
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
            Cliënten in Zorg
          </h1>
          <p className="text-muted-foreground mt-2">
            Overzicht van alle actieve cliënten in zorg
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
            <DropdownMenuContent className="bg-popover border-border">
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
        className="grid grid-cols-1 md:grid-cols-3 gap-4"
      >
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-sm text-muted-foreground truncate">Totaal</p>
                <p className="text-4xl font-bold text-foreground mt-2">
                  {stats.total}
                </p>
                <p className="text-[10px] text-muted-foreground truncate">
                  In zorg
                </p>
              </div>
              <div className="p-2 rounded-lg bg-blue-500/20 flex-shrink-0">
                <Users className="h-4 w-4 text-blue-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-sm text-muted-foreground truncate">Zorgduur</p>
                <p className="text-4xl font-bold text-foreground mt-2">
                  {stats.averageDays}
                </p>
                <p className="text-[10px] text-muted-foreground truncate">
                  Gem. dagen
                </p>
              </div>
              <div className="p-2 rounded-lg bg-green-500/20 flex-shrink-0">
                <Clock className="h-4 w-4 text-green-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <p className="text-xs text-muted-foreground font-medium">Verdeling Zorgtypes</p>
                <Badge variant="outline" className="text-[10px] h-5 border-border text-muted-foreground">
                  {stats.byCareType.protected_living + stats.byCareType.semi_independent_living + stats.byCareType.independent_assisted_living + stats.byCareType.ambulatory_care} totaal
                </Badge>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex items-center justify-between bg-muted/50 p-2 rounded-md">
                  <div className="flex items-center gap-2">
                    <Shield className="h-3 w-3 text-purple-400" />
                    <span className="text-xs text-muted-foreground">Beschermd</span>
                  </div>
                  <span className="text-lg font-bold text-foreground">{stats.byCareType.protected_living}</span>
                </div>
                <div className="flex items-center justify-between bg-muted/50 p-2 rounded-md">
                  <div className="flex items-center gap-2">
                    <Home className="h-3 w-3 text-blue-400" />
                    <span className="text-xs text-muted-foreground">Semi-zelf.</span>
                  </div>
                  <span className="text-lg font-bold text-foreground">{stats.byCareType.semi_independent_living}</span>
                </div>
                <div className="flex items-center justify-between bg-muted/50 p-2 rounded-md">
                  <div className="flex items-center gap-2">
                    <Users className="h-3 w-3 text-emerald-400" />
                    <span className="text-xs text-muted-foreground">Beg. Zelf.</span>
                  </div>
                  <span className="text-lg font-bold text-foreground">{stats.byCareType.independent_assisted_living}</span>
                </div>
                <div className="flex items-center justify-between bg-muted/50 p-2 rounded-md">
                  <div className="flex items-center gap-2">
                    <Stethoscope className="h-3 w-3 text-amber-400" />
                    <span className="text-xs text-muted-foreground">Ambulant</span>
                  </div>
                  <span className="text-lg font-bold text-foreground">{stats.byCareType.ambulatory_care}</span>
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
              placeholder="Zoek op naam, BSN, locatie of coördinator..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-muted/50 border-input text-foreground placeholder:text-muted-foreground"
            />
          </div>

          <div className="flex gap-3">
            <Select value={careTypeFilter} onValueChange={setCareTypeFilter}>
              <SelectTrigger className="w-full md:w-[220px] bg-muted/50 border-input text-foreground">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Zorgtype" />
              </SelectTrigger>
              <SelectContent className="bg-popover border-border">
                <SelectItem
                  value="all"
                  className="text-foreground hover:bg-accent hover:text-accent-foreground"
                >
                  Alle zorgtypes
                </SelectItem>
                <SelectItem
                  value="protected_living"
                  className="text-foreground hover:bg-accent hover:text-accent-foreground"
                >
                  Beschermd Wonen
                </SelectItem>
                <SelectItem
                  value="semi_independent_living"
                  className="text-foreground hover:bg-accent hover:text-accent-foreground"
                >
                  Semi-zelfstandig Wonen
                </SelectItem>
                <SelectItem
                  value="independent_assisted_living"
                  className="text-foreground hover:bg-accent hover:text-accent-foreground"
                >
                  Begeleid Zelfstandig Wonen
                </SelectItem>
                <SelectItem
                  value="ambulatory_care"
                  className="text-foreground hover:bg-accent hover:text-accent-foreground"
                >
                  Ambulante Zorg
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </motion.div>

      {/* Clients Grid */}
      <AnimatePresence>
        <div className="grid grid-cols-1 gap-4">
          {isLoading ? (
            <LoadingState
              title="Laden..."
              description="Cliënten worden opgehaald"
            />
          ) : error ? (
            <ErrorState message={error} onRetry={fetchClients} />
          ) : clients.length === 0 ? (
            <EmptyState
              icon={Users}
              title="Geen cliënten gevonden"
              description="Er zijn geen cliënten die aan de filters voldoen"
            />
          ) : (
            clients.map((client, index) => {
              const careTypeConf = careTypeConfig[client.careType];
              const CareTypeIcon = careTypeIcons[client.careType];
              const initials = getInitials(client.firstName, client.lastName);
              const daysInCare = getDaysInCare(client.careStartDate);
              const weeksInCare = getWeeksInCare(client.careStartDate);
              const daysUntilEnd = getDaysUntilEnd(client.careEndDate);
              const endStatus = getCareEndStatus(daysUntilEnd);
              const avatarColors = [
                "from-purple-600 to-pink-600",
                "from-blue-600 to-cyan-600",
                "from-emerald-600 to-green-600",
                "from-amber-600 to-orange-600",
              ];
              const colorIndex =
                (client.firstName.charCodeAt(0) + client.lastName.charCodeAt(0)) %
                avatarColors.length;

              return (
                <motion.div
                  key={client.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.03 }}
                  whileHover={{ y: -3 }}
                  className="group"
                >
                  <Card className="bg-card border-border overflow-hidden hover:border-purple-500/30 transition-all duration-300">
                    <CardContent className="p-0">
                      <div className="flex">
                        {/* Status Sidebar */}
                        <div className={`w-1.5 ${endStatus.bgColor}`} />

                        {/* Main Content */}
                        <div className="flex-1 p-6">
                          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                            {/* Client Info */}
                            <div className="flex-1 space-y-4">
                              <div className="flex items-start justify-between">
                                <div className="space-y-3">
                                  <div className="flex items-center gap-3">
                                    <Avatar className="h-14 w-14 border-2 border-purple-500/30">
                                      <AvatarFallback
                                        className={`bg-gradient-to-r ${avatarColors[colorIndex]} text-white font-semibold`}
                                      >
                                        {initials}
                                      </AvatarFallback>
                                    </Avatar>
                                    <div>
                                      <div className="flex items-center gap-3 flex-wrap">
                                        <h3 className="text-xl font-semibold text-foreground group-hover:text-primary transition-colors">
                                          {getFullName(client)}
                                        </h3>
                                        <Badge
                                          variant="outline"
                                          className={`border ${endStatus.color.replace("text", "border")}/30 ${endStatus.color} gap-1.5 px-3 py-1`}
                                        >
                                          {daysUntilEnd <= 0 ? (
                                            <AlertCircle className="h-3.5 w-3.5" />
                                          ) : (
                                            <CheckCircle className="h-3.5 w-3.5" />
                                          )}
                                          {endStatus.label}
                                        </Badge>
                                        <Badge
                                          variant="outline"
                                          className="border-border text-muted-foreground"
                                        >
                                          {genderConfig[client.gender].label}
                                        </Badge>
                                      </div>
                                      <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                                        <div className="flex items-center gap-1">
                                          <FileUser className="h-3.5 w-3.5" />
                                          BSN: {client.bsn}
                                        </div>
                                        <div className="flex items-center gap-1">
                                          <Calendar className="h-3.5 w-3.5" />
                                          {formatDate(client.dateOfBirth)}
                                        </div>
                                        <Badge
                                          className={`${getDurationColor(daysInCare)} bg-transparent border border-current px-2 py-0.5`}
                                        >
                                          {weeksInCare} weken in zorg
                                        </Badge>
                                      </div>
                                      <div className="flex items-center gap-2 mt-2 flex-wrap">
                                        <Badge
                                          className={`${careTypeConf.bgColor} ${careTypeConf.color} gap-1.5`}
                                        >
                                          <CareTypeIcon className="h-3.5 w-3.5" />
                                          {careTypeConf.label}
                                        </Badge>
                                        <Badge
                                          variant="outline"
                                          className="border-border text-muted-foreground gap-1.5"
                                        >
                                          <MapPin className="h-3.5 w-3.5" />
                                          {client.locationName}
                                        </Badge>
                                      </div>
                                    </div>
                                  </div>

                                  {/* Details Grid */}
                                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-3">
                                    <div className="space-y-1">
                                      <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                        <Phone className="h-3.5 w-3.5" />
                                        Telefoon
                                      </p>
                                      <p className="font-semibold text-foreground">
                                        {client.phoneNumber || "-"}
                                      </p>
                                    </div>
                                    <div className="space-y-1">
                                      <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                        <User className="h-3.5 w-3.5" />
                                        Coördinator
                                      </p>
                                      <p className="font-semibold text-foreground">
                                        {getCoordinatorFullName(client)}
                                      </p>
                                    </div>
                                    <div className="space-y-1">
                                      <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                        <ExternalLink className="h-3.5 w-3.5" />
                                        Verwijzer
                                      </p>
                                      <p className="font-semibold text-foreground">
                                        {client.referringOrgName || "-"}
                                      </p>
                                    </div>
                                    <div className="space-y-1">
                                      <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                        {usesHours(client.careType) ? (
                                          <Clock className="h-3.5 w-3.5" />
                                        ) : (
                                          <Calendar className="h-3.5 w-3.5" />
                                        )}
                                        {usesHours(client.careType)
                                          ? "Gebruikte Uren"
                                          : "Weken Verblijf"}
                                      </p>
                                      <p className="font-semibold text-foreground">
                                        {usesHours(client.careType)
                                          ? `${client.usedAmbulatoryHours || 0} uur`
                                          : `${client.weeksInAccommodation || 0} weken`}
                                      </p>
                                    </div>
                                  </div>

                                  {/* Care Period */}
                                  <div className="pt-3 border-t border-border">
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                      <div className="space-y-1">
                                        <p className="text-sm font-medium text-muted-foreground">
                                          Start Zorg
                                        </p>
                                        <p className="font-semibold text-foreground">
                                          {formatDate(client.careStartDate)}
                                        </p>
                                      </div>
                                      <div className="space-y-1">
                                        <p className="text-sm font-medium text-muted-foreground">
                                          Einde Zorg
                                        </p>
                                        <p
                                          className={`font-semibold ${daysUntilEnd <= 30 ? endStatus.color : "text-foreground"}`}
                                        >
                                          {formatDate(client.careEndDate)}
                                        </p>
                                      </div>
                                      <div className="space-y-1">
                                        <p className="text-sm font-medium text-muted-foreground">
                                          Dagen tot einde
                                        </p>
                                        <Badge
                                          variant="outline"
                                          className={`border-border ${endStatus.color}`}
                                        >
                                          {daysUntilEnd <= 0
                                            ? `${Math.abs(daysUntilEnd)} dagen verlopen`
                                            : `${daysUntilEnd} dagen`}
                                        </Badge>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Action Button */}
                            <div className="flex lg:flex-col gap-2 lg:min-w-[120px]">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleViewDetails(client)}
                                className="flex-1 lg:flex-none border-blue-500/30 text-blue-400 hover:bg-blue-500/10 hover:text-blue-300"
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
      <ViewInCareDialog
        open={viewDetailsOpen}
        onOpenChange={setViewDetailsOpen}
        client={selectedClient}
      />
    </div>
  );
}

export default withAuth(InZorgPage);