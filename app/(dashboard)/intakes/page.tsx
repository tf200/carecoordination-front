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

import { Intake, IntakeStatus } from "./types";

// Configuration objects
const statusConfig: Record<IntakeStatus, { label: string; variant: "default" | "secondary" | "destructive" | "outline"; icon: any; color: string; bgColor: string; borderColor: string }> = {
  pending: {
    label: "In Afwachting",
    variant: "secondary",
    icon: Clock,
    color: "text-amber-400",
    bgColor: "bg-amber-500/10",
    borderColor: "border-amber-500/30"
  },
  completed: {
    label: "Afgerond",
    variant: "default",
    icon: CheckCircle,
    color: "text-green-400",
    bgColor: "bg-green-500/10",
    borderColor: "border-green-500/30"
  },
};

// Generate dummy data
const generateDummyData = (): Intake[] => {
  const firstNames = ["Emma", "Liam", "Olivia", "Noah", "Ava", "Lucas", "Isabella", "Mason", "Sophia", "Logan"];
  const lastNames = ["de Vries", "Jansen", "van den Berg", "Bakker", "Visser", "Smit", "Meijer", "de Boer", "Mulder", "de Groot"];
  const coordinators = ["Dr. Sarah van der Berg", "Dr. Mohammed El-Amin", "Drs. Linda Bakker", "Dr. Thomas de Vries"];
  const locations = ["De Haven, Rotterdam", "Zonnewende, Amsterdam", "Begeleid Wonen Noord, Utrecht", "Zelfstandig Plus, Den Haag"];
  const statuses: IntakeStatus[] = ["pending", "completed"];

  return Array.from({ length: 30 }, (_, i) => {
    const intakeDate = new Date(Date.now() + Math.random() * 30 * 24 * 60 * 60 * 1000);
    const updatedAt = new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000);

    const coordinatorName = coordinators[Math.floor(Math.random() * coordinators.length)];
    const [coordFirst, ...coordLastParts] = coordinatorName.split(" ");
    const coordLast = coordLastParts.join(" ");

    return {
      id: `INT-${String(i + 1).padStart(3, '0')}`,
      registrationFormId: `REG-${String(i + 1).padStart(3, '0')}`,
      intakeDate: intakeDate.toISOString(),
      intakeTime: `${Math.floor(8 + Math.random() * 9)}:${['00', '15', '30', '45'][Math.floor(Math.random() * 4)]}`,
      locationId: `LOC-${Math.floor(Math.random() * 10)}`,
      coordinatorId: `COORD-${Math.floor(Math.random() * 5)}`,
      mainProvider: "ZorgInstelling BV",
      updatedAt: updatedAt.toISOString(),
      clientFirstName: firstNames[Math.floor(Math.random() * firstNames.length)],
      clientLastName: lastNames[Math.floor(Math.random() * lastNames.length)],
      clientBSN: `${Math.floor(100000000 + Math.random() * 900000000)}`,
      organizationName: "Verwijzende Instantie X",
      locationName: locations[Math.floor(Math.random() * locations.length)],
      coordinatorFirstName: coordFirst,
      coordinatorLastName: coordLast,
      status: statuses[Math.floor(Math.random() * statuses.length)],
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



export default function IntakesPage() {
  const [intakes, setIntakes] = useState<Intake[]>(generateDummyData());
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("alle");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedIntake, setSelectedIntake] = useState<Intake | undefined>();
  const [activeTab, setActiveTab] = useState("alle");

  // Filter intakes
  // Filter intakes
  const filteredIntakes = useMemo(() => {
    return intakes.filter((intake) => {
      const fullName = `${intake.clientFirstName} ${intake.clientLastName}`;
      const matchesSearch =
        fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (intake.locationName || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
        (intake.coordinatorFirstName || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
        (intake.coordinatorLastName || "").toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus = statusFilter === "alle" || intake.status === statusFilter;
      const matchesTab = activeTab === "alle" || intake.status === activeTab;

      return matchesSearch && matchesStatus && matchesTab;
    });
  }, [intakes, searchQuery, statusFilter, activeTab]);

  // Calculate statistics
  const stats = useMemo(() => {
    const totalIntakes = intakes.length;
    const pending = intakes.filter(i => i.status === "pending").length;
    const completed = intakes.filter(i => i.status === "completed").length;

    // Calculate conversion rate (completed / total)
    const conversionRate = totalIntakes > 0
      ? Math.round((completed / totalIntakes) * 100)
      : 0;

    return {
      total: totalIntakes,
      pending,
      completed,
      conversionRate,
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
      "Client Naam": `${intake.clientFirstName} ${intake.clientLastName}`,
      "Intake Datum": formatDate(intake.intakeDate),
      "Intake Tijd": intake.intakeTime,
      "Status": statusConfig[intake.status].label,
      "Coördinator": `${intake.coordinatorFirstName} ${intake.coordinatorLastName}`,
      "Locatie": intake.locationName,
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
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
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
                  <p className="text-sm text-slate-400">In Afwachting</p>
                  <p className="text-3xl font-bold text-white mt-2">{stats.pending}</p>
                  <p className="text-xs text-slate-500 mt-1">Vereist actie</p>
                </div>
                <div className="p-3 rounded-xl bg-gradient-to-r from-amber-500/20 to-orange-500/20">
                  <Clock className="h-6 w-6 text-amber-400" />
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
          <Card className="lg:col-span-3 bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800">
            <CardHeader>
              <CardTitle className="text-white">Status Verdeling</CardTitle>
              <CardDescription className="text-slate-400">Overzicht van intake statussen</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                {Object.entries({
                  pending: stats.pending,
                  completed: stats.completed,
                }).map(([status, count], index) => {
                  const config = statusConfig[status as IntakeStatus];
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
                  <SelectItem value="pending" className="text-white hover:bg-slate-800">
                    In Afwachting
                  </SelectItem>
                  <SelectItem value="completed" className="text-white hover:bg-slate-800">
                    Afgerond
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
                value="pending"
                className="data-[state=active]:bg-amber-500/10 data-[state=active]:text-amber-400"
              >
                In Afwachting ({stats.pending})
              </TabsTrigger>
              <TabsTrigger
                value="completed"
                className="data-[state=active]:bg-green-500/10 data-[state=active]:text-green-400"
              >
                Afgerond ({stats.completed})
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
                const StatusIcon = statusConf.icon;
                const initials = getInitials(`${intake.clientFirstName} ${intake.clientLastName}`);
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
                                            {intake.clientFirstName} {intake.clientLastName}
                                          </h3>
                                          <Badge
                                            variant="outline"
                                            className={`border ${statusConf.borderColor} ${statusConf.color} gap-1.5 px-3 py-1`}
                                          >
                                            <StatusIcon className="h-3.5 w-3.5" />
                                            {statusConf.label}
                                          </Badge>
                                        </div>
                                        <div className="flex items-center gap-4 mt-2 text-sm text-slate-400">
                                          <div className="flex items-center gap-1">
                                            <Calendar className="h-3.5 w-3.5" />
                                            {formatDate(intake.intakeDate)} om {intake.intakeTime}
                                          </div>
                                        </div>
                                        <div className="flex items-center gap-2 mt-1">
                                          <Badge variant="outline" className="border-slate-700 text-slate-400 gap-1.5">
                                            <MapPin className="h-3.5 w-3.5" />
                                            {intake.locationName}
                                          </Badge>
                                        </div>
                                      </div>
                                    </div>

                                    {/* Contact & Location Info */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-3">
                                      <div className="space-y-1">
                                        <p className="text-sm font-medium text-slate-400 flex items-center gap-2">
                                          <User className="h-3.5 w-3.5" />
                                          Coördinator
                                        </p>
                                        <p className="font-semibold text-white">
                                          {intake.coordinatorFirstName} {intake.coordinatorLastName}
                                        </p>
                                      </div>
                                      <div className="space-y-1">
                                        <p className="text-sm font-medium text-slate-400 flex items-center gap-2">
                                          <Building className="h-3.5 w-3.5" />
                                          Organisatie
                                        </p>
                                        <p className="font-semibold text-white">
                                          {intake.organizationName || "-"}
                                        </p>
                                      </div>
                                      <div className="space-y-1">
                                        <p className="text-sm font-medium text-slate-400 flex items-center gap-2">
                                          <MapPin className="h-3.5 w-3.5" />
                                          Locatie
                                        </p>
                                        <p className="font-semibold text-white">
                                          {intake.locationName}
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