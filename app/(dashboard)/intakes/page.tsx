"use client";

import { useState, useMemo } from "react";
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
  FileCheck,
  FileX,
  Filter,
  MoreVertical,
  Sparkles,
  Zap,
  BarChart3,
  PieChart,
  Mail,
  Phone,
  Shield,
  Heart,
  Home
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
import { IntakeDialog } from "./_components/intake-dialog";

// Types
interface Intake {
  id: string;
  clientNaam: string;
  clientEmail: string;
  clientPhone: string;
  intakeDatum: string;
  intakeTijd: string;
  status: "gepland" | "afgerond" | "in_afwachting" | "geannuleerd";
  coordinator: string;
  locatie: string;
  locatieType: "beschermd_wonen" | "zelfstandig_wonen" | "ambulant";
  rapportStatus: "compleet" | "ontbreekt" | "in_behandeling" | "goedgekeurd";
  urgency: "hoog" | "medium" | "laag";
  duration: number; // in minutes
  notes: string;
  followUpDate?: string;
  createdAt: string;
}

// Configuration objects
const statusConfig = {
  gepland: { 
    label: "Gepland", 
    variant: "default" as const, 
    icon: Calendar, 
    color: "text-blue-400",
    bgColor: "bg-blue-500/10",
    borderColor: "border-blue-500/30"
  },
  afgerond: { 
    label: "Afgerond", 
    variant: "default" as const, 
    icon: CheckCircle, 
    color: "text-green-400",
    bgColor: "bg-green-500/10",
    borderColor: "border-green-500/30"
  },
  in_afwachting: { 
    label: "In Afwachting", 
    variant: "secondary" as const, 
    icon: Clock, 
    color: "text-amber-400",
    bgColor: "bg-amber-500/10",
    borderColor: "border-amber-500/30"
  },
  geannuleerd: { 
    label: "Geannuleerd", 
    variant: "destructive" as const, 
    icon: AlertCircle, 
    color: "text-red-400",
    bgColor: "bg-red-500/10",
    borderColor: "border-red-500/30"
  },
};

const rapportStatusConfig = {
  compleet: { 
    label: "Compleet", 
    variant: "default" as const, 
    color: "text-green-400",
    bgColor: "bg-green-500/10",
    icon: FileCheck
  },
  ontbreekt: { 
    label: "Ontbreekt", 
    variant: "destructive" as const, 
    color: "text-red-400",
    bgColor: "bg-red-500/10",
    icon: FileX
  },
  in_behandeling: { 
    label: "In Behandeling", 
    variant: "secondary" as const, 
    color: "text-amber-400",
    bgColor: "bg-amber-500/10",
    icon: Clock
  },
  goedgekeurd: { 
    label: "Goedgekeurd", 
    variant: "default" as const, 
    color: "text-emerald-400",
    bgColor: "bg-emerald-500/10",
    icon: CheckCircle
  },
};

const urgencyConfig = {
  hoog: { label: "Hoog", color: "text-red-400", bgColor: "bg-red-500/10" },
  medium: { label: "Medium", color: "text-amber-400", bgColor: "bg-amber-500/10" },
  laag: { label: "Laag", color: "text-blue-400", bgColor: "bg-blue-500/10" },
};

// Generate dummy data
const generateDummyData = (): Intake[] => {
  const firstNames = ["Emma", "Liam", "Olivia", "Noah", "Ava", "Lucas", "Isabella", "Mason", "Sophia", "Logan"];
  const lastNames = ["de Vries", "Jansen", "van den Berg", "Bakker", "Visser", "Smit", "Meijer", "de Boer", "Mulder", "de Groot"];
  const coordinators = ["Dr. Sarah van der Berg", "Dr. Mohammed El-Amin", "Drs. Linda Bakker", "Dr. Thomas de Vries"];
  const locations = ["De Haven, Rotterdam", "Zonnewende, Amsterdam", "Begeleid Wonen Noord, Utrecht", "Zelfstandig Plus, Den Haag"];
  const locationTypes = ["beschermd_wonen", "zelfstandig_wonen", "ambulant"] as const;
  const statuses = ["gepland", "afgerond", "in_afwachting", "geannuleerd"] as const;
  const rapportStatuses = ["compleet", "ontbreekt", "in_behandeling", "goedgekeurd"] as const;
  const urgencies = ["hoog", "medium", "laag"] as const;

  return Array.from({ length: 30 }, (_, i) => {
    const intakeDate = new Date(Date.now() + Math.random() * 30 * 24 * 60 * 60 * 1000);
    const createdAt = new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000);
    
    return {
      id: `INT-${String(i + 1).padStart(3, '0')}`,
      clientNaam: `${firstNames[Math.floor(Math.random() * firstNames.length)]} ${lastNames[Math.floor(Math.random() * lastNames.length)]}`,
      clientEmail: `client${i + 1}@example.com`,
      clientPhone: `06-${Math.floor(10000000 + Math.random() * 90000000)}`,
      intakeDatum: intakeDate.toLocaleDateString('nl-NL'),
      intakeTijd: `${Math.floor(8 + Math.random() * 9)}:${['00', '15', '30', '45'][Math.floor(Math.random() * 4)]}`,
      status: statuses[Math.floor(Math.random() * statuses.length)],
      coordinator: coordinators[Math.floor(Math.random() * coordinators.length)],
      locatie: locations[Math.floor(Math.random() * locations.length)],
      locatieType: locationTypes[Math.floor(Math.random() * locationTypes.length)],
      rapportStatus: rapportStatuses[Math.floor(Math.random() * rapportStatuses.length)],
      urgency: urgencies[Math.floor(Math.random() * urgencies.length)],
      duration: [30, 45, 60, 90][Math.floor(Math.random() * 4)],
      notes: Math.random() > 0.7 ? "Speciale aandacht nodig voor deze intake" : "",
      followUpDate: Math.random() > 0.5 
        ? new Date(intakeDate.getTime() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString('nl-NL') 
        : undefined,
      createdAt: createdAt.toISOString(),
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

const getLocationTypeConfig = (type: Intake["locatieType"]) => {
  switch (type) {
    case "beschermd_wonen":
      return { label: "Beschermd Wonen", icon: Shield, color: "text-purple-400" };
    case "zelfstandig_wonen":
      return { label: "Zelfstandig Wonen", icon: Home, color: "text-blue-400" };
    case "ambulant":
      return { label: "Ambulant", icon: Users, color: "text-emerald-400" };
  }
};

export default function IntakesPage() {
  const [intakes, setIntakes] = useState<Intake[]>(generateDummyData());
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("alle");
  const [rapportFilter, setRapportFilter] = useState<string>("alle");
  const [urgencyFilter, setUrgencyFilter] = useState<string>("alle");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedIntake, setSelectedIntake] = useState<Intake | undefined>();
  const [activeTab, setActiveTab] = useState("alle");

  // Filter intakes
  const filteredIntakes = useMemo(() => {
    return intakes.filter((intake) => {
      const matchesSearch =
        intake.clientNaam.toLowerCase().includes(searchQuery.toLowerCase()) ||
        intake.locatie.toLowerCase().includes(searchQuery.toLowerCase()) ||
        intake.coordinator.toLowerCase().includes(searchQuery.toLowerCase()) ||
        intake.clientEmail.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus = statusFilter === "alle" || intake.status === statusFilter;
      const matchesRapport = rapportFilter === "alle" || intake.rapportStatus === rapportFilter;
      const matchesUrgency = urgencyFilter === "alle" || intake.urgency === urgencyFilter;
      const matchesTab = activeTab === "alle" || intake.status === activeTab;

      return matchesSearch && matchesStatus && matchesRapport && matchesUrgency && matchesTab;
    });
  }, [intakes, searchQuery, statusFilter, rapportFilter, urgencyFilter, activeTab]);

  // Calculate statistics
  const stats = useMemo(() => {
    const totalIntakes = intakes.length;
    const gepland = intakes.filter(i => i.status === "gepland").length;
    const afgerond = intakes.filter(i => i.status === "afgerond").length;
    const inAfwachting = intakes.filter(i => i.status === "in_afwachting").length;
    const geannuleerd = intakes.filter(i => i.status === "geannuleerd").length;
    
    const rapportCompleet = intakes.filter(i => i.rapportStatus === "compleet" || i.rapportStatus === "goedgekeurd").length;
    const urgentHoog = intakes.filter(i => i.urgency === "hoog").length;
    
    const conversionRate = totalIntakes > 0 
      ? Math.round((afgerond / totalIntakes) * 100)
      : 0;
    
    const avgDuration = totalIntakes > 0
      ? Math.round(intakes.reduce((sum, i) => sum + i.duration, 0) / totalIntakes)
      : 0;

    return {
      total: totalIntakes,
      gepland,
      afgerond,
      inAfwachting,
      geannuleerd,
      rapportCompleet,
      urgentHoog,
      conversionRate,
      avgDuration,
      rapportPercentage: Math.round((rapportCompleet / totalIntakes) * 100),
      urgencyPercentage: Math.round((urgentHoog / totalIntakes) * 100),
    };
  }, [intakes]);

  const handleAdd = () => {
    setSelectedIntake(undefined);
    setDialogOpen(true);
  };

  const handleEdit = (intake: Intake) => {
    setSelectedIntake(intake);
    setDialogOpen(true);
  };

  const handleExport = (type: "excel" | "pdf") => {
    const dataToExport = filteredIntakes.map((intake) => ({
      "Client Naam": intake.clientNaam,
      "Intake Datum": intake.intakeDatum,
      "Intake Tijd": intake.intakeTijd,
      "Status": statusConfig[intake.status].label,
      "Coördinator": intake.coordinator,
      "Locatie": intake.locatie,
      "Rapport Status": rapportStatusConfig[intake.rapportStatus].label,
      "Urgentie": urgencyConfig[intake.urgency].label,
    }));
    
    const filename = `intakes-export-${new Date().toISOString().split('T')[0]}`;
    
    alert(`${type === "excel" ? "Excel" : "PDF"} export gestart voor ${dataToExport.length} intakes`);
    console.log("Export data:", dataToExport);
  };

  const handleDeleteIntake = (id: string) => {
    if (confirm("Weet u zeker dat u deze intake wilt verwijderen?")) {
      setIntakes(prev => prev.filter(i => i.id !== id));
      alert("Intake verwijderd!");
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
            <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-purple-200 bg-clip-text text-transparent">
              Intake Beheer
            </h1>
            <p className="text-slate-400 mt-2">
              Overzicht van alle geplande en afgeronde intakes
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
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-400">Totaal Intakes</p>
                  <p className="text-3xl font-bold text-white mt-2">{stats.total}</p>
                  <p className="text-xs text-slate-500 mt-1">Dit kwartaal</p>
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
                  <p className="text-sm text-slate-400">Conversie naar Zorg</p>
                  <p className="text-3xl font-bold text-white mt-2">{stats.conversionRate}%</p>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="h-1.5 flex-1 bg-slate-800 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${stats.conversionRate}%` }}
                        transition={{ duration: 1, delay: 0.3 }}
                        className="h-full bg-gradient-to-r from-green-500 to-emerald-500"
                      />
                    </div>
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-gradient-to-r from-green-500/20 to-emerald-500/20">
                  <TrendingUp className="h-6 w-6 text-green-400" />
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
                        transition={{ duration: 1, delay: 0.4 }}
                        className="h-full bg-gradient-to-r from-emerald-500 to-teal-500"
                      />
                    </div>
                    <span className="text-xs text-emerald-400">{stats.rapportPercentage}%</span>
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-gradient-to-r from-emerald-500/20 to-teal-500/20">
                  <FileCheck className="h-6 w-6 text-emerald-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-400">Hoge Urgentie</p>
                  <p className="text-3xl font-bold text-white mt-2">{stats.urgentHoog}</p>
                  <p className="text-xs text-slate-500 mt-1">Dringende aandacht nodig</p>
                </div>
                <div className="p-3 rounded-xl bg-gradient-to-r from-red-500/20 to-pink-500/20">
                  <AlertCircle className="h-6 w-6 text-red-400" />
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
              <CardDescription className="text-slate-400">Overzicht van intake statussen</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {Object.entries({
                  gepland: stats.gepland,
                  afgerond: stats.afgerond,
                  in_afwachting: stats.inAfwachting,
                  geannuleerd: stats.geannuleerd,
                }).map(([status, count], index) => {
                  const config = statusConfig[status as keyof typeof statusConfig];
                  const Icon = config.icon;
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
              <CardTitle className="text-white">Gemiddelde Duur</CardTitle>
              <CardDescription className="text-slate-400">Intake gesprek lengte</CardDescription>
            </CardHeader>
            <CardContent className="text-center">
              <div className="text-5xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent mb-4">
                {stats.avgDuration} min
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-400">Kort (&lt; 30 min)</span>
                  <span className="text-white">12%</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-400">Normaal (45-60 min)</span>
                  <span className="text-white">68%</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-400">Lang (&gt; 75 min)</span>
                  <span className="text-white">20%</span>
                </div>
              </div>
              <div className="mt-6 p-3 bg-slate-800/30 rounded-lg border border-slate-700">
                <div className="flex items-center gap-2 text-sm text-slate-400">
                  <Zap className="h-4 w-4 text-yellow-400" />
                  Tip: Langere intakes hebben 30% hogere conversie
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
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full md:w-[180px] bg-slate-800/50 border-slate-700 text-white">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-slate-700">
                  <SelectItem value="alle" className="text-white hover:bg-slate-800">
                    Alle statussen
                  </SelectItem>
                  <SelectItem value="gepland" className="text-white hover:bg-slate-800">
                    Gepland
                  </SelectItem>
                  <SelectItem value="afgerond" className="text-white hover:bg-slate-800">
                    Afgerond
                  </SelectItem>
                  <SelectItem value="in_afwachting" className="text-white hover:bg-slate-800">
                    In Afwachting
                  </SelectItem>
                  <SelectItem value="geannuleerd" className="text-white hover:bg-slate-800">
                    Geannuleerd
                  </SelectItem>
                </SelectContent>
              </Select>

              <Select value={rapportFilter} onValueChange={setRapportFilter}>
                <SelectTrigger className="w-full md:w-[180px] bg-slate-800/50 border-slate-700 text-white">
                  <FileText className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Rapport" />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-slate-700">
                  <SelectItem value="alle" className="text-white hover:bg-slate-800">
                    Alle rapporten
                  </SelectItem>
                  <SelectItem value="compleet" className="text-white hover:bg-slate-800">
                    Compleet
                  </SelectItem>
                  <SelectItem value="goedgekeurd" className="text-white hover:bg-slate-800">
                    Goedgekeurd
                  </SelectItem>
                  <SelectItem value="in_behandeling" className="text-white hover:bg-slate-800">
                    In Behandeling
                  </SelectItem>
                  <SelectItem value="ontbreekt" className="text-white hover:bg-slate-800">
                    Ontbreekt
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
                value="gepland" 
                className="data-[state=active]:bg-blue-500/10 data-[state=active]:text-blue-400"
              >
                Gepland ({stats.gepland})
              </TabsTrigger>
              <TabsTrigger 
                value="afgerond" 
                className="data-[state=active]:bg-green-500/10 data-[state=active]:text-green-400"
              >
                Afgerond ({stats.afgerond})
              </TabsTrigger>
              <TabsTrigger 
                value="in_afwachting" 
                className="data-[state=active]:bg-amber-500/10 data-[state=active]:text-amber-400"
              >
                In Afwachting ({stats.inAfwachting})
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </motion.div>

        {/* Intakes Grid */}
        <AnimatePresence>
          <div className="grid grid-cols-1 gap-4">
            {filteredIntakes.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-20"
              >
                <div className="mx-auto w-24 h-24 bg-slate-800/50 rounded-full flex items-center justify-center mb-4">
                  <Calendar className="h-12 w-12 text-slate-600" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">Geen intakes gevonden</h3>
                <p className="text-slate-400 mb-6">Probeer andere zoektermen of filters</p>
                <Button onClick={handleAdd} className="bg-gradient-to-r from-purple-600 to-pink-600">
                  <Plus className="h-4 w-4 mr-2" />
                  Nieuwe intake plannen
                </Button>
              </motion.div>
            ) : (
              filteredIntakes.map((intake, index) => {
                const statusConf = statusConfig[intake.status];
                const rapportConf = rapportStatusConfig[intake.rapportStatus];
                const urgencyConf = urgencyConfig[intake.urgency];
                const locationConf = getLocationTypeConfig(intake.locatieType);
                const StatusIcon = statusConf.icon;
                const RapportIcon = rapportConf.icon;
                const LocationIcon = locationConf.icon;
                const initials = getInitials(intake.clientNaam);
                const avatarColors = [
                  "from-purple-600 to-pink-600",
                  "from-blue-600 to-cyan-600",
                  "from-emerald-600 to-green-600",
                  "from-amber-600 to-orange-600"
                ];
                const randomColor = avatarColors[Math.floor(Math.random() * avatarColors.length)];
                
                return (
                  <motion.div
                    key={intake.id}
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
                                        <AvatarFallback className={`bg-gradient-to-r ${randomColor} text-white`}>
                                          {initials}
                                        </AvatarFallback>
                                      </Avatar>
                                      <div>
                                        <div className="flex items-center gap-3 flex-wrap">
                                          <h3 className="text-xl font-semibold text-white group-hover:text-purple-300 transition-colors">
                                            {intake.clientNaam}
                                          </h3>
                                          <Badge 
                                            variant="outline" 
                                            className={`border ${statusConf.borderColor} ${statusConf.color} gap-1.5 px-3 py-1`}
                                          >
                                            <StatusIcon className="h-3.5 w-3.5" />
                                            {statusConf.label}
                                          </Badge>
                                          <Badge className={`${urgencyConf.bgColor} ${urgencyConf.color}`}>
                                            {urgencyConf.label} urgentie
                                          </Badge>
                                        </div>
                                        <div className="flex items-center gap-4 mt-2 text-sm text-slate-400">
                                          <div className="flex items-center gap-1">
                                            <Calendar className="h-3.5 w-3.5" />
                                            {intake.intakeDatum} om {intake.intakeTijd}
                                          </div>
                                          <div className="flex items-center gap-1">
                                            <Clock className="h-3.5 w-3.5" />
                                            {intake.duration} minuten
                                          </div>
                                        </div>
                                        <div className="flex items-center gap-2 mt-1">
                                          <Badge className={`${rapportConf.bgColor} ${rapportConf.color} gap-1.5`}>
                                            <RapportIcon className="h-3.5 w-3.5" />
                                            {rapportConf.label}
                                          </Badge>
                                          <Badge variant="outline" className="border-slate-700 text-slate-400 gap-1.5">
                                            <LocationIcon className="h-3.5 w-3.5" />
                                            {locationConf.label}
                                          </Badge>
                                        </div>
                                      </div>
                                    </div>

                                    {/* Contact & Location Info */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-3">
                                      <div className="space-y-1">
                                        <p className="text-sm font-medium text-slate-400 flex items-center gap-2">
                                          <Mail className="h-3.5 w-3.5" />
                                          Email
                                        </p>
                                        <p className="font-semibold text-white truncate">
                                          {intake.clientEmail}
                                        </p>
                                      </div>
                                      <div className="space-y-1">
                                        <p className="text-sm font-medium text-slate-400 flex items-center gap-2">
                                          <Phone className="h-3.5 w-3.5" />
                                          Telefoon
                                        </p>
                                        <p className="font-semibold text-white">
                                          {intake.clientPhone}
                                        </p>
                                      </div>
                                      <div className="space-y-1">
                                        <p className="text-sm font-medium text-slate-400 flex items-center gap-2">
                                          <User className="h-3.5 w-3.5" />
                                          Coördinator
                                        </p>
                                        <p className="font-semibold text-white">
                                          {intake.coordinator}
                                        </p>
                                      </div>
                                      <div className="space-y-1">
                                        <p className="text-sm font-medium text-slate-400 flex items-center gap-2">
                                          <MapPin className="h-3.5 w-3.5" />
                                          Locatie
                                        </p>
                                        <p className="font-semibold text-white">
                                          {intake.locatie}
                                        </p>
                                      </div>
                                    </div>

                                    {/* Notes */}
                                    {intake.notes && (
                                      <div className="pt-3 border-t border-slate-800">
                                        <p className="text-sm font-medium text-slate-400 mb-1">Notities</p>
                                        <p className="text-sm text-amber-300">{intake.notes}</p>
                                      </div>
                                    )}

                                    {/* Follow-up */}
                                    {intake.followUpDate && (
                                      <div className="pt-3 border-t border-slate-800">
                                        <p className="text-sm font-medium text-slate-400 mb-1">
                                          Opvolging gepland
                                        </p>
                                        <p className="text-sm text-emerald-400">
                                          Vervolggesprek op {intake.followUpDate}
                                        </p>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>

                              {/* Action Buttons */}
                              <div className="flex lg:flex-col gap-2 lg:min-w-[140px]">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="flex-1 lg:flex-none bg-slate-800/50 text-blue-400 border-blue-500/30 hover:bg-blue-500/10 hover:text-blue-300"
                                >
                                  <Eye className="h-3.5 w-3.5 mr-2" />
                                  Details
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleEdit(intake)}
                                  className="flex-1 lg:flex-none bg-slate-800/50 text-slate-300 border-slate-700 hover:bg-slate-700 hover:text-white"
                                >
                                  <Edit className="h-3.5 w-3.5 mr-2" />
                                  Bewerken
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleDeleteIntake(intake.id)}
                                  className="flex-1 lg:flex-none bg-slate-800/50 text-red-400 border-red-500/30 hover:bg-red-500/10 hover:text-red-300"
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
              })
            )}
          </div>
        </AnimatePresence>

        {/* Summary Footer */}
        {filteredIntakes.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="flex items-center justify-between pt-4 border-t border-slate-800"
          >
            <div className="text-sm text-slate-400">
              Toon {filteredIntakes.length} van {intakes.length} intakes
            </div>
            <div className="flex items-center gap-2">
              <div className="text-sm text-slate-400">
                Gemiddelde conversie: {stats.conversionRate}%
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
      <IntakeDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        intake={selectedIntake}
      />
    </>
  );
}