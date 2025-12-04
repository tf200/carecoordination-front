"use client";

import { useMemo, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Plus, 
  Search, 
  Download, 
  FileText, 
  CheckCircle, 
  XCircle, 
  Clock, 
  FileSpreadsheet, 
  Edit, 
  Eye, 
  AlertCircle, 
  Calendar,
  Filter,
  ChevronDown,
  User,
  Building,
  Phone,
  Mail,
  Shield,
  Zap,
  TrendingUp,
  Users,
  FileCheck,
  BarChart3,
  MoreVertical,
  BookOpen,
  Briefcase,
  Home,
  Heart,
  GraduationCap,
  Workflow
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
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import MainLayout from "@/components/layout/main-layout";
import {AanmeldingDialog} from "./_components/aanmelding-dialog";
// Types
interface Registration {
  id: string;
  client_first_name: string;
  client_last_name: string;
  client_email: string;
  client_phone_number: string;
  application_date: string;
  form_status: "pending" | "approved" | "rejected";
  referrer_organization: string;
  referrer_first_name: string;
  referrer_last_name: string;
  referrer_phone_number: string;
  referrer_email: string;
  risk_count: number;
  document_referral: boolean;
  document_id_copy: boolean;
  document_psychiatric_report: boolean;
  document_diagnosis: boolean;
  document_education_report: boolean;
  document_safety_plan: boolean;
  document_action_plan: boolean;
}

type StatusFilter = "alle" | "pending" | "approved" | "rejected";

// Status Configuration
const statusConfig = {
  pending: { 
    label: "In behandeling", 
    variant: "secondary" as const, 
    icon: Clock, 
    color: "text-amber-500",
    bgColor: "bg-amber-500/10",
    borderColor: "border-amber-500/30",
    gradient: "from-amber-500/20 to-yellow-500/20"
  },
  approved: { 
    label: "Goedgekeurd", 
    variant: "default" as const, 
    icon: CheckCircle, 
    color: "text-green-500",
    bgColor: "bg-green-500/10",
    borderColor: "border-green-500/30",
    gradient: "from-green-500/20 to-emerald-500/20"
  },
  rejected: { 
    label: "Afgewezen", 
    variant: "destructive" as const, 
    icon: XCircle, 
    color: "text-red-500",
    bgColor: "bg-red-500/10",
    borderColor: "border-red-500/30",
    gradient: "from-red-500/20 to-pink-500/20"
  },
};

// Document Fields
const documentFields = [
  { key: "document_referral", label: "Verwijsbrief", icon: FileText },
  { key: "document_id_copy", label: "ID Kopie", icon: User },
  { key: "document_psychiatric_report", label: "Psychiatrisch verslag", icon: Shield },
  { key: "document_diagnosis", label: "Diagnose", icon: FileCheck },
  { key: "document_education_report", label: "Onderwijsrapport", icon: GraduationCap },
  { key: "document_safety_plan", label: "Veiligheidsplan", icon: Shield },
  { key: "document_action_plan", label: "Actieplan", icon: Workflow },
] as const;

// Care Type Configuration
const careTypes = [
  { label: "Ambulante begeleiding", icon: Heart, color: "text-pink-500" },
  { label: "Begeleid wonen", icon: Home, color: "text-blue-500" },
  { label: "Beschermd wonen", icon: Shield, color: "text-purple-500" },
  { label: "Kamertrainingscentrum", icon: BookOpen, color: "text-emerald-500" },
];

// Generate Dummy Data
const generateDummyData = (): Registration[] => {
  const firstNames = ["Emma", "Liam", "Olivia", "Noah", "Ava", "Lucas", "Isabella", "Mason", "Sophia", "Logan"];
  const lastNames = ["de Vries", "Jansen", "van den Berg", "Bakker", "Visser", "Smit", "Meijer", "de Boer", "Mulder", "de Groot"];
  const organizations = ["GGZ Centraal", "Jeugdzorg Nederland", "UMC Utrecht", "Erasmus MC", "AMC Amsterdam", "Mentaal Beter", "Parnassia Groep", "Lentis", "Dimence", "Arkin"];
  
  const statuses: ("pending" | "approved" | "rejected")[] = ["pending", "approved", "rejected"];
  
  return Array.from({ length: 25 }, (_, i) => {
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    const hasReferral = Math.random() > 0.3;
    const riskCount = Math.floor(Math.random() * 5);
    
    return {
      id: `REG-${String(i + 1).padStart(3, '0')}`,
      client_first_name: firstNames[Math.floor(Math.random() * firstNames.length)],
      client_last_name: lastNames[Math.floor(Math.random() * lastNames.length)],
      client_email: `client${i + 1}@example.com`,
      client_phone_number: `06-${Math.floor(10000000 + Math.random() * 90000000)}`,
      application_date: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
      form_status: status,
      referrer_organization: hasReferral ? organizations[Math.floor(Math.random() * organizations.length)] : "",
      referrer_first_name: hasReferral ? "Dr." : "",
      referrer_last_name: hasReferral ? lastNames[Math.floor(Math.random() * lastNames.length)] : "",
      referrer_phone_number: hasReferral ? `020-${Math.floor(1000000 + Math.random() * 9000000)}` : "",
      referrer_email: hasReferral ? `referrer${i + 1}@ggz.nl` : "",
      risk_count: riskCount,
      document_referral: Math.random() > 0.3,
      document_id_copy: Math.random() > 0.4,
      document_psychiatric_report: Math.random() > 0.5,
      document_diagnosis: Math.random() > 0.6,
      document_education_report: Math.random() > 0.7,
      document_safety_plan: Math.random() > 0.8,
      document_action_plan: Math.random() > 0.9,
    };
  });
};

// Helper Functions
const getDocuments = (registration: Registration) => {
  return documentFields
    .filter(({ key }) => registration[key as keyof Registration])
    .map(({ label, icon }) => ({ label, icon }));
};

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat("nl-NL", {
    day: "numeric",
    month: "long",
    year: "numeric"
  }).format(date);
};

const getInitials = (firstName: string, lastName: string) => {
  return `${firstName?.[0] || ''}${lastName?.[0] || ''}`.toUpperCase();
};

// Export functions (mock)
const exportToExcel = (data: any[], filename: string) => {
  console.log("Exporting to Excel:", data.length, "items");
  alert(`Excel export gestart: ${filename}.xlsx`);
};

const exportToPDF = (data: any[], filename: string, title: string) => {
  console.log("Exporting to PDF:", data.length, "items");
  alert(`PDF export gestart: ${filename}.pdf`);
};

export default function AanmeldingenPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("alle");
  const [activeTab, setActiveTab] = useState("alle");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedAanmelding, setSelectedAanmelding] = useState<Registration | undefined>();
  const [dummyData] = useState<Registration[]>(generateDummyData());

  // Filter data
  const filteredAanmeldingen = useMemo(() => {
    return dummyData.filter((registration) => {
      const naam = `${registration.client_first_name} ${registration.client_last_name}`.toLowerCase();
      const search = searchQuery.toLowerCase();
      const matchesSearch =
        naam.includes(search) ||
        registration.referrer_organization?.toLowerCase().includes(search) ||
        registration.referrer_email?.toLowerCase().includes(search) ||
        registration.client_email?.toLowerCase().includes(search);

      const matchesStatus =
        statusFilter === "alle" ||
        registration.form_status === statusFilter;

      const matchesTab =
        activeTab === "alle" ||
        registration.form_status === activeTab;

      return matchesSearch && matchesStatus && matchesTab;
    });
  }, [dummyData, searchQuery, statusFilter, activeTab]);

  // Calculate stats
  const stats = useMemo(() => {
    return Object.keys(statusConfig).reduce((acc, key) => {
      const statusKey = key as keyof typeof statusConfig;
      acc[statusKey] = dummyData.filter(item => item.form_status === statusKey).length;
      return acc;
    }, {} as Record<keyof typeof statusConfig, number>);
  }, [dummyData]);

  const totalAanmeldingen = dummyData.length;
  const completionRate = totalAanmeldingen > 0 
    ? Math.round((stats.approved / totalAanmeldingen) * 100)
    : 0;

  // Calculate document completion
  const documentStats = useMemo(() => {
    const totalDocs = dummyData.length * documentFields.length;
    const completedDocs = dummyData.reduce((total, registration) => {
      return total + documentFields.filter(({ key }) => registration[key as keyof Registration]).length;
    }, 0);
    
    return {
      total: totalDocs,
      completed: completedDocs,
      percentage: totalDocs > 0 ? Math.round((completedDocs / totalDocs) * 100) : 0
    };
  }, [dummyData]);

  const handleAdd = () => {
    setSelectedAanmelding(undefined);
    setDialogOpen(true);
  };

  const handleEdit = (aanmelding: Registration) => {
    setSelectedAanmelding(aanmelding);
    setDialogOpen(true);
  };

  const handleExport = (type: "excel" | "pdf") => {
    const dataToExport = filteredAanmeldingen.map((aanmelding) => {
      const documenten = getDocuments(aanmelding);
      const config = statusConfig[aanmelding.form_status];
      return {
        "Cliënt": `${aanmelding.client_first_name} ${aanmelding.client_last_name}`,
        "Aanvraagdatum": formatDate(aanmelding.application_date),
        "Status": config?.label ?? aanmelding.form_status,
        "Verwijzer": aanmelding.referrer_organization || `${aanmelding.referrer_first_name} ${aanmelding.referrer_last_name}`,
        "Telefoon verwijzer": aanmelding.referrer_phone_number || "-",
        "Documenten": documenten.map(d => d.label).join(", ") || "Geen",
        "Aantal Documenten": documenten.length,
        "Risicofactoren": aanmelding.risk_count,
      };
    });

    const filename = `aanmeldingen-export-${new Date().toISOString().split('T')[0]}`;

    if (type === "excel") {
      exportToExcel(dataToExport, filename);
    } else {
      exportToPDF(dataToExport, filename, "Aanmeldingen Rapport");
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
              Aanmeldingen Beheer
            </h1>
            <p className="text-slate-400 mt-2">
              Beheer alle clientaanmeldingen op één centrale plek
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              className="border-slate-700 text-slate-300 hover:text-white"
              onClick={() => handleExport("excel")}
            >
              <Download className="h-4 w-4 mr-2" />
              Exporteren
            </Button>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button
                onClick={handleAdd}
                className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
              >
                <Plus className="h-4 w-4 mr-2" />
                Nieuwe Aanmelding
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
                  <p className="text-sm text-slate-400">Totaal Aanmeldingen</p>
                  <p className="text-3xl font-bold text-white mt-2">{totalAanmeldingen}</p>
                  <p className="text-xs text-slate-500 mt-1">Dit jaar</p>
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
                  <p className="text-sm text-slate-400">Goedgekeurd</p>
                  <p className="text-3xl font-bold text-white mt-2">{stats.approved}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="h-1.5 flex-1 bg-slate-800 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${completionRate}%` }}
                        transition={{ duration: 1, delay: 0.3 }}
                        className="h-full bg-gradient-to-r from-green-500 to-emerald-500"
                      />
                    </div>
                    <span className="text-xs text-green-400">{completionRate}%</span>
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
                  <p className="text-sm text-slate-400">Documenten</p>
                  <p className="text-3xl font-bold text-white mt-2">{documentStats.completed}/{documentStats.total}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="h-1.5 flex-1 bg-slate-800 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${documentStats.percentage}%` }}
                        transition={{ duration: 1, delay: 0.4 }}
                        className="h-full bg-gradient-to-r from-blue-500 to-cyan-500"
                      />
                    </div>
                    <span className="text-xs text-blue-400">{documentStats.percentage}%</span>
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-gradient-to-r from-blue-500/20 to-cyan-500/20">
                  <FileCheck className="h-6 w-6 text-blue-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-400">In Behandeling</p>
                  <p className="text-3xl font-bold text-white mt-2">{stats.pending}</p>
                  <p className="text-xs text-slate-500 mt-1">Wachten op actie</p>
                </div>
                <div className="p-3 rounded-xl bg-gradient-to-r from-amber-500/20 to-yellow-500/20">
                  <Clock className="h-6 w-6 text-amber-400" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Care Types */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
        >
          <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800">
            <CardHeader>
              <CardTitle className="text-white">Zorgvormen Overzicht</CardTitle>
              <CardDescription className="text-slate-400">
                Verdeling van aangevraagde zorgvormen
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {careTypes.map((careType, index) => {
                  const count = Math.floor(Math.random() * 15) + 5;
                  const percentage = Math.round((count / totalAanmeldingen) * 100);
                  const Icon = careType.icon;
                  
                  return (
                    <motion.div
                      key={careType.label}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.2 + index * 0.1 }}
                      whileHover={{ y: -5 }}
                      className="text-center p-4 rounded-xl bg-slate-800/30 border border-slate-700 hover:border-purple-500/30 transition-all"
                    >
                      <div className={`p-3 rounded-full bg-gradient-to-r ${careType.color.replace('text-', 'from-')}/20 to-slate-800/20 w-12 h-12 mx-auto mb-3`}>
                        <Icon className={`h-6 w-6 ${careType.color} mx-auto`} />
                      </div>
                      <h4 className="font-semibold text-white mb-1">{careType.label}</h4>
                      <p className="text-2xl font-bold text-white mb-2">{count}</p>
                      <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${percentage}%` }}
                          transition={{ duration: 1, delay: 0.5 + index * 0.1 }}
                          className={`h-full bg-gradient-to-r ${careType.color.replace('text-', '')} ${careType.color.replace('text-', 'to-')}/70`}
                        />
                      </div>
                      <p className="text-xs text-slate-400 mt-1">{percentage}% van alle aanvragen</p>
                    </motion.div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Filters and Controls */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex flex-col lg:flex-row gap-4"
        >
          {/* Search and Filters */}
          <div className="flex-1 flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
              <Input
                placeholder="Zoek op cliëntnaam, verwijzer of organisatie..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500"
              />
            </div>
            
            <div className="flex gap-3">
              <Select value={statusFilter} onValueChange={(value:string) => setStatusFilter(value as StatusFilter)}>
                <SelectTrigger className="w-full md:w-[180px] bg-slate-800/50 border-slate-700 text-white">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Status filter" />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-slate-700">
                  <SelectItem value="alle" className="text-white hover:bg-slate-800">
                    Alle statussen
                  </SelectItem>
                  <SelectItem value="pending" className="text-white hover:bg-slate-800">
                    In behandeling
                  </SelectItem>
                  <SelectItem value="approved" className="text-white hover:bg-slate-800">
                    Goedgekeurd
                  </SelectItem>
                  <SelectItem value="rejected" className="text-white hover:bg-slate-800">
                    Afgewezen
                  </SelectItem>
                </SelectContent>
              </Select>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="border-slate-700 text-slate-300 hover:text-white">
                    <MoreVertical className="h-4 w-4 mr-2" />
                    Meer filters
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56 bg-slate-900 border-slate-700">
                  <DropdownMenuLabel className="text-white">Geavanceerde filters</DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-slate-700" />
                  <DropdownMenuItem className="text-slate-300 hover:text-white hover:bg-slate-800">
                    Met risicofactoren
                  </DropdownMenuItem>
                  <DropdownMenuItem className="text-slate-300 hover:text-white hover:bg-slate-800">
                    Volledige documentatie
                  </DropdownMenuItem>
                  <DropdownMenuItem className="text-slate-300 hover:text-white hover:bg-slate-800">
                    Recente aanvragen
                  </DropdownMenuItem>
                  <DropdownMenuItem className="text-slate-300 hover:text-white hover:bg-slate-800">
                    Verwijzer specifiek
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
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
                Alle ({totalAanmeldingen})
              </TabsTrigger>
              <TabsTrigger 
                value="pending" 
                className="data-[state=active]:bg-amber-500/10 data-[state=active]:text-amber-400"
              >
                In behandeling ({stats.pending})
              </TabsTrigger>
              <TabsTrigger 
                value="approved" 
                className="data-[state=active]:bg-green-500/10 data-[state=active]:text-green-400"
              >
                Goedgekeurd ({stats.approved})
              </TabsTrigger>
              <TabsTrigger 
                value="rejected" 
                className="data-[state=active]:bg-red-500/10 data-[state=active]:text-red-400"
              >
                Afgewezen ({stats.rejected})
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </motion.div>

        {/* Aanmeldingen Grid */}
        <AnimatePresence>
          <div className="grid grid-cols-1 gap-4">
            {filteredAanmeldingen.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-20"
              >
                <div className="mx-auto w-24 h-24 bg-slate-800/50 rounded-full flex items-center justify-center mb-4">
                  <FileText className="h-12 w-12 text-slate-600" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">Geen aanmeldingen gevonden</h3>
                <p className="text-slate-400 mb-6">Probeer andere zoektermen of filters</p>
                <Button onClick={handleAdd} className="bg-gradient-to-r from-purple-600 to-pink-600">
                  <Plus className="h-4 w-4 mr-2" />
                  Nieuwe aanmelding toevoegen
                </Button>
              </motion.div>
            ) : (
              filteredAanmeldingen.map((aanmelding, index) => {
                const config = statusConfig[aanmelding.form_status];
                const Icon = config.icon;
                const documenten = getDocuments(aanmelding);
                const initials = getInitials(aanmelding.client_first_name, aanmelding.client_last_name);
                const avatarColors = [
                  "from-purple-600 to-pink-600",
                  "from-blue-600 to-cyan-600",
                  "from-emerald-600 to-green-600",
                  "from-amber-600 to-orange-600",
                  "from-rose-600 to-pink-600"
                ];
                const randomColor = avatarColors[Math.floor(Math.random() * avatarColors.length)];
                
                return (
                  <motion.div
                    key={aanmelding.id}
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
                          <div className={`w-1.5 ${config.bgColor}`} />
                          
                          {/* Main Content */}
                          <div className="flex-1 p-6">
                            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                              {/* Client Info */}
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
                                        <div className="flex items-center gap-3">
                                          <h3 className="text-xl font-semibold text-white group-hover:text-purple-300 transition-colors">
                                            {aanmelding.client_first_name} {aanmelding.client_last_name}
                                          </h3>
                                          <Badge 
                                            variant="outline" 
                                            className={`border ${config.borderColor} ${config.color} gap-1.5 px-3 py-1`}
                                          >
                                            <Icon className="h-3.5 w-3.5" />
                                            {config.label}
                                          </Badge>
                                        </div>
                                        <p className="text-sm text-slate-400 flex items-center gap-2 mt-1">
                                          <Calendar className="h-3.5 w-3.5" />
                                          Aangemeld op {formatDate(aanmelding.application_date)}
                                        </p>
                                        <p className="text-sm text-slate-400 flex items-center gap-2 mt-1">
                                          ID: {aanmelding.id}
                                        </p>
                                      </div>
                                    </div>

                                    {/* Contact & Referrer Info */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-3">
                                      <div className="space-y-1">
                                        <p className="text-sm font-medium text-slate-400 flex items-center gap-2">
                                          <Mail className="h-3.5 w-3.5" />
                                          Email cliënt
                                        </p>
                                        <p className="font-semibold text-white truncate">
                                          {aanmelding.client_email}
                                        </p>
                                      </div>
                                      <div className="space-y-1">
                                        <p className="text-sm font-medium text-slate-400 flex items-center gap-2">
                                          <Phone className="h-3.5 w-3.5" />
                                          Telefoon
                                        </p>
                                        <p className="font-semibold text-white">
                                          {aanmelding.client_phone_number}
                                        </p>
                                      </div>
                                      <div className="space-y-1">
                                        <p className="text-sm font-medium text-slate-400 flex items-center gap-2">
                                          <Building className="h-3.5 w-3.5" />
                                          Verwijzer
                                        </p>
                                        <p className="font-semibold text-white truncate">
                                          {aanmelding.referrer_organization || "Directe aanmelding"}
                                        </p>
                                      </div>
                                      <div className="space-y-1">
                                        <p className="text-sm font-medium text-slate-400 flex items-center gap-2">
                                          <AlertCircle className="h-3.5 w-3.5" />
                                          Risico's
                                        </p>
                                        <div className="flex items-center gap-2">
                                          <Badge 
                                            variant="outline" 
                                            className={`${aanmelding.risk_count > 0 ? 'border-amber-500/30 text-amber-400' : 'border-green-500/30 text-green-400'}`}
                                          >
                                            {aanmelding.risk_count} risico's
                                          </Badge>
                                        </div>
                                      </div>
                                    </div>

                                    {/* Documents */}
                                    <div className="space-y-2 pt-4 border-t border-slate-800">
                                      <p className="text-sm font-medium text-slate-400 flex items-center gap-2">
                                        <FileCheck className="h-3.5 w-3.5" />
                                        Documenten ({documenten.length}/{documentFields.length})
                                      </p>
                                      <div className="flex flex-wrap gap-2">
                                        {documenten.length > 0 ? (
                                          documenten.map((doc) => {
                                            const DocIcon = doc.icon;
                                            return (
                                              <Badge
                                                key={doc.label}
                                                variant="secondary"
                                                className="text-xs px-2.5 py-1 bg-blue-500/10 text-blue-400 border-blue-500/20 gap-1.5"
                                              >
                                                <DocIcon className="h-3 w-3" />
                                                {doc.label}
                                              </Badge>
                                            );
                                          })
                                        ) : (
                                          <span className="text-sm text-slate-500">Geen documenten toegevoegd</span>
                                        )}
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
                                  Bekijken
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleEdit(aanmelding)}
                                  className="flex-1 lg:flex-none bg-slate-800/50 text-slate-300 border-slate-700 hover:bg-slate-700 hover:text-white"
                                >
                                  <Edit className="h-3.5 w-3.5 mr-2" />
                                  Bewerken
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="flex-1 lg:flex-none bg-slate-800/50 text-purple-400 border-purple-500/30 hover:bg-purple-500/10 hover:text-purple-300"
                                >
                                  <Briefcase className="h-3.5 w-3.5 mr-2" />
                                  Dossier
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
        {filteredAanmeldingen.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="flex items-center justify-between pt-4 border-t border-slate-800"
          >
            <div className="text-sm text-slate-400">
              Toon {filteredAanmeldingen.length} van {totalAanmeldingen} aanmeldingen
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                className="border-slate-700 text-slate-300 hover:text-white"
                onClick={() => handleExport("pdf")}
              >
                <FileText className="h-3.5 w-3.5 mr-2" />
                Rapport genereren
              </Button>
            </div>
          </motion.div>
        )}
      </div>

      {/* Dialog Component */}
      <AanmeldingDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        aanmelding={selectedAanmelding}
      />
      </>
  );
}