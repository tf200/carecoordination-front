"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Search, Download, ArrowRight, CheckCircle, Clock, FileText, Edit, Eye, Calendar, Users, MapPin, AlertTriangle, Sparkles, Zap, Filter, ExternalLink, ChevronDown, TriangleAlert } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DoorstroomDialog } from "./_components/DoorstroomDialog";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Doorstroom {
  id: string;
  clientNaam: string;
  vanLocatie: string;
  naarLocatie: string;
  reden: string;
  aanvraagDatum: string;
  status: "aanvraag" | "akkoord" | "verwerkt";
  oudeMentor: string;
  nieuweMentor: string;
  urgentie?: "laag" | "gemiddeld" | "hoog";
}

const mockDoorstromen: Doorstroom[] = [
  {
    id: "1",
    clientNaam: "Liam van Dijk",
    vanLocatie: "Amsterdam Zuid",
    naarLocatie: "Amsterdam Noord",
    reden: "Verhuizing naar nieuwe woonlocatie dichter bij familie voor betere sociale ondersteuning en meer persoonlijk contact.",
    aanvraagDatum: "15-01-2025",
    status: "aanvraag",
    oudeMentor: "Maria Jansen",
    nieuweMentor: "Peter de Boer",
    urgentie: "hoog"
  },
  {
    id: "2",
    clientNaam: "Zoey Mulder",
    vanLocatie: "Rotterdam Centrum",
    naarLocatie: "Rotterdam West",
    reden: "Intensivering zorgniveau nodig vanwege veranderde zorgbehoefte en behoefte aan gespecialiseerde begeleiding.",
    aanvraagDatum: "12-01-2025",
    status: "akkoord",
    oudeMentor: "Ahmed Hassan",
    nieuweMentor: "Lisa Vermeulen",
    urgentie: "gemiddeld"
  },
  {
    id: "3",
    clientNaam: "Sem Bakker",
    vanLocatie: "Utrecht West",
    naarLocatie: "Utrecht Oost",
    reden: "Afbouw zorgtraject met overgang naar meer zelfstandig wonen met lichte ambulante ondersteuning.",
    aanvraagDatum: "08-01-2025",
    status: "verwerkt",
    oudeMentor: "Fatima El-Amrani",
    nieuweMentor: "Jan Schouten",
    urgentie: "laag"
  },
  {
    id: "4",
    clientNaam: "Emma de Vries",
    vanLocatie: "Den Haag Centrum",
    naarLocatie: "Den Haag Zuid",
    reden: "Medische indicatie voor aangepaste woonvoorziening met betere toegankelijkheid en zorgfaciliteiten.",
    aanvraagDatum: "05-01-2025",
    status: "aanvraag",
    oudeMentor: "Thomas van der Berg",
    nieuweMentor: "Sarah Bakker",
    urgentie: "hoog"
  },
  {
    id: "5",
    clientNaam: "Noah Jansen",
    vanLocatie: "Eindhoven Noord",
    naarLocatie: "Eindhoven Zuid",
    reden: "Werkgerelateerde verhuizing met behoud van zorgcontinuïteit en overgang naar nieuwe zorgaanbieder.",
    aanvraagDatum: "02-01-2025",
    status: "akkoord",
    oudeMentor: "David van Leeuwen",
    nieuweMentor: "Anna de Wit",
    urgentie: "gemiddeld"
  },
];

const statusConfig = {
  aanvraag: { 
    label: "Aanvraag", 
    variant: "secondary" as const, 
    icon: FileText, 
    color: "text-amber-400",
    bgColor: "bg-amber-500/10",
    borderColor: "border-amber-500/30"
  },
  akkoord: { 
    label: "Akkoord", 
    variant: "default" as const, 
    icon: CheckCircle, 
    color: "text-green-400",
    bgColor: "bg-green-500/10",
    borderColor: "border-green-500/30"
  },
  verwerkt: { 
    label: "Verwerkt", 
    variant: "default" as const, 
    icon: CheckCircle, 
    color: "text-purple-400",
    bgColor: "bg-purple-500/10",
    borderColor: "border-purple-500/30"
  },
};

const urgentieConfig = {
  hoog: { 
    label: "Hoog", 
    color: "text-red-400",
    bgColor: "bg-red-500/10",
    icon: AlertTriangle
  },
  gemiddeld: { 
    label: "Gemiddeld", 
    color: "text-amber-400",
    bgColor: "bg-amber-500/10",
    icon: Clock
  },
  laag: { 
    label: "Laag", 
    color: "text-blue-400",
    bgColor: "bg-blue-500/10",
    icon: CheckCircle
  },
};

export default function DoorstroomTab() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("alle");
  const [urgentieFilter, setUrgentieFilter] = useState<string>("alle");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedDoorstroom, setSelectedDoorstroom] = useState<Doorstroom | undefined>();

  const filteredDoorstromen = useMemo(() => {
    return mockDoorstromen.filter((doorstroom) => {
      const matchesSearch = 
        doorstroom.clientNaam.toLowerCase().includes(searchQuery.toLowerCase()) ||
        doorstroom.vanLocatie.toLowerCase().includes(searchQuery.toLowerCase()) ||
        doorstroom.naarLocatie.toLowerCase().includes(searchQuery.toLowerCase()) ||
        doorstroom.oudeMentor.toLowerCase().includes(searchQuery.toLowerCase()) ||
        doorstroom.nieuweMentor.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus = statusFilter === "alle" || doorstroom.status === statusFilter;
      const matchesUrgentie = urgentieFilter === "alle" || doorstroom.urgentie === urgentieFilter;

      return matchesSearch && matchesStatus && matchesUrgentie;
    });
  }, [searchQuery, statusFilter, urgentieFilter]);

  const stats = useMemo(() => {
    const aanvraag = mockDoorstromen.filter(d => d.status === "aanvraag").length;
    const akkoord = mockDoorstromen.filter(d => d.status === "akkoord").length;
    const verwerkt = mockDoorstromen.filter(d => d.status === "verwerkt").length;
    const totaal = mockDoorstromen.length;
    const urgent = mockDoorstromen.filter(d => d.urgentie === "hoog").length;
    
    return {
      aanvraag,
      akkoord,
      verwerkt,
      totaal,
      urgent,
      aanvraagPercentage: Math.round((aanvraag / totaal) * 100),
      akkoordPercentage: Math.round((akkoord / totaal) * 100),
      verwerktPercentage: Math.round((verwerkt / totaal) * 100),
      urgentPercentage: Math.round((urgent / totaal) * 100),
    };
  }, []);

  const uniqueUrgenties = Array.from(new Set(mockDoorstromen.map(d => d.urgentie))).filter(Boolean);

  const handleExport = (type: "excel" | "pdf") => {
    alert(`${type === "excel" ? "Excel" : "PDF"} export gestart voor ${filteredDoorstromen.length} doorstroom aanvragen`);
    console.log("Export data:", filteredDoorstromen);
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
            Beheer locatieoverdrachten en zorgtransities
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
                <FileText className="h-4 w-4 mr-2" />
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
              setSelectedDoorstroom(undefined);
              setDialogOpen(true);
            }}
            className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white"
          >
            <Plus className="h-4 w-4 mr-2" />
            Nieuwe Doorstroom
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
                <p className="text-sm text-slate-400">Actieve Aanvragen</p>
                <p className="text-3xl font-bold text-white mt-2">{stats.aanvraag}</p>
                <p className="text-xs text-slate-500 mt-1">{stats.aanvraagPercentage}% van totaal</p>
              </div>
              <div className="p-3 rounded-xl bg-gradient-to-r from-amber-500/20 to-orange-500/20">
                <FileText className="h-6 w-6 text-amber-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400">Akkoord Verleend</p>
                <p className="text-3xl font-bold text-white mt-2">{stats.akkoord}</p>
                <div className="flex items-center gap-2 mt-1">
                  <div className="h-1.5 flex-1 bg-slate-800 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${stats.akkoordPercentage}%` }}
                      transition={{ duration: 1, delay: 0.3 }}
                      className="h-full bg-gradient-to-r from-green-500 to-emerald-500"
                    />
                  </div>
                  <span className="text-xs text-green-400">{stats.akkoordPercentage}%</span>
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
                <p className="text-sm text-slate-400">Verwerkt</p>
                <p className="text-3xl font-bold text-white mt-2">{stats.verwerkt}</p>
                <p className="text-xs text-slate-500 mt-1">Succesvol afgerond</p>
              </div>
              <div className="p-3 rounded-xl bg-gradient-to-r from-purple-500/20 to-pink-500/20">
                <ArrowRight className="h-6 w-6 text-purple-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400">Urgente Aanvragen</p>
                <p className="text-3xl font-bold text-white mt-2">{stats.urgent}</p>
                <div className="flex items-center gap-2 mt-1">
                  <div className="h-1.5 flex-1 bg-slate-800 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${stats.urgentPercentage}%` }}
                      transition={{ duration: 1, delay: 0.4 }}
                      className="h-full bg-gradient-to-r from-red-500 to-orange-500"
                    />
                  </div>
                  <span className="text-xs text-red-400">{stats.urgentPercentage}%</span>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-gradient-to-r from-red-500/20 to-orange-500/20">
                <AlertTriangle className="h-6 w-6 text-red-400" />
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Process Overview */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
      >
        <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800">
          <CardHeader>
            <CardTitle className="text-white">Doorstroom Proces</CardTitle>
            <CardDescription className="text-slate-400">Overzicht van de doorstroom werkstroom</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { step: 1, label: "Aanvraag", count: stats.aanvraag, color: "from-amber-500 to-orange-500", icon: FileText },
                { step: 2, label: "Akkoord", count: stats.akkoord, color: "from-green-500 to-emerald-500", icon: CheckCircle },
                { step: 3, label: "Verwerkt", count: stats.verwerkt, color: "from-purple-500 to-pink-500", icon: ArrowRight },
              ].map((step, index) => (
                <motion.div
                  key={step.step}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 + index * 0.1 }}
                  className="relative"
                >
                  <div className="text-center p-6 rounded-xl bg-slate-800/30 border border-slate-700">
                    <div className={`p-3 rounded-full bg-gradient-to-r ${step.color}/20 w-12 h-12 mx-auto mb-4`}>
                      <step.icon className={`h-6 w-6 mx-auto bg-gradient-to-r ${step.color} bg-clip-text text-transparent`} />
                    </div>
                    <h4 className="font-semibold text-white mb-2">{step.label}</h4>
                    <p className="text-2xl font-bold text-white mb-3">{step.count}</p>
                    <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${(step.count / stats.totaal) * 100}%` }}
                        transition={{ duration: 1, delay: 0.5 + index * 0.1 }}
                        className={`h-full bg-gradient-to-r ${step.color}`}
                      />
                    </div>
                    <p className="text-xs text-slate-400 mt-2">
                      {Math.round((step.count / stats.totaal) * 100)}% van totaal
                    </p>
                  </div>
                  {index < 2 && (
                    <div className="hidden md:block absolute top-1/2 -right-4 -translate-y-1/2">
                      <ArrowRight className="h-6 w-6 text-slate-600" />
                    </div>
                  )}
                </motion.div>
              ))}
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
              placeholder="Zoek op cliënt, locatie of mentor..."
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
                {Object.entries(statusConfig).map(([key, config]) => (
                  <SelectItem key={key} value={key} className="text-white hover:bg-slate-800">
                    <div className="flex items-center gap-2">
                      <config.icon className={`h-4 w-4 ${config.color}`} />
                      {config.label}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={urgentieFilter} onValueChange={setUrgentieFilter}>
              <SelectTrigger className="w-full md:w-[180px] bg-slate-800/50 border-slate-700 text-white">
                <AlertTriangle className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Urgentie" />
              </SelectTrigger>
              <SelectContent className="bg-slate-900 border-slate-700">
                <SelectItem value="alle" className="text-white hover:bg-slate-800">
                  Alle urgenties
                </SelectItem>
                {uniqueUrgenties.map((urgentie) => {
                  const config = urgentieConfig[urgentie as keyof typeof urgentieConfig];
                  const Icon = config.icon;
                  return (
                    <SelectItem key={urgentie} value={urgentie||""} className="text-white hover:bg-slate-800">
                      <div className="flex items-center gap-2">
                        <Icon className={`h-4 w-4 ${config.color}`} />
                        {config.label}
                      </div>
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          </div>
        </div>
      </motion.div>

      {/* Doorstromen List */}
      <AnimatePresence>
        <div className="grid grid-cols-1 gap-6">
          {filteredDoorstromen.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-20"
            >
              <div className="mx-auto w-24 h-24 bg-slate-800/50 rounded-full flex items-center justify-center mb-4">
                <MapPin className="h-12 w-12 text-slate-600" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Geen doorstromen gevonden</h3>
              <p className="text-slate-400 mb-6">Probeer andere zoektermen of filters</p>
            </motion.div>
          ) : (
            filteredDoorstromen.map((doorstroom, index) => {
              const config = statusConfig[doorstroom.status];
              const urgentieConfigItem = doorstroom.urgentie ? urgentieConfig[doorstroom.urgentie] : null;
              const Icon = config.icon;
              const UrgentieIcon = urgentieConfigItem?.icon;
              
              return (
                <motion.div
                  key={doorstroom.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ y: -5 }}
                  className="group"
                >
                  <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800 overflow-hidden hover:border-blue-500/30 transition-all duration-300">
                    <CardContent className="p-0">
                      <div className="flex">
                        {/* Status Sidebar */}
                        <div className={`w-1.5 ${config.bgColor}`} />
                        
                        {/* Main Content */}
                        <div className="flex-1 p-6">
                          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                            {/* Main Content */}
                            <div className="flex-1 space-y-4">
                              {/* Header Section */}
                              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                                <div className="space-y-2">
                                  <div className="flex items-center gap-3 flex-wrap">
                                    <h3 className="text-xl font-semibold text-white group-hover:text-blue-300 transition-colors">
                                      {doorstroom.clientNaam}
                                    </h3>
                                    <Badge 
                                      variant="outline" 
                                      className={`border ${config.borderColor} ${config.color} gap-1.5 px-3 py-1`}
                                    >
                                      <Icon className="h-3.5 w-3.5" />
                                      {config.label}
                                    </Badge>
                                    {urgentieConfigItem && (
                                      <Badge 
                                        variant="outline" 
                                        className={`border ${urgentieConfigItem.bgColor.replace('bg-', 'border-')} ${urgentieConfigItem.color} gap-1.5`}
                                      >
                                        <TriangleAlert className="h-3.5 w-3.5" />
                                        {urgentieConfigItem.label}
                                      </Badge>
                                    )}
                                  </div>
                                  <p className="text-sm text-slate-400 flex items-center gap-2">
                                    <Calendar className="w-4 h-4" />
                                    Aanvraag: {doorstroom.aanvraagDatum}
                                  </p>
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
                                        <p className="text-sm font-medium text-slate-400">Van Locatie</p>
                                      </div>
                                      <p className="font-semibold text-white text-lg">{doorstroom.vanLocatie}</p>
                                    </div>
                                    <div className="space-y-1">
                                      <p className="text-xs text-slate-500">Huidige Mentor</p>
                                      <p className="text-sm font-medium text-slate-300">{doorstroom.oudeMentor}</p>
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
                                        <p className="text-sm font-medium text-slate-400">Naar Locatie</p>
                                      </div>
                                      <p className="font-semibold text-white text-lg">{doorstroom.naarLocatie}</p>
                                    </div>
                                    <div className="space-y-1">
                                      <p className="text-xs text-slate-500">Nieuwe Mentor</p>
                                      <p className="text-sm font-medium text-slate-300">{doorstroom.nieuweMentor}</p>
                                    </div>
                                  </div>
                                </div>
                              </div>

                              {/* Reason Section */}
                              <div className="space-y-3">
                                <div className="flex items-center gap-2">
                                  <FileText className="h-4 w-4 text-blue-400" />
                                  <p className="text-sm font-medium text-slate-400">Reden van doorstroom</p>
                                </div>
                                <div className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
                                  <p className="text-slate-300 leading-relaxed">{doorstroom.reden}</p>
                                </div>
                              </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex lg:flex-col gap-2 lg:min-w-[140px]">
                              <Button 
                                onClick={() => {
                                  setSelectedDoorstroom(doorstroom);
                                  setDialogOpen(true);
                                }}
                                variant="outline"
                                size="sm"
                                className="flex-1 lg:flex-none bg-slate-800/50 text-blue-400 border-blue-500/30 hover:bg-blue-500/10 hover:text-blue-300"
                              >
                                <Eye className="w-4 h-4 mr-2" />
                                Details
                              </Button>
                              <Button 
                                onClick={() => {
                                  setSelectedDoorstroom(doorstroom);
                                  setDialogOpen(true);
                                }}
                                variant="outline"
                                size="sm"
                                className="flex-1 lg:flex-none bg-slate-800/50 text-slate-300 border-slate-700 hover:bg-slate-700 hover:text-white"
                              >
                                <Edit className="w-4 h-4 mr-2" />
                                Bewerken
                              </Button>
                              {doorstroom.status === "aanvraag" && (
                                <Button 
                                  onClick={() => alert(`Akkoord verlenen voor ${doorstroom.clientNaam}`)}
                                  variant="outline"
                                  size="sm"
                                  className="flex-1 lg:flex-none bg-slate-800/50 text-green-400 border-green-500/30 hover:bg-green-500/10 hover:text-green-300"
                                >
                                  <CheckCircle className="w-4 h-4 mr-2" />
                                  Akkoord
                                </Button>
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

      {/* Summary Footer */}
      {filteredDoorstromen.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center justify-between pt-4 border-t border-slate-800 gap-4"
        >
          <div className="text-sm text-slate-400">
            Toon {filteredDoorstromen.length} van {mockDoorstromen.length} doorstromen
          </div>
          <div className="flex items-center gap-4">
            <div className="text-sm text-slate-400">
              {stats.urgent} urgente aanvragen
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
        className="bg-gradient-to-r from-blue-500/10 to-cyan-500/10 border border-blue-500/20 rounded-xl p-4"
      >
        <div className="flex items-start gap-3">
          <Sparkles className="h-5 w-5 text-blue-400 flex-shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-medium text-white">Doorstroom Tips</p>
            <p className="text-sm text-slate-400">
              Zorg voor tijdige communicatie met zowel de huidige als nieuwe mentor om een soepele overgang te garanderen.
              Streef naar een overlap periode van 2 weken voor optimale kennisoverdracht.
            </p>
          </div>
        </div>
      </motion.div>

      <DoorstroomDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        doorstroom={selectedDoorstroom}
      />
    </div>
  );
}