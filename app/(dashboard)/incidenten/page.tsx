"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Search, Download, AlertTriangle, Shield, Activity, Pill, 
  Calendar, Clock, MapPin, User, FileText, Filter, ExternalLink, 
  Sparkles, Zap, ChevronDown, Eye, Edit, History, TrendingUp, BadgeCheck } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { IncidentDialog } from "./_components/IncidentDialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface Incident {
  id: string;
  client_naam: string;
  datum: string;
  tijd: string;
  type: "agressie" | "medicatie" | "veiligheid" | "ongewenst_gedrag";
  ernst: "laag" | "middel" | "hoog";
  status: "nieuw" | "in_onderzoek" | "afgerond";
  locatie: string;
  medewerker: string;
  beschrijving: string;
  genomen_actie: string;
}

// Dummy incidents data
const dummyIncidents: Incident[] = [
  {
    id: "1",
    client_naam: "Jan Jansen",
    datum: "2024-01-15",
    tijd: "14:30",
    type: "agressie",
    ernst: "hoog",
    status: "in_onderzoek",
    locatie: "Amsterdam Zuid",
    medewerker: "Dr. Sarah van der Berg",
    beschrijving: "Cliënt vertoonde verbale agressie tegenover medewerker. Poging tot de-escalatie was niet effectief. Incident vond plaats in de gemeenschappelijke ruimte tijdens de koffiepauze.",
    genomen_actie: "Crisisinterventie team ingeschakeld, veiligheidsplan geactiveerd, cliënt tijdelijk apart gezet, nazorggesprek gepland"
  },
  {
    id: "2",
    client_naam: "Maria de Vries",
    datum: "2024-01-14",
    tijd: "10:15",
    type: "medicatie",
    ernst: "middel",
    status: "nieuw",
    locatie: "Rotterdam Centrum",
    medewerker: "Dr. Mohammed El-Amin",
    beschrijving: "Verkeerde medicatie toegediend. Dosering was 2x hoger dan voorgeschreven. Betrokken medicatie: Paroxetine 20mg i.p.v. 10mg.",
    genomen_actie: "Medicatie gestopt, arts geïnformeerd, vitale functies gemonitord, medicatieprotocol geëvalueerd"
  },
  {
    id: "3",
    client_naam: "Peter Bakker",
    datum: "2024-01-12",
    tijd: "16:45",
    type: "veiligheid",
    ernst: "laag",
    status: "afgerond",
    locatie: "Utrecht West",
    medewerker: "Drs. Linda Bakker",
    beschrijving: "Brandalarm geactiveerd door koken zonder ventilatie. Geen daadwerkelijke brand. Cliënt was aan het koken met te hoog vuur.",
    genomen_actie: "Brandveiligheidstraining gegeven, ventilatie verbeterd, kookinstructies herhaald"
  },
  {
    id: "4",
    client_naam: "Sarah van Dijk",
    datum: "2024-01-10",
    tijd: "09:20",
    type: "ongewenst_gedrag",
    ernst: "middel",
    status: "in_onderzoek",
    locatie: "Den Haag Zuid",
    medewerker: "Dr. Thomas de Vries",
    beschrijving: "Cliënt weigert deelname aan dagprogramma en vertoont isolerend gedrag. Blijft in kamer, maakt geen contact met medebewoners.",
    genomen_actie: "Psycholoog ingeschakeld, motivatiegesprekken gepland, sociaal activiteitenplan opgesteld"
  },
  {
    id: "5",
    client_naam: "Thomas Visser",
    datum: "2024-01-08",
    tijd: "22:10",
    type: "agressie",
    ernst: "hoog",
    status: "afgerond",
    locatie: "Eindhoven Noord",
    medewerker: "Anna de Wit",
    beschrijving: "Fysieke agressie tussen cliënten in recreatieruimte. Politie is ingeschakeld. Aanleiding was geschil over televisieprogramma.",
    genomen_actie: "Scheiding van cliënten, politie rapportage, preventieplan opgesteld, mediation gesprek georganiseerd"
  },
  {
    id: "6",
    client_naam: "Lisa Mulder",
    datum: "2024-01-07",
    tijd: "11:45",
    type: "medicatie",
    ernst: "hoog",
    status: "afgerond",
    locatie: "Amsterdam Noord",
    medewerker: "Mark Smit",
    beschrijving: "Gemiste medicatie toediening bij cliënt met diabetes. Cliënt ervaarde hypoglykemie symptomen.",
    genomen_actie: "Directe glucose toediening, arts gewaarschuwd, medicatierondes geëvalueerd, extra controle ingevoerd"
  },
  {
    id: "7",
    client_naam: "David de Boer",
    datum: "2024-01-05",
    tijd: "19:30",
    type: "veiligheid",
    ernst: "middel",
    status: "in_onderzoek",
    locatie: "Rotterdam West",
    medewerker: "Fatima El-Amrani",
    beschrijving: "Veiligheidsdeur niet goed gesloten waardoor ongeautoriseerde toegang mogelijk was tot woongroep.",
    genomen_actie: "Beveiligingssysteem gecontroleerd, toegangsprotocol herhaald, extra camera geplaatst"
  },
  {
    id: "8",
    client_naam: "Emma Schouten",
    datum: "2024-01-03",
    tijd: "08:15",
    type: "ongewenst_gedrag",
    ernst: "laag",
    status: "afgerond",
    locatie: "Utrecht Oost",
    medewerker: "Jan van der Meer",
    beschrijving: "Herhaaldelijk te laat komen op afspraken en therapie sessies. Structureel non-compliant gedrag.",
    genomen_actie: "Motivatiegesprek gevoerd, afspraken herzien, beloningssysteem ingevoerd"
  },
  {
    id: "9",
    client_naam: "Noah van den Berg",
    datum: "2024-01-02",
    tijd: "15:20",
    type: "agressie",
    ernst: "middel",
    status: "nieuw",
    locatie: "Den Haag Centrum",
    medewerker: "Sarah Bakker",
    beschrijving: "Verbale bedreiging aan medewerker tijdens medicatieronde. Cliënt was ontevreden over bijwerkingen.",
    genomen_actie: "De-escalatie technieken toegepast, psychiater ingelicht, medicatie evaluatie ingepland"
  },
  {
    id: "10",
    client_naam: "Sophie Koster",
    datum: "2024-01-01",
    tijd: "13:10",
    type: "medicatie",
    ernst: "laag",
    status: "afgerond",
    locatie: "Eindhoven Zuid",
    medewerker: "Peter Jansen",
    beschrijving: "Medicatie verkeerd opgeslagen in verkeerde temperatuurzone. Geen schade aan medicatie.",
    genomen_actie: "Opslagprotocol gecontroleerd, medewerkers getraind, temperatuur monitoring verbeterd"
  }
];

const typeConfig = {
  agressie: { 
    label: "Agressie", 
    icon: AlertTriangle, 
    color: "text-red-400",
    bgColor: "bg-red-500/10",
    borderColor: "border-red-500/30",
    gradient: "from-red-500/20 to-orange-500/20"
  },
  medicatie: { 
    label: "Medicatie", 
    icon: Pill, 
    color: "text-blue-400",
    bgColor: "bg-blue-500/10",
    borderColor: "border-blue-500/30",
    gradient: "from-blue-500/20 to-cyan-500/20"
  },
  veiligheid: { 
    label: "Veiligheid", 
    icon: Shield, 
    color: "text-orange-400",
    bgColor: "bg-orange-500/10",
    borderColor: "border-orange-500/30",
    gradient: "from-orange-500/20 to-amber-500/20"
  },
  ongewenst_gedrag: { 
    label: "Ongewenst Gedrag", 
    icon: Activity, 
    color: "text-purple-400",
    bgColor: "bg-purple-500/10",
    borderColor: "border-purple-500/30",
    gradient: "from-purple-500/20 to-pink-500/20"
  },
};

const ernstConfig = {
  laag: { 
    label: "Laag", 
    variant: "outline" as const, 
    color: "text-green-400",
    bgColor: "bg-green-500/10",
    borderColor: "border-green-500/30"
  },
  middel: { 
    label: "Middel", 
    variant: "secondary" as const, 
    color: "text-amber-400",
    bgColor: "bg-amber-500/10",
    borderColor: "border-amber-500/30"
  },
  hoog: { 
    label: "Hoog", 
    variant: "destructive" as const, 
    color: "text-red-400",
    bgColor: "bg-red-500/10",
    borderColor: "border-red-500/30"
  },
};

const statusConfig = {
  nieuw: { 
    label: "Nieuw", 
    variant: "default" as const, 
    color: "text-blue-400",
    bgColor: "bg-blue-500/10",
    borderColor: "border-blue-500/30"
  },
  in_onderzoek: { 
    label: "In Onderzoek", 
    variant: "secondary" as const, 
    color: "text-amber-400",
    bgColor: "bg-amber-500/10",
    borderColor: "border-amber-500/30"
  },
  afgerond: { 
    label: "Afgerond", 
    variant: "outline" as const, 
    color: "text-green-400",
    bgColor: "bg-green-500/10",
    borderColor: "border-green-500/30"
  },
};

export default function IncidentenTab() {
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("alle");
  const [ernstFilter, setErnstFilter] = useState<string>("alle");
  const [statusFilter, setStatusFilter] = useState<string>("alle");
  const [activeTab, setActiveTab] = useState("alle");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedIncident, setSelectedIncident] = useState<Incident | undefined>();
  const [allIncidents] = useState<Incident[]>(dummyIncidents);

  const filteredIncidenten = useMemo(() => {
    return allIncidents.filter((incident) => {
      const matchesSearch = 
        incident.client_naam.toLowerCase().includes(searchQuery.toLowerCase()) ||
        incident.locatie.toLowerCase().includes(searchQuery.toLowerCase()) ||
        incident.medewerker.toLowerCase().includes(searchQuery.toLowerCase()) ||
        incident.beschrijving.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesType = typeFilter === "alle" || incident.type === typeFilter;
      const matchesErnst = ernstFilter === "alle" || incident.ernst === ernstFilter;
      const matchesStatus = statusFilter === "alle" || incident.status === statusFilter;
      const matchesTab = activeTab === "alle" || incident.ernst === activeTab;

      return matchesSearch && matchesType && matchesErnst && matchesStatus && matchesTab;
    });
  }, [allIncidents, searchQuery, typeFilter, ernstFilter, statusFilter, activeTab]);

  const stats = useMemo(() => {
    const totaal = allIncidents.length;
    const hoog = allIncidents.filter(i => i.ernst === "hoog").length;
    const middel = allIncidents.filter(i => i.ernst === "middel").length;
    const laag = allIncidents.filter(i => i.ernst === "laag").length;
    const nieuw = allIncidents.filter(i => i.status === "nieuw").length;
    const inOnderzoek = allIncidents.filter(i => i.status === "in_onderzoek").length;
    const afgerond = allIncidents.filter(i => i.status === "afgerond").length;
    
    return {
      totaal,
      hoog,
      middel,
      laag,
      nieuw,
      inOnderzoek,
      afgerond,
      hoogPercentage: totaal > 0 ? Math.round((hoog / totaal) * 100) : 0,
      middelPercentage: totaal > 0 ? Math.round((middel / totaal) * 100) : 0,
      laagPercentage: totaal > 0 ? Math.round((laag / totaal) * 100) : 0,
      openstaandPercentage: totaal > 0 ? Math.round(((nieuw + inOnderzoek) / totaal) * 100) : 0,
    };
  }, [allIncidents]);

  const handleExport = (type: "excel" | "pdf") => {
    const dataToExport = filteredIncidenten.map((incident) => ({
      "Cliënt": incident.client_naam,
      "Datum": incident.datum,
      "Tijd": incident.tijd,
      "Type": typeConfig[incident.type].label,
      "Ernst": ernstConfig[incident.ernst].label,
      "Status": statusConfig[incident.status].label,
      "Locatie": incident.locatie,
      "Medewerker": incident.medewerker,
      "Beschrijving": incident.beschrijving,
      "Genomen Actie": incident.genomen_actie,
    }));

    const filename = `incidenten-export-${new Date().toISOString().split('T')[0]}`;
    
    alert(`${type === "excel" ? "Excel" : "PDF"} export gestart voor ${dataToExport.length} incidenten`);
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
          <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-orange-200 bg-clip-text text-transparent">
            Incident Management
          </h1>
          <p className="text-slate-400 mt-2">
            Overzicht van alle geregistreerde incidenten
            <Badge variant="outline" className="ml-2 border-amber-500/30 text-amber-400">
              Demo Data
            </Badge>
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
              setSelectedIncident(undefined);
              setDialogOpen(true);
            }}
            className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white"
          >
            <Plus className="h-4 w-4 mr-2" />
            Nieuw Incident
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
                <p className="text-sm text-slate-400">Totaal Incidenten</p>
                <p className="text-3xl font-bold text-white mt-2">{stats.totaal}</p>
                <p className="text-xs text-slate-500 mt-1">{stats.nieuw} nieuwe</p>
              </div>
              <div className="p-3 rounded-xl bg-gradient-to-r from-orange-500/20 to-amber-500/20">
                <AlertTriangle className="h-6 w-6 text-orange-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400">Hoge Ernst</p>
                <p className="text-3xl font-bold text-white mt-2">{stats.hoog}</p>
                <div className="flex items-center gap-2 mt-1">
                  <div className="h-1.5 flex-1 bg-slate-800 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${stats.hoogPercentage}%` }}
                      transition={{ duration: 1, delay: 0.3 }}
                      className="h-full bg-gradient-to-r from-red-500 to-orange-500"
                    />
                  </div>
                  <span className="text-xs text-red-400">{stats.hoogPercentage}%</span>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-gradient-to-r from-red-500/20 to-orange-500/20">
                <Shield className="h-6 w-6 text-red-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400">In Onderzoek</p>
                <p className="text-3xl font-bold text-white mt-2">{stats.inOnderzoek}</p>
                <div className="flex items-center gap-2 mt-1">
                  <div className="h-1.5 flex-1 bg-slate-800 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${stats.openstaandPercentage}%` }}
                      transition={{ duration: 1, delay: 0.4 }}
                      className="h-full bg-gradient-to-r from-amber-500 to-yellow-500"
                    />
                  </div>
                  <span className="text-xs text-amber-400">{stats.openstaandPercentage}%</span>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-gradient-to-r from-amber-500/20 to-yellow-500/20">
                <Activity className="h-6 w-6 text-amber-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400">Afgerond</p>
                <p className="text-3xl font-bold text-white mt-2">{stats.afgerond}</p>
                <p className="text-xs text-slate-500 mt-1">
                  {stats.totaal > 0 ? Math.round((stats.afgerond / stats.totaal) * 100) : 0}% opgelost
                </p>
              </div>
              <div className="p-3 rounded-xl bg-gradient-to-r from-green-500/20 to-emerald-500/20">
                <BadgeCheck className="h-6 w-6 text-green-400" />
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
            <CardTitle className="text-white">Ernst Verdeling</CardTitle>
            <CardDescription className="text-slate-400">Overzicht van incident ernst niveaus</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4">
              {[
                { key: "hoog", label: "Hoog", count: stats.hoog, percentage: stats.hoogPercentage, gradient: "from-red-500 to-orange-500" },
                { key: "middel", label: "Middel", count: stats.middel, percentage: stats.middelPercentage, gradient: "from-amber-500 to-yellow-500" },
                { key: "laag", label: "Laag", count: stats.laag, percentage: stats.laagPercentage, gradient: "from-green-500 to-emerald-500" },
              ].map((level, index) => (
                <motion.div
                  key={level.key}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.2 + index * 0.1 }}
                  className="text-center p-4 rounded-xl bg-slate-800/30 border border-slate-700"
                >
                  <div className={`p-3 rounded-full bg-gradient-to-r ${level.gradient}/20 w-12 h-12 mx-auto mb-3`}>
                    <AlertTriangle className={`h-6 w-6 mx-auto bg-gradient-to-r ${level.gradient} bg-clip-text text-transparent`} />
                  </div>
                  <h4 className="font-semibold text-white mb-1">{level.label}</h4>
                  <p className="text-2xl font-bold text-white mb-2">{level.count}</p>
                  <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${level.percentage}%` }}
                      transition={{ duration: 1, delay: 0.5 + index * 0.1 }}
                      className={`h-full bg-gradient-to-r ${level.gradient}`}
                    />
                  </div>
                  <p className="text-xs text-slate-400 mt-1">{level.percentage}% van totaal</p>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800">
          <CardHeader>
            <CardTitle className="text-white">Trend Analyse</CardTitle>
            <CardDescription className="text-slate-400">Incident trends per type</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {Object.entries(typeConfig).map(([type, config], index) => {
              const count = allIncidents.filter(i => i.type === type).length;
              const percentage = stats.totaal > 0 ? Math.round((count / stats.totaal) * 100) : 0;
              const Icon = config.icon;
              
              return (
                <motion.div
                  key={type}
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
              placeholder="Zoek op cliënt, locatie, medewerker of beschrijving..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500"
            />
          </div>
          
          <div className="flex gap-3">
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-full md:w-[180px] bg-slate-800/50 border-slate-700 text-white">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent className="bg-slate-900 border-slate-700">
                <SelectItem value="alle" className="text-white hover:bg-slate-800">
                  Alle types
                </SelectItem>
                {Object.entries(typeConfig).map(([key, config]) => (
                  <SelectItem key={key} value={key} className="text-white hover:bg-slate-800">
                    <div className="flex items-center gap-2">
                      <config.icon className={`h-4 w-4 ${config.color}`} />
                      {config.label}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={ernstFilter} onValueChange={setErnstFilter}>
              <SelectTrigger className="w-full md:w-[180px] bg-slate-800/50 border-slate-700 text-white">
                <AlertTriangle className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Ernst" />
              </SelectTrigger>
              <SelectContent className="bg-slate-900 border-slate-700">
                <SelectItem value="alle" className="text-white hover:bg-slate-800">
                  Alle ernst
                </SelectItem>
                {Object.entries(ernstConfig).map(([key, config]) => (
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
                <TrendingUp className="h-4 w-4 mr-2" />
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

      {/* Severity Tabs */}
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
              Alle ({stats.totaal})
            </TabsTrigger>
            <TabsTrigger 
              value="hoog" 
              className="data-[state=active]:bg-red-500/10 data-[state=active]:text-red-400"
            >
              Hoog ({stats.hoog})
            </TabsTrigger>
            <TabsTrigger 
              value="middel" 
              className="data-[state=active]:bg-amber-500/10 data-[state=active]:text-amber-400"
            >
              Middel ({stats.middel})
            </TabsTrigger>
            <TabsTrigger 
              value="laag" 
              className="data-[state=active]:bg-green-500/10 data-[state=active]:text-green-400"
            >
              Laag ({stats.laag})
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </motion.div>

      {/* Incidenten List */}
      <AnimatePresence>
        <div className="grid grid-cols-1 gap-6">
          {filteredIncidenten.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-20"
            >
              <div className="mx-auto w-24 h-24 bg-slate-800/50 rounded-full flex items-center justify-center mb-4">
                <AlertTriangle className="h-12 w-12 text-slate-600" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Geen incidenten gevonden</h3>
              <p className="text-slate-400 mb-6">Probeer andere zoektermen of filters</p>
            </motion.div>
          ) : (
            filteredIncidenten.map((incident, index) => {
              const typeConf = typeConfig[incident.type];
              const ernstConf = ernstConfig[incident.ernst];
              const statusConf = statusConfig[incident.status];
              const TypeIcon = typeConf.icon;
              
              return (
                <motion.div
                  key={incident.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ y: -5 }}
                  className="group"
                >
                  <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800 overflow-hidden hover:border-orange-500/30 transition-all duration-300">
                    <CardContent className="p-0">
                      <div className="flex">
                        {/* Severity Sidebar */}
                        <div className={`w-1.5 ${ernstConf.bgColor}`} />
                        
                        {/* Main Content */}
                        <div className="flex-1 p-6">
                          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                            {/* Main Content */}
                            <div className="flex-1 space-y-4">
                              {/* Header Section */}
                              <div className="space-y-3">
                                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                                  <div className="space-y-2">
                                    <div className="flex items-center gap-3 flex-wrap">
                                      <h3 className="text-xl font-semibold text-white group-hover:text-orange-300 transition-colors">
                                        {incident.client_naam}
                                      </h3>
                                      <Badge 
                                        variant="outline" 
                                        className={`border ${typeConf.borderColor} ${typeConf.color} gap-1.5 px-3 py-1`}
                                      >
                                        <TypeIcon className="h-3.5 w-3.5" />
                                        {typeConf.label}
                                      </Badge>
                                      <Badge 
                                        variant="outline" 
                                        className={`border ${ernstConf.borderColor} ${ernstConf.color} gap-1.5`}
                                      >
                                        Ernst: {ernstConf.label}
                                      </Badge>
                                      <Badge 
                                        variant="outline" 
                                        className={`border ${statusConf.borderColor} ${statusConf.color} gap-1.5`}
                                      >
                                        {statusConf.label}
                                      </Badge>
                                    </div>
                                    <div className="flex items-center gap-4 text-sm text-slate-400">
                                      <div className="flex items-center gap-1">
                                        <Calendar className="h-3.5 w-3.5" />
                                        {new Date(incident.datum).toLocaleDateString("nl-NL")}
                                      </div>
                                      <Separator orientation="vertical" className="h-4 bg-slate-700" />
                                      <div className="flex items-center gap-1">
                                        <Clock className="h-3.5 w-3.5" />
                                        {incident.tijd}
                                      </div>
                                      <Separator orientation="vertical" className="h-4 bg-slate-700" />
                                      <div className="flex items-center gap-1">
                                        <MapPin className="h-3.5 w-3.5" />
                                        {incident.locatie}
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                              
                              {/* Details Grid */}
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-3">
                                  <div className="space-y-2">
                                    <div className="flex items-center gap-2">
                                      <User className="h-4 w-4 text-blue-400" />
                                      <p className="text-sm font-medium text-slate-400">Medewerker</p>
                                    </div>
                                    <p className="font-semibold text-white">{incident.medewerker}</p>
                                  </div>
                                  
                                  <div className="space-y-2">
                                    <div className="flex items-center gap-2">
                                      <FileText className="h-4 w-4 text-blue-400" />
                                      <p className="text-sm font-medium text-slate-400">Beschrijving</p>
                                    </div>
                                    <div className="p-3 bg-slate-800/30 rounded-lg border border-slate-700">
                                      <p className="text-slate-300 text-sm leading-relaxed">{incident.beschrijving}</p>
                                    </div>
                                  </div>
                                </div>
                                
                                <div className="space-y-3">
                                  <div className="space-y-2">
                                    <div className="flex items-center gap-2">
                                      <Shield className="h-4 w-4 text-green-400" />
                                      <p className="text-sm font-medium text-slate-400">Genomen Actie</p>
                                    </div>
                                    <div className="p-3 bg-gradient-to-br from-green-500/10 to-emerald-500/10 rounded-lg border border-green-500/20">
                                      <p className="text-slate-300 text-sm leading-relaxed">{incident.genomen_actie}</p>
                                    </div>
                                  </div>
                                  
                                  <div className="flex items-center gap-2 pt-2">
                                    <ExternalLink className="h-4 w-4 text-blue-400" />
                                    <p className="text-sm text-slate-400">
                                      Incident geregistreerd op {new Date(incident.datum).toLocaleDateString('nl-NL', { 
                                        day: 'numeric',
                                        month: 'long',
                                        year: 'numeric'
                                      })}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex lg:flex-col gap-2 lg:min-w-[140px]">
                              <Button
                                onClick={() => alert(`Details voor ${incident.client_naam}`)}
                                variant="outline"
                                size="sm"
                                className="flex-1 lg:flex-none bg-slate-800/50 text-blue-400 border-blue-500/30 hover:bg-blue-500/10 hover:text-blue-300"
                              >
                                <Eye className="h-3.5 w-3.5 mr-2" />
                                Details
                              </Button>
                              <Button
                                onClick={() => {
                                  setSelectedIncident(incident);
                                  setDialogOpen(true);
                                }}
                                variant="outline"
                                size="sm"
                                className="flex-1 lg:flex-none bg-slate-800/50 text-slate-300 border-slate-700 hover:bg-slate-700 hover:text-white"
                              >
                                <Edit className="h-3.5 w-3.5 mr-2" />
                                Behandelen
                              </Button>
                              <Button
                                onClick={() => alert(`Geschiedenis voor ${incident.client_naam}`)}
                                variant="outline"
                                size="sm"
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
      {filteredIncidenten.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center justify-between pt-4 border-t border-slate-800 gap-4"
        >
          <div className="text-sm text-slate-400">
            Toon {filteredIncidenten.length} van {allIncidents.length} incidenten
          </div>
          <div className="flex items-center gap-4">
            <div className="text-sm text-slate-400">
              {stats.hoog} hoge ernst incidenten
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
        className="bg-gradient-to-r from-orange-500/10 to-amber-500/10 border border-orange-500/20 rounded-xl p-4"
      >
        <div className="flex items-start gap-3">
          <Sparkles className="h-5 w-5 text-orange-400 flex-shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-medium text-white">Incident Response Best Practices</p>
            <ul className="text-sm text-slate-400 space-y-1">
              <li>• Registreer incidenten binnen 24 uur voor accurate documentatie</li>
              <li>• Gebruik de-escalatie technieken bij agressie incidenten</li>
              <li>• Betrek altijd de locatie manager bij ernstige incidenten</li>
              <li>• Plan een evaluatiegesprek binnen 72 uur na incident</li>
            </ul>
          </div>
        </div>
      </motion.div>

      <IncidentDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        incident={selectedIncident}
      />
    </div>
  );
}