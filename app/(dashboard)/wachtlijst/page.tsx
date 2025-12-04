"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Search, 
  UserPlus, 
  Clock, 
  AlertCircle, 
  CheckCircle2, 
  ArrowRight, 
  Download, 
  FileSpreadsheet, 
  FileText,
  Users,
  TrendingUp,
  Calendar,
  MapPin,
  Heart,
  Shield,
  Home,
  Filter,
  ChevronDown,
  Eye,
  Edit,
  Trash2,
  MoreVertical,
  Sparkles,
  Zap,
  BarChart3,
  PieChart,
  Phone,
  Mail,
  User,
  ExternalLink
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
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
import { ToevoegenWachtlijstDialog } from "./_components/ToevoegenWachtlijstDialog";

// Types
interface WachtlijstItem {
  id: string;
  clientNaam: string;
  clientEmail: string;
  clientPhone: string;
  geboortedatum: string;
  intakeDatum: string;
  wachtlijstSinds: string;
  gewensteZorgvorm: "beschermd_wonen" | "zelfstandig_wonen" | "ambulant" | "psychiatrische_zorg";
  gewensteLocatie: string;
  prioriteit: "hoog" | "normaal" | "laag";
  urgency: number; // 1-10 scale
  verwachteStart: string;
  status: "actief" | "geplaatst" | "afgewezen" | "in_behandeling";
  opmerkingen?: string;
  coordinator: string;
  wachtDagen: number;
  referent: string;
  documentenCompleet: boolean;
}

// Configuration objects
const prioriteitConfig = {
  hoog: { 
    label: "Hoog", 
    variant: "destructive" as const, 
    color: "text-red-400",
    bgColor: "bg-red-500/10",
    borderColor: "border-red-500/30",
    icon: AlertCircle
  },
  normaal: { 
    label: "Normaal", 
    variant: "secondary" as const, 
    color: "text-blue-400",
    bgColor: "bg-blue-500/10",
    borderColor: "border-blue-500/30",
    icon: Clock
  },
  laag: { 
    label: "Laag", 
    variant: "outline" as const, 
    color: "text-slate-400",
    bgColor: "bg-slate-500/10",
    borderColor: "border-slate-500/30",
    icon: CheckCircle2
  },
};

const zorgvormConfig = {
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

const statusConfig = {
  actief: { 
    label: "Actief", 
    color: "text-amber-400",
    bgColor: "bg-amber-500/10",
    borderColor: "border-amber-500/30"
  },
  geplaatst: { 
    label: "Geplaatst", 
    color: "text-green-400",
    bgColor: "bg-green-500/10",
    borderColor: "border-green-500/30"
  },
  afgewezen: { 
    label: "Afgewezen", 
    color: "text-red-400",
    bgColor: "bg-red-500/10",
    borderColor: "border-red-500/30"
  },
  in_behandeling: { 
    label: "In Behandeling", 
    color: "text-blue-400",
    bgColor: "bg-blue-500/10",
    borderColor: "border-blue-500/30"
  },
};

// Generate dummy data
const generateDummyData = (): WachtlijstItem[] => {
  const firstNames = ["Emma", "Liam", "Olivia", "Noah", "Ava", "Lucas", "Isabella", "Mason", "Sophia", "Logan"];
  const lastNames = ["de Vries", "Jansen", "van den Berg", "Bakker", "Visser", "Smit", "Meijer", "de Boer", "Mulder", "de Groot"];
  const locations = ["De Haven, Rotterdam", "Zonnewende, Amsterdam", "Begeleid Wonen Noord, Utrecht", "Zelfstandig Plus, Den Haag"];
  const coordinators = ["Dr. Sarah van der Berg", "Dr. Mohammed El-Amin", "Drs. Linda Bakker", "Dr. Thomas de Vries"];
  const referenten = ["GGZ Centraal", "Jeugdzorg Nederland", "UMC Utrecht", "Erasmus MC", "Huisarts"];
  const zorgvormen = ["beschermd_wonen", "zelfstandig_wonen", "ambulant", "psychiatrische_zorg"] as const;
  const prioriteiten = ["hoog", "normaal", "laag"] as const;
  const statussen = ["actief", "geplaatst", "afgewezen", "in_behandeling"] as const;

  return Array.from({ length: 25 }, (_, i) => {
    const startDate = new Date(Date.now() + Math.random() * 90 * 24 * 60 * 60 * 1000);
    const intakeDate = new Date(Date.now() - Math.random() * 60 * 24 * 60 * 60 * 1000);
    const wachtSinds = new Date(Date.now() - Math.random() * 45 * 24 * 60 * 60 * 1000);
    const wachtDagen = Math.floor((Date.now() - wachtSinds.getTime()) / (1000 * 60 * 60 * 24));
    
    return {
      id: `WACHT-${String(i + 1).padStart(3, '0')}`,
      clientNaam: `${firstNames[Math.floor(Math.random() * firstNames.length)]} ${lastNames[Math.floor(Math.random() * lastNames.length)]}`,
      clientEmail: `client${i + 1}@example.com`,
      clientPhone: `06-${Math.floor(10000000 + Math.random() * 90000000)}`,
      geboortedatum: new Date(1970 + Math.floor(Math.random() * 40), Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1).toISOString(),
      intakeDatum: intakeDate.toISOString(),
      wachtlijstSinds: wachtSinds.toISOString(),
      gewensteZorgvorm: zorgvormen[Math.floor(Math.random() * zorgvormen.length)],
      gewensteLocatie: locations[Math.floor(Math.random() * locations.length)],
      prioriteit: prioriteiten[Math.floor(Math.random() * prioriteiten.length)],
      urgency: Math.floor(Math.random() * 10) + 1,
      verwachteStart: startDate.toISOString(),
      status: statussen[Math.floor(Math.random() * statussen.length)],
      opmerkingen: Math.random() > 0.7 ? "Speciale aandacht nodig" : undefined,
      coordinator: coordinators[Math.floor(Math.random() * coordinators.length)],
      wachtDagen,
      referent: referenten[Math.floor(Math.random() * referenten.length)],
      documentenCompleet: Math.random() > 0.3,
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

const getUrgencyColor = (urgency: number) => {
  if (urgency >= 8) return "text-red-400 bg-red-500/10";
  if (urgency >= 5) return "text-amber-400 bg-amber-500/10";
  return "text-blue-400 bg-blue-500/10";
};

const getWaitTimeColor = (days: number) => {
  if (days > 60) return "text-red-400";
  if (days > 30) return "text-amber-400";
  return "text-blue-400";
};

const getWaitTimeLabel = (days: number) => {
  if (days > 60) return "Kritieke wachttijd";
  if (days > 30) return "Lange wachttijd";
  return "Normale wachttijd";
};

export default function WachtlijstPage() {
  const [wachtlijstItems, setWachtlijstItems] = useState<WachtlijstItem[]>(generateDummyData());
  const [searchQuery, setSearchQuery] = useState("");
  const [prioriteitFilter, setPrioriteitFilter] = useState<string>("alle");
  const [zorgvormFilter, setZorgvormFilter] = useState<string>("alle");
  const [statusFilter, setStatusFilter] = useState<string>("alle");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<WachtlijstItem | undefined>();
  const [activeTab, setActiveTab] = useState("alle");

  // Filter items
  const filteredItems = useMemo(() => {
    return wachtlijstItems.filter((item) => {
      const matchesSearch =
        item.clientNaam.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.gewensteLocatie.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.referent.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.clientEmail.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesPrioriteit = prioriteitFilter === "alle" || item.prioriteit === prioriteitFilter;
      const matchesZorgvorm = zorgvormFilter === "alle" || item.gewensteZorgvorm === zorgvormFilter;
      const matchesStatus = statusFilter === "alle" || item.status === statusFilter;
      const matchesTab = activeTab === "alle" || item.status === activeTab;

      return matchesSearch && matchesPrioriteit && matchesZorgvorm && matchesStatus && matchesTab;
    });
  }, [wachtlijstItems, searchQuery, prioriteitFilter, zorgvormFilter, statusFilter, activeTab]);

  // Calculate statistics
  const stats = useMemo(() => {
    const totalItems = wachtlijstItems.length;
    const hoog = wachtlijstItems.filter(i => i.prioriteit === "hoog").length;
    const normaal = wachtlijstItems.filter(i => i.prioriteit === "normaal").length;
    const laag = wachtlijstItems.filter(i => i.prioriteit === "laag").length;
    
    const gemiddeldeWachttijd = totalItems > 0
      ? Math.round(wachtlijstItems.reduce((sum, i) => sum + i.wachtDagen, 0) / totalItems)
      : 0;
    
    const urgenteItems = wachtlijstItems.filter(i => i.urgency >= 8).length;
    const documentenIncompleet = wachtlijstItems.filter(i => !i.documentenCompleet).length;
    const tePlaatsen = wachtlijstItems.filter(i => i.status === "actief").length;

    const zorgvormStats = {
      beschermd_wonen: wachtlijstItems.filter(i => i.gewensteZorgvorm === "beschermd_wonen").length,
      zelfstandig_wonen: wachtlijstItems.filter(i => i.gewensteZorgvorm === "zelfstandig_wonen").length,
      ambulant: wachtlijstItems.filter(i => i.gewensteZorgvorm === "ambulant").length,
      psychiatrische_zorg: wachtlijstItems.filter(i => i.gewensteZorgvorm === "psychiatrische_zorg").length,
    };

    return {
      total: totalItems,
      hoog,
      normaal,
      laag,
      gemiddeldeWachttijd,
      urgenteItems,
      documentenIncompleet,
      tePlaatsen,
      zorgvormStats,
      hoogPercentage: Math.round((hoog / totalItems) * 100),
      urgentPercentage: Math.round((urgenteItems / totalItems) * 100),
    };
  }, [wachtlijstItems]);

  const handleAdd = () => {
    setSelectedItem(undefined);
    setDialogOpen(true);
  };

  const handleEdit = (item: WachtlijstItem) => {
    setSelectedItem(item);
    // In a real app, this would open an edit dialog
    alert(`Bewerk item: ${item.clientNaam}`);
  };

  const handlePlaatsInZorg = (item: WachtlijstItem) => {
    if (confirm(`${item.clientNaam} plaatsen in zorg?`)) {
      setWachtlijstItems(prev => 
        prev.map(i => 
          i.id === item.id ? { ...i, status: "geplaatst" } : i
        )
      );
      alert(`${item.clientNaam} is nu geplaatst in zorg!`);
    }
  };

  const handleExport = (type: "excel" | "pdf") => {
    const dataToExport = filteredItems.map((item) => ({
      "Client Naam": item.clientNaam,
      "Geboortedatum": formatDate(item.geboortedatum),
      "Gewenste Zorgvorm": zorgvormConfig[item.gewensteZorgvorm].label,
      "Gewenste Locatie": item.gewensteLocatie,
      "Intake Datum": formatDate(item.intakeDatum),
      "Prioriteit": prioriteitConfig[item.prioriteit].label,
      "Urgentie Score": item.urgency,
      "Wacht sinds": formatDate(item.wachtlijstSinds),
      "Wacht Dagen": item.wachtDagen,
      "Coördinator": item.coordinator,
      "Documenten": item.documentenCompleet ? "Compleet" : "Incompleet",
    }));
    
    const filename = `wachtlijst-export-${new Date().toISOString().split('T')[0]}`;
    
    alert(`${type === "excel" ? "Excel" : "PDF"} export gestart voor ${dataToExport.length} items`);
    console.log("Export data:", dataToExport);
  };

  const handleDeleteItem = (id: string) => {
    if (confirm("Weet u zeker dat u dit item wilt verwijderen van de wachtlijst?")) {
      setWachtlijstItems(prev => prev.filter(i => i.id !== id));
      alert("Item verwijderd van de wachtlijst!");
    }
  };

  const handleUpdateStatus = (id: string, newStatus: WachtlijstItem["status"]) => {
    setWachtlijstItems(prev => 
      prev.map(i => 
        i.id === id ? { ...i, status: newStatus } : i
      )
    );
    alert(`Status bijgewerkt naar: ${statusConfig[newStatus].label}`);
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
              Wachtlijst Beheer
            </h1>
            <p className="text-slate-400 mt-2">
              Overzicht van alle cliënten op de wachtlijst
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
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button
                onClick={handleAdd}
                className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
              >
                <UserPlus className="h-4 w-4 mr-2" />
                Toevoegen
              </Button>
            </motion.div>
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
                  <p className="text-sm text-slate-400">Totaal op Wachtlijst</p>
                  <p className="text-3xl font-bold text-white mt-2">{stats.total}</p>
                  <p className="text-xs text-slate-500 mt-1">{stats.tePlaatsen} te plaatsen</p>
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
                  <p className="text-sm text-slate-400">Gemiddelde Wachttijd</p>
                  <p className="text-3xl font-bold text-white mt-2">{stats.gemiddeldeWachttijd}d</p>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="h-1.5 flex-1 bg-slate-800 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min(stats.gemiddeldeWachttijd, 100)}%` }}
                        transition={{ duration: 1, delay: 0.3 }}
                        className="h-full bg-gradient-to-r from-amber-500 to-orange-500"
                      />
                    </div>
                    <span className="text-xs text-amber-400">{(stats.gemiddeldeWachttijd / 30).toFixed(1)} maand</span>
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-gradient-to-r from-amber-500/20 to-orange-500/20">
                  <Clock className="h-6 w-6 text-amber-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-400">Hoge Prioriteit</p>
                  <p className="text-3xl font-bold text-white mt-2">{stats.hoog}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="h-1.5 flex-1 bg-slate-800 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${stats.hoogPercentage}%` }}
                        transition={{ duration: 1, delay: 0.4 }}
                        className="h-full bg-gradient-to-r from-red-500 to-pink-500"
                      />
                    </div>
                    <span className="text-xs text-red-400">{stats.hoogPercentage}%</span>
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-gradient-to-r from-red-500/20 to-pink-500/20">
                  <AlertCircle className="h-6 w-6 text-red-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-400">Urgente Items</p>
                  <p className="text-3xl font-bold text-white mt-2">{stats.urgenteItems}</p>
                  <p className="text-xs text-slate-500 mt-1">Dringende aandacht nodig</p>
                </div>
                <div className="p-3 rounded-xl bg-gradient-to-r from-orange-500/20 to-amber-500/20">
                  <Sparkles className="h-6 w-6 text-orange-400" />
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
              <CardTitle className="text-white">Zorgvorm Verdeling</CardTitle>
              <CardDescription className="text-slate-400">Verzoeken per zorgvorm</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {Object.entries(stats.zorgvormStats).map(([zorgvorm, count], index) => {
                  const config = zorgvormConfig[zorgvorm as keyof typeof zorgvormConfig];
                  const Icon = config.icon;
                  const percentage = Math.round((count / stats.total) * 100);
                  
                  return (
                    <motion.div
                      key={zorgvorm}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.2 + index * 0.1 }}
                      className="text-center p-4 rounded-xl bg-slate-800/30 border border-slate-700"
                    >
                      <div className={`p-3 rounded-full ${config.bgColor} w-12 h-12 mx-auto mb-3`}>
                        <Icon className={`h-6 w-6 ${config.color} mx-auto`} />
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
              <CardTitle className="text-white">Prioriteiten Overzicht</CardTitle>
              <CardDescription className="text-slate-400">Verdeling van urgentie</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {Object.entries({
                hoog: stats.hoog,
                normaal: stats.normaal,
                laag: stats.laag,
              }).map(([prioriteit, count], index) => {
                const config = prioriteitConfig[prioriteit as keyof typeof prioriteitConfig];
                const Icon = config.icon;
                const percentage = Math.round((count / stats.total) * 100);
                
                return (
                  <motion.div
                    key={prioriteit}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 + index * 0.1 }}
                    className="flex items-center justify-between p-3 rounded-lg bg-slate-800/30"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${config.bgColor}`}>
                        <Icon className={`h-4 w-4 ${config.color}`} />
                      </div>
                      <span className="text-sm font-medium text-slate-300">{config.label}</span>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-white">{count}</div>
                      <div className="text-xs text-slate-500">{percentage}%</div>
                    </div>
                  </motion.div>
                );
              })}
              <div className="mt-4 p-3 bg-slate-800/30 rounded-lg border border-slate-700">
                <div className="flex items-center gap-2 text-sm text-slate-400">
                  <Zap className="h-4 w-4 text-yellow-400" />
                  Tip: Hoge prioriteit items hebben 70% langere wachttijd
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
                placeholder="Zoek op naam, locatie of referent..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500"
              />
            </div>
            
            <div className="flex gap-3">
              <Select value={prioriteitFilter} onValueChange={setPrioriteitFilter}>
                <SelectTrigger className="w-full md:w-[180px] bg-slate-800/50 border-slate-700 text-white">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Prioriteit" />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-slate-700">
                  <SelectItem value="alle" className="text-white hover:bg-slate-800">
                    Alle prioriteiten
                  </SelectItem>
                  <SelectItem value="hoog" className="text-white hover:bg-slate-800">
                    Hoog
                  </SelectItem>
                  <SelectItem value="normaal" className="text-white hover:bg-slate-800">
                    Normaal
                  </SelectItem>
                  <SelectItem value="laag" className="text-white hover:bg-slate-800">
                    Laag
                  </SelectItem>
                </SelectContent>
              </Select>

              <Select value={zorgvormFilter} onValueChange={setZorgvormFilter}>
                <SelectTrigger className="w-full md:w-[180px] bg-slate-800/50 border-slate-700 text-white">
                  <Heart className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Zorgvorm" />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-slate-700">
                  <SelectItem value="alle" className="text-white hover:bg-slate-800">
                    Alle zorgvormen
                  </SelectItem>
                  <SelectItem value="beschermd_wonen" className="text-white hover:bg-slate-800">
                    Beschermd Wonen
                  </SelectItem>
                  <SelectItem value="zelfstandig_wonen" className="text-white hover:bg-slate-800">
                    Zelfstandig Wonen
                  </SelectItem>
                  <SelectItem value="ambulant" className="text-white hover:bg-slate-800">
                    Ambulant
                  </SelectItem>
                  <SelectItem value="psychiatrische_zorg" className="text-white hover:bg-slate-800">
                    Psychiatrische Zorg
                  </SelectItem>
                </SelectContent>
              </Select>

              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full md:w-[180px] bg-slate-800/50 border-slate-700 text-white">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-slate-700">
                  <SelectItem value="alle" className="text-white hover:bg-slate-800">
                    Alle statussen
                  </SelectItem>
                  <SelectItem value="actief" className="text-white hover:bg-slate-800">
                    Actief
                  </SelectItem>
                  <SelectItem value="geplaatst" className="text-white hover:bg-slate-800">
                    Geplaatst
                  </SelectItem>
                  <SelectItem value="afgewezen" className="text-white hover:bg-slate-800">
                    Afgewezen
                  </SelectItem>
                  <SelectItem value="in_behandeling" className="text-white hover:bg-slate-800">
                    In Behandeling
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
                className="data-[state=active]:bg-blue-500/10 data-[state=active]:text-blue-400"
              >
                Actief ({stats.tePlaatsen})
              </TabsTrigger>
              <TabsTrigger 
                value="geplaatst" 
                className="data-[state=active]:bg-green-500/10 data-[state=active]:text-green-400"
              >
                Geplaatst ({wachtlijstItems.filter(i => i.status === "geplaatst").length})
              </TabsTrigger>
              <TabsTrigger 
                value="in_behandeling" 
                className="data-[state=active]:bg-amber-500/10 data-[state=active]:text-amber-400"
              >
                In Behandeling ({wachtlijstItems.filter(i => i.status === "in_behandeling").length})
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </motion.div>

        {/* Wachtlijst Items Grid */}
        <AnimatePresence>
          <div className="grid grid-cols-1 gap-4">
            {filteredItems.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-20"
              >
                <div className="mx-auto w-24 h-24 bg-slate-800/50 rounded-full flex items-center justify-center mb-4">
                  <Clock className="h-12 w-12 text-slate-600" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">Geen items op de wachtlijst</h3>
                <p className="text-slate-400 mb-6">Probeer andere zoektermen of filters</p>
                <Button onClick={handleAdd} className="bg-gradient-to-r from-purple-600 to-pink-600">
                  <UserPlus className="h-4 w-4 mr-2" />
                  Item toevoegen
                </Button>
              </motion.div>
            ) : (
              filteredItems.map((item, index) => {
                const prioriteitConf = prioriteitConfig[item.prioriteit];
                const zorgvormConf = zorgvormConfig[item.gewensteZorgvorm];
                const statusConf = statusConfig[item.status];
                const PrioriteitIcon = prioriteitConf.icon;
                const ZorgvormIcon = zorgvormConf.icon;
                const initials = getInitials(item.clientNaam);
                const avatarColors = [
                  "from-purple-600 to-pink-600",
                  "from-blue-600 to-cyan-600",
                  "from-emerald-600 to-green-600",
                  "from-amber-600 to-orange-600"
                ];
                const randomColor = avatarColors[Math.floor(Math.random() * avatarColors.length)];
                
                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    whileHover={{ y: -5 }}
                    className="group"
                  >
                    <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800 overflow-hidden hover:border-purple-500/30 transition-all duration-300">
                      <CardContent className="p-0">
                        <div className="flex">
                          {/* Priority Sidebar */}
                          <div className={`w-1.5 ${prioriteitConf.bgColor}`} />
                          
                          {/* Main Content */}
                          <div className="flex-1 p-6">
                            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                              {/* Item Info */}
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
                                        <div className="flex items-center gap-3 flex-wrap">
                                          <h3 className="text-xl font-semibold text-white group-hover:text-purple-300 transition-colors">
                                            {item.clientNaam}
                                          </h3>
                                          <Badge 
                                            variant="outline" 
                                            className={`border ${prioriteitConf.borderColor} ${prioriteitConf.color} gap-1.5 px-3 py-1`}
                                          >
                                            <PrioriteitIcon className="h-3.5 w-3.5" />
                                            {prioriteitConf.label}
                                          </Badge>
                                          <Badge 
                                            variant="outline" 
                                            className={`border ${statusConf.borderColor} ${statusConf.color}`}
                                          >
                                            {statusConf.label}
                                          </Badge>
                                        </div>
                                        <div className="flex items-center gap-4 mt-2 text-sm text-slate-400">
                                          <div className="flex items-center gap-1">
                                            <Calendar className="h-3.5 w-3.5" />
                                            Intake: {formatDate(item.intakeDatum)}
                                          </div>
                                          <div className="flex items-center gap-1">
                                            <Clock className="h-3.5 w-3.5" />
                                            Wacht sinds: {formatDate(item.wachtlijstSinds)}
                                          </div>
                                          <Badge className={`${getUrgencyColor(item.urgency)} px-2 py-0.5`}>
                                            Urgentie: {item.urgency}/10
                                          </Badge>
                                        </div>
                                        <div className="flex items-center gap-2 mt-2">
                                          <Badge className={`${zorgvormConf.bgColor} ${zorgvormConf.color} gap-1.5`}>
                                            <ZorgvormIcon className="h-3.5 w-3.5" />
                                            {zorgvormConf.label}
                                          </Badge>
                                          <Badge variant="outline" className="border-slate-700 text-slate-400 gap-1.5">
                                            <MapPin className="h-3.5 w-3.5" />
                                            {item.gewensteLocatie}
                                          </Badge>
                                          <Badge 
                                            variant="outline" 
                                            className={`border-slate-700 ${getWaitTimeColor(item.wachtDagen)}`}
                                          >
                                            {item.wachtDagen} dagen wachten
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
                                          {item.clientEmail}
                                        </p>
                                      </div>
                                      <div className="space-y-1">
                                        <p className="text-sm font-medium text-slate-400 flex items-center gap-2">
                                          <Phone className="h-3.5 w-3.5" />
                                          Telefoon
                                        </p>
                                        <p className="font-semibold text-white">
                                          {item.clientPhone}
                                        </p>
                                      </div>
                                      <div className="space-y-1">
                                        <p className="text-sm font-medium text-slate-400 flex items-center gap-2">
                                          <User className="h-3.5 w-3.5" />
                                          Coördinator
                                        </p>
                                        <p className="font-semibold text-white">
                                          {item.coordinator}
                                        </p>
                                      </div>
                                      <div className="space-y-1">
                                        <p className="text-sm font-medium text-slate-400 flex items-center gap-2">
                                          <ExternalLink className="h-3.5 w-3.5" />
                                          Referent
                                        </p>
                                        <p className="font-semibold text-white">
                                          {item.referent}
                                        </p>
                                      </div>
                                    </div>

                                    {/* Wait Time Progress */}
                                    <div className="pt-3">
                                      <div className="flex items-center justify-between mb-1">
                                        <p className="text-sm font-medium text-slate-400">Wachttijd voortgang</p>
                                        <p className={`text-sm font-semibold ${getWaitTimeColor(item.wachtDagen)}`}>
                                          {getWaitTimeLabel(item.wachtDagen)}
                                        </p>
                                      </div>
                                      <Progress 
                                        value={Math.min(item.wachtDagen, 100)} 
                                        className="h-2 bg-slate-800"
                                      />
                                      <div className="flex justify-between text-xs text-slate-500 mt-1">
                                        <span>Kort</span>
                                        <span>Gemiddeld (30d)</span>
                                        <span>Lang (60d+)</span>
                                      </div>
                                    </div>

                                    {/* Notes */}
                                    {item.opmerkingen && (
                                      <div className="pt-3 border-t border-slate-800">
                                        <p className="text-sm font-medium text-slate-400 mb-1">Opmerkingen</p>
                                        <p className="text-sm text-amber-300">{item.opmerkingen}</p>
                                      </div>
                                    )}

                                    {/* Documents Status */}
                                    <div className="pt-3 border-t border-slate-800">
                                      <div className="flex items-center justify-between">
                                        <p className="text-sm font-medium text-slate-400">Documenten</p>
                                        <Badge 
                                          variant={item.documentenCompleet ? "default" : "destructive"}
                                          className="text-xs"
                                        >
                                          {item.documentenCompleet ? "Compleet" : "Incompleet"}
                                        </Badge>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>

                              {/* Action Buttons */}
                              <div className="flex lg:flex-col gap-2 lg:min-w-[140px]">
                                {item.status === "actief" && (
                                  <Button
                                    variant="default"
                                    size="sm"
                                    onClick={() => handlePlaatsInZorg(item)}
                                    className="flex-1 lg:flex-none bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white"
                                  >
                                    <ArrowRight className="h-3.5 w-3.5 mr-2" />
                                    Plaats in Zorg
                                  </Button>
                                )}
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleEdit(item)}
                                  className="flex-1 lg:flex-none bg-slate-800/50 text-slate-300 border-slate-700 hover:bg-slate-700 hover:text-white"
                                >
                                  <Edit className="h-3.5 w-3.5 mr-2" />
                                  Bewerken
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleDeleteItem(item.id)}
                                  className="flex-1 lg:flex-none bg-slate-800/50 text-red-400 border-red-500/30 hover:bg-red-500/10 hover:text-red-300"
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

        {/* Summary Footer */}
        {filteredItems.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-between pt-4 border-t border-slate-800 gap-4"
          >
            <div className="text-sm text-slate-400">
              Toon {filteredItems.length} van {wachtlijstItems.length} items
            </div>
            <div className="flex items-center gap-4">
              <div className="text-sm text-slate-400">
                Gemiddelde wachttijd: {stats.gemiddeldeWachttijd} dagen
              </div>
              <Separator orientation="vertical" className="h-4 bg-slate-700" />
              <div className="text-sm text-slate-400">
                Laatst bijgewerkt: {new Date().toLocaleDateString('nl-NL')}
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* Dialog Component */}
      <ToevoegenWachtlijstDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
      />
    </>
  );
}