"use client";

import withAuth from "@/common/hocs/with-auth";
import { useState, useMemo, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Download,
  ArrowRight,
  FileText,
  Eye,
  Calendar,
  Users,
  MapPin,
  Sparkles,
  ChevronDown,
  User,
  FileSpreadsheet,
  Clock,
  CheckCircle,
  Plus,
  Edit2,
  XCircle,
  Loader2,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { EmptyState, LoadingState, ErrorState } from "@/components/ui/list-states";
import { PaginationFooter } from "@/components/ui/pagination-footer";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  getLocationTransfers,
  getLocationTransferStats,
  confirmLocationTransfer,
  refuseLocationTransfer,
} from "@/lib/services/location-transfers";
import {
  LocationTransfer,
  getClientFullName,
  getCurrentCoordinatorFullName,
  getNewCoordinatorFullName,
  getInitials,
  formatDate,
  getDaysUntilTransfer,
  getTransferStatus,
  LocationTransferStats,
} from "./types";
import { CreateTransferDialog } from "./_components/CreateTransferDialog";
import { TransferDetailsDialog } from "./_components/TransferDetailsDialog";
import { EditTransferDialog } from "./_components/EditTransferDialog";

function DoorstroomPage() {
  // API state
  const [transfers, setTransfers] = useState<LocationTransfer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 10,
    totalCount: 0,
    totalPages: 0,
  });
  const [statsData, setStatsData] = useState<LocationTransferStats | null>(null);

  // Filter state
  const [searchQuery, setSearchQuery] = useState("");

  // Dialog state
  const [dialogOpen, setDialogOpen] = useState(false);
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [refuseDialogOpen, setRefuseDialogOpen] = useState(false);
  const [selectedTransferId, setSelectedTransferId] = useState<string | null>(null);
  const [selectedTransfer, setSelectedTransfer] = useState<LocationTransfer | null>(null);
  const [refuseReason, setRefuseReason] = useState("");
  const [isConfirming, setIsConfirming] = useState(false);
  const [isRefusing, setIsRefusing] = useState(false);

  // Fetch transfers from API
  const fetchTransfers = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await getLocationTransfers({
        page: pagination.page,
        page_size: pagination.pageSize,
        search: searchQuery || undefined,
      });
      setTransfers(response.data || []);
      setPagination((prev) => ({
        ...prev,
        totalCount: response.totalCount,
        totalPages: response.totalPages,
      }));
    } catch (err) {
      console.error("Failed to fetch location transfers:", err);
      setError("Er is een fout opgetreden bij het ophalen van doorstromen.");
      setTransfers([]);
    } finally {
      setIsLoading(false);
    }
  }, [pagination.page, pagination.pageSize, searchQuery]);

  // Fetch stats separately
  const fetchStats = useCallback(async () => {
    try {
      const stats = await getLocationTransferStats();
      setStatsData(stats);
    } catch (err) {
      console.error("Failed to fetch location transfer stats:", err);
    }
  }, []);

  // Fetch on mount and when filters change
  useEffect(() => {
    fetchTransfers();
    // Stats don't necessarily depend on filters unless we want filtered stats. 
    // Usually dashboard stats are global or follow filters. 
    // Given the requirement is just "integrate stats api", we'll fetch on mount 
    // and maybe refresh when transfers change (create/update/delete).
  }, [fetchTransfers]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  // Refresh stats when transfers are modified
  const handleTransferChange = () => {
    fetchTransfers();
    fetchStats();
  };

  // Reset page when filters change
  useEffect(() => {
    setPagination((prev) => ({ ...prev, page: 1 }));
  }, [searchQuery]);

  // Calculate statistics from current page data
  // Calculate statistics
  const stats = useMemo(() => {
    if (statsData) {
      return {
        total: statsData.totalCount,
        completed: statsData.countsByStatus.approved,
        pending: statsData.pendingCount,
        rejected: statsData.countsByStatus.rejected,
        approvalRate: Math.round(statsData.approvalRate * 100),
      };
    }

    // Fallback
    return {
      total: pagination.totalCount,
      completed: 0,
      pending: 0,
      rejected: 0,
      approvalRate: 0,
    };
  }, [statsData, pagination.totalCount]);

  const handlePageChange = (newPage: number) => {
    setPagination((prev) => ({ ...prev, page: newPage }));
  };

  const handleExport = (type: "excel" | "pdf") => {
    const dataToExport = transfers.map((transfer) => ({
      Cliënt: getClientFullName(transfer),
      "Van Locatie": transfer.fromLocationName,
      "Naar Locatie": transfer.toLocationName,
      "Huidige Coördinator": getCurrentCoordinatorFullName(transfer),
      "Nieuwe Coördinator": getNewCoordinatorFullName(transfer),
      "Transfer Datum": formatDate(transfer.transferDate),
      Reden: transfer.reason,
    }));

    alert(
      `${type === "excel" ? "Excel" : "PDF"} export gestart voor ${dataToExport.length} doorstromen`
    );
    console.log("Export data:", dataToExport);
  };

  const handleViewDetails = (transfer: LocationTransfer) => {
    setSelectedTransferId(transfer.id);
    setDetailsDialogOpen(true);
  };

  const handleEdit = (transfer: LocationTransfer) => {
    setSelectedTransferId(transfer.id);
    setEditDialogOpen(true);
  };

  const handleConfirmClick = (transfer: LocationTransfer) => {
    setSelectedTransfer(transfer);
    setConfirmDialogOpen(true);
  };

  const handleRefuseClick = (transfer: LocationTransfer) => {
    setSelectedTransfer(transfer);
    setRefuseReason("");
    setRefuseDialogOpen(true);
  };

  const handleConfirm = async () => {
    if (!selectedTransfer) return;
    setIsConfirming(true);
    try {
      await confirmLocationTransfer(selectedTransfer.id);
      setConfirmDialogOpen(false);
      setSelectedTransfer(null);
      handleTransferChange();
    } catch (err: any) {
      console.error("Failed to confirm transfer:", err);
      alert(err.message || "Kon overdracht niet bevestigen");
    } finally {
      setIsConfirming(false);
    }
  };

  const handleRefuse = async () => {
    if (!selectedTransfer || !refuseReason.trim()) {
      alert("Voer een reden in voor weigering");
      return;
    }
    setIsRefusing(true);
    try {
      await refuseLocationTransfer(selectedTransfer.id, { reason: refuseReason });
      setRefuseDialogOpen(false);
      setSelectedTransfer(null);
      setRefuseReason("");
      handleTransferChange();
    } catch (err: any) {
      console.error("Failed to refuse transfer:", err);
      alert(err.message || "Kon overdracht niet weigeren");
    } finally {
      setIsRefusing(false);
    }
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
          <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-blue-200 bg-clip-text text-transparent">
            Doorstroom Overzicht
          </h1>
          <p className="text-slate-400 mt-2">
            Overzicht van locatieoverdrachten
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
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Button
              onClick={() => setDialogOpen(true)}
              className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white"
            >
              <Plus className="h-4 w-4 mr-2" />
              Nieuwe Doorstroom
            </Button>
          </motion.div>
        </div>
      </motion.div>

      {/* Stats Overview */}

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-4"
      >
        <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800">
          <CardContent className="p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs text-slate-400 truncate">Totaal Doorstromen</p>
                <p className="text-2xl font-bold text-white mt-1">
                  {stats.total}
                </p>
                <p className="text-[10px] text-slate-500 truncate">
                  Alle registraties
                </p>
              </div>
              <div className="p-2 rounded-lg bg-gradient-to-r from-blue-500/20 to-cyan-500/20 flex-shrink-0">
                <ArrowRight className="h-4 w-4 text-blue-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800">
          <CardContent className="p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs text-slate-400 truncate">Goedkeuringspercentage</p>
                <div className="flex items-baseline gap-2 mt-1">
                  <p className="text-2xl font-bold text-white">
                    {stats.approvalRate}%
                  </p>
                </div>
                <div className="h-1.5 w-full bg-gray-300 rounded-full overflow-hidden mt-2">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${stats.approvalRate}%` }}
                    transition={{ duration: 1, delay: 0.3 }}
                    className="h-full bg-gradient-to-r from-purple-500 to-pink-500"
                  />
                </div>
              </div>
              <div className="p-2 rounded-lg bg-gradient-to-r from-purple-500/20 to-pink-500/20 flex-shrink-0 place-self-start">
                <Sparkles className="h-4 w-4 text-purple-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800">
          <CardContent className="p-4">
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <p className="text-xs text-slate-400 font-medium">Status Verdeling</p>
                <Badge variant="outline" className="text-[10px] h-5 border-slate-700 text-slate-400">
                  {stats.total} totaal
                </Badge>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex items-center justify-between bg-slate-800/30 p-2 rounded-md">
                  <div className="flex items-center gap-2">
                    <Clock className="h-3 w-3 text-amber-400" />
                    <span className="text-[10px] text-slate-300">Lopend</span>
                  </div>
                  <span className="text-xs font-bold text-white">{stats.pending}</span>
                </div>
                <div className="flex items-center justify-between bg-slate-800/30 p-2 rounded-md">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-3 w-3 text-green-400" />
                    <span className="text-[10px] text-slate-300">Voltooid</span>
                  </div>
                  <span className="text-xs font-bold text-white">{stats.completed}</span>
                </div>
                <div className="flex items-center justify-between bg-slate-800/30 p-2 rounded-md">
                  <div className="flex items-center gap-2">
                    <XCircle className="h-3 w-3 text-red-400" />
                    <span className="text-[10px] text-slate-300">Afgewezen</span>
                  </div>
                  <span className="text-xs font-bold text-white">{stats.rejected}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Search */}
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
              placeholder="Zoek op cliëntnaam..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500"
            />
          </div>
        </div>
      </motion.div>

      {/* Transfers List */}
      <AnimatePresence>
        <div className="grid grid-cols-1 gap-4">
          {isLoading ? (
            <LoadingState
              title="Laden..."
              description="Doorstromen worden opgehaald"
            />
          ) : error ? (
            <ErrorState message={error} onRetry={fetchTransfers} />
          ) : transfers.length === 0 ? (
            <EmptyState
              icon={ArrowRight}
              title="Geen doorstromen gevonden"
              description="Er zijn geen doorstromen die aan de zoekopdracht voldoen"
            />
          ) : (
            transfers.map((transfer, index) => {
              const initials = getInitials(
                transfer.clientFirstName,
                transfer.clientLastName
              );
              const daysUntilTransfer = getDaysUntilTransfer(transfer.transferDate);
              const transferStatus = getTransferStatus(daysUntilTransfer);
              const avatarColors = [
                "from-purple-600 to-pink-600",
                "from-blue-600 to-cyan-600",
                "from-emerald-600 to-green-600",
                "from-amber-600 to-orange-600",
              ];
              const colorIndex =
                (transfer.clientFirstName.charCodeAt(0) +
                  transfer.clientLastName.charCodeAt(0)) %
                avatarColors.length;

              return (
                <motion.div
                  key={transfer.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.03 }}
                  whileHover={{ y: -3 }}
                  className="group"
                >
                  <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800 overflow-hidden hover:border-blue-500/30 transition-all duration-300">
                    <CardContent className="p-0">
                      <div className="flex">
                        {/* Status Sidebar */}
                        <div className={`w-1.5 ${transferStatus.bgColor}`} />

                        {/* Main Content */}
                        <div className="flex-1 p-6">
                          <div className="flex flex-col lg:flex-row lg:items-start gap-6">
                            {/* Client Info */}
                            <div className="flex-1 space-y-4">
                              <div className="flex items-start justify-between">
                                <div className="flex-1 space-y-3">
                                  <div className="flex items-center gap-3">
                                    <Avatar className="h-14 w-14 border-2 border-blue-500/30">
                                      <AvatarFallback
                                        className={`bg-gradient-to-r ${avatarColors[colorIndex]} text-white font-semibold`}
                                      >
                                        {initials}
                                      </AvatarFallback>
                                    </Avatar>
                                    <div>
                                      <div className="flex items-center gap-3 flex-wrap">
                                        <h3 className="text-xl font-semibold text-white group-hover:text-blue-300 transition-colors">
                                          {getClientFullName(transfer)}
                                        </h3>
                                        <Badge
                                          variant="outline"
                                          className={`border ${transferStatus.borderColor} ${transferStatus.color} gap-1.5 px-3 py-1`}
                                        >
                                          {daysUntilTransfer < 0 ? (
                                            <CheckCircle className="h-3.5 w-3.5" />
                                          ) : (
                                            <Clock className="h-3.5 w-3.5" />
                                          )}
                                          {transferStatus.label}
                                        </Badge>
                                      </div>
                                      <div className="flex items-center gap-4 mt-2 text-sm text-slate-400">
                                        <div className="flex items-center gap-1">
                                          <Calendar className="h-3.5 w-3.5" />
                                          Transfer: {formatDate(transfer.transferDate)}
                                        </div>
                                        <Badge
                                          className={`${daysUntilTransfer < 0 ? "text-green-400" : daysUntilTransfer <= 7 ? "text-amber-400" : "text-blue-400"} bg-transparent border border-current px-2 py-0.5`}
                                        >
                                          {daysUntilTransfer < 0
                                            ? `${Math.abs(daysUntilTransfer)}d geleden`
                                            : daysUntilTransfer === 0
                                              ? "Vandaag"
                                              : `Over ${daysUntilTransfer}d`}
                                        </Badge>
                                      </div>
                                    </div>
                                  </div>

                                  {/* Location Transfer Section */}
                                  <div className="p-4 bg-gradient-to-br from-slate-800/50 to-slate-900/50 rounded-lg border border-slate-700">
                                    <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                                      {/* From Location */}
                                      <div className="flex-1 text-center space-y-3">
                                        <div className="space-y-2">
                                          <div className="flex items-center justify-center gap-2">
                                            <MapPin className="h-4 w-4 text-amber-400" />
                                            <p className="text-sm font-medium text-slate-400">
                                              Van Locatie
                                            </p>
                                          </div>
                                          <p className="font-semibold text-white text-lg">
                                            {transfer.fromLocationName}
                                          </p>
                                        </div>
                                        <div className="space-y-1">
                                          <p className="text-xs text-slate-500">
                                            Huidige Coördinator
                                          </p>
                                          <p className="text-sm font-medium text-slate-300">
                                            {getCurrentCoordinatorFullName(transfer)}
                                          </p>
                                        </div>
                                      </div>

                                      {/* Animated Arrow */}
                                      <motion.div
                                        className="px-4"
                                        animate={{ x: [0, 5, 0] }}
                                        transition={{ repeat: Infinity, duration: 2 }}
                                      >
                                        <div className="p-2 rounded-full bg-gradient-to-r from-blue-500/20 to-cyan-500/20">
                                          <ArrowRight className="w-6 h-6 text-blue-400" />
                                        </div>
                                      </motion.div>

                                      {/* To Location */}
                                      <div className="flex-1 text-center space-y-3">
                                        <div className="space-y-2">
                                          <div className="flex items-center justify-center gap-2">
                                            <MapPin className="h-4 w-4 text-green-400" />
                                            <p className="text-sm font-medium text-slate-400">
                                              Naar Locatie
                                            </p>
                                          </div>
                                          <p className="font-semibold text-white text-lg">
                                            {transfer.toLocationName}
                                          </p>
                                        </div>
                                        <div className="space-y-1">
                                          <p className="text-xs text-slate-500">
                                            Nieuwe Coördinator
                                          </p>
                                          <p className="text-sm font-medium text-slate-300">
                                            {getNewCoordinatorFullName(transfer)}
                                          </p>
                                        </div>
                                      </div>
                                    </div>
                                  </div>

                                  {/* Reason Section */}
                                  {transfer.reason && (
                                    <div className="space-y-2">
                                      <div className="flex items-center gap-2">
                                        <FileText className="h-4 w-4 text-blue-400" />
                                        <p className="text-sm font-medium text-slate-400">
                                          Reden van doorstroom
                                        </p>
                                      </div>
                                      <div className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
                                        <p className="text-slate-300 leading-relaxed">
                                          {transfer.reason}
                                        </p>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex lg:flex-col gap-2 lg:min-w-[120px]">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleViewDetails(transfer)}
                                className="flex-1 lg:flex-none bg-slate-800/50 text-blue-400 border-blue-500/30 hover:bg-blue-500/10 hover:text-blue-300"
                              >
                                <Eye className="h-3.5 w-3.5 mr-2" />
                                Details
                              </Button>
                              {transfer.status === "pending" && (
                                <>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleEdit(transfer)}
                                    className="flex-1 lg:flex-none bg-slate-800/50 text-amber-400 border-amber-500/30 hover:bg-amber-500/10 hover:text-amber-300"
                                  >
                                    <Edit2 className="h-3.5 w-3.5 mr-2" />
                                    Bewerken
                                  </Button>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleConfirmClick(transfer)}
                                    className="flex-1 lg:flex-none bg-slate-800/50 text-green-400 border-green-500/30 hover:bg-green-500/10 hover:text-green-300"
                                  >
                                    <CheckCircle className="h-3.5 w-3.5 mr-2" />
                                    Accepteren
                                  </Button>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleRefuseClick(transfer)}
                                    className="flex-1 lg:flex-none bg-slate-800/50 text-red-400 border-red-500/30 hover:bg-red-500/10 hover:text-red-300"
                                  >
                                    <XCircle className="h-3.5 w-3.5 mr-2" />
                                    Weigeren
                                  </Button>
                                </>
                              )}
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
          itemsOnPage={transfers.length}
          onPageChange={handlePageChange}
          itemLabel="doorstromen"
        />
      )}

      {/* Tip Box */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-gradient-to-r from-blue-500/10 to-cyan-500/10 border border-blue-500/20 rounded-xl p-4"
      >
        <div className="flex items-start gap-3">
          <Sparkles className="h-5 w-5 text-blue-400 flex-shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-medium text-white">Doorstroom Tips</p>
            <p className="text-sm text-slate-400">
              Zorg voor tijdige communicatie met zowel de huidige als nieuwe
              coördinator om een soepele overgang te garanderen. Streef naar een
              overlap periode van 2 weken voor optimale kennisoverdracht.
            </p>
          </div>
        </div>
      </motion.div>

      {/* Create Transfer Dialog */}
      <CreateTransferDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSuccess={handleTransferChange}
      />

      {/* Transfer Details Dialog */}
      <TransferDetailsDialog
        open={detailsDialogOpen}
        onOpenChange={setDetailsDialogOpen}
        transferId={selectedTransferId}
      />

      {/* Edit Transfer Dialog */}
      <EditTransferDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        transferId={selectedTransferId}
        onSuccess={handleTransferChange}
      />

      {/* Confirm Dialog */}
      <Dialog open={confirmDialogOpen} onOpenChange={setConfirmDialogOpen}>
        <DialogContent className="sm:max-w-[450px] bg-gradient-to-br from-slate-900 to-slate-950 border-slate-800">
          <DialogHeader>
            <DialogTitle className="text-white">Doorstroom Bevestigen</DialogTitle>
            <DialogDescription className="text-slate-400">
              Weet u zeker dat u deze doorstroom wilt bevestigen voor{" "}
              <span className="text-white font-medium">
                {selectedTransfer && getClientFullName(selectedTransfer)}
              </span>
              ? De cliënt wordt overgedragen naar de nieuwe locatie.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => setConfirmDialogOpen(false)}
              disabled={isConfirming}
              className="border-slate-700 text-slate-300"
            >
              Annuleren
            </Button>
            <Button
              onClick={handleConfirm}
              disabled={isConfirming}
              className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white"
            >
              {isConfirming ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Bevestigen...
                </>
              ) : (
                <>
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Bevestigen
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Refuse Dialog */}
      <Dialog open={refuseDialogOpen} onOpenChange={setRefuseDialogOpen}>
        <DialogContent className="sm:max-w-[450px] bg-gradient-to-br from-slate-900 to-slate-950 border-slate-800">
          <DialogHeader>
            <DialogTitle className="text-white">Doorstroom Weigeren</DialogTitle>
            <DialogDescription className="text-slate-400">
              Voer een reden in voor het weigeren van de doorstroom voor{" "}
              <span className="text-white font-medium">
                {selectedTransfer && getClientFullName(selectedTransfer)}
              </span>
              .
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <Textarea
              placeholder="Reden van weigering..."
              className="min-h-[100px] bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500"
              value={refuseReason}
              onChange={(e) => setRefuseReason(e.target.value)}
            />
          </div>
          <DialogFooter className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => setRefuseDialogOpen(false)}
              disabled={isRefusing}
              className="border-slate-700 text-slate-300"
            >
              Annuleren
            </Button>
            <Button
              onClick={handleRefuse}
              disabled={isRefusing || !refuseReason.trim()}
              className="bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white"
            >
              {isRefusing ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Weigeren...
                </>
              ) : (
                <>
                  <XCircle className="h-4 w-4 mr-2" />
                  Weigeren
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );

}

export default withAuth(DoorstroomPage);