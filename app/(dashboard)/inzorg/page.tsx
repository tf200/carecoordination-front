"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Search, 
  Download, 
  Users, 
  MapPin, 
  TrendingUp, 
  AlertTriangle, 
  Bell, 
  History, 
  CheckSquare, 
  Filter, 
  FileSpreadsheet, 
  FileText,
  Eye,
  Edit,
  MoreVertical,
  Calendar,
  Clock,
  Shield,
  Home,
  Heart,
  BarChart3,
  PieChart,
  ChevronDown,
  Mail,
  Phone,
  CheckCircle,
  XCircle,
  ExternalLink,
  Sparkles,
  Zap,
  User
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";

import { EditClientDialog } from "./_components/EditClientDialog";
import { ClientDetailsDialog } from "./_components/ClientDetailsDialog";
import { HerindicatieReminderDialog } from "./_components/HerindicatieReminderDialog";

// Types
interface Client {
  id: string;
  naam: string;
  leeftijd: number;
  email: string;
  telefoon: string;
  locatie: string;
  locatieType: "beschermd_wonen" | "zelfstandig_wonen" | "ambulant" | "psychiatrische_zorg";
  zorgvorm: "BW" | "KTC" | "BZW" | "Ambulant";
  hoofdaanbieder: string;
  coordinator: string;
  startDatum: string;
  eindDatum: string;
  herindicatieDatum: string;
  beschikkingsEenheid: "uren" | "weken" | "dagen";
  beschikkingsTotaal: number;
  beschikkingsGebruikt: number;
  alertStatus: "verlopen" | "bijna_verlopen" | "ok" | "kritiek";
  mentor?: string;
  status: "actief" | "uitstroom" | "pauze" | "beëindigd";
  zorgplanStatus: "compleet" | "in_behandeling" | "ontbreekt";
  laatsteContact: string;
  zorgkosten: number;
  zorgkostenLimiet: number;
}

// Configuration objects
const zorgvormConfig = {
  BW: { 
    label: "Beschermd Wonen", 
    color: "text-purple-400",
    bgColor: "bg-purple-500/10",
    icon: Shield
  },
  KTC: { 
    label: "Kortdurend", 
    color: "text-blue-400",
    bgColor: "bg-blue-500/10",
    icon: Home
  },
  BZW: { 
    label: "Begeleid Zelfstandig Wonen", 
    color: "text-emerald-400",
    bgColor: "bg-emerald-500/10",
    icon: Heart
  },
  Ambulant: { 
    label: "Ambulant", 
    color: "text-amber-400",
    bgColor: "bg-amber-500/10",
    icon: Users
  },
};

const locatieTypeConfig = {
  beschermd_wonen: { 
    label: "Beschermd Wonen", 
    icon: Shield, 
    color: "text-purple-400",
    bgColor: "bg-purple-500/10"
  },
  zelfstandig_wonen: { 
    label: "Zelfstandig Wonen", 
    icon: Home, 
    color: "text-blue-400",
    bgColor: "bg-blue-500/10"
  },
  ambulant: { 
    label: "Ambulant", 
    icon: Users, 
    color: "text-emerald-400",
    bgColor: "bg-emerald-500/10"
  },
  psychiatrische_zorg: { 
    label: "Psychiatrische Zorg", 
    icon: Heart, 
    color: "text-pink-400",
    bgColor: "bg-pink-500/10"
  },
};

const alertConfig = {
  kritiek: { 
    label: "Kritiek", 
    variant: "destructive" as const, 
    icon: AlertTriangle,
    color: "text-red-400",
    bgColor: "bg-red-500/10",
    borderColor: "border-red-500/30"
  },
  verlopen: { 
    label: "Verlopen", 
    variant: "destructive" as const, 
    icon: XCircle,
    color: "text-red-400",
    bgColor: "bg-red-500/10",
    borderColor: "border-red-500/30"
  },
  bijna_verlopen: { 
    label: "Bijna Verlopen", 
    variant: "secondary" as const, 
    icon: AlertTriangle,
    color: "text-amber-400",
    bgColor: "bg-amber-500/10",
    borderColor: "border-amber-500/30"
  },
  ok: { 
    label: "Actueel", 
    variant: "default" as const, 
    icon: CheckCircle,
    color: "text-green-400",
    bgColor: "bg-green-500/10",
    borderColor: "border-green-500/30"
  },
};

const statusConfig = {
  actief: { 
    label: "Actief", 
    color: "text-green-400",
    bgColor: "bg-green-500/10",
    borderColor: "border-green-500/30"
  },
  uitstroom: { 
    label: "Uitstroom", 
    color: "text-blue-400",
    bgColor: "bg-blue-500/10",
    borderColor: "border-blue-500/30"
  },
  pauze: { 
    label: "Pauze", 
    color: "text-amber-400",
    bgColor: "bg-amber-500/10",
    borderColor: "border-amber-500/30"
  },
  beëindigd: { 
    label: "Beëindigd", 
    color: "text-red-400",
    bgColor: "bg-red-500/10",
    borderColor: "border-red-500/30"
  },
};

const zorgplanConfig = {
  compleet: { label: "Compleet", color: "text-green-400", bgColor: "bg-green-500/10" },
  in_behandeling: { label: "In Behandeling", color: "text-amber-400", bgColor: "bg-amber-500/10" },
  ontbreekt: { label: "Ontbreekt", color: "text-red-400", bgColor: "bg-red-500/10" },
};

// Generate dummy data
const generateDummyData = (): Client[] => {
  const firstNames = ["Emma", "Liam", "Olivia", "Noah", "Ava", "Lucas", "Isabella", "Mason", "Sophia", "Logan"];
  const lastNames = ["de Vries", "Jansen", "van den Berg", "Bakker", "Visser", "Smit", "Meijer", "de Boer", "Mulder", "de Groot"];
  const locations = ["De Haven, Rotterdam", "Zonnewende, Amsterdam", "Begeleid Wonen Noord, Utrecht", "Zelfstandig Plus, Den Haag"];
  const aanbieders = ["GGZ Centraal", "Parnassia Groep", "Jeugdzorg Nederland", "Arkin", "Lentis"];
  const coordinators = ["Dr. Sarah van der Berg", "Dr. Mohammed El-Amin", "Drs. Linda Bakker", "Dr. Thomas de Vries"];
  const mentoren = ["Jan de Vries", "Sarah Bakker", "Mohammed Ali", "Lisa van Dijk", "Peter Jansen"];
  const zorgvormen = ["BW", "KTC", "BZW", "Ambulant"] as const;
  const locatieTypes = ["beschermd_wonen", "zelfstandig_wonen", "ambulant", "psychiatrische_zorg"] as const;
  const statussen = ["actief", "uitstroom", "pauze", "beëindigd"] as const;
  const alertStatussen = ["verlopen", "bijna_verlopen", "ok", "kritiek"] as const;
  const zorgplanStatussen = ["compleet", "in_behandeling", "ontbreekt"] as const;
  const eenheden = ["uren", "weken", "dagen"] as const;

  return Array.from({ length: 30 }, (_, i) => {
    const startDate = new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000);
    const eindDate = new Date(startDate.getTime() + 365 * 24 * 60 * 60 * 1000);
    const herindicatieDate = new Date(eindDate.getTime() - 30 * 24 * 60 * 60 * 1000);
    const daysUntilHerindicatie = Math.floor((herindicatieDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    
    const beschikkingsTotaal = [100, 52, 365][Math.floor(Math.random() * 3)];
    const beschikkingsGebruikt = Math.floor(Math.random() * beschikkingsTotaal * 0.8);
    const gebruikPercentage = (beschikkingsGebruikt / beschikkingsTotaal) * 100;
    
    const zorgkosten = Math.floor(Math.random() * 5000) + 1000;
    const zorgkostenLimiet = zorgkosten * (1 + Math.random());
    
    return {
      id: `CLI-${String(i + 1).padStart(3, '0')}`,
      naam: `${firstNames[Math.floor(Math.random() * firstNames.length)]} ${lastNames[Math.floor(Math.random() * lastNames.length)]}`,
      leeftijd: 20 + Math.floor(Math.random() * 50),
      email: `client${i + 1}@example.com`,
      telefoon: `06-${Math.floor(10000000 + Math.random() * 90000000)}`,
      locatie: locations[Math.floor(Math.random() * locations.length)],
      locatieType: locatieTypes[Math.floor(Math.random() * locatieTypes.length)],
      zorgvorm: zorgvormen[Math.floor(Math.random() * zorgvormen.length)],
      hoofdaanbieder: aanbieders[Math.floor(Math.random() * aanbieders.length)],
      coordinator: coordinators[Math.floor(Math.random() * coordinators.length)],
      startDatum: startDate.toISOString(),
      eindDatum: eindDate.toISOString(),
      herindicatieDatum: herindicatieDate.toISOString(),
      beschikkingsEenheid: eenheden[Math.floor(Math.random() * eenheden.length)],
      beschikkingsTotaal,
      beschikkingsGebruikt,
      alertStatus: alertStatussen[Math.floor(Math.random() * alertStatussen.length)],
      mentor: Math.random() > 0.3 ? mentoren[Math.floor(Math.random() * mentoren.length)] : undefined,
      status: statussen[Math.floor(Math.random() * statussen.length)],
      zorgplanStatus: zorgplanStatussen[Math.floor(Math.random() * zorgplanStatussen.length)],
      laatsteContact: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
      zorgkosten,
      zorgkostenLimiet,
    };
  });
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

const getDaysUntil = (dateString: string) => {
  const date = new Date(dateString);
  const now = new Date();
  const diffTime = date.getTime() - now.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

const getEenheidLabel = (eenheid: Client["beschikkingsEenheid"]) => {
  switch (eenheid) {
    case "uren": return "uur";
    case "weken": return "week";
    case "dagen": return "dag";
  }
};

export default function InZorgPage() {
  const [clients, setClients] = useState<Client[]>(generateDummyData());
  const [searchQuery, setSearchQuery] = useState("");
  const [zorgvormFilter, setZorgvormFilter] = useState<string>("alle");
  const [locatieFilter, setLocatieFilter] = useState<string>("alle");
  const [statusFilter, setStatusFilter] = useState<string>("alle");
  const [alertFilter, setAlertFilter] = useState<string>("alle");
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [reminderOpen, setReminderOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [selectedClient, setSelectedClient] = useState<Client | undefined>();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState("alle");

  // Filter clients
  const filteredClients = useMemo(() => {
    return clients.filter((client) => {
      const matchesSearch =
        client.naam.toLowerCase().includes(searchQuery.toLowerCase()) ||
        client.locatie.toLowerCase().includes(searchQuery.toLowerCase()) ||
        client.coordinator.toLowerCase().includes(searchQuery.toLowerCase()) ||
        client.email.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesZorgvorm = zorgvormFilter === "alle" || client.zorgvorm === zorgvormFilter;
      const matchesLocatie = locatieFilter === "alle" || client.locatie === locatieFilter;
      const matchesStatus = statusFilter === "alle" || client.status === statusFilter;
      const matchesAlert = alertFilter === "alle" || client.alertStatus === alertFilter;
      const matchesTab = activeTab === "alle" || client.status === activeTab;

      return matchesSearch && matchesZorgvorm && matchesLocatie && matchesStatus && matchesAlert && matchesTab;
    });
  }, [clients, searchQuery, zorgvormFilter, locatieFilter, statusFilter, alertFilter, activeTab]);

  // Calculate statistics
  const stats = useMemo(() => {
    const totalClients = clients.length;
    const actief = clients.filter(c => c.status === "actief").length;
    const uitstroom = clients.filter(c => c.status === "uitstroom").length;
    const herindicaties = clients.filter(c => c.alertStatus === "bijna_verlopen" || c.alertStatus === "verlopen").length;
    const kritiek = clients.filter(c => c.alertStatus === "kritiek").length;
    
    const gemiddeldeGebruik = totalClients > 0
      ? Math.round(clients.reduce((acc, c) => acc + (c.beschikkingsGebruikt / c.beschikkingsTotaal * 100), 0) / totalClients)
      : 0;
    
    const totaleKosten = clients.reduce((acc, c) => acc + c.zorgkosten, 0);
    const gemiddeldeKosten = Math.round(totaleKosten / totalClients);
    
    const zorgplanCompleet = clients.filter(c => c.zorgplanStatus === "compleet").length;

    return {
      total: totalClients,
      actief,
      uitstroom,
      herindicaties,
      kritiek,
      gemiddeldeGebruik,
      totaleKosten,
      gemiddeldeKosten,
      zorgplanCompleet,
      zorgplanPercentage: Math.round((zorgplanCompleet / totalClients) * 100),
      herindicatiePercentage: Math.round((herindicaties / totalClients) * 100),
    };
  }, [clients]);

  const uniqueLocations = Array.from(new Set(clients.map(c => c.locatie))).sort();

  const handleSelectAll = () => {
    if (selectedIds.length === filteredClients.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredClients.map((c) => c.id));
    }
  };

  const handleSelectClient = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((cid) => cid !== id) : [...prev, id]
    );
  };

  const handleExport = (type: "excel" | "pdf") => {
    const dataToExport = filteredClients.map((client) => ({
      "Naam": client.naam,
      "Leeftijd": client.leeftijd,
      "Locatie": client.locatie,
      "Zorgvorm": zorgvormConfig[client.zorgvorm].label,
      "Hoofdaanbieder": client.hoofdaanbieder,
      "Start Datum": formatDate(client.startDatum),
      "Eind Datum": formatDate(client.eindDatum),
      "Herindicatie": formatDate(client.herindicatieDatum),
      "Beschikking": `${client.beschikkingsGebruikt} / ${client.beschikkingsTotaal} ${getEenheidLabel(client.beschikkingsEenheid)}`,
      "Status": statusConfig[client.status].label,
      "Alert": alertConfig[client.alertStatus].label,
      "Coördinator": client.coordinator,
      "Mentor": client.mentor || "Niet toegewezen",
      "Zorgplan": zorgplanConfig[client.zorgplanStatus].label,
    }));
    
    const filename = `clienten-in-zorg-${new Date().toISOString().split('T')[0]}`;
    
    alert(`${type === "excel" ? "Excel" : "PDF"} export gestart voor ${dataToExport.length} cliënten`);
    console.log("Export data:", dataToExport);
  };

  const handleBulkAction = (action: string) => {
    alert(`${action} uitgevoerd op ${selectedIds.length} geselecteerde cliënten`);
    setSelectedIds([]);
  };

  const handleUpdateClient = (clientId: string, updates: Partial<Client>) => {
    setClients(prev => 
      prev.map(client => 
        client.id === clientId ? { ...client, ...updates } : client
      )
    );
    alert("Cliënt bijgewerkt!");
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
            <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-purple-200 bg-clip-text text-transparent">
              Cliënten in Zorg
            </h1>
            <p className="text-slate-400 mt-2">
              Overzicht van alle actieve cliënten in zorg
            </p>
          </div>
          <div className="flex items-center gap-3">
            {selectedIds.length > 0 && (
              <>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="border-slate-700 text-slate-300 hover:text-white">
                      <CheckSquare className="h-4 w-4 mr-2" />
                      Bulk Acties ({selectedIds.length})
                      <ChevronDown className="h-4 w-4 ml-2" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="bg-slate-900 border-slate-700">
                    <DropdownMenuItem 
                      onClick={() => handleBulkAction("Herindicatie instellen")}
                      className="text-slate-300 hover:text-white hover:bg-slate-800"
                    >
                      <Calendar className="h-4 w-4 mr-2" />
                      Herindicatie instellen
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      onClick={() => handleBulkAction("Zorgplan bijwerken")}
                      className="text-slate-300 hover:text-white hover:bg-slate-800"
                    >
                      <FileText className="h-4 w-4 mr-2" />
                      Zorgplan bijwerken
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      onClick={() => handleBulkAction("Status bijwerken")}
                      className="text-slate-300 hover:text-white hover:bg-slate-800"
                    >
                      <TrendingUp className="h-4 w-4 mr-2" />
                      Status bijwerken
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="bg-slate-700" />
                    <DropdownMenuItem 
                      onClick={() => handleBulkAction("Rapport genereren")}
                      className="text-slate-300 hover:text-white hover:bg-slate-800"
                    >
                      <FileSpreadsheet className="h-4 w-4 mr-2" />
                      Rapport genereren
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                <Button
                  variant="outline"
                  onClick={() => setSelectedIds([])}
                  className="border-slate-700 text-slate-300 hover:text-white"
                >
                  Deselecteer
                </Button>
              </>
            )}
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
                  <p className="text-sm text-slate-400">Actieve Cliënten</p>
                  <p className="text-3xl font-bold text-white mt-2">{stats.total}</p>
                  <p className="text-xs text-slate-500 mt-1">{stats.actief} actief</p>
                </div>
                <div className="p-3 rounded-xl bg-gradient-to-r from-blue-500/20 to-cyan-500/20">
                  <Users className="h-6 w-6 text-blue-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-400">Herindicaties Nodig</p>
                  <p className="text-3xl font-bold text-white mt-2">{stats.herindicaties}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="h-1.5 flex-1 bg-slate-800 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${stats.herindicatiePercentage}%` }}
                        transition={{ duration: 1, delay: 0.3 }}
                        className="h-full bg-gradient-to-r from-amber-500 to-orange-500"
                      />
                    </div>
                    <span className="text-xs text-amber-400">{stats.herindicatiePercentage}%</span>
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
                  <p className="text-sm text-slate-400">Zorgplannen Compleet</p>
                  <p className="text-3xl font-bold text-white mt-2">{stats.zorgplanCompleet}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="h-1.5 flex-1 bg-slate-800 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${stats.zorgplanPercentage}%` }}
                        transition={{ duration: 1, delay: 0.4 }}
                        className="h-full bg-gradient-to-r from-green-500 to-emerald-500"
                      />
                    </div>
                    <span className="text-xs text-green-400">{stats.zorgplanPercentage}%</span>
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
                  <p className="text-sm text-slate-400">Gemiddeld Gebruik</p>
                  <p className="text-3xl font-bold text-white mt-2">{stats.gemiddeldeGebruik}%</p>
                  <p className="text-xs text-slate-500 mt-1">Beschikkingen</p>
                </div>
                <div className="p-3 rounded-xl bg-gradient-to-r from-purple-500/20 to-pink-500/20">
                  <TrendingUp className="h-6 w-6 text-purple-400" />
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
              <CardTitle className="text-white">Status Verdeling</CardTitle>
              <CardDescription className="text-slate-400">Overzicht van cliënt statussen</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {Object.entries({
                  actief: stats.actief,
                  uitstroom: stats.uitstroom,
                  pauze: stats.kritiek,
                  totaal: stats.total,
                }).map(([status, count], index) => {
                  let config, Icon;
                  if (status === "totaal") {
                    config = { label: "Totaal", color: "text-white", bgColor: "bg-slate-500/10" };
                    Icon = Users;
                  } else {
                    config = statusConfig[status as keyof typeof statusConfig] || statusConfig["actief"];
                    console.log(config)
                  }
                  
                  const percentage = Math.round((count / stats.total) * 100);
                  
                  return (
                    <motion.div
                      key={status}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.2 + index * 0.1 }}
                      className="text-center p-4 rounded-xl bg-slate-800/30 border border-slate-700"
                    >
                      <div className={`p-3 rounded-full ${config.bgColor} w-12 h-12 mx-auto mb-3`}>
                        {Icon ? (
                          <Icon className={`h-6 w-6 ${config.color} mx-auto`} />
                        ) : (
                          <Users className={`h-6 w-6 ${config.color} mx-auto`} />
                        )}
                      </div>
                      <h4 className="font-semibold text-white mb-1">{config.label}</h4>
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
              <CardTitle className="text-white">Maandelijkse Kosten</CardTitle>
              <CardDescription className="text-slate-400">Overzicht zorgkosten</CardDescription>
            </CardHeader>
            <CardContent className="text-center">
              <div className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent mb-4">
                €{Math.round(stats.totaleKosten).toLocaleString('nl-NL')}
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-400">Gemiddeld per cliënt</span>
                  <span className="text-white">€{stats.gemiddeldeKosten.toLocaleString('nl-NL')}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-400">Hoogste kosten</span>
                  <span className="text-red-400">€8,500</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-400">Laagste kosten</span>
                  <span className="text-green-400">€1,200</span>
                </div>
              </div>
              <div className="mt-6 p-3 bg-slate-800/30 rounded-lg border border-slate-700">
                <div className="flex items-center gap-2 text-sm text-slate-400">
                  <Zap className="h-4 w-4 text-yellow-400" />
                  Tip: Uitstroom cliënten hebben 40% lagere kosten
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
                placeholder="Zoek op naam, locatie of coördinator..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500"
              />
            </div>
            
            <div className="flex gap-3">
              <Select value={zorgvormFilter} onValueChange={setZorgvormFilter}>
                <SelectTrigger className="w-full md:w-[180px] bg-slate-800/50 border-slate-700 text-white">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Zorgvorm" />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-slate-700">
                  <SelectItem value="alle" className="text-white hover:bg-slate-800">
                    Alle zorgvormen
                  </SelectItem>
                  <SelectItem value="BW" className="text-white hover:bg-slate-800">
                    Beschermd Wonen
                  </SelectItem>
                  <SelectItem value="KTC" className="text-white hover:bg-slate-800">
                    Kortdurend
                  </SelectItem>
                  <SelectItem value="BZW" className="text-white hover:bg-slate-800">
                    Begeleid Zelfstandig
                  </SelectItem>
                  <SelectItem value="Ambulant" className="text-white hover:bg-slate-800">
                    Ambulant
                  </SelectItem>
                </SelectContent>
              </Select>

              <Select value={locatieFilter} onValueChange={setLocatieFilter}>
                <SelectTrigger className="w-full md:w-[180px] bg-slate-800/50 border-slate-700 text-white">
                  <MapPin className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Locatie" />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-slate-700">
                  <SelectItem value="alle" className="text-white hover:bg-slate-800">
                    Alle locaties
                  </SelectItem>
                  {uniqueLocations.map((locatie) => (
                    <SelectItem key={locatie} value={locatie} className="text-white hover:bg-slate-800">
                      {locatie}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={alertFilter} onValueChange={setAlertFilter}>
                <SelectTrigger className="w-full md:w-[180px] bg-slate-800/50 border-slate-700 text-white">
                  <AlertTriangle className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Alert" />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-slate-700">
                  <SelectItem value="alle" className="text-white hover:bg-slate-800">
                    Alle alerts
                  </SelectItem>
                  <SelectItem value="kritiek" className="text-white hover:bg-slate-800">
                    Kritiek
                  </SelectItem>
                  <SelectItem value="verlopen" className="text-white hover:bg-slate-800">
                    Verlopen
                  </SelectItem>
                  <SelectItem value="bijna_verlopen" className="text-white hover:bg-slate-800">
                    Bijna Verlopen
                  </SelectItem>
                  <SelectItem value="ok" className="text-white hover:bg-slate-800">
                    Actueel
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </motion.div>

        {/* Status Tabs */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.25 }}
        >
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="bg-slate-800/50 border border-slate-700">
              <TabsTrigger 
                value="alle" 
                className="data-[state=active]:bg-slate-900 data-[state=active]:text-white"
              >
                Alle ({stats.total})
              </TabsTrigger>
              <TabsTrigger 
                value="actief" 
                className="data-[state=active]:bg-green-500/10 data-[state=active]:text-green-400"
              >
                Actief ({stats.actief})
              </TabsTrigger>
              <TabsTrigger 
                value="uitstroom" 
                className="data-[state=active]:bg-blue-500/10 data-[state=active]:text-blue-400"
              >
                Uitstroom ({stats.uitstroom})
              </TabsTrigger>
              <TabsTrigger 
                value="kritiek" 
                className="data-[state=active]:bg-red-500/10 data-[state=active]:text-red-400"
              >
                Kritiek ({stats.kritiek})
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </motion.div>

        {/* Clients Grid */}
        <AnimatePresence>
          <div className="grid grid-cols-1 gap-4">
            {filteredClients.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-20"
              >
                <div className="mx-auto w-24 h-24 bg-slate-800/50 rounded-full flex items-center justify-center mb-4">
                  <Users className="h-12 w-12 text-slate-600" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">Geen cliënten gevonden</h3>
                <p className="text-slate-400 mb-6">Probeer andere zoektermen of filters</p>
              </motion.div>
            ) : (
              filteredClients.map((client, index) => {
                const zorgvormConf = zorgvormConfig[client.zorgvorm];
                const locatieConf = locatieTypeConfig[client.locatieType];
                const alertConf = alertConfig[client.alertStatus];
                const statusConf = statusConfig[client.status];
                const zorgplanConf = zorgplanConfig[client.zorgplanStatus];
                const ZorgvormIcon = zorgvormConf.icon;
                const LocatieIcon = locatieConf.icon;
                const AlertIcon = alertConf.icon;
                const initials = getInitials(client.naam);
                const avatarColors = [
                  "from-purple-600 to-pink-600",
                  "from-blue-600 to-cyan-600",
                  "from-emerald-600 to-green-600",
                  "from-amber-600 to-orange-600"
                ];
                const randomColor = avatarColors[Math.floor(Math.random() * avatarColors.length)];
                
                const gebruikPercentage = (client.beschikkingsGebruikt / client.beschikkingsTotaal) * 100;
                const kostenPercentage = (client.zorgkosten / client.zorgkostenLimiet) * 100;
                const daysUntilHerindicatie = getDaysUntil(client.herindicatieDatum);
                
                return (
                  <motion.div
                    key={client.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    whileHover={{ y: -5 }}
                    className="group"
                  >
                    <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800 overflow-hidden hover:border-purple-500/30 transition-all duration-300">
                      <CardContent className="p-0">
                        <div className="flex">
                          {/* Status Sidebar */}
                          <div className={`w-1.5 ${alertConf.bgColor}`} />
                          
                          {/* Main Content */}
                          <div className="flex-1 p-6">
                            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                              {/* Client Info */}
                              <div className="flex-1 space-y-4">
                                <div className="flex items-start justify-between">
                                  <div className="space-y-3">
                                    <div className="flex items-center gap-3">
                                      <Checkbox
                                        checked={selectedIds.includes(client.id)}
                                        onCheckedChange={() => handleSelectClient(client.id)}
                                        className="mt-1"
                                      />
                                      <Avatar className="h-14 w-14 border-2 border-purple-500/30">
                                        <AvatarFallback className={`bg-gradient-to-r ${randomColor} text-white`}>
                                          {initials}
                                        </AvatarFallback>
                                      </Avatar>
                                      <div>
                                        <div className="flex items-center gap-3 flex-wrap">
                                          <h3 className="text-xl font-semibold text-white group-hover:text-purple-300 transition-colors">
                                            {client.naam}
                                          </h3>
                                          <Badge 
                                            variant="outline" 
                                            className={`border ${statusConf.borderColor} ${statusConf.color} gap-1.5 px-3 py-1`}
                                          >
                                            {statusConf.label}
                                          </Badge>
                                          <Badge 
                                            variant="outline" 
                                            className={`border ${alertConf.borderColor} ${alertConf.color} gap-1.5`}
                                          >
                                            <AlertIcon className="h-3.5 w-3.5" />
                                            {alertConf.label}
                                          </Badge>
                                        </div>
                                        <div className="flex items-center gap-4 mt-2 text-sm text-slate-400">
                                          <div className="flex items-center gap-1">
                                            <Calendar className="h-3.5 w-3.5" />
                                            Leeftijd: {client.leeftijd} jaar
                                          </div>
                                          <div className="flex items-center gap-1">
                                            <Clock className="h-3.5 w-3.5" />
                                            Start: {formatDate(client.startDatum)}
                                          </div>
                                          <Badge className={`${zorgplanConf.bgColor} ${zorgplanConf.color} px-2 py-0.5`}>
                                            {zorgplanConf.label}
                                          </Badge>
                                        </div>
                                        <div className="flex items-center gap-2 mt-2">
                                          <Badge className={`${zorgvormConf.bgColor} ${zorgvormConf.color} gap-1.5`}>
                                            <ZorgvormIcon className="h-3.5 w-3.5" />
                                            {zorgvormConf.label}
                                          </Badge>
                                          <Badge className={`${locatieConf.bgColor} ${locatieConf.color} gap-1.5`}>
                                            <LocatieIcon className="h-3.5 w-3.5" />
                                            {locatieConf.label}
                                          </Badge>
                                          <Badge variant="outline" className="border-slate-700 text-slate-400 gap-1.5">
                                            <MapPin className="h-3.5 w-3.5" />
                                            {client.locatie}
                                          </Badge>
                                        </div>
                                      </div>
                                    </div>

                                    {/* Details Grid */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-3">
                                      <div className="space-y-1">
                                        <p className="text-sm font-medium text-slate-400 flex items-center gap-2">
                                          <Mail className="h-3.5 w-3.5" />
                                          Email
                                        </p>
                                        <p className="font-semibold text-white truncate">
                                          {client.email}
                                        </p>
                                      </div>
                                      <div className="space-y-1">
                                        <p className="text-sm font-medium text-slate-400 flex items-center gap-2">
                                          <Phone className="h-3.5 w-3.5" />
                                          Telefoon
                                        </p>
                                        <p className="font-semibold text-white">
                                          {client.telefoon}
                                        </p>
                                      </div>
                                      <div className="space-y-1">
                                        <p className="text-sm font-medium text-slate-400 flex items-center gap-2">
                                          <User className="h-3.5 w-3.5" />
                                          Coördinator
                                        </p>
                                        <p className="font-semibold text-white">
                                          {client.coordinator}
                                        </p>
                                      </div>
                                      <div className="space-y-1">
                                        <p className="text-sm font-medium text-slate-400 flex items-center gap-2">
                                          <Heart className="h-3.5 w-3.5" />
                                          Mentor
                                        </p>
                                        <p className="font-semibold text-white">
                                          {client.mentor || "Niet toegewezen"}
                                        </p>
                                      </div>
                                    </div>

                                    {/* Progress Bars */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3">
                                      <div className="space-y-2">
                                        <div className="flex items-center justify-between">
                                          <p className="text-sm font-medium text-slate-400">
                                            Beschikking ({getEenheidLabel(client.beschikkingsEenheid)})
                                          </p>
                                          <p className="text-sm font-semibold text-white">
                                            {Math.round(gebruikPercentage)}%
                                          </p>
                                        </div>
                                        <Progress 
                                          value={gebruikPercentage} 
                                          className="h-2 bg-slate-800"
                                        />
                                        <div className="flex justify-between text-xs text-slate-500">
                                          <span>{client.beschikkingsGebruikt} gebruikt</span>
                                          <span>{client.beschikkingsTotaal} totaal</span>
                                        </div>
                                      </div>
                                      
                                      <div className="space-y-2">
                                        <div className="flex items-center justify-between">
                                          <p className="text-sm font-medium text-slate-400">
                                            Zorgkosten
                                          </p>
                                          <p className={`text-sm font-semibold ${kostenPercentage > 90 ? 'text-red-400' : 'text-white'}`}>
                                            €{client.zorgkosten.toLocaleString('nl-NL')}
                                          </p>
                                        </div>
                                        <Progress 
                                          value={kostenPercentage} 
                                          className="h-2 bg-slate-800"
                                        />
                                        <div className="flex justify-between text-xs text-slate-500">
                                          <span>Huidige kosten</span>
                                          <span>Limiet: €{client.zorgkostenLimiet.toLocaleString('nl-NL')}</span>
                                        </div>
                                      </div>
                                    </div>

                                    {/* Herindicatie and Status */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3">
                                      <div className="space-y-1">
                                        <p className="text-sm font-medium text-slate-400">Herindicatie</p>
                                        <div className="flex items-center justify-between">
                                          <p className={`font-semibold ${daysUntilHerindicatie <= 0 ? 'text-red-400' : daysUntilHerindicatie <= 30 ? 'text-amber-400' : 'text-green-400'}`}>
                                            {formatDate(client.herindicatieDatum)}
                                          </p>
                                          <Badge 
                                            variant={daysUntilHerindicatie <= 0 ? "destructive" : daysUntilHerindicatie <= 30 ? "secondary" : "default"}
                                            className="text-xs"
                                          >
                                            {daysUntilHerindicatie <= 0 ? 'Verlopen' : `${daysUntilHerindicatie} dagen`}
                                          </Badge>
                                        </div>
                                      </div>
                                      
                                      <div className="space-y-1">
                                        <p className="text-sm font-medium text-slate-400">Hoofdaanbieder</p>
                                        <p className="font-semibold text-white truncate">
                                          {client.hoofdaanbieder}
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
                                  onClick={() => {
                                    setSelectedClient(client);
                                    setDetailsOpen(true);
                                  }}
                                  className="flex-1 lg:flex-none bg-slate-800/50 text-blue-400 border-blue-500/30 hover:bg-blue-500/10 hover:text-blue-300"
                                >
                                  <Eye className="h-3.5 w-3.5 mr-2" />
                                  Details
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => {
                                    setSelectedClient(client);
                                    setReminderOpen(true);
                                  }}
                                  className="flex-1 lg:flex-none bg-slate-800/50 text-amber-400 border-amber-500/30 hover:bg-amber-500/10 hover:text-amber-300"
                                >
                                  <Bell className="h-3.5 w-3.5 mr-2" />
                                  Herinnering
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => {
                                    setSelectedClient(client);
                                    setEditOpen(true);
                                  }}
                                  className="flex-1 lg:flex-none bg-slate-800/50 text-slate-300 border-slate-700 hover:bg-slate-700 hover:text-white"
                                >
                                  <Edit className="h-3.5 w-3.5 mr-2" />
                                  Bewerken
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => {
                                    // Handle history view
                                    alert(`Geschiedenis voor ${client.naam}`);
                                  }}
                                  className="flex-1 lg:flex-none bg-slate-800/50 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/10 hover:text-emerald-300"
                                >
                                  <History className="h-3.5 w-3.5 mr-2" />
                                  Historie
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
        {filteredClients.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-between pt-4 border-t border-slate-800 gap-4"
          >
            <div className="text-sm text-slate-400">
              {selectedIds.length > 0 ? (
                <>
                  {selectedIds.length} van {filteredClients.length} cliënten geselecteerd
                </>
              ) : (
                <>
                  Toon {filteredClients.length} van {clients.length} cliënten
                </>
              )}
            </div>
            <div className="flex items-center gap-4">
              <div className="text-sm text-slate-400">
                Totale kosten: €{stats.totaleKosten.toLocaleString('nl-NL')}
              </div>
              <Separator orientation="vertical" className="h-4 bg-slate-700" />
              <div className="text-sm text-slate-400">
                Laatst bijgewerkt: {new Date().toLocaleDateString('nl-NL')}
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* Dialog Components */}
      <ClientDetailsDialog
        open={detailsOpen}
        onOpenChange={setDetailsOpen}
        client={selectedClient}
      />

      <HerindicatieReminderDialog
        open={reminderOpen}
        onOpenChange={setReminderOpen}
        client={selectedClient}
        onUpdate={(clientId, newDate) => {
          handleUpdateClient(clientId, { herindicatieDatum: newDate });
        }}
      />

      <EditClientDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        client={selectedClient}
        onSave={(clientId, updates) => {
          handleUpdateClient(clientId, updates);
        }}
      />
    </>
  );
}