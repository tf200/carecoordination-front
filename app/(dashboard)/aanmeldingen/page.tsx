"use client";

import withAuth from "@/common/hocs/with-auth";
import { useMemo, useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Search,
  Download,
  CheckCircle,
  Clock,
  Edit,
  Eye,
  Calendar,
  Filter,
  User,
  Building,
  Phone,
  Users,
  FileCheck,
  BookOpen,
  Trash2,
  Home,
  Heart,
  Shield,
  ClipboardCheck,
  ClipboardX,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { AanmeldingDialog } from "./_components/aanmelding-dialog";
import { ViewAanmeldingDialog } from "./_components/view-aanmelding-dialog";
import { getRegistrations, deleteRegistration, getRegistrationStats } from "@/lib/services/registrations";
import { Registration, RegistrationStatus, RegistrationStats } from "@/lib/types/registrations";
import { EmptyState, LoadingState, ErrorState } from "@/components/ui/list-states";
import { PaginationFooter } from "@/components/ui/pagination-footer";

type StatusFilter = "alle" | RegistrationStatus;
type IntakeFilter = "alle" | "completed" | "pending";

// Status Configuration - only completed and pending
const statusConfig = {
  pending: {
    label: "In behandeling",
    variant: "secondary" as const,
    icon: Clock,
    color: "text-amber-600",
    bgColor: "bg-amber-600/10",
    borderColor: "border-amber-600/70",
    gradient: "from-amber-600/20 to-yellow-600/20"
  },
  completed: {
    label: "Voltooid",
    variant: "default" as const,
    icon: CheckCircle,
    color: "text-green-500",
    bgColor: "bg-green-500/10",
    borderColor: "border-green-500/70",
    gradient: "from-green-500/20 to-emerald-500/20"
  },
  approved: {
    label: "Goedgekeurd",
    variant: "default" as const, // or secondary, check desired look
    icon: CheckCircle,
    color: "text-blue-500",
    bgColor: "bg-blue-500/10",
    borderColor: "border-blue-500/70",
    gradient: "from-blue-500/20 to-cyan-500/20"
  },
};

// Care Type Configuration
const careTypes = [
  { label: "Ambulante begeleiding", icon: Heart, color: "text-pink-500" },
  { label: "Begeleid wonen", icon: Home, color: "text-blue-500" },
  { label: "Beschermd wonen", icon: Shield, color: "text-purple-500" },
  { label: "Kamertrainingscentrum", icon: BookOpen, color: "text-emerald-500" },
];

const CareTypeLabels: Record<string, string> = {
  protected_living: "Beschermd Wonen",
  semi_independent_living: "Semi-zelfstandig Wonen",
  independent_assisted_living: "Begeleid Zelfstandig Wonen",
  ambulatory_care: "Ambulante Zorg",
};
// Helper Functions
const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat("nl-NL", {
    day: "numeric",
    month: "long",
    year: "numeric"
  }).format(date);
};

const getInitials = (firstName: string, lastName: string) => {
  return `${firstName?.[0] || ''}${lastName?.[0] || ''}`.toUpperCase();
};

// Export functions (mock)
const exportToExcel = (data: any[], filename: string) => {
  console.log("Exporting to Excel:", data.length, "items");
  alert(`Excel export gestart: ${filename}.xlsx`);
};

const exportToPDF = (data: any[], filename: string, title: string) => {
  console.log("Exporting to PDF:", data.length, "items");
  alert(`PDF export gestart: ${filename}.pdf`);
};

function AanmeldingenPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("alle");
  const [intakeFilter, setIntakeFilter] = useState<IntakeFilter>("alle");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [selectedAanmelding, setSelectedAanmelding] = useState<Registration | undefined>();
  const [selectedViewAanmelding, setSelectedViewAanmelding] = useState<Registration | null>(null);
  const [deleteConfirmRegistration, setDeleteConfirmRegistration] = useState<Registration | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // API state
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 10,
    totalCount: 0,
    totalPages: 0,
  });
  const [statsData, setStatsData] = useState<RegistrationStats | null>(null);

  // Fetch registrations from API
  const fetchRegistrations = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await getRegistrations({
        page: pagination.page,
        page_size: pagination.pageSize,
        search: searchQuery || undefined,
        status: statusFilter === "alle" ? undefined : statusFilter,
        intakeCompleted: intakeFilter === "alle" ? undefined : intakeFilter === "completed",
      });
      setRegistrations(Array.isArray(response.data) ? response.data : []);
      setPagination(prev => ({
        ...prev,
        totalCount: response.totalCount,
        totalPages: response.totalPages,
      }));
    } catch (err) {
      console.error("Failed to fetch registrations:", err);
      setError("Er is een fout opgetreden bij het ophalen van aanmeldingen.");
      setRegistrations([]);
    } finally {
      setIsLoading(false);
    }
  }, [pagination.page, pagination.pageSize, searchQuery, statusFilter, intakeFilter]);

  // Fetch on mount and when filters change
  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      fetchRegistrations();
    }, 300);
    return () => clearTimeout(debounceTimer);
  }, [fetchRegistrations]);

  // Reset page when filters change
  useEffect(() => {
    setPagination(prev => ({ ...prev, page: 1 }));
  }, [searchQuery, statusFilter, intakeFilter]);

  const fetchStats = useCallback(async () => {
    try {
      const stats = await getRegistrationStats();
      setStatsData(stats);
    } catch (err) {
      console.error("Error fetching registration stats:", err);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  // Calculate intake stats
  const intakeStats = useMemo(() => {
    const completed = registrations.filter(r => r.intakeCompleted).length;
    return {
      completed,
      pending: registrations.length - completed,
    };
  }, [registrations]);

  // Calculate stats
  const stats = useMemo(() => {
    if (statsData) {
      return {
        completed: statsData.approvedCount, // Mapping approvedCount to completed in UI context if they mean the same, or specific field
        // Adjusting mapping based on request:
        // User asked for: approvedCount, inReviewCount, totalCount
        // UI currently uses: completed, pending (from statusConfig keys)
        // Let's map server stats to UI needs:
        pending: statsData.inReviewCount,
        approved: statsData.approvedCount,

      };
    }

    return Object.keys(statusConfig).reduce((acc, key) => {
      const statusKey = key as keyof typeof statusConfig;
      acc[statusKey] = registrations.filter(item => item.status === statusKey).length;
      return acc;
    }, {} as Record<keyof typeof statusConfig, number>);
  }, [registrations, statsData]);

  const totalAanmeldingen = statsData ? statsData.totalCount : pagination.totalCount;
  const completionRate = totalAanmeldingen > 0
    ? Math.round((stats.completed / totalAanmeldingen) * 100)
    : 0;

  // Calculate attachment stats
  const attachmentStats = useMemo(() => {
    const totalAttachments = registrations.reduce((total, registration) => {
      return total + registration.numberOfAttachments;
    }, 0);

    return {
      total: totalAttachments,
      average: registrations.length > 0 ? Math.round(totalAttachments / registrations.length) : 0
    };
  }, [registrations]);

  const handleAdd = () => {
    setSelectedAanmelding(undefined);
    setDialogOpen(true);
  };

  const handleView = (aanmelding: Registration) => {
    setSelectedViewAanmelding(aanmelding);
    setViewDialogOpen(true);
  };

  const handleEdit = (aanmelding: Registration) => {
    setSelectedAanmelding(aanmelding);
    setDialogOpen(true);
  };

  const handlePageChange = (newPage: number) => {
    setPagination(prev => ({ ...prev, page: newPage }));
  };

  const handleDelete = (aanmelding: Registration) => {
    setDeleteConfirmRegistration(aanmelding);
  };

  const confirmDelete = async () => {
    if (!deleteConfirmRegistration) return;
    setIsDeleting(true);
    try {
      await deleteRegistration(deleteConfirmRegistration.id);
      fetchRegistrations();
      setDeleteConfirmRegistration(null);
    } catch (error) {
      console.error("Failed to delete registration:", error);
    } finally {
      setIsDeleting(false);
    }
  };

  // Add near other configs
  const CareTypeLabels: Record<string, string> = {
    protected_living: "Beschermd Wonen",
    semi_independent_living: "Semi-zelfstandig Wonen",
    independent_assisted_living: "Begeleid Zelfstandig Wonen",
    ambulatory_care: "Ambulante Zorg",
  };

  // Update handleExport
  const handleExport = (type: "excel" | "pdf") => {
    const dataToExport = registrations.map((aanmelding) => {
      const statusKey = aanmelding.status as keyof typeof statusConfig;
      const config = statusConfig[statusKey];
      return {
        "Cliënt": `${aanmelding.firstName} ${aanmelding.lastName}`,
        "BSN": aanmelding.bsn,
        "Geboortedatum": formatDate(aanmelding.dateOfBirth),
        "Aanmelddatum": formatDate(aanmelding.registrationDate),
        "Status": config?.label ?? aanmelding.status,
        "Zorgvorm": CareTypeLabels[aanmelding.careType] || aanmelding.careType,
        "Reden": aanmelding.registrationReason,
        "Verwijzer": aanmelding.orgName || "Directe aanmelding",
        "Contactpersoon": aanmelding.orgContactPerson || "-",
        "Telefoon verwijzer": aanmelding.orgPhoneNumber || "-",
        "Aantal Bijlagen": aanmelding.numberOfAttachments,
      };
    });



    const filename = `aanmeldingen-export-${new Date().toISOString().split('T')[0]}`;

    if (type === "excel") {
      exportToExcel(dataToExport, filename);
    } else {
      exportToPDF(dataToExport, filename, "Aanmeldingen Rapport");
    }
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
              Aanmeldingen Beheer
            </h1>
            <p className="text-muted-foreground mt-2">
              Beheer alle clientaanmeldingen op één centrale plek
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              className="border-border text-foreground hover:bg-accent hover:text-accent-foreground"
              onClick={() => handleExport("excel")}
            >
              <Download className="h-4 w-4 mr-2" />
              Exporteren
            </Button>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button
                onClick={handleAdd}
                className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
              >
                <Plus className="h-4 w-4 mr-2" />
                Nieuwe Aanmelding
              </Button>
            </motion.div>
          </div>
        </motion.div>

        {/* Stats Overview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="bg-card border-border">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Totaal Aanmeldingen</p>
                  <p className="text-3xl font-bold text-foreground mt-2">{totalAanmeldingen}</p>
                  <p className="text-xs text-muted-foreground mt-1">Dit jaar</p>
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
                  <p className="text-sm text-muted-foreground">Voltooid</p>
                  <p className="text-3xl font-bold text-foreground mt-2">{stats.completed}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="h-1.5 flex-1 bg-muted/50 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${completionRate}%` }}
                        transition={{ duration: 1, delay: 0.3 }}
                        className="h-full bg-gradient-to-r from-green-500 to-emerald-500"
                      />
                    </div>
                    <span className="text-xs text-green-400">{completionRate}%</span>
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-green-500/20">
                  <CheckCircle className="h-6 w-6 text-green-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Bijlagen</p>
                  <p className="text-3xl font-bold text-foreground mt-2">{attachmentStats.total}</p>
                  <p className="text-xs text-muted-foreground mt-1">Gemiddeld {attachmentStats.average} per aanmelding</p>
                </div>
                <div className="p-3 rounded-xl bg-blue-500/20">
                  <FileCheck className="h-6 w-6 text-blue-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">In Behandeling</p>
                  <p className="text-3xl font-bold text-foreground mt-2">{stats.pending}</p>
                  <p className="text-xs text-muted-foreground mt-1">Wachten op actie</p>
                </div>
                <div className="p-3 rounded-xl bg-amber-500/20">
                  <Clock className="h-6 w-6 text-amber-400" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Filters and Controls */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex flex-col lg:flex-row gap-4"
        >
          {/* Search and Filters */}
          <div className="flex-1 flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Zoek op cliëntnaam, verwijzer of organisatie..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-muted/50 border-input text-foreground placeholder:text-muted-foreground"
              />
            </div>

            <div className="flex gap-3">
              <Select value={statusFilter} onValueChange={(value: string) => setStatusFilter(value as StatusFilter)}>
                <SelectTrigger className="w-full md:w-[180px] bg-muted/50 border-input text-foreground">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Status filter" />
                </SelectTrigger>
                <SelectContent className="bg-card border-border">
                  <SelectItem value="alle" className="text-foreground hover:bg-accent">
                    Alle statussen
                  </SelectItem>
                  <SelectItem value="pending" className="text-foreground hover:bg-accent">
                    In behandeling
                  </SelectItem>
                  <SelectItem value="completed" className="text-foreground hover:bg-accent">
                    Voltooid
                  </SelectItem>
                </SelectContent>
              </Select>

              <Select value={intakeFilter} onValueChange={(value: string) => setIntakeFilter(value as IntakeFilter)}>
                <SelectTrigger className="w-full md:w-[180px] bg-muted/50 border-input text-foreground">
                  <ClipboardCheck className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Intake filter" />
                </SelectTrigger>
                <SelectContent className="bg-card border-border">
                  <SelectItem value="alle" className="text-foreground hover:bg-accent">
                    Alle intakes
                  </SelectItem>
                  <SelectItem value="completed" className="text-foreground hover:bg-accent">
                    Intake voltooid
                  </SelectItem>
                  <SelectItem value="pending" className="text-foreground hover:bg-accent">
                    Intake ontbreekt
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </motion.div>


        {/* Aanmeldingen Grid */}
        <AnimatePresence>
          <div className="grid grid-cols-1 gap-4">
            {/* Loading State */}
            {isLoading ? (
              <LoadingState
                title="Laden..."
                description="Aanmeldingen worden opgehaald"
              />
            ) : error ? (
              <ErrorState
                message={error}
                onRetry={fetchRegistrations}
              />
            ) : registrations.length === 0 ? (
              <EmptyState
                title="Geen aanmeldingen gevonden"
                description="Probeer andere zoektermen of filters"
                actionLabel="Nieuwe aanmelding toevoegen"
                onAction={handleAdd}
              />
            ) : (
              registrations.map((aanmelding, index) => {
                const statusKey = aanmelding.status as keyof typeof statusConfig;
                const config = statusConfig[statusKey] || statusConfig.pending;
                const Icon = config.icon;
                const initials = getInitials(aanmelding.firstName, aanmelding.lastName);
                const avatarColors = [
                  "from-purple-600 to-pink-600",
                  "from-blue-600 to-cyan-600",
                  "from-emerald-600 to-green-600",
                  "from-amber-600 to-orange-600",
                  "from-rose-600 to-pink-600"
                ];
                const randomColor = avatarColors[Math.floor(Math.random() * avatarColors.length)];

                return (
                  <motion.div
                    key={aanmelding.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    whileHover={{ y: -5 }}
                    className="group"
                  >
                    <Card className="bg-card border-border overflow-hidden hover:border-sidebar-primary/50 transition-all duration-300">
                      <CardContent className="p-0">
                        <div className="flex">
                          {/* Status Sidebar */}
                          <div className={`w-1.5 ${config.bgColor}`} />

                          {/* Main Content */}
                          <div className="flex-1 p-6">
                            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                              {/* Client Info */}
                              <div className="flex-1 space-y-4">
                                <div className="flex items-start justify-between">
                                  <div className="space-y-3">
                                    <div className="flex items-center gap-3">
                                      <Avatar className="h-14 w-14 border-2 border-purple-500/30">
                                        <AvatarFallback className={`bg-gradient-to-r ${randomColor} text-white`}>
                                          {initials}
                                        </AvatarFallback>
                                      </Avatar>
                                      <div>
                                        <div className="flex items-center gap-3">
                                          <h3 className="text-xl font-semibold text-foreground group-hover:text-primary transition-colors">
                                            {aanmelding.firstName} {aanmelding.lastName}
                                          </h3>
                                          <Badge
                                            variant="outline"
                                            className={`border-2 ${config.borderColor} ${config.color} gap-1.5 px-3 py-1`}
                                          >
                                            <Icon className="h-3.5 w-3.5" />
                                            {config.label}
                                          </Badge>
                                          <Badge
                                            variant="outline"
                                            className={`border-2 gap-1.5 px-3 py-1 ${aanmelding.intakeCompleted
                                              ? "border-emerald-500/70 text-emerald-500"
                                              : "border-orange-500/70 text-orange-500"
                                              }`}
                                          >
                                            {aanmelding.intakeCompleted ? (
                                              <><ClipboardCheck className="h-3.5 w-3.5" /> Intake voltooid</>
                                            ) : (
                                              <><ClipboardX className="h-3.5 w-3.5" /> Intake ontbreekt</>
                                            )}
                                          </Badge>
                                        </div>
                                        <p className="text-sm text-muted-foreground flex items-center gap-2 mt-1">
                                          <Calendar className="h-3.5 w-3.5" />
                                          Aangemeld op {formatDate(aanmelding.registrationDate)}
                                        </p>
                                        <p className="text-sm text-muted-foreground flex items-center gap-2 mt-1">
                                          ID: {aanmelding.id}
                                        </p>
                                      </div>
                                    </div>

                                    {/* Client & Referrer Info */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-3">
                                      <div className="space-y-1">
                                        <p className="text-sm font-medium text-purple-400 flex items-center gap-2">
                                          <User className="h-3.5 w-3.5" />
                                          BSN
                                        </p>
                                        <p className="font-semibold text-foreground truncate">
                                          {aanmelding.bsn}
                                        </p>
                                      </div>
                                      <div className="space-y-1">
                                        <p className="text-sm font-medium text-purple-400 flex items-center gap-2">
                                          <Calendar className="h-3.5 w-3.5" />
                                          Geboortedatum
                                        </p>
                                        <p className="font-semibold text-foreground">
                                          {formatDate(aanmelding.dateOfBirth)}
                                        </p>
                                      </div>
                                      <div className="space-y-1">
                                        <p className="text-sm font-medium text-purple-400 flex items-center gap-2">
                                          <Building className="h-3.5 w-3.5" />
                                          Verwijzer
                                        </p>
                                        <p className="font-semibold text-foreground truncate">
                                          {aanmelding.orgName || "Directe aanmelding"}
                                        </p>
                                      </div>
                                      <div className="space-y-1">
                                        <p className="text-sm font-medium text-purple-400 flex items-center gap-2">
                                          <Heart className="h-3.5 w-3.5" />
                                          Zorgvorm
                                        </p>
                                        <p className="font-semibold text-foreground truncate">
                                          {CareTypeLabels[aanmelding.careType] || aanmelding.careType}
                                        </p>
                                      </div>
                                    </div>

                                    {/* Additional Info */}
                                    <div className="space-y-2 pt-4 border-t border-border">
                                      <div className="flex flex-wrap gap-4">
                                        <div className="flex items-center gap-2">
                                          <p className="text-sm font-medium text-muted-foreground">Reden:</p>
                                          <Badge variant="secondary" className="text-xs px-2.5 py-1 bg-purple-500/10 text-purple-400 border-purple-500/20">
                                            {aanmelding.registrationReason}
                                          </Badge>
                                        </div>
                                        <div className="flex items-center gap-2">
                                          <FileCheck className="h-3.5 w-3.5 text-muted-foreground" />
                                          <p className="text-sm text-muted-foreground">
                                            {aanmelding.numberOfAttachments} bijlage{aanmelding.numberOfAttachments !== 1 ? 'n' : ''}
                                          </p>
                                        </div>
                                        {aanmelding.orgContactPerson && (
                                          <div className="flex items-center gap-2">
                                            <User className="h-3.5 w-3.5 text-muted-foreground" />
                                            <p className="text-sm text-muted-foreground">
                                              Contact: {aanmelding.orgContactPerson}
                                            </p>
                                          </div>
                                        )}
                                        {aanmelding.orgPhoneNumber && (
                                          <div className="flex items-center gap-2">
                                            <Phone className="h-3.5 w-3.5 text-muted-foreground" />
                                            <p className="text-sm text-muted-foreground">
                                              {aanmelding.orgPhoneNumber}
                                            </p>
                                          </div>
                                        )}
                                      </div>
                                      {aanmelding.additionalNotes && (
                                        <p className="text-sm text-muted-foreground italic mt-2">
                                          "{aanmelding.additionalNotes}"
                                        </p>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </div>

                              {/* Action Buttons */}
                              <div className="flex lg:flex-col gap-2 lg:min-w-[140px]">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="flex-1 lg:flex-none border-blue-500/30 text-blue-400 hover:bg-blue-500/10 hover:text-blue-300"
                                  onClick={() => handleView(aanmelding)}
                                >
                                  <Eye className="h-3.5 w-3.5 mr-2" />
                                  Bekijken
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleEdit(aanmelding)}
                                  className="flex-1 lg:flex-none border-border hover:bg-accent hover:text-foreground text-foreground"
                                >
                                  <Edit className="h-3.5 w-3.5 mr-2" />
                                  Bewerken
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleDelete(aanmelding)}
                                  className="flex-1 lg:flex-none border-red-500/30 text-red-400 hover:bg-red-500/10 hover:text-red-300"
                                >
                                  <Trash2 className="h-3.5 w-3.5 mr-2" />
                                  Verwijderen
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
            totalItems={totalAanmeldingen}
            itemsOnPage={registrations.length}
            onPageChange={handlePageChange}
            itemLabel="aanmeldingen"
          />
        )}
      </div >

      {/* Dialog Component */}
      <AanmeldingDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        aanmelding={selectedAanmelding}
        onSuccess={fetchRegistrations}
      />

      <ViewAanmeldingDialog
        open={viewDialogOpen}
        onOpenChange={setViewDialogOpen}
        aanmelding={selectedViewAanmelding}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={!!deleteConfirmRegistration}
        onOpenChange={() => setDeleteConfirmRegistration(null)}
      >
        <DialogContent className="bg-card border-border">
          <DialogHeader>
            <DialogTitle className="text-foreground">Aanmelding Verwijderen</DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Weet je zeker dat je de aanmelding van &quot;{deleteConfirmRegistration?.firstName} {deleteConfirmRegistration?.lastName}&quot;
              wilt verwijderen? Deze actie kan niet ongedaan worden gemaakt.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setDeleteConfirmRegistration(null)}
              disabled={isDeleting}
              className="border-border text-foreground hover:bg-accent"
            >
              Annuleren
            </Button>
            <Button
              variant="destructive"
              onClick={confirmDelete}
              disabled={isDeleting}
              className="bg-red-600 hover:bg-red-500"
            >
              {isDeleting ? "Bezig..." : "Verwijderen"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );

}

export default withAuth(AanmeldingenPage);