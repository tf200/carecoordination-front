"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Users,
  UserPlus,
  Clock,
  AlertTriangle,
  TrendingUp,
  Calendar,
  FileText,
  Shield,
  Home,
  Stethoscope,
  Building2,
  MapPin,
  ClipboardList,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  Activity,
  Target,
  ChevronRight,
  Zap,
  HeartPulse,
  BarChart3,
  Loader2,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";
import {
  getOverviewStats,
  getCriticalAlerts,
  getPipelineStats,
  getCareTypeDistribution,
  getLocationCapacity,
  getEvaluationStats,
  getDischargeStats,
  getTodayAppointments,
  OverviewStats,
  CriticalAlert,
  PipelineStats,
  CareTypeDistributionItem,
  LocationCapacityItem,
  LocationCapacityTotals,
  EvaluationStats,
  DischargeStats,
  TodayAppointment,
} from "@/lib/services/dashboard";

// ============================================================================
// STATIC DATA - For referrers & recent activity (no API available yet)
// ============================================================================

const topReferrers = [
  { name: "GGZ Noord-Holland", clients: 24, trend: "+3" },
  { name: "Gemeente Amsterdam", clients: 18, trend: "+2" },
  { name: "Reclassering Nederland", clients: 15, trend: "+1" },
  { name: "MEE & De Wering", clients: 12, trend: "0" },
  { name: "Leger des Heils", clients: 9, trend: "+1" },
];

const recentActivity = [
  { time: "10:42", action: "Nieuwe aanmelding ontvangen", client: "Pieter Jansen", type: "registration" },
  { time: "09:15", action: "Intake voltooid", client: "Maria van Dijk", type: "intake" },
  { time: "Gisteren", action: "Evaluatie afgerond", client: "Tom Smit", type: "evaluation" },
  { time: "Gisteren", action: "Naar zorg overgeplaatst", client: "Anne de Groot", type: "care" },
  { time: "17 jan", action: "Uitstroom gestart", client: "Hendrik Visser", type: "discharge" },
];

// Care type icon mapping
const careTypeIcons: Record<string, React.ElementType> = {
  "Beschermd Wonen": Shield,
  "Semi-zelfstandig": Home,
  "Begeleid Zelfstandig": Users,
  "Ambulante Zorg": Stethoscope,
};

const careTypeColors: Record<string, string> = {
  "Beschermd Wonen": "bg-purple-500",
  "Semi-zelfstandig": "bg-blue-500",
  "Begeleid Zelfstandig": "bg-emerald-500",
  "Ambulante Zorg": "bg-amber-500",
};

// ============================================================================
// COMPONENT
// ============================================================================

export default function DashboardContent() {
  // State for API data
  const [overviewStats, setOverviewStats] = useState<OverviewStats | null>(null);
  const [criticalAlerts, setCriticalAlerts] = useState<CriticalAlert[]>([]);
  const [pipelineStats, setPipelineStats] = useState<PipelineStats | null>(null);
  const [careTypeDistribution, setCareTypeDistribution] = useState<CareTypeDistributionItem[]>([]);
  const [locationCapacity, setLocationCapacity] = useState<LocationCapacityItem[]>([]);
  const [locationTotals, setLocationTotals] = useState<LocationCapacityTotals | null>(null);
  const [evaluationStats, setEvaluationStats] = useState<EvaluationStats | null>(null);
  const [dischargeStats, setDischargeStats] = useState<DischargeStats | null>(null);
  const [todayAppointments, setTodayAppointments] = useState<TodayAppointment[]>([]);

  // Loading states
  const [isLoading, setIsLoading] = useState(true);

  // Fetch all dashboard data on mount
  useEffect(() => {
    async function fetchDashboardData() {
      setIsLoading(true);
      try {
        const [
          overviewData,
          alertsData,
          pipelineData,
          careTypeData,
          locationData,
          evalData,
          dischargeData,
          appointmentsData,
        ] = await Promise.all([
          getOverviewStats(),
          getCriticalAlerts(),
          getPipelineStats(),
          getCareTypeDistribution(),
          getLocationCapacity(4, 'occupancy_desc'),
          getEvaluationStats(),
          getDischargeStats(),
          getTodayAppointments(),
        ]);

        setOverviewStats(overviewData);
        setCriticalAlerts(alertsData.alerts);
        setPipelineStats(pipelineData);
        setCareTypeDistribution(careTypeData.distribution);
        setLocationCapacity(locationData.locations);
        setLocationTotals(locationData.totals);
        setEvaluationStats(evalData);
        setDischargeStats(dischargeData);
        setTodayAppointments(appointmentsData.appointments);
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchDashboardData();
  }, []);

  // Show loading skeleton
  if (isLoading) {
    return (
      <div className="space-y-6">
        {/* Header Skeleton */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <Skeleton className="h-9 w-48" />
            <Skeleton className="h-5 w-72 mt-2" />
          </div>
        </div>

        {/* Stats Grid Skeleton */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {[...Array(6)].map((_, i) => (
            <Card key={i} className="bg-card border-border">
              <CardContent className="p-4">
                <Skeleton className="h-4 w-20 mb-2" />
                <Skeleton className="h-8 w-12" />
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Main Content Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card className="bg-card border-border">
              <CardContent className="p-6">
                <Skeleton className="h-24 w-full" />
              </CardContent>
            </Card>
          </div>
          <div className="space-y-6">
            <Card className="bg-card border-border">
              <CardContent className="p-6">
                <Skeleton className="h-48 w-full" />
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col lg:flex-row lg:items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            Dashboard
          </h1>
          <p className="text-muted-foreground mt-2">
            Welkom terug! Hier is een overzicht van uw zorgcoördinatie.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="outline" className="border-border text-muted-foreground px-3 py-1.5">
            <Calendar className="h-3.5 w-3.5 mr-2" />
            {new Date().toLocaleDateString("nl-NL", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
          </Badge>
        </div>
      </motion.div>

      {/* Critical Alerts Banner */}
      {criticalAlerts.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
        >
          <Card className="bg-gradient-to-r from-red-500/10 via-orange-500/10 to-amber-500/10 border-red-500/30">
            <CardContent className="p-4">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 rounded-lg bg-red-500/20">
                  <AlertTriangle className="h-5 w-5 text-red-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">Aandacht Vereist</h3>
                  <p className="text-sm text-muted-foreground">{criticalAlerts.length} items vereisen uw aandacht</p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {criticalAlerts.map((alert) => (
                  <Link key={alert.id} href={alert.link}>
                    <div className={`p-3 rounded-lg border ${alert.severity === "critical" ? "border-red-500/30 bg-red-500/5" : "border-amber-500/30 bg-amber-500/5"} hover:border-primary/50 transition-colors cursor-pointer`}>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {alert.severity === "critical" ? (
                            <AlertCircle className="h-4 w-4 text-red-400" />
                          ) : (
                            <AlertTriangle className="h-4 w-4 text-amber-400" />
                          )}
                          <span className="font-medium text-sm text-foreground">{alert.title}</span>
                        </div>
                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <p className="text-xs text-muted-foreground mt-1 ml-6">{alert.description}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Quick Overview Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4"
      >
        <Card className="bg-card border-border hover:border-blue-500/30 transition-colors">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Actieve Cliënten</p>
                <p className="text-2xl font-bold text-foreground mt-1">{overviewStats?.totalActiveClients ?? 0}</p>
              </div>
              <div className="p-2 rounded-lg bg-blue-500/20">
                <Users className="h-4 w-4 text-blue-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border hover:border-amber-500/30 transition-colors">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Wachtlijst</p>
                <p className="text-2xl font-bold text-foreground mt-1">{overviewStats?.waitingListCount ?? 0}</p>
              </div>
              <div className="p-2 rounded-lg bg-amber-500/20">
                <Clock className="h-4 w-4 text-amber-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border hover:border-green-500/30 transition-colors">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Nieuwe Aanmeldingen</p>
                <p className="text-2xl font-bold text-foreground mt-1">{overviewStats?.pendingRegistrations ?? 0}</p>
              </div>
              <div className="p-2 rounded-lg bg-green-500/20">
                <UserPlus className="h-4 w-4 text-green-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border hover:border-purple-500/30 transition-colors">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Bezettingsgraad</p>
                <p className="text-2xl font-bold text-foreground mt-1">{locationTotals?.overallPercentage ?? 0}%</p>
              </div>
              <div className="p-2 rounded-lg bg-purple-500/20">
                <Building2 className="h-4 w-4 text-purple-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border hover:border-cyan-500/30 transition-colors">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Coördinatoren</p>
                <p className="text-2xl font-bold text-foreground mt-1">{overviewStats?.totalCoordinators ?? 0}</p>
              </div>
              <div className="p-2 rounded-lg bg-cyan-500/20">
                <HeartPulse className="h-4 w-4 text-cyan-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border hover:border-red-500/30 transition-colors">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Open Incidenten</p>
                <p className="text-2xl font-bold text-foreground mt-1">{overviewStats?.openIncidents ?? 0}</p>
              </div>
              <div className="p-2 rounded-lg bg-red-500/20">
                <AlertCircle className="h-4 w-4 text-red-400" />
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - 2/3 width */}
        <div className="lg:col-span-2 space-y-6">
          {/* Client Pipeline Funnel */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
          >
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-foreground flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-primary" />
                  Cliënt Pipeline
                </CardTitle>
                <CardDescription className="text-muted-foreground">
                  Overzicht van cliënten door het zorgtraject
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap items-center justify-between gap-4">
                  {[
                    { label: "Aanmeldingen", value: pipelineStats?.registrations ?? 0, color: "bg-blue-500", link: "/aanmeldingen" },
                    { label: "Intakes", value: pipelineStats?.intakes ?? 0, color: "bg-cyan-500", link: "/intakes" },
                    { label: "Wachtlijst", value: pipelineStats?.waitingList ?? 0, color: "bg-amber-500", link: "/wachtlijst" },
                    { label: "In Zorg", value: pipelineStats?.inCare ?? 0, color: "bg-emerald-500", link: "/inzorg" },
                    { label: "Uitstroom", value: pipelineStats?.discharged ?? 0, color: "bg-purple-500", link: "/uitstroom" },
                  ].map((stage, index, arr) => (
                    <div key={stage.label} className="flex items-center gap-2">
                      <Link href={stage.link}>
                        <div className="text-center group cursor-pointer">
                          <div className={`${stage.color} text-white font-bold text-xl px-4 py-3 rounded-lg group-hover:scale-105 transition-transform`}>
                            {stage.value}
                          </div>
                          <p className="text-xs text-muted-foreground mt-2 group-hover:text-primary transition-colors">{stage.label}</p>
                        </div>
                      </Link>
                      {index < arr.length - 1 && (
                        <ArrowRight className="h-5 w-5 text-muted-foreground hidden md:block" />
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Two Column Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Care Type Distribution */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card className="bg-card border-border h-full">
                <CardHeader>
                  <CardTitle className="text-foreground text-base flex items-center gap-2">
                    <BarChart3 className="h-4 w-4 text-primary" />
                    Verdeling Zorgtypes
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {careTypeDistribution.map((type) => {
                    const Icon = careTypeIcons[type.label] || careTypeIcons[type.careType] || Users;
                    return (
                      <div key={type.careType} className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <div className="flex items-center gap-2">
                            <Icon className="h-4 w-4 text-muted-foreground" />
                            <span className="text-foreground">{type.label || type.careType}</span>
                          </div>
                          <span className="font-semibold text-foreground">{type.count}</span>
                        </div>
                        <Progress value={type.percentage} className="h-2" />
                      </div>
                    );
                  })}
                </CardContent>
              </Card>
            </motion.div>

            {/* Evaluation Progress */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
            >
              <Card className="bg-card border-border h-full">
                <CardHeader>
                  <CardTitle className="text-foreground text-base flex items-center gap-2">
                    <ClipboardList className="h-4 w-4 text-primary" />
                    Evaluatie Voortgang
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-center mb-6">
                    <div className="relative">
                      <svg className="w-32 h-32 transform -rotate-90">
                        <circle
                          cx="64"
                          cy="64"
                          r="56"
                          stroke="currentColor"
                          strokeWidth="12"
                          fill="none"
                          className="text-muted/30"
                        />
                        <circle
                          cx="64"
                          cy="64"
                          r="56"
                          stroke="currentColor"
                          strokeWidth="12"
                          fill="none"
                          strokeDasharray={`${(evaluationStats?.completionRate ?? 0) * 3.52} 352`}
                          className="text-emerald-500"
                        />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-3xl font-bold text-foreground">{evaluationStats?.completionRate ?? 0}%</span>
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-3 text-center">
                    <div className="p-2 rounded-lg bg-emerald-500/10">
                      <p className="text-lg font-bold text-emerald-400">{evaluationStats?.completed ?? 0}</p>
                      <p className="text-xs text-muted-foreground">Voltooid</p>
                    </div>
                    <div className="p-2 rounded-lg bg-amber-500/10">
                      <p className="text-lg font-bold text-amber-400">{evaluationStats?.dueSoon ?? 0}</p>
                      <p className="text-xs text-muted-foreground">Binnenkort</p>
                    </div>
                    <div className="p-2 rounded-lg bg-red-500/10">
                      <p className="text-lg font-bold text-red-400">{evaluationStats?.overdue ?? 0}</p>
                      <p className="text-xs text-muted-foreground">Achterstallig</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Location Capacity */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="bg-card border-border">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-foreground flex items-center gap-2">
                      <MapPin className="h-5 w-5 text-primary" />
                      Capaciteit per Locatie
                    </CardTitle>
                    <CardDescription className="text-muted-foreground">
                      Bezettingsgraad per zorglocatie
                    </CardDescription>
                  </div>
                  <Link href="/capaciteit">
                    <Button variant="outline" size="sm" className="border-border text-muted-foreground hover:text-foreground">
                      Bekijk alle
                      <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                  </Link>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {locationCapacity.map((location) => (
                    <div key={location.name} className="p-4 rounded-lg border border-border bg-muted/30">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-foreground">{location.name}</span>
                        <Badge
                          variant="outline"
                          className={
                            location.percentage >= 90
                              ? "border-red-500/30 text-red-400"
                              : location.percentage >= 75
                                ? "border-amber-500/30 text-amber-400"
                                : "border-green-500/30 text-green-400"
                          }
                        >
                          {location.percentage}%
                        </Badge>
                      </div>
                      <Progress
                        value={location.percentage}
                        className={`h-2 ${location.percentage >= 90
                          ? "[&>div]:bg-red-500"
                          : location.percentage >= 75
                            ? "[&>div]:bg-amber-500"
                            : "[&>div]:bg-green-500"
                          }`}
                      />
                      <p className="text-xs text-muted-foreground mt-2">
                        {location.occupied} / {location.capacity} plaatsen bezet
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Discharge Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
          >
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-foreground flex items-center gap-2">
                  <FileText className="h-5 w-5 text-primary" />
                  Uitstroom Statistieken
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
                    <p className="text-2xl font-bold text-blue-400">{dischargeStats?.thisMonth ?? 0}</p>
                    <p className="text-xs text-muted-foreground mt-1">Deze maand</p>
                  </div>
                  <div className="text-center p-4 rounded-lg bg-purple-500/10 border border-purple-500/20">
                    <p className="text-2xl font-bold text-purple-400">{dischargeStats?.thisYear ?? 0}</p>
                    <p className="text-xs text-muted-foreground mt-1">Dit jaar</p>
                  </div>
                  <div className="text-center p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                    <p className="text-2xl font-bold text-emerald-400">{dischargeStats?.plannedRate ?? 0}%</p>
                    <p className="text-xs text-muted-foreground mt-1">Volgens plan</p>
                  </div>
                  <div className="text-center p-4 rounded-lg bg-amber-500/10 border border-amber-500/20">
                    <p className="text-2xl font-bold text-amber-400">{dischargeStats?.averageDaysInCare ?? 0}</p>
                    <p className="text-xs text-muted-foreground mt-1">Gem. zorgdagen</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Right Column - 1/3 width */}
        <div className="space-y-6">
          {/* Today's Agenda */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="bg-card border-border">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-foreground flex items-center gap-2">
                    <Calendar className="h-5 w-5 text-primary" />
                    Vandaag
                  </CardTitle>
                  <Link href="/agenda">
                    <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
                      Agenda
                      <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                  </Link>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {todayAppointments.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">Geen afspraken vandaag</p>
                ) : (
                  todayAppointments.map((apt) => (
                    <div
                      key={apt.id}
                      className="flex items-center gap-3 p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors"
                    >
                      <div className={`p-2 rounded-lg ${apt.type === "evaluation" ? "bg-purple-500/20" :
                        apt.type === "intake" ? "bg-blue-500/20" :
                          apt.type === "visit" ? "bg-emerald-500/20" :
                            "bg-amber-500/20"
                        }`}>
                        {apt.type === "evaluation" && <ClipboardList className="h-4 w-4 text-purple-400" />}
                        {apt.type === "intake" && <UserPlus className="h-4 w-4 text-blue-400" />}
                        {apt.type === "visit" && <Home className="h-4 w-4 text-emerald-400" />}
                        {apt.type === "meeting" && <Users className="h-4 w-4 text-amber-400" />}
                        {!["evaluation", "intake", "visit", "meeting"].includes(apt.type) && <Calendar className="h-4 w-4 text-primary" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-foreground text-sm truncate">{apt.title || apt.clientName}</p>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <span>{apt.startTime}</span>
                          <span>•</span>
                          <span className="truncate">{apt.locationName}</span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Top Referrers */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
          >
            <Card className="bg-card border-border">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-foreground flex items-center gap-2">
                    <Building2 className="h-5 w-5 text-primary" />
                    Top Verwijzers
                  </CardTitle>
                  <Link href="/hoofdaanbieder">
                    <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
                      Alle
                      <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                  </Link>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {topReferrers.map((referrer, index) => (
                  <div
                    key={referrer.name}
                    className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center text-xs font-medium text-muted-foreground">
                      {index + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{referrer.name}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className="bg-muted text-foreground">
                        {referrer.clients}
                      </Badge>
                      {referrer.trend !== "0" && (
                        <span className={`text-xs ${referrer.trend.startsWith("+") ? "text-green-400" : "text-red-400"}`}>
                          {referrer.trend}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </motion.div>

          {/* Recent Activity */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-foreground flex items-center gap-2">
                  <Activity className="h-5 w-5 text-primary" />
                  Recente Activiteit
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {recentActivity.map((activity, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <div className={`p-1.5 rounded-lg mt-0.5 ${activity.type === "registration" ? "bg-blue-500/20" :
                      activity.type === "intake" ? "bg-cyan-500/20" :
                        activity.type === "evaluation" ? "bg-purple-500/20" :
                          activity.type === "care" ? "bg-emerald-500/20" :
                            "bg-amber-500/20"
                      }`}>
                      {activity.type === "registration" && <UserPlus className="h-3 w-3 text-blue-400" />}
                      {activity.type === "intake" && <ClipboardList className="h-3 w-3 text-cyan-400" />}
                      {activity.type === "evaluation" && <Target className="h-3 w-3 text-purple-400" />}
                      {activity.type === "care" && <CheckCircle2 className="h-3 w-3 text-emerald-400" />}
                      {activity.type === "discharge" && <FileText className="h-3 w-3 text-amber-400" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-foreground">{activity.action}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs text-muted-foreground truncate">{activity.client}</span>
                        <span className="text-xs text-muted-foreground">•</span>
                        <span className="text-xs text-muted-foreground">{activity.time}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </motion.div>

          {/* Quick Actions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
          >
            <Card className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 border-purple-500/20">
              <CardHeader>
                <CardTitle className="text-foreground flex items-center gap-2">
                  <Zap className="h-5 w-5 text-purple-400" />
                  Snelle Acties
                </CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-3">
                <Link href="/aanmeldingen">
                  <Button variant="outline" className="w-full border-border text-foreground hover:bg-accent hover:text-accent-foreground h-auto py-3 flex-col gap-1">
                    <UserPlus className="h-4 w-4" />
                    <span className="text-xs">Nieuwe Aanmelding</span>
                  </Button>
                </Link>
                <Link href="/intakes">
                  <Button variant="outline" className="w-full border-border text-foreground hover:bg-accent hover:text-accent-foreground h-auto py-3 flex-col gap-1">
                    <ClipboardList className="h-4 w-4" />
                    <span className="text-xs">Intake Starten</span>
                  </Button>
                </Link>
                <Link href="/evaluaties">
                  <Button variant="outline" className="w-full border-border text-foreground hover:bg-accent hover:text-accent-foreground h-auto py-3 flex-col gap-1">
                    <Target className="h-4 w-4" />
                    <span className="text-xs">Evaluatie</span>
                  </Button>
                </Link>
                <Link href="/incidenten">
                  <Button variant="outline" className="w-full border-border text-foreground hover:bg-accent hover:text-accent-foreground h-auto py-3 flex-col gap-1">
                    <AlertTriangle className="h-4 w-4" />
                    <span className="text-xs">Incident Melden</span>
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
}