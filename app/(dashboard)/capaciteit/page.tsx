"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Bed, 
  Plus, 
  Minus, 
  AlertTriangle, 
  ExternalLink, 
  XCircle, 
  CheckCircle, 
  Pencil,
  Home,
  MapPin,
  Users,
  TrendingUp,
  BarChart3,
  Shield,
  Clock,
  Building,
  ChevronRight,
  Search,
  Filter,
  Download,
  Eye,
  Edit,
  Trash2,
  MoreVertical
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

// Types
interface Location {
  id: string;
  name: string;
  address: string;
  capacity: number;
  occupied: number;
  available: number;
  type: "beschermd_wonen" | "zelfstandig_wonen" | "ambulant";
  status: "actief" | "onderhoud" | "gesloten";
  organization: string;
  contact_person: string;
  contact_phone: string;
  created_at: string;
}

// Generate dummy data
const generateDummyData = (): Location[] => {
  const locations = [
    { name: "De Haven", type: "beschermd_wonen" as const, organization: "GGZ Centraal" },
    { name: "Zonnewende", type: "beschermd_wonen" as const, organization: "Parnassia Groep" },
    { name: "Begeleid Wonen Noord", type: "zelfstandig_wonen" as const, organization: "Jeugdzorg Nederland" },
    { name: "Zelfstandig Plus", type: "zelfstandig_wonen" as const, organization: "Arkin" },
    { name: "Ambulant Team Oost", type: "ambulant" as const, organization: "Lentis" },
    { name: "Beschermd Wonen Zuid", type: "beschermd_wonen" as const, organization: "Dimence" },
    { name: "Zelfstandig Wonen Centrum", type: "zelfstandig_wonen" as const, organization: "UMC Utrecht" },
    { name: "Ambulante Dienst", type: "ambulant" as const, organization: "Erasmus MC" },
  ];

  const addresses = [
    "Kruisstraat 45, Rotterdam",
    "Hoofdweg 123, Amsterdam",
    "Parklaan 78, Utrecht",
    "Stationsweg 12, Den Haag",
    "Waterweg 34, Rotterdam",
    "Gracht 56, Amsterdam",
    "Marktplein 9, Utrecht",
    "Havenkade 67, Den Haag"
  ];

  const contactPersons = ["Jan de Vries", "Sarah Bakker", "Mohammed Ali", "Lisa van Dijk", "Peter Jansen", "Emma Mulder", "Thomas de Boer", "Anna Visser"];

  return locations.map((loc, index) => {
    const capacity = Math.floor(Math.random() * 30) + 10;
    const occupied = Math.floor(Math.random() * capacity);
    const available = capacity - occupied;
    const statuses: ("actief" | "onderhoud" | "gesloten")[] = ["actief", "actief", "actief", "onderhoud"];
    const status = statuses[Math.floor(Math.random() * statuses.length)];

    return {
      id: `LOC-${String(index + 1).padStart(3, '0')}`,
      name: loc.name,
      address: addresses[index],
      capacity,
      occupied,
      available,
      type: loc.type,
      status,
      organization: loc.organization,
      contact_person: contactPersons[index],
      contact_phone: `06-${Math.floor(10000000 + Math.random() * 90000000)}`,
      created_at: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString(),
    };
  });
};

// Helper functions
const getTypeConfig = (type: Location["type"]) => {
  switch (type) {
    case "beschermd_wonen":
      return { label: "Beschermd Wonen", icon: Shield, color: "text-purple-400", bgColor: "bg-purple-500/10" };
    case "zelfstandig_wonen":
      return { label: "Zelfstandig Wonen", icon: Home, color: "text-blue-400", bgColor: "bg-blue-500/10" };
    case "ambulant":
      return { label: "Ambulant", icon: Users, color: "text-emerald-400", bgColor: "bg-emerald-500/10" };
  }
};

const getStatusConfig = (status: Location["status"]) => {
  switch (status) {
    case "actief":
      return { label: "Actief", color: "text-green-400", bgColor: "bg-green-500/10", borderColor: "border-green-500/30" };
    case "onderhoud":
      return { label: "Onderhoud", color: "text-amber-400", bgColor: "bg-amber-500/10", borderColor: "border-amber-500/30" };
    case "gesloten":
      return { label: "Gesloten", color: "text-red-400", bgColor: "bg-red-500/10", borderColor: "border-red-500/30" };
  }
};

export default function CapaciteitPage() {
  const [locations, setLocations] = useState<Location[]>(generateDummyData());
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
  const [newLocation, setNewLocation] = useState({
    name: "",
    address: "",
    capacity: "",
    type: "beschermd_wonen",
    organization: "",
    contact_person: "",
    contact_phone: "",
  });

  // Filter locations
  const filteredLocations = useMemo(() => {
    return locations.filter((loc) => {
      const matchesSearch =
        loc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        loc.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
        loc.organization.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesType = typeFilter === "all" || loc.type === typeFilter;
      const matchesStatus = statusFilter === "all" || loc.status === statusFilter;

      return matchesSearch && matchesType && matchesStatus;
    });
  }, [locations, searchQuery, typeFilter, statusFilter]);

  // Calculate statistics
  const stats = useMemo(() => {
    const totalCapacity = locations.reduce((sum, loc) => sum + loc.capacity, 0);
    const totalOccupied = locations.reduce((sum, loc) => sum + loc.occupied, 0);
    const totalAvailable = locations.reduce((sum, loc) => sum + loc.available, 0);
    const occupancyRate = totalCapacity > 0 ? (totalOccupied / totalCapacity) * 100 : 0;

    const typeStats = {
      beschermd_wonen: locations.filter(loc => loc.type === "beschermd_wonen").length,
      zelfstandig_wonen: locations.filter(loc => loc.type === "zelfstandig_wonen").length,
      ambulant: locations.filter(loc => loc.type === "ambulant").length,
    };

    const statusStats = {
      actief: locations.filter(loc => loc.status === "actief").length,
      onderhoud: locations.filter(loc => loc.status === "onderhoud").length,
      gesloten: locations.filter(loc => loc.status === "gesloten").length,
    };

    return {
      totalCapacity,
      totalOccupied,
      totalAvailable,
      occupancyRate: Math.round(occupancyRate),
      typeStats,
      statusStats,
      allFull: totalAvailable === 0,
      limitedCapacity: totalAvailable <= 10,
    };
  }, [locations]);

  const handleEdit = (location: Location) => {
    setSelectedLocation(location);
    setEditDialogOpen(true);
  };

  const handleSaveEdit = () => {
    if (!selectedLocation) return;

    setLocations(prev => prev.map(loc => 
      loc.id === selectedLocation.id ? selectedLocation : loc
    ));
    
    setEditDialogOpen(false);
    setSelectedLocation(null);
    alert("Wijzigingen opgeslagen!");
  };

  const handleAddLocation = () => {
    if (!newLocation.name || !newLocation.address || !newLocation.capacity) {
      alert("Vul alle verplichte velden in");
      return;
    }

    const newLoc: Location = {
      id: `LOC-${String(locations.length + 1).padStart(3, '0')}`,
      name: newLocation.name,
      address: newLocation.address,
      capacity: parseInt(newLocation.capacity),
      occupied: 0,
      available: parseInt(newLocation.capacity),
      type: newLocation.type as "beschermd_wonen" | "zelfstandig_wonen" | "ambulant",
      status: "actief",
      organization: newLocation.organization || "Eigen Organisatie",
      contact_person: newLocation.contact_person || "Niet gespecificeerd",
      contact_phone: newLocation.contact_phone || "Niet gespecificeerd",
      created_at: new Date().toISOString(),
    };

    setLocations(prev => [...prev, newLoc]);
    setDialogOpen(false);
    setNewLocation({
      name: "",
      address: "",
      capacity: "",
      type: "beschermd_wonen",
      organization: "",
      contact_person: "",
      contact_phone: "",
    });
    alert("Nieuwe locatie toegevoegd!");
  };

  const handleDeleteLocation = (id: string) => {
    if (confirm("Weet u zeker dat u deze locatie wilt verwijderen?")) {
      setLocations(prev => prev.filter(loc => loc.id !== id));
      alert("Locatie verwijderd!");
    }
  };

  const handleNavigateToWaitlist = () => {
    alert("Navigeren naar wachtlijst...");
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
              Capaciteit Beheer
            </h1>
            <p className="text-slate-400 mt-2">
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
            <Alert className="bg-gradient-to-r from-red-900/20 to-pink-900/20 border-red-500/30">
              <AlertTriangle className="h-4 w-4 text-red-400" />
              <AlertTitle className="text-white">Alle plaatsen bezet</AlertTitle>
              <AlertDescription className="text-slate-300">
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
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-400">Totaal Capaciteit</p>
                  <p className="text-3xl font-bold text-white mt-2">{stats.totalCapacity}</p>
                  <p className="text-xs text-slate-500 mt-1">Plaatsen totaal</p>
                </div>
                <div className="p-3 rounded-xl bg-gradient-to-r from-blue-500/20 to-cyan-500/20">
                  <Bed className="h-6 w-6 text-blue-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-400">Bezettingsgraad</p>
                  <p className="text-3xl font-bold text-white mt-2">{stats.occupancyRate}%</p>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="h-1.5 flex-1 bg-slate-800 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${stats.occupancyRate}%` }}
                        transition={{ duration: 1, delay: 0.3 }}
                        className="h-full bg-gradient-to-r from-purple-500 to-pink-500"
                      />
                    </div>
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-gradient-to-r from-purple-500/20 to-pink-500/20">
                  <TrendingUp className="h-6 w-6 text-purple-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-400">Beschikbare Plaatsen</p>
                  <p className={`text-3xl font-bold mt-2 ${stats.allFull ? 'text-red-400' : 'text-green-400'}`}>
                    {stats.totalAvailable}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">Direct beschikbaar</p>
                </div>
                <div className={`p-3 rounded-xl ${stats.allFull ? 'bg-gradient-to-r from-red-500/20 to-pink-500/20' : 'bg-gradient-to-r from-green-500/20 to-emerald-500/20'}`}>
                  <CheckCircle className={`h-6 w-6 ${stats.allFull ? 'text-red-400' : 'text-green-400'}`} />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-400">Actieve Locaties</p>
                  <p className="text-3xl font-bold text-white mt-2">{stats.statusStats.actief}</p>
                  <p className="text-xs text-slate-500 mt-1">Van de {locations.length} totaal</p>
                </div>
                <div className="p-3 rounded-xl bg-gradient-to-r from-emerald-500/20 to-green-500/20">
                  <Building className="h-6 w-6 text-emerald-400" />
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
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800">
            <CardHeader>
              <CardTitle className="text-white text-lg">Zorgvorm Verdeling</CardTitle>
              <CardDescription className="text-slate-400">Aantal locaties per type</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {Object.entries(stats.typeStats).map(([type, count], index) => {
                const config = getTypeConfig(type as Location["type"]);
                const Icon = config.icon;
                const percentage = Math.round((count / locations.length) * 100);
                
                return (
                  <div key={type} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Icon className={`h-4 w-4 ${config.color}`} />
                        <span className="text-sm text-slate-300">{config.label}</span>
                      </div>
                      <span className="text-sm font-semibold text-white">{count}</span>
                    </div>
                    <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${percentage}%` }}
                        transition={{ duration: 1, delay: 0.5 + index * 0.1 }}
                        className={`h-full bg-gradient-to-r ${config.color.replace('text-', 'from-')} ${config.color.replace('text-', 'to-')}/70`}
                      />
                    </div>
                    <div className="text-xs text-slate-500 text-right">{percentage}%</div>
                  </div>
                );
              })}
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800">
            <CardHeader>
              <CardTitle className="text-white text-lg">Status Overzicht</CardTitle>
              <CardDescription className="text-slate-400">Huidige status van locaties</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {Object.entries(stats.statusStats).map(([status, count]) => {
                const config = getStatusConfig(status as Location["status"]);
                const percentage = Math.round((count / locations.length) * 100);
                
                return (
                  <div key={status} className="flex items-center justify-between p-3 rounded-lg bg-slate-800/30">
                    <Badge className={`${config.bgColor} ${config.color} border ${config.borderColor}`}>
                      {config.label}
                    </Badge>
                    <div className="text-right">
                      <div className="text-lg font-bold text-white">{count}</div>
                      <div className="text-xs text-slate-500">{percentage}%</div>
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800">
            <CardHeader>
              <CardTitle className="text-white text-lg">Bezetting Trend</CardTitle>
              <CardDescription className="text-slate-400">Overzicht bezetting vs capaciteit</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="text-center py-8 border-2 border-dashed border-slate-800 rounded-lg">
                  <BarChart3 className="h-12 w-12 text-slate-600 mx-auto mb-4" />
                  <p className="text-slate-500">Bezettingsgrafiek</p>
                  <p className="text-sm text-slate-600">Interactieve grafiek zou hier komen</p>
                </div>
                <div className="text-sm text-slate-400 text-center">
                  Laatst bijgewerkt: vandaag om 14:30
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
                placeholder="Zoek op locatienaam, adres of organisatie..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500"
              />
            </div>
            
            <div className="flex gap-3">
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-full md:w-[180px] bg-slate-800/50 border-slate-700 text-white">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Zorgvorm" />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-slate-700">
                  <SelectItem value="all" className="text-white hover:bg-slate-800">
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
                </SelectContent>
              </Select>

              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full md:w-[180px] bg-slate-800/50 border-slate-700 text-white">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-slate-700">
                  <SelectItem value="all" className="text-white hover:bg-slate-800">
                    Alle statussen
                  </SelectItem>
                  <SelectItem value="actief" className="text-white hover:bg-slate-800">
                    Actief
                  </SelectItem>
                  <SelectItem value="onderhoud" className="text-white hover:bg-slate-800">
                    Onderhoud
                  </SelectItem>
                  <SelectItem value="gesloten" className="text-white hover:bg-slate-800">
                    Gesloten
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </motion.div>

        {/* Locations Grid */}
        <AnimatePresence>
          <div className="grid grid-cols-1 gap-4">
            {filteredLocations.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-20"
              >
                <div className="mx-auto w-24 h-24 bg-slate-800/50 rounded-full flex items-center justify-center mb-4">
                  <Building className="h-12 w-12 text-slate-600" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">Geen locaties gevonden</h3>
                <p className="text-slate-400 mb-6">Probeer andere zoektermen of filters</p>
                <Button 
                  onClick={() => setDialogOpen(true)}
                  className="bg-gradient-to-r from-purple-600 to-pink-600"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Nieuwe locatie toevoegen
                </Button>
              </motion.div>
            ) : (
              filteredLocations.map((location, index) => {
                const typeConfig = getTypeConfig(location.type);
                const statusConfig = getStatusConfig(location.status);
                const Icon = typeConfig.icon;
                const percentage = Math.round((location.occupied / location.capacity) * 100);
                const isCritical = location.available <= 2;
                const isFull = location.available === 0;
                
                return (
                  <motion.div
                    key={location.id}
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
                          <div className={`w-1.5 ${statusConfig.bgColor}`} />
                          
                          {/* Main Content */}
                          <div className="flex-1 p-6">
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
                                        <div className="flex items-center gap-3 flex-wrap">
                                          <h3 className="text-xl font-semibold text-white group-hover:text-purple-300 transition-colors">
                                            {location.name}
                                          </h3>
                                          <Badge className={`${typeConfig.bgColor} ${typeConfig.color} gap-1.5`}>
                                            <Icon className="h-3.5 w-3.5" />
                                            {typeConfig.label}
                                          </Badge>
                                          <Badge 
                                            variant="outline" 
                                            className={`border ${statusConfig.borderColor} ${statusConfig.color}`}
                                          >
                                            {statusConfig.label}
                                          </Badge>
                                        </div>
                                        <p className="text-sm text-slate-400 flex items-center gap-2 mt-1">
                                          <MapPin className="h-3.5 w-3.5" />
                                          {location.address}
                                        </p>
                                        <p className="text-sm text-slate-400 flex items-center gap-2 mt-1">
                                          <Users className="h-3.5 w-3.5" />
                                          {location.organization}
                                        </p>
                                      </div>
                                    </div>

                                    {/* Capacity Info */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-3">
                                      <div className="space-y-1">
                                        <p className="text-sm font-medium text-slate-400">Capaciteit</p>
                                        <p className="text-2xl font-bold text-white">{location.capacity}</p>
                                        <p className="text-xs text-slate-500">Totaal plaatsen</p>
                                      </div>
                                      <div className="space-y-1">
                                        <p className="text-sm font-medium text-slate-400">Bezet</p>
                                        <p className="text-2xl font-bold text-amber-400">{location.occupied}</p>
                                        <div className="flex items-center gap-2">
                                          <div className="h-1.5 flex-1 bg-slate-800 rounded-full overflow-hidden">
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
                                        <p className="text-sm font-medium text-slate-400">Beschikbaar</p>
                                        <p className={`text-2xl font-bold ${isFull ? 'text-red-400' : isCritical ? 'text-orange-400' : 'text-green-400'}`}>
                                          {location.available}
                                        </p>
                                        <p className="text-xs text-slate-500">
                                          {isFull ? 'Geen plaatsen' : isCritical ? 'Zeer beperkt' : 'Voldoende plaatsen'}
                                        </p>
                                      </div>
                                      <div className="space-y-1">
                                        <p className="text-sm font-medium text-slate-400">Contact</p>
                                        <p className="font-semibold text-white truncate">{location.contact_person}</p>
                                        <p className="text-sm text-slate-400">{location.contact_phone}</p>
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
                                  className="flex-1 lg:flex-none bg-slate-800/50 text-blue-400 border-blue-500/30 hover:bg-blue-500/10 hover:text-blue-300"
                                  onClick={() => handleEdit(location)}
                                >
                                  <Edit className="h-3.5 w-3.5 mr-2" />
                                  Bewerken
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="flex-1 lg:flex-none bg-slate-800/50 text-slate-300 border-slate-700 hover:bg-slate-700 hover:text-white"
                                >
                                  <Eye className="h-3.5 w-3.5 mr-2" />
                                  Details
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleDeleteLocation(location.id)}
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
        {filteredLocations.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="flex items-center justify-between pt-4 border-t border-slate-800"
          >
            <div className="text-sm text-slate-400">
              Toon {filteredLocations.length} van {locations.length} locaties
            </div>
            <div className="text-sm text-slate-400">
              Laatst bijgewerkt: {new Date().toLocaleDateString('nl-NL')}
            </div>
          </motion.div>
        )}
      </div>

      {/* Add Location Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-[600px] bg-gradient-to-br from-slate-900 to-slate-950 border-slate-800">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-white to-purple-200 bg-clip-text text-transparent">
              Nieuwe Locatie Toevoegen
            </DialogTitle>
            <DialogDescription className="text-slate-400">
              Voeg een nieuwe locatie toe aan het systeem
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-6 mt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-slate-300">Locatienaam *</Label>
                <Input
                  placeholder="Bijv. De Haven"
                  value={newLocation.name}
                  onChange={(e) => setNewLocation(prev => ({ ...prev, name: e.target.value }))}
                  className="bg-slate-800/50 border-slate-700 text-white"
                />
              </div>
              
              <div className="space-y-2">
                <Label className="text-slate-300">Zorgvorm *</Label>
                <Select 
                  value={newLocation.type} 
                  onValueChange={(value: Location["type"]) => 
                    setNewLocation((prev) => ({ ...prev, type: value }))
                  }
                >
                  <SelectTrigger className="bg-slate-800/50 border-slate-700 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-900 border-slate-700">
                    <SelectItem value="beschermd_wonen" className="text-white hover:bg-slate-800">
                      Beschermd Wonen
                    </SelectItem>
                    <SelectItem value="zelfstandig_wonen" className="text-white hover:bg-slate-800">
                      Zelfstandig Wonen
                    </SelectItem>
                    <SelectItem value="ambulant" className="text-white hover:bg-slate-800">
                      Ambulant
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-slate-300">Adres *</Label>
              <Input
                placeholder="Straatnaam 123, Plaats"
                value={newLocation.address}
                onChange={(e) => setNewLocation(prev => ({ ...prev, address: e.target.value }))}
                className="bg-slate-800/50 border-slate-700 text-white"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-slate-300">Organisatie</Label>
                <Input
                  placeholder="Organisatienaam"
                  value={newLocation.organization}
                  onChange={(e) => setNewLocation(prev => ({ ...prev, organization: e.target.value }))}
                  className="bg-slate-800/50 border-slate-700 text-white"
                />
              </div>
              
              <div className="space-y-2">
                <Label className="text-slate-300">Capaciteit *</Label>
                <Input
                  type="number"
                  placeholder="Aantal plaatsen"
                  value={newLocation.capacity}
                  onChange={(e) => setNewLocation(prev => ({ ...prev, capacity: e.target.value }))}
                  className="bg-slate-800/50 border-slate-700 text-white"
                  min="1"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-slate-300">Contactpersoon</Label>
                <Input
                  placeholder="Naam contactpersoon"
                  value={newLocation.contact_person}
                  onChange={(e) => setNewLocation(prev => ({ ...prev, contact_person: e.target.value }))}
                  className="bg-slate-800/50 border-slate-700 text-white"
                />
              </div>
              
              <div className="space-y-2">
                <Label className="text-slate-300">Telefoonnummer</Label>
                <Input
                  placeholder="06-12345678"
                  value={newLocation.contact_phone}
                  onChange={(e) => setNewLocation(prev => ({ ...prev, contact_phone: e.target.value }))}
                  className="bg-slate-800/50 border-slate-700 text-white"
                />
              </div>
            </div>

            <Separator className="bg-slate-800" />

            <div className="flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
                className="border-slate-700 text-slate-300 hover:text-white"
              >
                <XCircle className="h-4 w-4 mr-2" />
                Annuleren
              </Button>
              <Button
                type="button"
                onClick={handleAddLocation}
                className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
              >
                <Plus className="h-4 w-4 mr-2" />
                Locatie Toevoegen
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Location Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="sm:max-w-[600px] bg-gradient-to-br from-slate-900 to-slate-950 border-slate-800">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-white to-purple-200 bg-clip-text text-transparent">
              Locatie Bewerken
            </DialogTitle>
            <DialogDescription className="text-slate-400">
              Wijzig de gegevens van {selectedLocation?.name}
            </DialogDescription>
          </DialogHeader>
          
          {selectedLocation && (
            <div className="space-y-6 mt-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-slate-300">Locatienaam</Label>
                  <Input
                    value={selectedLocation.name}
                    onChange={(e) => setSelectedLocation(prev => prev ? { ...prev, name: e.target.value } : null)}
                    className="bg-slate-800/50 border-slate-700 text-white"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label className="text-slate-300">Status</Label>
                  <Select 
                    value={selectedLocation.status} 
                    onValueChange={(value: Location["status"]) => 
                      setSelectedLocation(prev => prev ? { ...prev, status: value } : null)
                    }
                  >
                    <SelectTrigger className="bg-slate-800/50 border-slate-700 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-900 border-slate-700">
                      <SelectItem value="actief" className="text-white hover:bg-slate-800">
                        Actief
                      </SelectItem>
                      <SelectItem value="onderhoud" className="text-white hover:bg-slate-800">
                        Onderhoud
                      </SelectItem>
                      <SelectItem value="gesloten" className="text-white hover:bg-slate-800">
                        Gesloten
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-slate-300">Capaciteit</Label>
                  <Input
                    type="number"
                    value={selectedLocation.capacity}
                    onChange={(e) => {
                      const newCapacity = parseInt(e.target.value) || 0;
                      const available = newCapacity - selectedLocation.occupied;
                      setSelectedLocation(prev => prev ? { 
                        ...prev, 
                        capacity: newCapacity,
                        available: available < 0 ? 0 : available
                      } : null);
                    }}
                    className="bg-slate-800/50 border-slate-700 text-white"
                    min="0"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label className="text-slate-300">Bezet</Label>
                  <Input
                    type="number"
                    value={selectedLocation.occupied}
                    onChange={(e) => {
                      const newOccupied = parseInt(e.target.value) || 0;
                      const available = selectedLocation.capacity - newOccupied;
                      setSelectedLocation(prev => prev ? { 
                        ...prev, 
                        occupied: newOccupied,
                        available: available < 0 ? 0 : available
                      } : null);
                    }}
                    className="bg-slate-800/50 border-slate-700 text-white"
                    min="0"
                    max={selectedLocation.capacity}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-slate-300">Adres</Label>
                <Input
                  value={selectedLocation.address}
                  onChange={(e) => setSelectedLocation(prev => prev ? { ...prev, address: e.target.value } : null)}
                  className="bg-slate-800/50 border-slate-700 text-white"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-slate-300">Contactpersoon</Label>
                  <Input
                    value={selectedLocation.contact_person}
                    onChange={(e) => setSelectedLocation(prev => prev ? { ...prev, contact_person: e.target.value } : null)}
                    className="bg-slate-800/50 border-slate-700 text-white"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label className="text-slate-300">Telefoonnummer</Label>
                  <Input
                    value={selectedLocation.contact_phone}
                    onChange={(e) => setSelectedLocation(prev => prev ? { ...prev, contact_phone: e.target.value } : null)}
                    className="bg-slate-800/50 border-slate-700 text-white"
                  />
                </div>
              </div>

              <div className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-white">{selectedLocation.capacity}</div>
                    <div className="text-sm text-slate-400">Capaciteit</div>
                  </div>
                  <div className="text-center">
                    <div className={`text-2xl font-bold ${selectedLocation.available === 0 ? 'text-red-400' : 'text-green-400'}`}>
                      {selectedLocation.available}
                    </div>
                    <div className="text-sm text-slate-400">Beschikbaar</div>
                  </div>
                </div>
              </div>

              <Separator className="bg-slate-800" />

              <div className="flex justify-end gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditDialogOpen(false)}
                  className="border-slate-700 text-slate-300 hover:text-white"
                >
                  <XCircle className="h-4 w-4 mr-2" />
                  Annuleren
                </Button>
                <Button
                  type="button"
                  onClick={handleSaveEdit}
                  className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                >
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Wijzigingen Opslaan
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}