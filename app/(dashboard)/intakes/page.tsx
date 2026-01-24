"use client";

import withAuth from "@/common/hocs/with-auth";
import { useState, useMemo, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Search,
  Download,
  Calendar,
  CheckCircle,
  Clock,
  AlertCircle,
  FileSpreadsheet,
  FileText,
  User,
  Users,
  TrendingUp,
  Building,
  MapPin,
  ChevronDown,
  Eye,
  Edit,
  Filter,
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
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { IntakeDialog } from "./_components/intake-dialog";
import { ViewIntakeDialog } from "./_components/view-intake-dialog";
import { MoveToWaitingListDialog } from "./_components/move-to-waiting-list-dialog";
import { LoadingState, ErrorState, EmptyState } from "@/components/ui/list-states";
import { PaginationFooter } from "@/components/ui/pagination-footer";
import { getIntakes, getIntakeStats } from "@/lib/services/intakes";

import { Intake, IntakeStatus, IntakeStats } from "./types";

// Configuration objects
const statusConfig: Record<IntakeStatus, { label: string; variant: "default" | "secondary" | "destructive" | "outline"; icon: any; color: string; bgColor: string; borderColor: string }> = {
  pending: {
    label: "In Afwachting",
    variant: "secondary",
    icon: Clock,
    color: "text-amber-400",
    bgColor: "bg-amber-500/10",
    borderColor: "border-amber-500/30"
  },
  completed: {
    label: "Afgerond",
    variant: "default",
    icon: CheckCircle,
    color: "text-green-400",
    bgColor: "bg-green-500/10",
    borderColor: "border-green-500/30"
  },
};

// Helper functions
const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('nl-NL', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
};

const getInitials = (name: string) => {
  return name.split(' ').map(n => n[0]).join('').toUpperCase();
};

// Stable avatar colors based on intake ID
const getAvatarColor = (id: string) => {
  const colors = [
    "from-purple-600 to-pink-600",
    "from-blue-600 to-cyan-600",
    "from-emerald-600 to-green-600",
    "from-amber-600 to-orange-600"
  ];
  const hash = id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return colors[hash % colors.length];
};

function IntakesPage() {
  // Data state
  const [intakes, setIntakes] = useState<Intake[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statsData, setStatsData] = useState<IntakeStats | null>(null);

  // Pagination state
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 10,
    totalCount: 0,
    totalPages: 0,
  });

  // UI state
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("alle");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [selectedIntake, setSelectedIntake] = useState<Intake | undefined>();
  const [selectedViewIntake, setSelectedViewIntake] = useState<Intake | null>(null);
  const [waitingListDialogOpen, setWaitingListDialogOpen] = useState(false);
  const [intakeForWaitingList, setIntakeForWaitingList] = useState<Intake | null>(null);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Reset page when search changes
  useEffect(() => {
    setPagination(prev => ({ ...prev, page: 1 }));
  }, [debouncedSearch]);

  // Fetch intakes from API
  const fetchIntakes = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await getIntakes({
        page: pagination.page,
        page_size: pagination.pageSize,
        search: debouncedSearch || undefined,
      });

      setIntakes(response.data || []);
      setPagination(prev => ({
        ...prev,
        totalCount: response.totalCount,
        totalPages: response.totalPages,
      }));
    } catch (err: any) {
      console.error("Failed to fetch intakes:", err);
      setError(err.response?.data?.message || "Kon intakes niet laden");
      setIntakes([]);
    } finally {
      setIsLoading(false);
    }
  }, [pagination.page, pagination.pageSize, debouncedSearch]);

  // Fetch intakes on mount and when params change
  useEffect(() => {
    fetchIntakes();
  }, [fetchIntakes]);

  const fetchStats = useCallback(async () => {
    try {
      const stats = await getIntakeStats();
      setStatsData(stats);
    } catch (err) {
      console.error("Error fetching intake stats:", err);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  // Filter by status (client-side since API might not support status filter)
  const filteredIntakes = useMemo(() => {
    if (statusFilter === "alle") return intakes;
    return intakes.filter(intake => intake.status === statusFilter);
  }, [intakes, statusFilter]);

  // Calculate statistics from current page data
  const stats = useMemo(() => {
    if (statsData) {
      return {
        total: statsData.totalCount,
        pending: statsData.pendingCount,
        completed: statsData.totalCount - statsData.pendingCount, // Deriving completed if not explicit, or we can use totals. User response has conversionPercentage, pendingCount, totalCount.
        // If conversionPercentage is available, we can use it directly.
        // UI expects: total, pending, completed, conversionRate.
        // conversionPercentage comes from backend now.
        conversionRate: statsData.conversionPercentage,
      };
    }

    const pending = intakes.filter(i => i.status === "pending").length;
    const completed = intakes.filter(i => i.status === "completed").length;
    const total = pagination.totalCount;

    // Calculate conversion rate (completed / total on current page)
    const conversionRate = intakes.length > 0
      ? Math.round((completed / intakes.length) * 100)
      : 0;

    return {
      total,
      pending,
      completed,
      conversionRate,
    };
  }, [intakes, pagination.totalCount, statsData]);

  const handleAdd = () => {
    setSelectedIntake(undefined);
    setDialogOpen(true);
  };

  const handleView = (intake: Intake) => {
    setSelectedViewIntake(intake);
    setViewDialogOpen(true);
  };

  const handleEdit = (intake: Intake) => {
    setSelectedIntake(intake);
    setDialogOpen(true);
  };

  const handleExport = (type: "excel" | "pdf") => {
    const dataToExport = filteredIntakes.map((intake) => ({
      "Client Naam": `${intake.clientFirstName} ${intake.clientLastName}`,
      "Intake Datum": formatDate(intake.intakeDate),
      "Intake Tijd": intake.intakeTime,
      "Status": statusConfig[intake.status].label,
      "Coördinator": `${intake.coordinatorFirstName} ${intake.coordinatorLastName}`,
      "Locatie": intake.locationName,
    }));

    alert(`${type === "excel" ? "Excel" : "PDF"} export gestart voor ${dataToExport.length} intakes`);
    console.log("Export data:", dataToExport);
  };

  const handleDeleteIntake = (id: string) => {
    if (confirm("Weet u zeker dat u deze intake wilt verwijderen?")) {
      // TODO: Implement API call to delete intake
      fetchIntakes();
      alert("Intake verwijderd!");
    }
  };

  const handlePageChange = (newPage: number) => {
    setPagination(prev => ({ ...prev, page: newPage }));
  };

  return (
    <>
      <div className="space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col lg:flex-row lg:items-center justify-between gap-4"
        >
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              Intake Beheer
            </h1>
            <p className="text-muted-foreground mt-2">
              Overzicht van alle geplande en afgeronde intakes
            </p>
          </div>
          <div className="flex items-center gap-3">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="border-border text-muted-foreground hover:text-foreground hover:bg-accent">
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
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button
                onClick={handleAdd}
                className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
              >
                <Plus className="h-4 w-4 mr-2" />
                Nieuwe Intake
              </Button>
            </motion.div>
          </div>
        </motion.div>

        {/* Stats Overview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          <Card className="bg-card border-border">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Totaal Intakes</p>
                  <p className="text-3xl font-bold text-foreground mt-2">{stats.total}</p>
                  <p className="text-xs text-muted-foreground mt-1">In systeem</p>
                </div>
                <div className="p-3 rounded-xl bg-blue-500/20">
                  <Users className="h-6 w-6 text-blue-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Conversie naar Zorg</p>
                  <p className="text-3xl font-bold text-foreground mt-2">{stats.conversionRate}%</p>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="h-1.5 flex-1 bg-muted rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${stats.conversionRate}%` }}
                        transition={{ duration: 1, delay: 0.3 }}
                        className="h-full bg-gradient-to-r from-green-500 to-emerald-500"
                      />
                    </div>
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-green-500/20">
                  <TrendingUp className="h-6 w-6 text-green-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">In Afwachting</p>
                  <p className="text-3xl font-bold text-foreground mt-2">{stats.pending}</p>
                  <p className="text-xs text-muted-foreground mt-1">Vereist actie</p>
                </div>
                <div className="p-3 rounded-xl bg-amber-500/20">
                  <Clock className="h-6 w-6 text-amber-400" />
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
                placeholder="Zoek op naam, locatie of coördinator..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-muted/50 border-input text-foreground placeholder:text-muted-foreground"
              />
            </div>

            <div className="flex gap-3">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full md:w-[180px] bg-muted/50 border-input text-foreground">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent className="bg-popover border-border">
                  <SelectItem value="alle" className="text-foreground hover:bg-accent hover:text-accent-foreground">
                    Alle statussen
                  </SelectItem>
                  <SelectItem value="pending" className="text-foreground hover:bg-accent hover:text-accent-foreground">
                    In Afwachting
                  </SelectItem>
                  <SelectItem value="completed" className="text-foreground hover:bg-accent hover:text-accent-foreground">
                    Afgerond
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </motion.div>

        {/* Loading State */}
        {isLoading && <LoadingState title="Intakes laden..." />}

        {/* Error State */}
        {error && !isLoading && (
          <ErrorState message={error} onRetry={fetchIntakes} />
        )}

        {/* Empty State */}
        {!isLoading && !error && intakes.length === 0 && (
          <EmptyState
            title="Geen intakes gevonden"
            description={searchQuery ? "Probeer andere zoektermen" : "Voeg een nieuwe intake toe om te beginnen"}
            icon={Calendar}
            actionLabel="Nieuwe intake plannen"
            onAction={handleAdd}
          />
        )}

        {/* Intakes Grid */}
        {!isLoading && !error && filteredIntakes.length > 0 && (
          <AnimatePresence>
            <div className="grid grid-cols-1 gap-4">
              {filteredIntakes.map((intake, index) => {
                const statusConf = statusConfig[intake.status];
                const StatusIcon = statusConf.icon;
                const initials = getInitials(`${intake.clientFirstName} ${intake.clientLastName}`);
                const avatarColor = getAvatarColor(intake.id);

                return (
                  <motion.div
                    key={intake.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    whileHover={{ y: -5 }}
                    className="group"
                  >
                    <Card className="bg-card border-border overflow-hidden hover:border-purple-500/30 transition-all duration-300">
                      <CardContent className="p-0">
                        <div className="flex">
                          {/* Status Sidebar */}
                          <div className={`w-1.5 ${statusConf.bgColor}`} />

                          {/* Main Content */}
                          <div className="flex-1 p-6">
                            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                              {/* Intake Info */}
                              <div className="flex-1 space-y-4">
                                <div className="flex items-start justify-between">
                                  <div className="space-y-3">
                                    <div className="flex items-center gap-3">
                                      <Avatar className="h-14 w-14 border-2 border-purple-500/30">
                                        <AvatarFallback className={`bg-gradient-to-r ${avatarColor} text-white`}>
                                          {initials}
                                        </AvatarFallback>
                                      </Avatar>
                                      <div>
                                        <div className="flex items-center gap-3 flex-wrap">
                                          <h3 className="text-xl font-semibold text-foreground group-hover:text-primary transition-colors">
                                            {intake.clientFirstName} {intake.clientLastName}
                                          </h3>
                                          <Badge
                                            variant="outline"
                                            className={`border ${statusConf.borderColor} ${statusConf.color} gap-1.5 px-3 py-1`}
                                          >
                                            <StatusIcon className="h-3.5 w-3.5" />
                                            {statusConf.label}
                                          </Badge>
                                        </div>
                                        <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                                          <div className="flex items-center gap-1">
                                            <Calendar className="h-3.5 w-3.5" />
                                            {formatDate(intake.intakeDate)} om {intake.intakeTime}
                                          </div>
                                        </div>
                                        <div className="flex items-center gap-2 mt-1">
                                          <Badge variant="outline" className="border-border text-muted-foreground gap-1.5">
                                            <MapPin className="h-3.5 w-3.5" />
                                            {intake.locationName}
                                          </Badge>
                                        </div>
                                      </div>
                                    </div>

                                    {/* Contact & Location Info */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-3">
                                      <div className="space-y-1">
                                        <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                          <User className="h-3.5 w-3.5" />
                                          Coördinator
                                        </p>
                                        <p className="font-semibold text-foreground">
                                          {intake.coordinatorFirstName} {intake.coordinatorLastName}
                                        </p>
                                      </div>
                                      <div className="space-y-1">
                                        <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                          <Building className="h-3.5 w-3.5" />
                                          Organisatie
                                        </p>
                                        <p className="font-semibold text-foreground">
                                          {intake.organizationName || "-"}
                                        </p>
                                      </div>
                                      <div className="space-y-1">
                                        <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                          <MapPin className="h-3.5 w-3.5" />
                                          Locatie
                                        </p>
                                        <p className="font-semibold text-foreground">
                                          {intake.locationName}
                                        </p>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>

                              {/* Action Buttons */}
                              <div className="flex lg:flex-col gap-2 lg:min-w-[160px]">
                                {/* Move to Waiting List - Only for pending */}
                                {intake.status === "pending" && (
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                      setIntakeForWaitingList(intake);
                                      setWaitingListDialogOpen(true);
                                    }}
                                    className="flex-1 lg:flex-none border-purple-500/30 text-purple-400 hover:bg-purple-500/10 hover:text-purple-300"
                                  >
                                    <UserPlus className="h-3.5 w-3.5 mr-2" />
                                    Naar Wachtlijst
                                  </Button>
                                )}
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="flex-1 lg:flex-none border-blue-500/30 text-blue-400 hover:bg-blue-500/10 hover:text-blue-300"
                                  onClick={() => handleView(intake)}
                                >
                                  <Eye className="h-3.5 w-3.5 mr-2" />
                                  Details
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleEdit(intake)}
                                  className="flex-1 lg:flex-none border-border text-muted-foreground hover:bg-accent hover:text-foreground"
                                >
                                  <Edit className="h-3.5 w-3.5 mr-2" />
                                  Bewerken
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleDeleteIntake(intake.id)}
                                  className="flex-1 lg:flex-none border-red-500/30 text-red-500 hover:bg-red-500/10 hover:text-red-400"
                                >
                                  <AlertCircle className="h-3.5 w-3.5 mr-2" />
                                  Annuleren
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

        {/* Pagination Footer */}
        {!isLoading && !error && intakes.length > 0 && (
          <PaginationFooter
            currentPage={pagination.page}
            totalPages={pagination.totalPages}
            totalItems={pagination.totalCount}
            itemsOnPage={intakes.length}
            onPageChange={handlePageChange}
            itemLabel="intakes"
          />
        )}
      </div>

      {/* Dialog Component */}
      <IntakeDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        intake={selectedIntake}
        onSuccess={fetchIntakes}
      />

      <ViewIntakeDialog
        open={viewDialogOpen}
        onOpenChange={setViewDialogOpen}
        intake={selectedViewIntake}
      />

      {/* Move to Waiting List Dialog */}
      <MoveToWaitingListDialog
        open={waitingListDialogOpen}
        onOpenChange={setWaitingListDialogOpen}
        intake={intakeForWaitingList}
        onSuccess={fetchIntakes}
      />
    </>
  );
}

export default withAuth(IntakesPage);