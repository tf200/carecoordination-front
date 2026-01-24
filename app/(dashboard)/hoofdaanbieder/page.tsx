"use client";

import withAuth from "@/common/hocs/with-auth";
import { useState, useMemo, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus, FileText, Pencil, Phone, Mail, Download, CheckCircle, User,
  Building2, Search, Sparkles, ChevronDown, Eye, Users, Clock
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { ReferringOrgDialog } from "./_components/ReferringOrgDialog";
import { ViewReferringOrgDialog } from "./_components/ViewReferringOrgDialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useSnackbar } from "notistack";
import { LoadingState, EmptyState, ErrorState } from "@/components/ui/list-states";
import { getReferringOrganizations, getReferringOrgStats } from "@/lib/services/registrations";
import { ReferringOrganization, ReferringOrgListParams, ReferringOrgStats } from "@/lib/types/registrations";

// Helper function to format date
const formatDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString('nl-NL', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
};

function HoofdaanbiedersTab() {
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [selectedHoofdaanbieder, setSelectedHoofdaanbieder] = useState<ReferringOrganization | undefined>();

  // Data state
  const [referringOrgs, setReferringOrgs] = useState<ReferringOrganization[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 20,
    totalCount: 0,
    totalPages: 0,
  });
  const [statsData, setStatsData] = useState<ReferringOrgStats | null>(null);

  const { enqueueSnackbar } = useSnackbar();

  // Fetch data from API
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const params: ReferringOrgListParams = {
        page: pagination.page,
        page_size: pagination.pageSize,
        search: debouncedSearch || undefined,
        includeCounts: true, // Always include counts for this page
      };

      const response = await getReferringOrganizations(params);
      setReferringOrgs(response.data || []);
      setPagination(prev => ({
        ...prev,
        totalCount: response.totalCount,
        totalPages: response.totalPages,
      }));
    } catch (err) {
      console.error("Error fetching referring organizations:", err);
      setError("Kon verwijzende organisaties niet ophalen");
      enqueueSnackbar("Fout bij ophalen van verwijzende organisaties", { variant: "error" });
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.pageSize, debouncedSearch, enqueueSnackbar]);

  const fetchStats = useCallback(async () => {
    try {
      const stats = await getReferringOrgStats();
      setStatsData(stats);
    } catch (err) {
      console.error("Error fetching referring org stats:", err);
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

  // Calculate stats from data
  const stats = useMemo(() => {
    if (statsData) {
      return {
        totaal: statsData.totalOrgs,
        activeOrgs: statsData.orgsWithInCareClients,
        waitlistOrgs: statsData.orgsWithWaitlistClients,
        totaalReferred: statsData.totalClientsReferred,
        gemiddeldClienten: statsData.totalOrgs > 0 ? Math.round(statsData.totalClientsReferred / statsData.totalOrgs) : 0,
      };
    }

    // Fallback to client-side calculation if statsData is not available
    const totaal = pagination.totalCount || referringOrgs.length;
    const totaalInCare = referringOrgs.reduce((sum, org) => sum + (org.inCareCount || 0), 0);
    const totaalWachting = referringOrgs.reduce((sum, org) => sum + (org.waitingListCount || 0), 0);
    const totaalDischarged = referringOrgs.reduce((sum, org) => sum + (org.dischargedCount || 0), 0);
    const totaalClienten = totaalInCare + totaalWachting + totaalDischarged;

    return {
      totaal,
      activeOrgs: 0, // Not available in fallback
      waitlistOrgs: 0, // Not available in fallback
      totaalReferred: totaalClienten,
      gemiddeldClienten: referringOrgs.length > 0 ? Math.round(totaalClienten / referringOrgs.length) : 0,
    };
  }, [referringOrgs, pagination.totalCount, statsData]);

  const handleExport = (type: "excel" | "pdf") => {
    const dataToExport = referringOrgs.map((org) => ({
      "Organisatie": org.name,
      "Contactpersoon": org.contactPerson || "",
      "Telefoon": org.phoneNumber || "",
      "Email": org.email || "",
      "In Zorg": org.inCareCount || 0,
      "Wachtlijst": org.waitingListCount || 0,
      "Uitgestroomd": org.dischargedCount || 0,
      "Aangemaakt": formatDate(org.createdAt),
    }));

    alert(`${type === "excel" ? "Excel" : "PDF"} export gestart voor ${dataToExport.length} organisaties`);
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
            Verwijzende Organisaties
          </h1>
          <p className="text-muted-foreground mt-2">
            Overzicht en beheer van verwijzende organisaties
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
              setSelectedHoofdaanbieder(undefined);
              setDialogOpen(true);
            }}
            className="bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 text-white"
          >
            <Plus className="h-4 w-4 mr-2" />
            Nieuwe Organisatie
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
        <Card className="bg-card border-border">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Totaal Organisaties</p>
                <p className="text-3xl font-bold text-foreground mt-2">{stats.totaal}</p>
                <p className="text-xs text-muted-foreground mt-1">Geregistreerde partners</p>
              </div>
              <div className="p-3 rounded-xl bg-indigo-500/20">
                <Building2 className="h-6 w-6 text-indigo-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Actieve Organisaties</p>
                <p className="text-3xl font-bold text-foreground mt-2">{stats.activeOrgs}</p>
                <p className="text-xs text-green-400 mt-1">Met klanten in zorg</p>
              </div>
              <div className="p-3 rounded-xl bg-green-500/20">
                <Users className="h-6 w-6 text-green-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Wachtlijst Organisaties</p>
                <p className="text-3xl font-bold text-foreground mt-2">{stats.waitlistOrgs}</p>
                <p className="text-xs text-amber-400 mt-1">Met wachtende klanten</p>
              </div>
              <div className="p-3 rounded-xl bg-amber-500/20">
                <Clock className="h-6 w-6 text-amber-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Totaal Verwezen</p>
                <p className="text-3xl font-bold text-foreground mt-2">{stats.totaalReferred}</p>
                <p className="text-xs text-muted-foreground mt-1">Totaal aantal cliënten</p>
              </div>
              <div className="p-3 rounded-xl bg-blue-500/20">
                <CheckCircle className="h-6 w-6 text-blue-400" />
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
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Zoek op organisatienaam..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-muted/50 border-input text-foreground placeholder:text-muted-foreground"
            />
          </div>
        </div>
      </motion.div>

      {/* Loading State */}
      {loading && (
        <LoadingState
          title="Organisaties laden..."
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
      {!loading && !error && referringOrgs.length === 0 && (
        <EmptyState
          icon={Building2}
          title="Geen organisaties gevonden"
          description="Probeer andere zoektermen of voeg een nieuwe organisatie toe"
          actionLabel="Nieuwe Organisatie"
          onAction={() => {
            setSelectedHoofdaanbieder(undefined);
            setDialogOpen(true);
          }}
        />
      )}

      {/* Main Table */}
      {!loading && !error && referringOrgs.length > 0 && (
        <Card className="bg-card border-border overflow-hidden">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="border-b border-border hover:bg-transparent">
                  <TableHead className="text-muted-foreground font-semibold py-4">Organisatie</TableHead>
                  <TableHead className="text-muted-foreground font-semibold py-4">Contactgegevens</TableHead>
                  <TableHead className="text-muted-foreground font-semibold py-4">Cliënten Statistieken</TableHead>
                  <TableHead className="text-muted-foreground font-semibold py-4 text-right">Acties</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <AnimatePresence>
                  {referringOrgs.map((org, index) => {
                    const totalClients = (org.inCareCount || 0) + (org.waitingListCount || 0) + (org.dischargedCount || 0);

                    return (
                      <motion.tr
                        key={org.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="group border-b border-border hover:bg-muted/50 transition-colors"
                      >
                        {/* Organisatie Column */}
                        <TableCell className="py-4">
                          <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-muted">
                              <Building2 className="h-4 w-4 text-indigo-400" />
                            </div>
                            <div className="space-y-1">
                              <p className="font-semibold text-foreground group-hover:text-primary transition-colors">
                                {org.name}
                              </p>
                              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                Aangemaakt: {formatDate(org.createdAt)}
                              </div>
                            </div>
                          </div>
                        </TableCell>

                        {/* Contactgegevens Column */}
                        <TableCell className="py-4">
                          <div className="space-y-2">
                            {org.contactPerson && (
                              <div className="flex items-center gap-2">
                                <div className="p-1.5 rounded-lg bg-purple-500/10">
                                  <User className="h-3.5 w-3.5 text-purple-400" />
                                </div>
                                <span className="text-sm font-medium text-foreground">{org.contactPerson}</span>
                              </div>
                            )}
                            {org.phoneNumber && (
                              <div className="flex items-center gap-2">
                                <div className="p-1.5 rounded-lg bg-blue-500/10">
                                  <Phone className="h-3.5 w-3.5 text-blue-400" />
                                </div>
                                <span className="text-sm font-medium text-foreground">{org.phoneNumber}</span>
                              </div>
                            )}
                            {org.email && (
                              <div className="flex items-center gap-2">
                                <div className="p-1.5 rounded-lg bg-green-500/10">
                                  <Mail className="h-3.5 w-3.5 text-green-400" />
                                </div>
                                <span className="text-sm font-medium text-foreground truncate max-w-[200px]">{org.email}</span>
                              </div>
                            )}
                          </div>
                        </TableCell>

                        {/* Cliënten Statistieken Column */}
                        <TableCell className="py-4">
                          <div className="space-y-2">
                            <div className="flex items-center gap-3">
                              <Badge variant="outline" className="bg-green-500/10 text-green-400 border-green-500/30 gap-1.5">
                                <Users className="h-3 w-3" />
                                In Zorg: {org.inCareCount || 0}
                              </Badge>
                              <Badge variant="outline" className="bg-amber-500/10 text-amber-400 border-amber-500/30 gap-1.5">
                                <Clock className="h-3 w-3" />
                                Wachtlijst: {org.waitingListCount || 0}
                              </Badge>
                            </div>
                            <div className="flex items-center gap-3">
                              <Badge variant="outline" className="bg-blue-500/10 text-blue-400 border-blue-500/30 gap-1.5">
                                <CheckCircle className="h-3 w-3" />
                                Uitgestroomd: {org.dischargedCount || 0}
                              </Badge>
                              <span className="text-xs text-muted-foreground">
                                Totaal: {totalClients} cliënten
                              </span>
                            </div>
                          </div>
                        </TableCell>

                        {/* Actions Column */}
                        <TableCell className="py-4 text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setSelectedHoofdaanbieder(org);
                                setDialogOpen(true);
                              }}
                              className="bg-muted/50 text-muted-foreground border-border hover:bg-muted hover:text-foreground"
                            >
                              <Pencil className="h-3.5 w-3.5 mr-1" />
                              Bewerken
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setSelectedHoofdaanbieder(org);
                                setViewDialogOpen(true);
                              }}
                              className="border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10 hover:text-emerald-300"
                            >
                              <Eye className="h-3.5 w-3.5 mr-1" />
                              Details
                            </Button>
                          </div>
                        </TableCell>
                      </motion.tr>
                    );
                  })}
                </AnimatePresence>
              </TableBody>
            </Table>
          </CardContent>
        </Card>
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

      {/* Summary Footer */}
      {!loading && !error && referringOrgs.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center justify-between pt-4 border-t border-border gap-4"
        >
          <div className="text-sm text-muted-foreground">
            Toon {referringOrgs.length} van {pagination.totalCount} organisaties
          </div>
          <div className="flex items-center gap-4">
            <div className="text-sm text-muted-foreground">
              Totaal {stats.totaalReferred} cliënten
            </div>
            <Separator orientation="vertical" className="h-4 bg-border" />
            <div className="text-sm text-muted-foreground">
              Gemiddeld {stats.gemiddeldClienten} per organisatie
            </div>
          </div>
        </motion.div>
      )}

      {/* Tip Box */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-muted/30 border border-indigo-500/20 rounded-xl p-4"
      >
        <div className="flex items-start gap-3">
          <Sparkles className="h-5 w-5 text-indigo-400 flex-shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-medium text-foreground">Relatiebeheer Tips</p>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>• Houd contactgegevens actueel bij wisseling van contactpersoon</li>
              <li>• Volg doorverwijzingen en wachtlijstaantallen voor capaciteitsplanning</li>
              <li>• Monitor uitstroomcijfers per organisatie voor kwaliteitsanalyse</li>
            </ul>
          </div>
        </div>
      </motion.div>

      <ReferringOrgDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        organization={selectedHoofdaanbieder}
        onSuccess={() => {
          fetchData();
          fetchStats();
        }}
      />

      <ViewReferringOrgDialog
        open={viewDialogOpen}
        onOpenChange={setViewDialogOpen}
        organization={selectedHoofdaanbieder}
      />
    </div>
  );

}

export default withAuth(HoofdaanbiedersTab);