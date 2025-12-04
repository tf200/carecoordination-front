"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, FileText, Pencil, Phone, Mail, MapPin, Download, CheckCircle, User, 
  Building2, ExternalLink, Shield, Calendar, Search, Filter, Sparkles, Zap, 
  ChevronDown, Eye, History, TrendingUp } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { HoofdaanbiederDialog } from "./_components/HoofdaanbiederDialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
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

interface HoofdaanbiederDoc {
  id: string;
  hoofdaanbieder: string;
  contactpersoon?: string | null;
  telefoon?: string | null;
  email?: string | null;
  adres?: string | null;
  notities?: string | null;
  raamovereenkomst_url: string | null;
  created_at: string;
  updated_at: string;
  aantal_clienten: number;
  status: "actief" | "inactief" | "in_behandeling";
  specialisme: string[];
}

// Dummy data for hoofdaanbieders
const dummyHoofdaanbieders: HoofdaanbiederDoc[] = [
  {
    id: "1",
    hoofdaanbieder: "GGZ Centraal",
    contactpersoon: "Dr. Sarah van der Berg",
    telefoon: "020-1234567",
    email: "info@ggzcentraal.nl",
    adres: "Herengracht 123, 1015 CB Amsterdam",
    notities: "Gespecialiseerd in psychotrauma en persoonlijkheidsstoornissen",
    raamovereenkomst_url: "https://example.com/raamovereenkomst-ggz.pdf",
    created_at: "2023-01-15",
    updated_at: "2024-01-10",
    aantal_clienten: 42,
    status: "actief",
    specialisme: ["Psychotrauma", "Persoonlijkheidsstoornissen", "Depressie"]
  },
  {
    id: "2",
    hoofdaanbieder: "Parnassia Groep",
    contactpersoon: "Dr. Mohammed El-Amin",
    telefoon: "070-7654321",
    email: "contact@parnassia.nl",
    adres: "Spuistraat 456, 2511 BK Den Haag",
    notities: "Landelijk werkende GGZ-instelling met expertise in verslavingszorg",
    raamovereenkomst_url: "https://example.com/raamovereenkomst-parnassia.pdf",
    created_at: "2023-02-20",
    updated_at: "2024-01-05",
    aantal_clienten: 67,
    status: "actief",
    specialisme: ["Verslavingszorg", "Jeugd-GGZ", "Crisisopvang"]
  },
  {
    id: "3",
    hoofdaanbieder: "Arkin",
    contactpersoon: "Drs. Linda Bakker",
    telefoon: "020-9876543",
    email: "administratie@arkin.nl",
    adres: "Weteringschans 789, 1017 SG Amsterdam",
    notities: "Vooral sterk in forensische psychiatrie en daklozenzorg",
    raamovereenkomst_url: null,
    created_at: "2023-03-10",
    updated_at: "2023-12-15",
    aantal_clienten: 28,
    status: "in_behandeling",
    specialisme: ["Forensische psychiatrie", "Daklozenzorg", "Assertieve behandeling"]
  },
  {
    id: "4",
    hoofdaanbieder: "Lentis",
    contactpersoon: "Dr. Thomas de Vries",
    telefoon: "050-1239876",
    email: "zorg@lentis.nl",
    adres: "Gedempte Zuiderdiep 45, 9711 HG Groningen",
    notities: "Noordelijke GGZ-instelling met focus op ouderenpsychiatrie",
    raamovereenkomst_url: "https://example.com/raamovereenkomst-lentis.pdf",
    created_at: "2023-04-05",
    updated_at: "2024-01-12",
    aantal_clienten: 53,
    status: "actief",
    specialisme: ["Ouderenpsychiatrie", "Autisme", "Psychose"]
  },
  {
    id: "5",
    hoofdaanbieder: "Dimence Groep",
    contactpersoon: "Anna de Wit",
    telefoon: "038-4567890",
    email: "info@dimence.nl",
    adres: "Voorstraat 12, 8032 AA Zwolle",
    notities: "Regionaal sterk in Overijssel, nieuw contract in onderhandeling",
    raamovereenkomst_url: null,
    created_at: "2023-05-18",
    updated_at: "2023-11-30",
    aantal_clienten: 31,
    status: "in_behandeling",
    specialisme: ["Eetstoornissen", "Bipolaire stoornis", "Angststoornissen"]
  },
  {
    id: "6",
    hoofdaanbieder: "Mondriaan",
    contactpersoon: "Mark Smit",
    telefoon: "043-3216547",
    email: "contact@mondriaan.nl",
    adres: "Bouillonstraat 3, 6211 KH Maastricht",
    notities: "Zuid-Limburgse specialist in transculturele psychiatrie",
    raamovereenkomst_url: "https://example.com/raamovereenkomst-mondriaan.pdf",
    created_at: "2023-06-22",
    updated_at: "2024-01-08",
    aantal_clienten: 45,
    status: "actief",
    specialisme: ["Transculturele psychiatrie", "PTSS", "Complex trauma"]
  },
  {
    id: "7",
    hoofdaanbieder: "De Waag",
    contactpersoon: "Lisa Jansen",
    telefoon: "010-1472583",
    email: "zorg@dewaag.nl",
    adres: "Schiedamsedijk 96, 3011 EN Rotterdam",
    notities: "Forensische zorg met gedwongen opnames, streng beveiligde locaties",
    raamovereenkomst_url: "https://example.com/raamovereenkomst-dewaag.pdf",
    created_at: "2023-07-14",
    updated_at: "2023-12-20",
    aantal_clienten: 19,
    status: "actief",
    specialisme: ["Gedwongen zorg", "Forensische behandeling", "Tbs"]
  },
  {
    id: "8",
    hoofdaanbieder: "Pro Persona",
    contactpersoon: "David Bakker",
    telefoon: "026-3692581",
    email: "info@propersona.nl",
    adres: "Willemsplein 10, 6811 KD Arnhem",
    notities: "Innovatieve behandelmethoden zoals VR-therapie",
    raamovereenkomst_url: null,
    created_at: "2023-08-30",
    updated_at: "2023-11-25",
    aantal_clienten: 62,
    status: "inactief",
    specialisme: ["VR-therapie", "E-health", "Innovatieve behandelingen"]
  }
];

const statusConfig = {
  actief: { 
    label: "Actief", 
    color: "text-green-400",
    bgColor: "bg-green-500/10",
    borderColor: "border-green-500/30"
  },
  in_behandeling: { 
    label: "In Behandeling", 
    color: "text-amber-400",
    bgColor: "bg-amber-500/10",
    borderColor: "border-amber-500/30"
  },
  inactief: { 
    label: "Inactief", 
    color: "text-slate-400",
    bgColor: "bg-slate-500/10",
    borderColor: "border-slate-500/30"
  },
};

export default function HoofdaanbiedersTab() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("alle");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedHoofdaanbieder, setSelectedHoofdaanbieder] = useState<HoofdaanbiederDoc | undefined>();

  const filteredHoofdaanbieders = useMemo(() => {
    return dummyHoofdaanbieders.filter((doc) => {
      const matchesSearch = 
        doc.hoofdaanbieder.toLowerCase().includes(searchQuery.toLowerCase()) ||
        doc.contactpersoon?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        doc.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        doc.adres?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        doc.specialisme?.some(s => s.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesStatus = statusFilter === "alle" || doc.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [searchQuery, statusFilter]);

  const stats = useMemo(() => {
    const totaal = dummyHoofdaanbieders.length;
    const actief = dummyHoofdaanbieders.filter(d => d.status === "actief").length;
    const metContract = dummyHoofdaanbieders.filter(d => d.raamovereenkomst_url !== null).length;
    const totaalClienten = dummyHoofdaanbieders.reduce((sum, d) => sum + d.aantal_clienten, 0);
    
    return {
      totaal,
      actief,
      metContract,
      totaalClienten,
      contractPercentage: totaal > 0 ? Math.round((metContract / totaal) * 100) : 0,
      gemiddeldClienten: totaal > 0 ? Math.round(totaalClienten / totaal) : 0,
    };
  }, []);

  const handleExport = (type: "excel" | "pdf") => {
    const dataToExport = filteredHoofdaanbieders.map((doc) => ({
      "Hoofdaanbieder": doc.hoofdaanbieder,
      "Contactpersoon": doc.contactpersoon || "",
      "Telefoon": doc.telefoon || "",
      "Email": doc.email || "",
      "Adres": doc.adres || "",
      "Status": statusConfig[doc.status].label,
      "Aantal Cliënten": doc.aantal_clienten,
      "Specialisme": doc.specialisme.join(", "),
      "Contract": doc.raamovereenkomst_url ? "Geüpload" : "Niet geüpload",
    }));

    const filename = `hoofdaanbieders-export-${new Date().toISOString().split('T')[0]}`;
    
    alert(`${type === "excel" ? "Excel" : "PDF"} export gestart voor ${dataToExport.length} hoofdaanbieders`);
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
          <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-indigo-200 bg-clip-text text-transparent">
            Hoofdaanbieders Beheer
          </h1>
          <p className="text-slate-400 mt-2">
            Overzicht en beheer van zorgaanbieders en contracten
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
              setSelectedHoofdaanbieder(undefined);
              setDialogOpen(true);
            }}
            className="bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 text-white"
          >
            <Plus className="h-4 w-4 mr-2" />
            Nieuwe Aanbieder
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
                <p className="text-sm text-slate-400">Totaal Aanbieders</p>
                <p className="text-3xl font-bold text-white mt-2">{stats.totaal}</p>
                <p className="text-xs text-slate-500 mt-1">{stats.actief} actief</p>
              </div>
              <div className="p-3 rounded-xl bg-gradient-to-r from-indigo-500/20 to-purple-500/20">
                <Building2 className="h-6 w-6 text-indigo-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400">Met Contract</p>
                <p className="text-3xl font-bold text-white mt-2">{stats.metContract}</p>
                <div className="flex items-center gap-2 mt-1">
                  <div className="h-1.5 flex-1 bg-slate-800 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${stats.contractPercentage}%` }}
                      transition={{ duration: 1, delay: 0.3 }}
                      className="h-full bg-gradient-to-r from-green-500 to-emerald-500"
                    />
                  </div>
                  <span className="text-xs text-green-400">{stats.contractPercentage}%</span>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-gradient-to-r from-green-500/20 to-emerald-500/20">
                <FileText className="h-6 w-6 text-green-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400">Totale Cliënten</p>
                <p className="text-3xl font-bold text-white mt-2">{stats.totaalClienten}</p>
                <p className="text-xs text-slate-500 mt-1">{stats.gemiddeldClienten} gemiddeld</p>
              </div>
              <div className="p-3 rounded-xl bg-gradient-to-r from-blue-500/20 to-cyan-500/20">
                <User className="h-6 w-6 text-blue-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400">Behandelingen</p>
                <p className="text-3xl font-bold text-white mt-2">12</p>
                <p className="text-xs text-slate-500 mt-1">Openstaande contracten</p>
              </div>
              <div className="p-3 rounded-xl bg-gradient-to-r from-amber-500/20 to-orange-500/20">
                <Shield className="h-6 w-6 text-amber-400" />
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
            <CardDescription className="text-slate-400">Overzicht van aanbieder statussen</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4">
              {Object.entries(statusConfig).map(([status, config], index) => {
                const count = dummyHoofdaanbieders.filter(d => d.status === status).length;
                const percentage = stats.totaal > 0 ? Math.round((count / stats.totaal) * 100) : 0;
                
                return (
                  <motion.div
                    key={status}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.2 + index * 0.1 }}
                    className="text-center p-4 rounded-xl bg-slate-800/30 border border-slate-700"
                  >
                    <div className={`p-3 rounded-full ${config.bgColor} w-12 h-12 mx-auto mb-3`}>
                      <Building2 className={`h-6 w-6 ${config.color} mx-auto`} />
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
            <CardTitle className="text-white">Contract Overzicht</CardTitle>
            <CardDescription className="text-slate-400">Contracten per aanbieder</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {dummyHoofdaanbieders.slice(0, 4).map((doc, index) => {
              const heeftContract = doc.raamovereenkomst_url !== null;
              
              return (
                <motion.div
                  key={doc.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 + index * 0.1 }}
                  className="space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className={`p-1.5 rounded-lg ${heeftContract ? 'bg-green-500/10' : 'bg-amber-500/10'}`}>
                        {heeftContract ? (
                          <CheckCircle className="h-4 w-4 text-green-400" />
                        ) : (
                          <FileText className="h-4 w-4 text-amber-400" />
                        )}
                      </div>
                      <span className="text-sm font-medium text-slate-300 truncate">{doc.hoofdaanbieder}</span>
                    </div>
                    <Badge 
                      variant="outline" 
                      className={heeftContract ? 'border-green-500/30 text-green-400' : 'border-amber-500/30 text-amber-400'}
                    >
                      {heeftContract ? 'Actief' : 'In behandeling'}
                    </Badge>
                  </div>
                  <Progress 
                    value={heeftContract ? 100 : 60} 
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
              placeholder="Zoek op naam, contactpersoon, specialisme..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500"
            />
          </div>
          
          <div className="flex gap-3">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="bg-slate-800/50 border-slate-700 text-white w-full md:w-[180px] justify-start">
                  <Filter className="h-4 w-4 mr-2" />
                  {statusFilter === "alle" ? "Alle statussen" : statusConfig[statusFilter as keyof typeof statusConfig].label}
                  <ChevronDown className="h-4 w-4 ml-auto" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="bg-slate-900 border-slate-700">
                <DropdownMenuItem 
                  onClick={() => setStatusFilter("alle")}
                  className="text-white hover:bg-slate-800"
                >
                  Alle statussen
                </DropdownMenuItem>
                {Object.entries(statusConfig).map(([key, config]) => (
                  <DropdownMenuItem 
                    key={key} 
                    onClick={() => setStatusFilter(key)}
                    className="text-white hover:bg-slate-800"
                  >
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${config.bgColor.replace('bg-', 'bg-')}`} />
                      {config.label}
                    </div>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </motion.div>

      {/* Main Table */}
      <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800 overflow-hidden">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-b border-slate-800 hover:bg-transparent">
                <TableHead className="text-slate-300 font-semibold py-4">Hoofdaanbieder</TableHead>
                <TableHead className="text-slate-300 font-semibold py-4">Contactgegevens</TableHead>
                <TableHead className="text-slate-300 font-semibold py-4">Status & Document</TableHead>
                <TableHead className="text-slate-300 font-semibold py-4 text-right">Acties</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <AnimatePresence>
                {filteredHoofdaanbieders.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-12">
                      <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="flex flex-col items-center justify-center space-y-3"
                      >
                        <div className="p-3 bg-slate-800/50 rounded-full">
                          <Building2 className="w-8 h-8 text-slate-600" />
                        </div>
                        <div className="space-y-1">
                          <p className="font-medium text-white">Geen hoofdaanbieders gevonden</p>
                          <p className="text-sm text-slate-400">Probeer andere zoektermen of filters</p>
                        </div>
                      </motion.div>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredHoofdaanbieders.map((doc, index) => {
                    const statusConf = statusConfig[doc.status];
                    const heeftContract = doc.raamovereenkomst_url !== null;
                    
                    return (
                      <motion.tr
                        key={doc.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="group border-b border-slate-800 hover:bg-slate-800/30 transition-colors"
                      >
                        {/* Hoofdaanbieder Column */}
                        <TableCell className="py-4">
                          <div className="space-y-2">
                            <div className="flex items-center gap-3">
                              <div className="p-2 rounded-lg bg-slate-800/50">
                                <Building2 className="h-4 w-4 text-indigo-400" />
                              </div>
                              <div className="space-y-1">
                                <p className="font-semibold text-white group-hover:text-indigo-300 transition-colors">
                                  {doc.hoofdaanbieder}
                                </p>
                                {doc.contactpersoon && (
                                  <div className="flex items-center gap-1 text-sm text-slate-400">
                                    <User className="w-3 h-3" />
                                    <span>{doc.contactpersoon}</span>
                                  </div>
                                )}
                              </div>
                            </div>
                            
                            {/* Specialisme badges */}
                            <div className="flex flex-wrap gap-1">
                              {doc.specialisme.slice(0, 2).map((spec, idx) => (
                                <Badge 
                                  key={idx}
                                  variant="outline" 
                                  className="text-xs border-slate-700 text-slate-400 px-2 py-0.5"
                                >
                                  {spec}
                                </Badge>
                              ))}
                              {doc.specialisme.length > 2 && (
                                <Badge 
                                  variant="outline" 
                                  className="text-xs border-slate-700 text-slate-400 px-2 py-0.5"
                                >
                                  +{doc.specialisme.length - 2} meer
                                </Badge>
                              )}
                            </div>
                          </div>
                        </TableCell>

                        {/* Contactgegevens Column */}
                        <TableCell className="py-4">
                          <div className="space-y-2">
                            {doc.telefoon && (
                              <div className="flex items-center gap-2">
                                <div className="p-1.5 rounded-lg bg-blue-500/10">
                                  <Phone className="h-3.5 w-3.5 text-blue-400" />
                                </div>
                                <span className="text-sm font-medium text-white">{doc.telefoon}</span>
                              </div>
                            )}
                            {doc.email && (
                              <div className="flex items-center gap-2">
                                <div className="p-1.5 rounded-lg bg-green-500/10">
                                  <Mail className="h-3.5 w-3.5 text-green-400" />
                                </div>
                                <span className="text-sm font-medium text-white truncate">{doc.email}</span>
                              </div>
                            )}
                            {doc.adres && (
                              <div className="flex items-center gap-2">
                                <div className="p-1.5 rounded-lg bg-orange-500/10">
                                  <MapPin className="h-3.5 w-3.5 text-orange-400" />
                                </div>
                                <span className="text-sm font-medium text-white line-clamp-1">{doc.adres}</span>
                              </div>
                            )}
                          </div>
                        </TableCell>

                        {/* Status & Document Column */}
                        <TableCell className="py-4">
                          <div className="space-y-2">
                            <Badge 
                              variant="outline" 
                              className={`${statusConf.borderColor} ${statusConf.color} gap-1.5 px-3 py-1`}
                            >
                              <div className={`w-1.5 h-1.5 rounded-full ${statusConf.bgColor.replace('bg-', 'bg-')}`} />
                              {statusConf.label}
                            </Badge>
                            
                            <div className="flex items-center gap-2">
                              {heeftContract ? (
                                <Badge variant="outline" className="bg-green-500/10 text-green-400 border-green-500/30 gap-1.5">
                                  <CheckCircle className="h-3.5 w-3.5" />
                                  Contract actief
                                </Badge>
                              ) : (
                                <Badge variant="outline" className="bg-amber-500/10 text-amber-400 border-amber-500/30 gap-1.5">
                                  <FileText className="h-3.5 w-3.5" />
                                  Contract in behandeling
                                </Badge>
                              )}
                            </div>
                            
                            <div className="text-xs text-slate-400">
                              {doc.aantal_clienten} cliënten • Laatst bijgewerkt: {new Date(doc.updated_at).toLocaleDateString('nl-NL')}
                            </div>
                          </div>
                        </TableCell>

                        {/* Actions Column */}
                        <TableCell className="py-4 text-right">
                          <div className="flex justify-end gap-2">
                            {heeftContract && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => alert(`Download contract voor ${doc.hoofdaanbieder}`)}
                                className="bg-slate-800/50 text-blue-400 border-blue-500/30 hover:bg-blue-500/10 hover:text-blue-300"
                              >
                                <Download className="h-3.5 w-3.5 mr-1" />
                                Contract
                              </Button>
                            )}
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setSelectedHoofdaanbieder(doc);
                                setDialogOpen(true);
                              }}
                              className="bg-slate-800/50 text-slate-300 border-slate-700 hover:bg-slate-700 hover:text-white"
                            >
                              <Pencil className="h-3.5 w-3.5 mr-1" />
                              Bewerken
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => alert(`Details voor ${doc.hoofdaanbieder}`)}
                              className="bg-slate-800/50 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/10 hover:text-emerald-300"
                            >
                              <Eye className="h-3.5 w-3.5 mr-1" />
                              Details
                            </Button>
                          </div>
                        </TableCell>
                      </motion.tr>
                    );
                  })
                )}
              </AnimatePresence>
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Summary Footer */}
      {filteredHoofdaanbieders.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center justify-between pt-4 border-t border-slate-800 gap-4"
        >
          <div className="text-sm text-slate-400">
            Toon {filteredHoofdaanbieders.length} van {dummyHoofdaanbieders.length} aanbieders
          </div>
          <div className="flex items-center gap-4">
            <div className="text-sm text-slate-400">
              {stats.metContract} actieve contracten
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
        className="bg-gradient-to-r from-indigo-500/10 to-purple-500/10 border border-indigo-500/20 rounded-xl p-4"
      >
        <div className="flex items-start gap-3">
          <Sparkles className="h-5 w-5 text-indigo-400 flex-shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-medium text-white">Contractbeheer Best Practices</p>
            <ul className="text-sm text-slate-400 space-y-1">
              <li>• Upload altijd de meest recente raamovereenkomst in PDF formaat</li>
              <li>• Zorg dat contactgegevens actueel zijn bij wisseling van contactpersoon</li>
              <li>• Plan jaarlijkse contractevaluatie gesprekken in de agenda</li>
              <li>• Bewaar zowel digitale als fysieke kopieën voor maximale zekerheid</li>
            </ul>
          </div>
        </div>
      </motion.div>

      <HoofdaanbiederDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        hoofdaanbieder={selectedHoofdaanbieder}
      />
    </div>
  );
}