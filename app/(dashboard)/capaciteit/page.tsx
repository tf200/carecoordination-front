"use client";

import withAuth from "@/common/hocs/with-auth";
import { useState, useMemo, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bed,
  Plus,
  AlertTriangle,
  ExternalLink,
  CheckCircle,
  Building,
  Search,
  Eye,
  Edit,
  Trash2,
  TrendingUp,
  MapPin,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { CreateLocationDialog, NewLocationData } from "./_components/create-location-dialog";
import { EditLocationDialog } from "./_components/edit-location-dialog";
import { ViewLocationDialog } from "./_components/ViewLocationDialog";
import { Location, CapacityStats } from "@/lib/types/locations";
import { getLocations, createLocation, updateLocation, deleteLocation, getCapacityStats } from "@/lib/services/locations";
import { PaginationFooter } from "@/components/ui/pagination-footer";
import { LoadingState, ErrorState, EmptyState } from "@/components/ui/list-states";

function CapaciteitPage() {
  // Data state
  const [locations, setLocations] = useState<Location[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statsData, setStatsData] = useState<CapacityStats | null>(null);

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
  const [dialogOpen, setDialogOpen] = useState(false);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
  const [newLocation, setNewLocation] = useState<NewLocationData>({
    name: "",
    postalCode: "",
    address: "",
    capacity: "",
  });
  const [deleteConfirmLocation, setDeleteConfirmLocation] = useState<Location | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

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

  // Fetch locations from API
  const fetchLocations = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await getLocations({
        page: pagination.page,
        page_size: pagination.pageSize,
        search: debouncedSearch || undefined,
      });

      setLocations(response.data || []);
      setPagination(prev => ({
        ...prev,
        totalCount: response.totalCount,
        totalPages: response.totalPages,
      }));
    } catch (err: any) {
      console.error("Failed to fetch locations:", err);
      setError(err.response?.data?.message || "Kon locaties niet laden");
      setLocations([]);
    } finally {
      setIsLoading(false);
    }
  }, [pagination.page, pagination.pageSize, debouncedSearch]);

  // Fetch locations on mount and when params change
  useEffect(() => {
    fetchLocations();
  }, [fetchLocations]);

  const fetchStats = useCallback(async () => {
    try {
      const stats = await getCapacityStats();
      setStatsData(stats);
    } catch (err) {
      console.error("Error fetching capacity stats:", err);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  // Calculate statistics from fetched data
  const stats = useMemo(() => {
    if (statsData) {
      const totalCapacity = statsData.totalCapacity;
      const totalOccupied = statsData.capacityUsed;
      const totalAvailable = statsData.freeCapacity;
      const occupancyRate = totalCapacity > 0 ? (totalOccupied / totalCapacity) * 100 : 0;

      return {
        totalCapacity,
        totalOccupied,
        totalAvailable,
        occupancyRate: Math.round(occupancyRate),
        allFull: totalAvailable === 0 && totalCapacity > 0,
        limitedCapacity: totalAvailable <= 10,
      };
    }

    const totalCapacity = locations.reduce((sum, loc) => sum + loc.capacity, 0);
    const totalOccupied = locations.reduce((sum, loc) => sum + loc.occupied, 0);
    const totalAvailable = totalCapacity - totalOccupied;
    const occupancyRate = totalCapacity > 0 ? (totalOccupied / totalCapacity) * 100 : 0;

    return {
      totalCapacity,
      totalOccupied,
      totalAvailable,
      occupancyRate: Math.round(occupancyRate),
      allFull: totalAvailable === 0 && totalCapacity > 0,
      limitedCapacity: totalAvailable <= 10,
    };
  }, [locations, statsData]);

  const handleEdit = (location: Location) => {
    setSelectedLocation(location);
    setEditDialogOpen(true);
  };

  const handleSaveEdit = async () => {
    if (!selectedLocation) return;

    setIsSaving(true);
    try {
      await updateLocation(selectedLocation.id, {
        name: selectedLocation.name,
        postalCode: selectedLocation.postalCode,
        address: selectedLocation.address,
        capacity: selectedLocation.capacity,
        occupied: selectedLocation.occupied,
      });
      setEditDialogOpen(false);
      setSelectedLocation(null);
      fetchLocations();
    } catch (err: any) {
      console.error("Failed to update location:", err);
      alert(err.response?.data?.message || "Kon locatie niet bijwerken");
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddLocation = async () => {
    if (!newLocation.name || !newLocation.postalCode || !newLocation.address || !newLocation.capacity) {
      alert("Vul alle verplichte velden in");
      return;
    }

    try {
      await createLocation({
        name: newLocation.name,
        postalCode: newLocation.postalCode,
        address: newLocation.address,
        capacity: parseInt(newLocation.capacity, 10),
        occupied: 0,
      });

      setDialogOpen(false);
      setNewLocation({
        name: "",
        postalCode: "",
        address: "",
        capacity: "",
      });
      fetchLocations();
    } catch (err: any) {
      console.error("Failed to create location:", err);
      alert(err.response?.data?.message || "Kon locatie niet aanmaken");
    }
  };

  const handleDeleteLocation = (location: Location) => {
    setDeleteConfirmLocation(location);
  };

  const confirmDelete = async () => {
    if (!deleteConfirmLocation) return;
    setIsDeleting(true);
    try {
      await deleteLocation(deleteConfirmLocation.id);
      fetchLocations();
      setDeleteConfirmLocation(null);
    } catch (err: any) {
      console.error("Failed to delete location:", err);
      alert(err.response?.data?.message || "Kon locatie niet verwijderen");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleNavigateToWaitlist = () => {
    alert("Navigeren naar wachtlijst...");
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
              Capaciteit Beheer
            </h1>
            <p className="text-muted-foreground mt-2">
              Overzicht van alle locaties en hun bezettingsgraad
            </p>
          </div>
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Button
              onClick={() => setDialogOpen(true)}
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
            >
              <Plus className="h-4 w-4 mr-2" />
              Nieuwe Locatie
            </Button>
          </motion.div>
        </motion.div>

        {/* Alert for full capacity */}
        {stats.allFull && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <Alert className="bg-destructive/20 border-destructive/30">
              <AlertTriangle className="h-4 w-4 text-destructive" />
              <AlertTitle className="text-foreground">Alle plaatsen bezet</AlertTitle>
              <AlertDescription className="text-muted-foreground">
                Er zijn momenteel geen beschikbare plaatsen op alle locaties.
                Nieuwe aanmeldingen kunnen op de wachtlijst worden geplaatst.
                <Button
                  onClick={handleNavigateToWaitlist}
                  variant="outline"
                  className="ml-4 border-red-500/30 text-red-400 hover:bg-red-900/20 hover:text-red-300"
                >
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Naar Wachtlijst
                </Button>
              </AlertDescription>
            </Alert>
          </motion.div>
        )}

        {/* Stats Overview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          <Card className="bg-card border-border">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Totaal Capaciteit</p>
                  <p className="text-3xl font-bold text-foreground mt-2">{stats.totalCapacity}</p>
                  <p className="text-xs text-muted-foreground mt-1">Plaatsen totaal</p>
                </div>
                <div className="p-3 rounded-xl bg-blue-500/20">
                  <Bed className="h-6 w-6 text-blue-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Bezettingsgraad</p>
                  <p className="text-3xl font-bold text-foreground mt-2">{stats.occupancyRate}%</p>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="h-1.5 flex-1 bg-muted/50 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${stats.occupancyRate}%` }}
                        transition={{ duration: 1, delay: 0.3 }}
                        className="h-full bg-gradient-to-r from-purple-500 to-pink-500"
                      />
                    </div>
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-purple-500/20">
                  <TrendingUp className="h-6 w-6 text-purple-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Beschikbare Plaatsen</p>
                  <p className={`text-3xl font-bold mt-2 ${stats.allFull ? 'text-red-400' : 'text-green-400'}`}>
                    {stats.totalAvailable}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">Direct beschikbaar</p>
                </div>
                <div className={`p-3 rounded-xl ${stats.allFull ? 'bg-red-500/20' : 'bg-green-500/20'}`}>
                  <CheckCircle className={`h-6 w-6 ${stats.allFull ? 'text-red-400' : 'text-green-400'}`} />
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
        >
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Zoek op locatienaam, adres of postcode..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-muted/50 border-input text-foreground placeholder:text-muted-foreground"
            />
          </div>
        </motion.div>

        {/* Loading State */}
        {isLoading && <LoadingState title="Locaties laden..." />}

        {/* Error State */}
        {error && !isLoading && (
          <ErrorState message={error} onRetry={fetchLocations} />
        )}

        {/* Empty State */}
        {!isLoading && !error && locations.length === 0 && (
          <EmptyState
            title="Geen locaties gevonden"
            description={searchQuery ? "Probeer andere zoektermen" : "Voeg een nieuwe locatie toe om te beginnen"}
            icon={Building}
            actionLabel="Nieuwe locatie toevoegen"
            onAction={() => setDialogOpen(true)}
          />
        )}

        {/* Locations Grid */}
        {!isLoading && !error && locations.length > 0 && (
          <AnimatePresence>
            <div className="grid grid-cols-1 gap-4">
              {locations.map((location, index) => {
                const available = location.capacity - location.occupied;
                const percentage = location.capacity > 0 ? Math.round((location.occupied / location.capacity) * 100) : 0;
                const isCritical = available <= 2;
                const isFull = available === 0;

                return (
                  <motion.div
                    key={location.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    whileHover={{ y: -5 }}
                    className="group"
                  >
                    <Card className="bg-card border-border overflow-hidden hover:border-sidebar-primary/50 transition-all duration-300">
                      <CardContent className="p-6">
                        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                          {/* Location Info */}
                          <div className="flex-1 space-y-4">
                            <div className="flex items-start justify-between">
                              <div className="space-y-3">
                                <div className="flex items-center gap-3">
                                  <Avatar className="h-14 w-14 border-2 border-slate-700">
                                    <AvatarFallback className="bg-gradient-to-r from-slate-700 to-slate-800 text-white">
                                      <Building className="h-6 w-6" />
                                    </AvatarFallback>
                                  </Avatar>
                                  <div>
                                    <h3 className="text-xl font-semibold text-foreground group-hover:text-primary transition-colors">
                                      {location.name}
                                    </h3>
                                    <p className="text-sm text-muted-foreground flex items-center gap-2 mt-1">
                                      <MapPin className="h-3.5 w-3.5" />
                                      {location.address}
                                    </p>
                                    <p className="text-sm text-muted-foreground mt-1">
                                      Postcode: {location.postalCode}
                                    </p>
                                  </div>
                                </div>

                                {/* Capacity Info */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3">
                                  <div className="space-y-1">
                                    <p className="text-sm font-medium text-muted-foreground">Capaciteit</p>
                                    <p className="text-2xl font-bold text-foreground">{location.capacity}</p>
                                    <p className="text-xs text-muted-foreground">Totaal plaatsen</p>
                                  </div>
                                  <div className="space-y-1">
                                    <p className="text-sm font-medium text-muted-foreground">Bezet</p>
                                    <p className="text-2xl font-bold text-amber-400">{location.occupied}</p>
                                    <div className="flex items-center gap-2">
                                      <div className="h-1.5 flex-1 bg-muted/50 rounded-full overflow-hidden">
                                        <motion.div
                                          initial={{ width: 0 }}
                                          animate={{ width: `${percentage}%` }}
                                          transition={{ duration: 1, delay: 0.5 }}
                                          className="h-full bg-gradient-to-r from-amber-500 to-orange-500"
                                        />
                                      </div>
                                      <span className="text-xs text-amber-400">{percentage}%</span>
                                    </div>
                                  </div>
                                  <div className="space-y-1">
                                    <p className="text-sm font-medium text-muted-foreground">Beschikbaar</p>
                                    <p className={`text-2xl font-bold ${isFull ? 'text-red-400' : isCritical ? 'text-orange-400' : 'text-green-400'}`}>
                                      {available}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                      {isFull ? 'Geen plaatsen' : isCritical ? 'Zeer beperkt' : 'Voldoende plaatsen'}
                                    </p>
                                  </div>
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
                              onClick={() => handleEdit(location)}
                            >
                              <Edit className="h-3.5 w-3.5 mr-2" />
                              Bewerken
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setSelectedLocation(location);
                                setViewDialogOpen(true);
                              }}
                              className="flex-1 lg:flex-none border-border hover:bg-accent hover:text-foreground text-foreground"
                            >
                              <Eye className="h-3.5 w-3.5 mr-2" />
                              Details
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDeleteLocation(location)}
                              className="flex-1 lg:flex-none border-red-500/30 text-red-400 hover:bg-red-500/10 hover:text-red-300"
                            >
                              <Trash2 className="h-3.5 w-3.5 mr-2" />
                              Verwijderen
                            </Button>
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
        {!isLoading && !error && locations.length > 0 && (
          <PaginationFooter
            currentPage={pagination.page}
            totalPages={pagination.totalPages}
            totalItems={pagination.totalCount}
            itemsOnPage={locations.length}
            onPageChange={handlePageChange}
            itemLabel="locaties"
          />
        )}
      </div>

      {/* Create Location Dialog */}
      <CreateLocationDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        newLocation={newLocation}
        onNewLocationChange={setNewLocation}
        onSubmit={handleAddLocation}
      />

      {/* Edit Location Dialog */}
      <EditLocationDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        location={selectedLocation}
        onLocationChange={setSelectedLocation}
        onSubmit={handleSaveEdit}
        isSaving={isSaving}
      />

      {/* View Location Dialog */}
      <ViewLocationDialog
        open={viewDialogOpen}
        onOpenChange={setViewDialogOpen}
        location={selectedLocation}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={!!deleteConfirmLocation}
        onOpenChange={() => setDeleteConfirmLocation(null)}
      >
        <DialogContent className="bg-card border-border">
          <DialogHeader>
            <DialogTitle className="text-foreground">Locatie Verwijderen</DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Weet je zeker dat je de locatie &quot;{deleteConfirmLocation?.name}&quot;
              wilt verwijderen? Deze actie kan niet ongedaan worden gemaakt.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setDeleteConfirmLocation(null)}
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

export default withAuth(CapaciteitPage);