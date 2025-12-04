'use client';

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Download, 
  FileText, 
  Users, 
  TrendingUp, 
  Activity, 
  Plus, 
  Calendar,
  Clock,
  AlertTriangle,
  CheckCircle,
  BarChart3,
  PieChart,
  ChevronDown,
  ExternalLink,
  Sparkles,
  Zap,
  FileSpreadsheet,
  Filter,
  Search,
  Eye,
  Edit,
  MoreVertical,
  History,
  Bell,
  User,
  Mail,
  Phone,
  Home,
  Heart,
  Shield,
  MapPin,
  XCircle,
  Loader2
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";

// Types
interface RapportageType {
  id: string;
  titel: string;
  beschrijving: string;
  icon: typeof FileText;
  categorie: string;
  kleur: string;
  bgKleur: string;
  aantal: number;
}

interface RapportItem {
  id: string;
  titel: string;
  client_naam: string;
  template_naam: string;
  status: "concept" | "definitief" | "in_behandeling";
  created_at: string;
  employee_naam: string;
  type: string;
  client_id: string;
  prioriteit: "hoog" | "medium" | "laag";
  template_type: string;
  downloadCount: number;
  rating: number;
}

interface Template {
  id: string;
  naam: string;
  beschrijving: string;
  template_type: string;
  categorie: string;
  icon: typeof FileText;
  kleur: string;
  gebruikers: number;
}

// Dummy data generation
const generateDummyReports = (): RapportItem[] => {
  const reportTitles = [
    "Jaarverantwoording Zorgcoördinatie",
    "Kwaliteitsrapportage 2024",
    "Incidenten Analyse Q1",
    "Cliënttevredenheidsonderzoek",
    "Wachtlijst Management Rapport",
    "Zorgplan Evaluatie",
    "Medicatie Beheersing",
    "Beddencapaciteit Overzicht",
    "Financieel Jaarverslag",
    "Personeelsplanning Analyse"
  ];

  const clientNames = [
    "Emma de Vries", "Liam Jansen", "Olivia van den Berg", "Noah Bakker", 
    "Ava Visser", "Lucas Smit", "Isabella Meijer", "Mason de Boer"
  ];

  const employees = [
    "Dr. Sarah van der Berg", "Dr. Mohammed El-Amin", "Drs. Linda Bakker", 
    "Dr. Thomas de Vries", "Mevr. Lisa de Groot"
  ];

  const templateTypes = [
    "morning_report", "evening_report", "night_report", "shift_report", 
    "one_to_one_report", "process_report", "contact_journal", "jaarrapport"
  ];

  return Array.from({ length: 24 }, (_, i) => {
    const type = templateTypes[Math.floor(Math.random() * templateTypes.length)];
    const title = reportTitles[Math.floor(Math.random() * reportTitles.length)];
    const client = clientNames[Math.floor(Math.random() * clientNames.length)];
    
    const createdDate = new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000);
    const statusTypes: Array<"concept" | "definitief" | "in_behandeling"> = ["concept", "definitief", "in_behandeling"];
    const status = statusTypes[Math.floor(Math.random() * statusTypes.length)];
    const priorityTypes: Array<"hoog" | "medium" | "laag"> = ["hoog", "medium", "laag"];
    const priority = priorityTypes[Math.floor(Math.random() * priorityTypes.length)];

    return {
      id: `RPT-${String(i + 1).padStart(3, '0')}`,
      titel: `${title} ${i + 1}`,
      client_naam: client,
      template_naam: getReportTypeLabel(type),
      status,
      created_at: createdDate.toISOString(),
      employee_naam: employees[Math.floor(Math.random() * employees.length)],
      type,
      client_id: `CLI-${String(Math.floor(Math.random() * 100)).padStart(3, '0')}`,
      prioriteit: priority,
      template_type: type,
      downloadCount: Math.floor(Math.random() * 100),
      rating: Math.floor(Math.random() * 5) + 1
    };
  });
};

const generateTemplates = (): Template[] => {
  return [
    {
      id: "temp-001",
      naam: "Ochtendrapport",
      beschrijving: "Dagelijkse update van ochtendzorg en activiteiten",
      template_type: "morning_report",
      categorie: "Dagrapportages",
      icon: FileText,
      kleur: "text-blue-400",
      gebruikers: 45
    },
    {
      id: "temp-002",
      naam: "Avondrapport",
      beschrijving: "Evaluatie van dagelijkse zorg en incidenten",
      template_type: "evening_report",
      categorie: "Dagrapportages",
      icon: FileText,
      kleur: "text-purple-400",
      gebruikers: 38
    },
    {
      id: "temp-003",
      naam: "1 op 1 Rapportage",
      beschrijving: "Individuele gesprekken en begeleiding",
      template_type: "one_to_one_report",
      categorie: "Individueel",
      icon: Users,
      kleur: "text-emerald-400",
      gebruikers: 32
    },
    {
      id: "temp-004",
      naam: "Procesrapportage",
      beschrijving: "Kwaliteitsmetingen en procesverbeteringen",
      template_type: "process_report",
      categorie: "Kwaliteit",
      icon: TrendingUp,
      kleur: "text-amber-400",
      gebruikers: 28
    },
    {
      id: "temp-005",
      naam: "Incidenten Rapport",
      beschrijving: "Registratie en analyse van incidenten",
      template_type: "incident_report",
      categorie: "Kwaliteit",
      icon: AlertTriangle,
      kleur: "text-red-400",
      gebruikers: 22
    },
    {
      id: "temp-006",
      naam: "Jaarverantwoording",
      beschrijving: "Jaarlijkse verantwoording aan financiers",
      template_type: "year_report",
      categorie: "Financieel",
      icon: BarChart3,
      kleur: "text-indigo-400",
      gebruikers: 15
    },
    {
      id: "temp-007",
      naam: "Zorgplan Update",
      beschrijving: "Periodieke evaluatie zorgplannen",
      template_type: "care_plan",
      categorie: "Individueel",
      icon: Heart,
      kleur: "text-pink-400",
      gebruikers: 42
    },
    {
      id: "temp-008",
      naam: "Medicatie Overzicht",
      beschrijving: "Medicatiebeheer en bijwerkingen",
      template_type: "medication_report",
      categorie: "Medisch",
      icon: Activity,
      kleur: "text-cyan-400",
      gebruikers: 36
    }
  ];
};

const generateRapportageTypes = (): RapportageType[] => {
  const templates = generateTemplates();
  const reports = generateDummyReports();
  
  return templates.map(template => {
    const count = reports.filter(r => r.template_type === template.template_type).length;
    
    return {
      id: template.template_type,
      titel: template.naam,
      beschrijving: template.beschrijving,
      icon: template.icon,
      categorie: template.categorie,
      kleur: template.kleur,
      bgKleur: template.kleur.replace('text-', 'bg-').replace('-400', '-500/10'),
      aantal: count
    };
  });
};

// Helper functions
const getReportTypeLabel = (type: string): string => {
  const typeMap: Record<string, string> = {
    "morning_report": "Ochtendrapport",
    "evening_report": "Avondrapport",
    "night_report": "Nachtrapport",
    "shift_report": "Tussenrapport",
    "one_to_one_report": "1 op 1 Rapportage",
    "process_report": "Procesrapportage",
    "contact_journal": "Contact Journal",
    "jaarrapport": "Jaarrapport",
    "incident_report": "Incidenten Rapport",
    "year_report": "Jaarverantwoording",
    "care_plan": "Zorgplan Update",
    "medication_report": "Medicatie Overzicht"
  };
  return typeMap[type] || "Onbekend rapport";
};

const getInitials = (name: string) => {
  return name.split(' ').map(n => n[0]).join('').toUpperCase();
};

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('nl-NL', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
};

const getStatusConfig = (status: RapportItem["status"]) => {
  switch (status) {
    case "definitief":
      return { label: "Definitief", color: "text-green-400", bgColor: "bg-green-500/10", borderColor: "border-green-500/30" };
    case "in_behandeling":
      return { label: "In Behandeling", color: "text-amber-400", bgColor: "bg-amber-500/10", borderColor: "border-amber-500/30" };
    case "concept":
      return { label: "Concept", color: "text-blue-400", bgColor: "bg-blue-500/10", borderColor: "border-blue-500/30" };
    default:
      return { label: "Onbekend", color: "text-slate-400", bgColor: "bg-slate-500/10", borderColor: "border-slate-500/30" };
  }
};

const getPriorityConfig = (priority: RapportItem["prioriteit"]) => {
  switch (priority) {
    case "hoog":
      return { label: "Hoog", color: "text-red-400", bgColor: "bg-red-500/10" };
    case "medium":
      return { label: "Medium", color: "text-amber-400", bgColor: "bg-amber-500/10" };
    case "laag":
      return { label: "Laag", color: "text-blue-400", bgColor: "bg-blue-500/10" };
    default:
      return { label: "Onbekend", color: "text-slate-400", bgColor: "bg-slate-500/10" };
  }
};

export default function RapportagesTab() {
  const [reports] = useState<RapportItem[]>(generateDummyReports());
  const [rapportageTypes] = useState<RapportageType[]>(generateRapportageTypes());
  const [searchQuery, setSearchQuery] = useState("");
  const [categorieFilter, setCategorieFilter] = useState<string>("alle");
  const [periodeFilter, setPeriodeFilter] = useState<string>("maand");
  const [statusFilter, setStatusFilter] = useState<string>("alle");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState("alle");
  const [createDialogOpen, setCreateDialogOpen] = useState(false);

  // Filter reports
  const filteredReports = useMemo(() => {
    return reports.filter((report) => {
      const matchesSearch =
        report.titel.toLowerCase().includes(searchQuery.toLowerCase()) ||
        report.client_naam.toLowerCase().includes(searchQuery.toLowerCase()) ||
        report.employee_naam.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCategorie = categorieFilter === "alle" || 
        rapportageTypes.find(t => t.id === report.type)?.categorie === categorieFilter;
      
      const matchesStatus = statusFilter === "alle" || report.status === statusFilter;
      
      const matchesTab = activeTab === "alle" || report.status === activeTab;

      return matchesSearch && matchesCategorie && matchesStatus && matchesTab;
    });
  }, [reports, searchQuery, categorieFilter, statusFilter, activeTab, rapportageTypes]);

  // Filter rapportage types
  const filteredRapportages = useMemo(() => {
    return rapportageTypes.filter((rapport) => {
      return categorieFilter === "alle" || rapport.categorie === categorieFilter;
    });
  }, [rapportageTypes, categorieFilter]);

  // Calculate statistics
  const stats = useMemo(() => {
    const totalReports = reports.length;
    const definitief = reports.filter(r => r.status === "definitief").length;
    const concept = reports.filter(r => r.status === "concept").length;
    const inBehandeling = reports.filter(r => r.status === "in_behandeling").length;
    const hoog = reports.filter(r => r.prioriteit === "hoog").length;
    
    const gemiddeldeRating = totalReports > 0
      ? Math.round((reports.reduce((acc, r) => acc + r.rating, 0) / totalReports) * 10) / 10
      : 0;
    
    const totaleDownloads = reports.reduce((acc, r) => acc + r.downloadCount, 0);

    return {
      total: totalReports,
      definitief,
      concept,
      inBehandeling,
      hoog,
      gemiddeldeRating,
      totaleDownloads,
      definitiefPercentage: Math.round((definitief / totalReports) * 100),
      hoogPercentage: Math.round((hoog / totalReports) * 100),
    };
  }, [reports]);

  const categories = Array.from(new Set(rapportageTypes.map(r => r.categorie)));

  const handleSelectAll = () => {
    if (selectedIds.length === filteredReports.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredReports.map((r) => r.id));
    }
  };

  const handleSelectReport = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((rid) => rid !== id) : [...prev, id]
    );
  };

  const handleExport = (type: "excel" | "pdf") => {
    const dataToExport = filteredReports.map((report) => ({
      "Titel": report.titel,
      "Client": report.client_naam,
      "Type": report.template_naam,
      "Status": getStatusConfig(report.status).label,
      "Prioriteit": getPriorityConfig(report.prioriteit).label,
      "Medewerker": report.employee_naam,
      "Aanmaakdatum": formatDate(report.created_at),
      "Downloads": report.downloadCount,
      "Rating": report.rating
    }));
    
    const filename = `rapportages-${new Date().toISOString().split('T')[0]}`;
    
    alert(`${type === "excel" ? "Excel" : "PDF"} export gestart voor ${dataToExport.length} rapporten`);
    console.log("Export data:", dataToExport);
  };

  const handleBulkAction = (action: string) => {
    alert(`${action} uitgevoerd op ${selectedIds.length} geselecteerde rapporten`);
    setSelectedIds([]);
  };

  const handleCreateRapport = () => {
    setCreateDialogOpen(true);
  };

  const handleDownloadReport = (reportId: string) => {
    const report = reports.find(r => r.id === reportId);
    if (report) {
      alert(`Download gestart: ${report.titel}`);
    }
  };

  const handleViewReport = (reportId: string) => {
    const report = reports.find(r => r.id === reportId);
    if (report) {
      alert(`Details bekijken: ${report.titel}`);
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
          <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-blue-200 bg-clip-text text-transparent">
            Rapportages
          </h1>
          <p className="text-slate-400 mt-2">
            Overzicht van alle rapporten en templates
          </p>
        </div>
        <div className="flex items-center gap-3">
          {selectedIds.length > 0 && (
            <>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="border-slate-700 text-slate-300 hover:text-white">
                    <FileText className="h-4 w-4 mr-2" />
                    Bulk Acties ({selectedIds.length})
                    <ChevronDown className="h-4 w-4 ml-2" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="bg-slate-900 border-slate-700">
                  <DropdownMenuItem 
                    onClick={() => handleBulkAction("Download rapporten")}
                    className="text-slate-300 hover:text-white hover:bg-slate-800"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Download geselecteerde rapporten
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={() => handleBulkAction("Status bijwerken")}
                    className="text-slate-300 hover:text-white hover:bg-slate-800"
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Status bijwerken
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={() => handleBulkAction("Verwijder rapporten")}
                    className="text-slate-300 hover:text-white hover:bg-slate-800 text-red-400"
                  >
                    <XCircle className="h-4 w-4 mr-2" />
                    Verwijder geselecteerde rapporten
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
          <Button
            onClick={handleCreateRapport}
            className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700"
          >
            <Plus className="h-4 w-4 mr-2" />
            Nieuw Rapport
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
                <p className="text-sm text-slate-400">Totaal Rapportages</p>
                <p className="text-3xl font-bold text-white mt-2">{stats.total}</p>
                <div className="flex items-center gap-2 mt-1">
                  <div className="h-1.5 flex-1 bg-slate-800 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${stats.definitiefPercentage}%` }}
                      transition={{ duration: 1, delay: 0.3 }}
                      className="h-full bg-gradient-to-r from-green-500 to-emerald-500"
                    />
                  </div>
                  <span className="text-xs text-green-400">{stats.definitief} definitief</span>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-gradient-to-r from-blue-500/20 to-cyan-500/20">
                <FileText className="h-6 w-6 text-blue-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400">Gemiddelde Rating</p>
                <p className="text-3xl font-bold text-white mt-2">{stats.gemiddeldeRating}/5</p>
                <div className="flex items-center gap-1 mt-1">
                  {[...Array(5)].map((_, i) => (
                    <Sparkles 
                      key={i}
                      className={`h-3 w-3 ${i < Math.floor(stats.gemiddeldeRating) ? 'text-yellow-400 fill-yellow-400' : 'text-slate-600'}`}
                    />
                  ))}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-gradient-to-r from-yellow-500/20 to-amber-500/20">
                <Sparkles className="h-6 w-6 text-yellow-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400">Hoog Prioriteit</p>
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
                <AlertTriangle className="h-6 w-6 text-red-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400">Totaal Downloads</p>
                <p className="text-3xl font-bold text-white mt-2">{stats.totaleDownloads}</p>
                <p className="text-xs text-slate-500 mt-1">Totaal gedownload</p>
              </div>
              <div className="p-3 rounded-xl bg-gradient-to-r from-purple-500/20 to-indigo-500/20">
                <Download className="h-6 w-6 text-purple-400" />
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
              placeholder="Zoek op titel, client of medewerker..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500"
            />
          </div>
          
          <div className="flex gap-3">
            <Select value={categorieFilter} onValueChange={setCategorieFilter}>
              <SelectTrigger className="w-full md:w-[180px] bg-slate-800/50 border-slate-700 text-white">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Categorie" />
              </SelectTrigger>
              <SelectContent className="bg-slate-900 border-slate-700">
                <SelectItem value="alle" className="text-white hover:bg-slate-800">
                  Alle categorieën
                </SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat} value={cat} className="text-white hover:bg-slate-800">
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-[180px] bg-slate-800/50 border-slate-700 text-white">
                <CheckCircle className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent className="bg-slate-900 border-slate-700">
                <SelectItem value="alle" className="text-white hover:bg-slate-800">
                  Alle statussen
                </SelectItem>
                <SelectItem value="definitief" className="text-white hover:bg-slate-800">
                  Definitief
                </SelectItem>
                <SelectItem value="in_behandeling" className="text-white hover:bg-slate-800">
                  In Behandeling
                </SelectItem>
                <SelectItem value="concept" className="text-white hover:bg-slate-800">
                  Concept
                </SelectItem>
              </SelectContent>
            </Select>

            <Select value={periodeFilter} onValueChange={setPeriodeFilter}>
              <SelectTrigger className="w-full md:w-[180px] bg-slate-800/50 border-slate-700 text-white">
                <Calendar className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Periode" />
              </SelectTrigger>
              <SelectContent className="bg-slate-900 border-slate-700">
                <SelectItem value="week" className="text-white hover:bg-slate-800">
                  Deze Week
                </SelectItem>
                <SelectItem value="maand" className="text-white hover:bg-slate-800">
                  Deze Maand
                </SelectItem>
                <SelectItem value="kwartaal" className="text-white hover:bg-slate-800">
                  Dit Kwartaal
                </SelectItem>
                <SelectItem value="jaar" className="text-white hover:bg-slate-800">
                  Dit Jaar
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
              value="definitief" 
              className="data-[state=active]:bg-green-500/10 data-[state=active]:text-green-400"
            >
              Definitief ({stats.definitief})
            </TabsTrigger>
            <TabsTrigger 
              value="in_behandeling" 
              className="data-[state=active]:bg-amber-500/10 data-[state=active]:text-amber-400"
            >
              In Behandeling ({stats.inBehandeling})
            </TabsTrigger>
            <TabsTrigger 
              value="concept" 
              className="data-[state=active]:bg-blue-500/10 data-[state=active]:text-blue-400"
            >
              Concept ({stats.concept})
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </motion.div>

      {/* Reports Grid */}
      <AnimatePresence>
        <div className="space-y-4">
          {filteredReports.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-20"
            >
              <div className="mx-auto w-24 h-24 bg-slate-800/50 rounded-full flex items-center justify-center mb-4">
                <FileText className="h-12 w-12 text-slate-600" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Geen rapporten gevonden</h3>
              <p className="text-slate-400 mb-6">Probeer andere zoektermen of filters</p>
            </motion.div>
          ) : (
            filteredReports.map((report, index) => {
              const statusConfig = getStatusConfig(report.status);
              const priorityConfig = getPriorityConfig(report.prioriteit);
              const template = rapportageTypes.find(t => t.id === report.type);
              const initials = getInitials(report.employee_naam);
              const avatarColors = [
                "from-purple-600 to-pink-600",
                "from-blue-600 to-cyan-600",
                "from-emerald-600 to-green-600",
                "from-amber-600 to-orange-600"
              ];
              const randomColor = avatarColors[Math.floor(Math.random() * avatarColors.length)];
              
              return (
                <motion.div
                  key={report.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ y: -5 }}
                  className="group"
                >
                  <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800 overflow-hidden hover:border-blue-500/30 transition-all duration-300">
                    <CardContent className="p-0">
                      <div className="flex">
                        {/* Priority Sidebar */}
                        <div className={`w-1.5 ${priorityConfig.bgColor}`} />
                        
                        {/* Main Content */}
                        <div className="flex-1 p-6">
                          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                            {/* Report Info */}
                            <div className="flex-1 space-y-4">
                              <div className="flex items-start justify-between">
                                <div className="space-y-3">
                                  <div className="flex items-center gap-3">
                                    <Checkbox
                                      checked={selectedIds.includes(report.id)}
                                      onCheckedChange={() => handleSelectReport(report.id)}
                                      className="mt-1"
                                    />
                                    <Avatar className="h-14 w-14 border-2 border-blue-500/30">
                                      <AvatarFallback className={`bg-gradient-to-r ${randomColor} text-white`}>
                                        {initials}
                                      </AvatarFallback>
                                    </Avatar>
                                    <div>
                                      <div className="flex items-center gap-3 flex-wrap">
                                        <h3 className="text-xl font-semibold text-white group-hover:text-blue-300 transition-colors">
                                          {report.titel}
                                        </h3>
                                        <Badge 
                                          variant="outline" 
                                          className={`border ${statusConfig.borderColor} ${statusConfig.color} gap-1.5 px-3 py-1`}
                                        >
                                          {statusConfig.label}
                                        </Badge>
                                        <Badge 
                                          variant="outline" 
                                          className={`${priorityConfig.bgColor} ${priorityConfig.color} gap-1.5`}
                                        >
                                          {priorityConfig.label}
                                        </Badge>
                                      </div>
                                      <div className="flex items-center gap-4 mt-2 text-sm text-slate-400">
                                        <div className="flex items-center gap-1">
                                          <User className="h-3.5 w-3.5" />
                                          Client: {report.client_naam}
                                        </div>
                                        <div className="flex items-center gap-1">
                                          <Calendar className="h-3.5 w-3.5" />
                                          Aangemaakt: {formatDate(report.created_at)}
                                        </div>
                                        <div className="flex items-center gap-1">
                                          <Sparkles className="h-3.5 w-3.5" />
                                          Rating: {report.rating}/5
                                        </div>
                                      </div>
                                      <div className="flex items-center gap-2 mt-2">
                                        {template && (
                                          <Badge className={`${template.bgKleur} ${template.kleur} gap-1.5`}>
                                            <template.icon className="h-3.5 w-3.5" />
                                            {template.titel}
                                          </Badge>
                                        )}
                                        <Badge variant="outline" className="border-slate-700 text-slate-400 gap-1.5">
                                          <Download className="h-3.5 w-3.5" />
                                          {report.downloadCount} downloads
                                        </Badge>
                                        <Badge variant="outline" className="border-slate-700 text-slate-400 gap-1.5">
                                          <User className="h-3.5 w-3.5" />
                                          {report.employee_naam}
                                        </Badge>
                                      </div>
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
                                onClick={() => handleViewReport(report.id)}
                                className="flex-1 lg:flex-none bg-slate-800/50 text-blue-400 border-blue-500/30 hover:bg-blue-500/10 hover:text-blue-300"
                              >
                                <Eye className="h-3.5 w-3.5 mr-2" />
                                Details
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleDownloadReport(report.id)}
                                className="flex-1 lg:flex-none bg-slate-800/50 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/10 hover:text-emerald-300"
                              >
                                <Download className="h-3.5 w-3.5 mr-2" />
                                Download
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  // Handle edit
                                  alert(`Bewerken: ${report.titel}`);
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
                                  alert(`Geschiedenis voor ${report.titel}`);
                                }}
                                className="flex-1 lg:flex-none bg-slate-800/50 text-amber-400 border-amber-500/30 hover:bg-amber-500/10 hover:text-amber-300"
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

      {/* Templates Section */}
      <Separator className="my-8 border-slate-800" />
      
      {/* Templates Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h2 className="text-2xl font-bold text-white">Rapportage Templates</h2>
          <p className="text-slate-400 mt-1">
            Gebruik voorgedefinieerde templates om snel professionele rapporten aan te maken
          </p>
        </div>
        <Badge variant="outline" className="border-blue-500/30 text-blue-400">
          {rapportageTypes.length} templates beschikbaar
        </Badge>
      </motion.div>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {filteredRapportages.map((rapport, index) => {
          const Icon = rapport.icon;
          
          return (
            <motion.div
              key={rapport.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -5 }}
            >
              <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800 hover:border-blue-500/30 transition-all duration-300">
                <CardContent className="p-6">
                  <div className="space-y-4">
                    <div className="flex items-start gap-4">
                      <div className={`p-3 rounded-xl ${rapport.bgKleur}`}>
                        <Icon className={`w-6 h-6 ${rapport.kleur}`} />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="font-semibold text-lg text-white">{rapport.titel}</h3>
                            <p className="text-sm text-slate-400 mt-1">
                              {rapport.beschrijving}
                            </p>
                          </div>
                        </div>
                        <div className="mt-3 flex items-center justify-between">
                          <span className="text-xs text-slate-400 bg-slate-800/50 px-2 py-1 rounded">
                            {rapport.categorie}
                          </span>
                          <span className="text-xs font-medium text-white">
                            {rapport.aantal} rapporten
                          </span>
                        </div>
                      </div>
                    </div>

                    <Separator className="bg-slate-800" />

                    <div className="flex gap-2 pt-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1 bg-slate-800/50 text-blue-400 border-blue-500/30 hover:bg-blue-500/10 hover:text-blue-300"
                      >
                        <FileText className="h-3.5 w-3.5 mr-2" />
                        Gebruiken
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1 bg-slate-800/50 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/10 hover:text-emerald-300"
                      >
                        <Download className="h-3.5 w-3.5 mr-2" />
                        Download
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Export Info */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-xl bg-gradient-to-r from-blue-500/20 to-cyan-500/20">
                <Download className="w-6 h-6 text-blue-400" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-lg text-white mb-2">Export Informatie</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-400" />
                      <span className="text-sm text-slate-400">Tabelweergave met volledige metadata</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-400" />
                      <span className="text-sm text-slate-400">Automatische tellingen per categorie</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-400" />
                      <span className="text-sm text-slate-400">Filters opslaan voor hergebruik</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-400" />
                      <span className="text-sm text-slate-400">Excel (.xlsx) en PDF formaat beschikbaar</span>
                    </div>
                  </div>
                </div>
                <div className="mt-4 p-3 bg-slate-800/30 rounded-lg border border-slate-700">
                  <div className="flex items-center gap-2 text-sm text-slate-400">
                    <Zap className="h-4 w-4 text-yellow-400" />
                    Tip: Bulk exports besparen 60% tijd bij maandrapportages
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Summary Footer */}
      {filteredReports.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center justify-between pt-4 border-t border-slate-800 gap-4"
        >
          <div className="text-sm text-slate-400">
            {selectedIds.length > 0 ? (
              <>
                {selectedIds.length} van {filteredReports.length} rapporten geselecteerd
              </>
            ) : (
              <>
                Toon {filteredReports.length} van {reports.length} rapporten
              </>
            )}
          </div>
          <div className="flex items-center gap-4">
            <div className="text-sm text-slate-400">
              Totale downloads: {stats.totaleDownloads.toLocaleString('nl-NL')}
            </div>
            <Separator orientation="vertical" className="h-4 bg-slate-700" />
            <div className="text-sm text-slate-400">
              Laatst bijgewerkt: {new Date().toLocaleDateString('nl-NL')}
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}