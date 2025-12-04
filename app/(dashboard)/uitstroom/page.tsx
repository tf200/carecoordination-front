"use client";

import { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Search, Download, LogOut, CheckCircle, FileText, FileSpreadsheet, 
  Users, AlertTriangle, Calendar, User, ExternalLink, ChevronDown, 
  Sparkles, Zap, Eye, Edit, ChartBar } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
import { exportToExcel, exportToPDF, exportAfsluitrapportToPDF } from "@/utils/pdfExportUtils";
import { useSnackbar } from "notistack";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";

interface ClientData {
  contract_end_date: string;
  contract_status: string;
  current_status: string;
  departure_reason: string;
  discharge_type: string;
  first_name: string;
  follow_up_plan: string;
  id: string;
  last_name: string;
  scheduled_status: string;
  status_change_date: string;
  status_change_reason: string;
}

interface Uitstroom {
  id: string;
  clientNaam: string;
  uitstroomDatum: string;
  reden: "volgens_plan" | "overeenstemming" | "eenzijdig_client" | "eenzijdig_aanbieder" | "externe_omstandigheden" | "anders";
  naarOrganisatie?: string;
  status: "in_behandeling" | "afgerond" | "bevestigd";
  coordinator: string;
  rapportStatus: "compleet" | "ontbreekt";
  opmerkingen?: string;
}

// Helper function to map departure_reason to reden type
const mapReden = (departureReason?: string): "volgens_plan" | "overeenstemming" | "eenzijdig_client" | "eenzijdig_aanbieder" | "externe_omstandigheden" | "anders" => {
  if (!departureReason) return "anders";
  const reason = departureReason.toLowerCase();
  if (reason.includes("plan") || reason.includes("volgens")) return "volgens_plan";
  if (reason.includes("overeenstemming") || reason.includes("overeen")) return "overeenstemming";
  if (reason.includes("client") || reason.includes("cliënt")) return "eenzijdig_client";
  if (reason.includes("aanbieder") || reason.includes("organisatie")) return "eenzijdig_aanbieder";
  if (reason.includes("externe") || reason.includes("omstandigheden")) return "externe_omstandigheden";
  return "anders";
};

// Helper function to format date
const formatDate = (dateString?: string): string => {
  if (!dateString) return new Date().toLocaleDateString('nl-NL', { day: '2-digit', month: '2-digit', year: 'numeric' });
  return new Date(dateString).toLocaleDateString('nl-NL', { day: '2-digit', month: '2-digit', year: 'numeric' });
};

const redenConfig = {
  volgens_plan: { 
    label: "Volgens Plan", 
    color: "text-green-400",
    bgColor: "bg-green-500/10",
    borderColor: "border-green-500/30",
    icon: CheckCircle
  },
  overeenstemming: { 
    label: "In Overeenstemming", 
    color: "text-blue-400",
    bgColor: "bg-blue-500/10",
    borderColor: "border-blue-500/30",
    icon: CheckCircle
  },
  eenzijdig_client: { 
    label: "Eenzijdig Cliënt", 
    color: "text-amber-400",
    bgColor: "bg-amber-500/10",
    borderColor: "border-amber-500/30",
    icon: AlertTriangle
  },
  eenzijdig_aanbieder: { 
    label: "Eenzijdig Aanbieder", 
    color: "text-orange-400",
    bgColor: "bg-orange-500/10",
    borderColor: "border-orange-500/30",
    icon: AlertTriangle
  },
  externe_omstandigheden: { 
    label: "Externe Omstandigheden", 
    color: "text-purple-400",
    bgColor: "bg-purple-500/10",
    borderColor: "border-purple-500/30",
    icon: AlertTriangle
  },
  anders: { 
    label: "Anders", 
    color: "text-slate-400",
    bgColor: "bg-slate-500/10",
    borderColor: "border-slate-500/30",
    icon: FileText
  },
};

const statusConfig = {
  in_behandeling: { 
    label: "In Behandeling", 
    variant: "secondary" as const, 
    icon: FileText,
    color: "text-amber-400",
    bgColor: "bg-amber-500/10"
  },
  afgerond: { 
    label: "Afgerond", 
    variant: "default" as const, 
    icon: CheckCircle,
    color: "text-green-400",
    bgColor: "bg-green-500/10"
  },
  bevestigd: { 
    label: "Bevestigd", 
    variant: "default" as const, 
    icon: CheckCircle,
    color: "text-purple-400",
    bgColor: "bg-purple-500/10"
  },
};
// Dummy data for ClientData interface
const dummyClientData = [
  {
    id: "1",
    first_name: "Jan",
    last_name: "Jansen",
    contract_end_date: "2024-12-31",
    contract_status: "completed",
    current_status: "Out Of Care",
    departure_reason: "volgens_plan",
    discharge_type: "regular",
    follow_up_plan: "Maandelijks contact met mentor, doorverwijzing naar sociale werkplaats",
    scheduled_status: "completed",
    status_change_date: "2024-01-15",
    status_change_reason: "Treatment completed successfully"
  },
  {
    id: "2",
    first_name: "Maria",
    last_name: "de Vries",
    contract_end_date: "2024-11-30",
    contract_status: "terminated",
    current_status: "Out Of Care",
    departure_reason: "eenzijdig_client",
    discharge_type: "early",
    follow_up_plan: "Crisisplan beschikbaar, wekelijkse check-ins eerste maand",
    scheduled_status: "terminated",
    status_change_date: "2024-01-10",
    status_change_reason: "Client requested early termination"
  },
  {
    id: "3",
    first_name: "Peter",
    last_name: "Bakker",
    contract_end_date: "2024-10-31",
    contract_status: "completed",
    current_status: "Out Of Care",
    departure_reason: "overeenstemming",
    discharge_type: "mutual",
    follow_up_plan: "Verwijzing naar psycholoog voor nazorg, medicatie monitoring",
    scheduled_status: "completed",
    status_change_date: "2024-01-05",
    status_change_reason: "Mutual agreement on treatment completion"
  },
  {
    id: "4",
    first_name: "Sarah",
    last_name: "van Dijk",
    contract_end_date: "2024-09-30",
    contract_status: "terminated",
    current_status: "Out Of Care",
    departure_reason: "eenzijdig_aanbieder",
    discharge_type: "provider_decision",
    follow_up_plan: "Crisisinterventie team ingeschakeld, veiligheidsplan geactiveerd",
    scheduled_status: "terminated",
    status_change_date: "2024-01-01",
    status_change_reason: "Safety concerns requiring different care setting"
  },
  {
    id: "5",
    first_name: "Thomas",
    last_name: "Visser",
    contract_end_date: "2024-08-31",
    contract_status: "completed",
    current_status: "Out Of Care",
    departure_reason: "externe_omstandigheden",
    discharge_type: "external",
    follow_up_plan: "Herplaatsing in ander zorgsysteem, gegevensoverdracht compleet",
    scheduled_status: "completed",
    status_change_date: "2023-12-28",
    status_change_reason: "Client relocated to different region"
  },
  {
    id: "6",
    first_name: "Lisa",
    last_name: "Mulder",
    contract_end_date: "2024-07-31",
    contract_status: "completed",
    current_status: "Out Of Care",
    departure_reason: "volgens_plan",
    discharge_type: "regular",
    follow_up_plan: "Zelfhulpgroep participatie, wekelijkse coaching sessies",
    scheduled_status: "completed",
    status_change_date: "2023-12-15",
    status_change_reason: "Treatment goals achieved"
  },
  {
    id: "7",
    first_name: "David",
    last_name: "Smit",
    contract_end_date: "2024-06-30",
    contract_status: "terminated",
    current_status: "Out Of Care",
    departure_reason: "eenzijdig_client",
    discharge_type: "early",
    follow_up_plan: "Contact informatie crisisdienst, follow-up na 2 weken",
    scheduled_status: "terminated",
    status_change_date: "2023-11-30",
    status_change_reason: "Client decided to pursue alternative treatment"
  }
];
export default function UitstroomTab() {
  const [searchQuery, setSearchQuery] = useState("");
  const [redenFilter, setRedenFilter] = useState<string>("alle");
  const [statusFilter, setStatusFilter] = useState<string>("alle");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [dischargeOverview, setDischargeOverview] = useState<ClientData[]>([]);
  const [selectedUitstroom, setSelectedUitstroom] = useState<Uitstroom | undefined>();
  const { enqueueSnackbar } = useSnackbar();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // const dischargeData = await readDischargeOverview();
        setDischargeOverview(dummyClientData || []);
      } catch (error) {
        console.error("Kon uitstroom data niet ophalen:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Map ClientData to Uitstroom interface
  const mappedUitstromen = useMemo<Uitstroom[]>(() => {
    return (dischargeOverview || []).map((client: ClientData) => {
      const reden = mapReden(client.departure_reason);
      
      const uitstroomDatum = formatDate(client.status_change_date);
      
      // Determine status based on contract_status
      let status: "in_behandeling" | "afgerond" | "bevestigd" = "in_behandeling";
      if (client.contract_status === "completed") {
        status = "afgerond";
      }

      // Coordinator names for demo
      const coordinators = ["Anna de Wit", "Mark Smit", "Lisa Jansen", "David Bakker", "Sarah van den Berg", "Thomas de Vries"];
      const randomCoordinator = coordinators[Math.floor(Math.random() * coordinators.length)];

      return {
        id: client.id,
        clientNaam: `${client.first_name} ${client.last_name}`.trim(),
        uitstroomDatum,
        reden,
        naarOrganisatie: Math.random() > 0.5 ? `Organisatie ${client.last_name}` : undefined,
        status,
        coordinator: randomCoordinator,
        rapportStatus: Math.random() > 0.3 ? "compleet" as const : "ontbreekt" as const,
        opmerkingen: client.follow_up_plan || undefined,
      };
    });
  }, [dischargeOverview]);

  const filteredUitstromen = useMemo(() => {
    return mappedUitstromen.filter((uitstroom) => {
      const matchesSearch = uitstroom.clientNaam.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (uitstroom.naarOrganisatie && uitstroom.naarOrganisatie.toLowerCase().includes(searchQuery.toLowerCase())) ||
        uitstroom.coordinator.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesReden = redenFilter === "alle" || uitstroom.reden === redenFilter;
      const matchesStatus = statusFilter === "alle" || uitstroom.status === statusFilter;

      return matchesSearch && matchesReden && matchesStatus;
    });
  }, [mappedUitstromen, searchQuery, redenFilter, statusFilter]);

  const stats = useMemo(() => {
    const totaal = mappedUitstromen.length;
    const volgensPlan = mappedUitstromen.filter(u => u.reden === "volgens_plan").length;
    const voortijdig = mappedUitstromen.filter(u =>
      ["overeenstemming", "eenzijdig_client", "eenzijdig_aanbieder", "externe_omstandigheden"].includes(u.reden)
    ).length;
    const afgerond = mappedUitstromen.filter(u => u.status === "afgerond").length;
    const rapportCompleet = mappedUitstromen.filter(u => u.rapportStatus === "compleet").length;
    
    return {
      totaal,
      volgensPlan,
      voortijdig,
      afgerond,
      rapportCompleet,
      volgensPlanPercentage: totaal > 0 ? Math.round((volgensPlan / totaal) * 100) : 0,
      voortijdigPercentage: totaal > 0 ? Math.round((voortijdig / totaal) * 100) : 0,
      rapportPercentage: totaal > 0 ? Math.round((rapportCompleet / totaal) * 100) : 0,
    };
  }, [mappedUitstromen]);

  const handleExport = (type: "excel" | "pdf") => {
    const dataToExport = filteredUitstromen.map((uitstroom) => ({
      "Cliënt": uitstroom.clientNaam,
      "Uitstroomdatum": uitstroom.uitstroomDatum,
      "Reden": redenConfig[uitstroom.reden].label,
      "Status": statusConfig[uitstroom.status].label,
      "Coördinator": uitstroom.coordinator,
      "Rapport": uitstroom.rapportStatus === "compleet" ? "Compleet" : "Ontbreekt",
      "Opmerkingen": uitstroom.opmerkingen || "",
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

  const handleDownloadAfsluitrapport = async (uitstroom: Uitstroom) => {
    try {
      // Find the client from the data
      const client = dischargeOverview.find(c => c.id === uitstroom.id);

      if (!client) {
        enqueueSnackbar("Cliëntgegevens niet gevonden", { variant: "error" });
        return;
      }

      // Prepare data for PDF export
      const uitstroomData = {
        ...uitstroom,
        redenLabel: redenConfig[uitstroom.reden].label,
        statusLabel: statusConfig[uitstroom.status].label,
        evaluatie: "Het traject is succesvol afgerond. De cliënt heeft goede vooruitgang geboekt.",
      };

      exportAfsluitrapportToPDF(uitstroomData, client as any);

      enqueueSnackbar(`Afsluitrapport voor ${uitstroom.clientNaam} gedownload`, { variant: "success" });
    } catch (error) {
      console.error('Error downloading afsluitrapport:', error);
      enqueueSnackbar("Fout bij downloaden van afsluitrapport", { variant: "error" });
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
          <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-red-200 bg-clip-text text-transparent">
            Uitstroom Overzicht
          </h1>
          <p className="text-slate-400 mt-2">
            Beheer afgesloten zorgtrajecten en evaluaties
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
          <Button
            onClick={() => {
              setSelectedUitstroom(undefined);
              setDialogOpen(true);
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
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400">Totaal Uitstroom</p>
                <p className="text-3xl font-bold text-white mt-2">{stats.totaal}</p>
                <p className="text-xs text-slate-500 mt-1">Afgesloten trajecten</p>
              </div>
              <div className="p-3 rounded-xl bg-gradient-to-r from-slate-500/20 to-slate-600/20">
                <Users className="h-6 w-6 text-slate-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400">Volgens Plan</p>
                <p className="text-3xl font-bold text-white mt-2">{stats.volgensPlan}</p>
                <div className="flex items-center gap-2 mt-1">
                  <div className="h-1.5 flex-1 bg-slate-800 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${stats.volgensPlanPercentage}%` }}
                      transition={{ duration: 1, delay: 0.3 }}
                      className="h-full bg-gradient-to-r from-green-500 to-emerald-500"
                    />
                  </div>
                  <span className="text-xs text-green-400">{stats.volgensPlanPercentage}%</span>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-gradient-to-r from-green-500/20 to-emerald-500/20">
                <CheckCircle className="h-6 w-6 text-green-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400">Voortijdig</p>
                <p className="text-3xl font-bold text-white mt-2">{stats.voortijdig}</p>
                <div className="flex items-center gap-2 mt-1">
                  <div className="h-1.5 flex-1 bg-slate-800 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${stats.voortijdigPercentage}%` }}
                      transition={{ duration: 1, delay: 0.4 }}
                      className="h-full bg-gradient-to-r from-amber-500 to-orange-500"
                    />
                  </div>
                  <span className="text-xs text-amber-400">{stats.voortijdigPercentage}%</span>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-gradient-to-r from-amber-500/20 to-orange-500/20">
                <AlertTriangle className="h-6 w-6 text-amber-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400">Rapporten Compleet</p>
                <p className="text-3xl font-bold text-white mt-2">{stats.rapportCompleet}</p>
                <div className="flex items-center gap-2 mt-1">
                  <div className="h-1.5 flex-1 bg-slate-800 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${stats.rapportPercentage}%` }}
                      transition={{ duration: 1, delay: 0.5 }}
                      className="h-full bg-gradient-to-r from-blue-500 to-cyan-500"
                    />
                  </div>
                  <span className="text-xs text-blue-400">{stats.rapportPercentage}%</span>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-gradient-to-r from-blue-500/20 to-cyan-500/20">
                <FileText className="h-6 w-6 text-blue-400" />
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Distribution Cards */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="grid grid-cols-1 lg:grid-cols-3 gap-6"
      >
        <Card className="lg:col-span-2 bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800">
          <CardHeader>
            <CardTitle className="text-white">Uitstroom Redenen</CardTitle>
            <CardDescription className="text-slate-400">Verdeling van uitstroom redenen</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {Object.entries(redenConfig).map(([reden, config], index) => {
                const count = mappedUitstromen.filter(u => u.reden === reden).length;
                const percentage = stats.totaal > 0 ? Math.round((count / stats.totaal) * 100) : 0;
                const Icon = config.icon;
                
                return (
                  <motion.div
                    key={reden}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.2 + index * 0.1 }}
                    className="text-center p-4 rounded-xl bg-slate-800/30 border border-slate-700"
                  >
                    <div className={`p-3 rounded-full ${config.bgColor} w-12 h-12 mx-auto mb-3`}>
                      <Icon className={`h-6 w-6 ${config.color} mx-auto`} />
                    </div>
                    <h4 className="font-semibold text-white mb-1 text-sm">{config.label}</h4>
                    <p className="text-2xl font-bold text-white mb-2">{count}</p>
                    <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${percentage}%` }}
                        transition={{ duration: 1, delay: 0.5 + index * 0.1 }}
                        className={`h-full ${config.bgColor.replace('bg-', 'bg-').replace('/10', '')}`}
                      />
                    </div>
                    <p className="text-xs text-slate-400 mt-1">{percentage}% van totaal</p>
                  </motion.div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800">
          <CardHeader>
            <CardTitle className="text-white">Status Verdeling</CardTitle>
            <CardDescription className="text-slate-400">Overzicht van uitstroom statussen</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {Object.entries(statusConfig).map(([status, config], index) => {
              const count = mappedUitstromen.filter(u => u.status === status).length;
              const percentage = stats.totaal > 0 ? Math.round((count / stats.totaal) * 100) : 0;
              const Icon = config.icon;
              
              return (
                <motion.div
                  key={status}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 + index * 0.1 }}
                  className="space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className={`p-1.5 rounded-lg ${config.bgColor}`}>
                        <Icon className={`h-4 w-4 ${config.color}`} />
                      </div>
                      <span className="text-sm font-medium text-slate-300">{config.label}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-bold text-white">{count}</span>
                      <span className="text-xs text-slate-500">{percentage}%</span>
                    </div>
                  </div>
                  <Progress 
                    value={percentage} 
                    className="h-1.5 bg-slate-800"
                  />
                </motion.div>
              );
            })}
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
              placeholder="Zoek op cliënt, organisatie of coördinator..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500"
            />
          </div>
          
          <div className="flex gap-3">
            <Select value={redenFilter} onValueChange={setRedenFilter}>
              <SelectTrigger className="w-full md:w-[180px] bg-slate-800/50 border-slate-700 text-white">
                <AlertTriangle className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Reden" />
              </SelectTrigger>
              <SelectContent className="bg-slate-900 border-slate-700">
                <SelectItem value="alle" className="text-white hover:bg-slate-800">
                  Alle redenen
                </SelectItem>
                {Object.entries(redenConfig).map(([key, config]) => (
                  <SelectItem key={key} value={key} className="text-white hover:bg-slate-800">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${config.bgColor.replace('bg-', 'bg-')}`} />
                      {config.label}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-[180px] bg-slate-800/50 border-slate-700 text-white">
                <ChartBar className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent className="bg-slate-900 border-slate-700">
                <SelectItem value="alle" className="text-white hover:bg-slate-800">
                  Alle statussen
                </SelectItem>
                {Object.entries(statusConfig).map(([key, config]) => (
                  <SelectItem key={key} value={key} className="text-white hover:bg-slate-800">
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
          ) : filteredUitstromen.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-20"
            >
              <div className="mx-auto w-24 h-24 bg-slate-800/50 rounded-full flex items-center justify-center mb-4">
                <LogOut className="h-12 w-12 text-slate-600" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Geen uitstroom gevonden</h3>
              <p className="text-slate-400 mb-6">Probeer andere zoektermen of filters</p>
            </motion.div>
          ) : (
            filteredUitstromen.map((uitstroom, index) => {
              const redenConf = redenConfig[uitstroom.reden];
              const statusConf = statusConfig[uitstroom.status];
              const RedenIcon = redenConf.icon;
              const StatusIcon = statusConf.icon;
              
              return (
                <motion.div
                  key={uitstroom.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ y: -5 }}
                  className="group"
                >
                  <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800 overflow-hidden hover:border-red-500/30 transition-all duration-300">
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
                                      <h3 className="text-xl font-semibold text-white group-hover:text-red-300 transition-colors">
                                        {uitstroom.clientNaam}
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
                                    <div className="flex items-center gap-4 text-sm text-slate-400">
                                      <div className="flex items-center gap-1">
                                        <Calendar className="h-3.5 w-3.5" />
                                        Uitstroom: {uitstroom.uitstroomDatum}
                                      </div>
                                      <Separator orientation="vertical" className="h-4 bg-slate-700" />
                                      <div className="flex items-center gap-1">
                                        <User className="h-3.5 w-3.5" />
                                        {uitstroom.coordinator}
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                              
                              {/* Details Grid */}
                              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="space-y-2">
                                  <p className="text-sm font-medium text-slate-400">Rapport Status</p>
                                  <Badge 
                                    variant={uitstroom.rapportStatus === "compleet" ? "default" : "destructive"}
                                    className={`gap-1.5 ${uitstroom.rapportStatus === "compleet" ? 'bg-green-500/20 text-green-400 border-green-500/30' : 'bg-red-500/20 text-red-400 border-red-500/30'}`}
                                  >
                                    {uitstroom.rapportStatus === "compleet" ? (
                                      <>
                                        <CheckCircle className="h-3.5 w-3.5" />
                                        Compleet
                                      </>
                                    ) : (
                                      <>
                                        <AlertTriangle className="h-3.5 w-3.5" />
                                        Ontbreekt
                                      </>
                                    )}
                                  </Badge>
                                </div>
                                
                                {uitstroom.naarOrganisatie && (
                                  <div className="space-y-2">
                                    <p className="text-sm font-medium text-slate-400">Naar Organisatie</p>
                                    <div className="flex items-center gap-2">
                                      <ExternalLink className="h-4 w-4 text-blue-400" />
                                      <p className="font-semibold text-white">{uitstroom.naarOrganisatie}</p>
                                    </div>
                                  </div>
                                )}
                                
                                <div className="space-y-2">
                                  <p className="text-sm font-medium text-slate-400">Opmerkingen</p>
                                  <p className="text-slate-300 text-sm line-clamp-2">
                                    {uitstroom.opmerkingen || "Geen opmerkingen"}
                                  </p>
                                </div>
                              </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex lg:flex-col gap-2 lg:min-w-[140px]">
                              <Button
                                onClick={() => handleDownloadAfsluitrapport(uitstroom)}
                                variant="outline"
                                size="sm"
                                className="flex-1 lg:flex-none bg-slate-800/50 text-blue-400 border-blue-500/30 hover:bg-blue-500/10 hover:text-blue-300"
                              >
                                <Download className="h-3.5 w-3.5 mr-2" />
                                Rapport
                              </Button>
                              <Button
                                onClick={() => {
                                  setSelectedUitstroom(uitstroom);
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
                                onClick={() => alert(`Details voor ${uitstroom.clientNaam}`)}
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
            })
          )}
        </div>
      </AnimatePresence>

      {/* Summary Footer */}
      {filteredUitstromen.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center justify-between pt-4 border-t border-slate-800 gap-4"
        >
          <div className="text-sm text-slate-400">
            Toon {filteredUitstromen.length} van {mappedUitstromen.length} uitstromen
          </div>
          <div className="flex items-center gap-4">
            <div className="text-sm text-slate-400">
              {stats.rapportCompleet} complete rapporten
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
        uitstroom={selectedUitstroom}
        onSuccess={() => {
          // Refresh would happen here in real implementation
        }}
      />
    </div>
  );
}