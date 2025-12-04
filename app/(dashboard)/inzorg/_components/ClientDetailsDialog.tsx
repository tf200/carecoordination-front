"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Phone, 
  Mail, 
  MapPin, 
  FileText, 
  Building2, 
  Download,
  User,
  Calendar,
  Clock,
  Shield,
  Home,
  Heart,
  Users,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  XCircle,
  ExternalLink,
  Eye,
  Edit,
  Printer,
  Share2,
  BookOpen,
  Activity,
  BarChart3
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface ClientDetailsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  client: any;
}

export function ClientDetailsDialog({
  open,
  onOpenChange,
  client,
}: ClientDetailsDialogProps) {
  if (!client) return null;

  const gebruikPercentage = (client.beschikkingsGebruikt / client.beschikkingsTotaal) * 100;
  const kostenPercentage = (client.zorgkosten / client.zorgkostenLimiet) * 100;
  const eenheidLabel = client.beschikkingsEenheid === "uren" ? "uur" : 
                       client.beschikkingsEenheid === "weken" ? "week" : "dag";

  const getZorgvormIcon = (zorgvorm: string) => {
    switch (zorgvorm) {
      case "BW": return Shield;
      case "KTC": return Home;
      case "BZW": return Heart;
      default: return Users;
    }
  };

  const getAlertIcon = (alertStatus: string) => {
    switch (alertStatus) {
      case "verlopen": return XCircle;
      case "bijna_verlopen": return AlertTriangle;
      case "kritiek": return AlertTriangle;
      default: return CheckCircle;
    }
  };

  const ZorgvormIcon = getZorgvormIcon(client.zorgvorm);
  const AlertIcon = getAlertIcon(client.alertStatus);

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[1000px] max-h-[90vh] overflow-y-auto bg-gradient-to-br from-slate-900 to-slate-950 border-slate-800">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <DialogHeader className="space-y-3">
            <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-white to-purple-200 bg-clip-text text-transparent">
              Cliënt Dossier
            </DialogTitle>
            <DialogDescription className="text-slate-400">
              Volledige informatie van {client.naam}
            </DialogDescription>
          </DialogHeader>
          
          {/* Header with Avatar and Quick Stats */}
          <div className="flex items-start gap-6 p-6 bg-slate-900/50 rounded-xl border border-slate-800 mb-6">
            <Avatar className="h-24 w-24 border-4 border-purple-500/30">
              <AvatarFallback className="bg-gradient-to-r from-purple-600 to-pink-600 text-2xl">
                {getInitials(client.naam)}
              </AvatarFallback>
            </Avatar>
            
            <div className="flex-1 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-3xl font-bold text-white">{client.naam}</h2>
                  <p className="text-slate-400 mt-1">{client.leeftijd} jaar • {client.locatie}</p>
                </div>
                <div className="flex gap-2">
                  <Badge className="bg-gradient-to-r from-purple-600 to-pink-600 gap-1.5 px-3 py-1.5 text-white">
                    <ZorgvormIcon className="h-3.5 w-3.5" />
                    {client.zorgvorm}
                  </Badge>
                  <Badge 
                    variant="outline" 
                    className={`border ${
                      client.alertStatus === "verlopen" ? "border-red-500/30 text-red-400" :
                      client.alertStatus === "bijna_verlopen" ? "border-amber-500/30 text-amber-400" :
                      client.alertStatus === "kritiek" ? "border-red-500/30 text-red-400" :
                      "border-green-500/30 text-green-400"
                    } gap-1.5 px-3 py-1.5`}
                  >
                    <AlertIcon className="h-3.5 w-3.5" />
                    {client.alertStatus === "verlopen" ? "Verlopen" :
                     client.alertStatus === "bijna_verlopen" ? "Bijna Verlopen" :
                     client.alertStatus === "kritiek" ? "Kritiek" : "Actueel"}
                  </Badge>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-4">
                <div className="text-center p-3 bg-slate-800/30 rounded-lg">
                  <div className="text-2xl font-bold text-white">{Math.round(gebruikPercentage)}%</div>
                  <div className="text-xs text-slate-400 mt-1">Beschikking</div>
                </div>
                <div className="text-center p-3 bg-slate-800/30 rounded-lg">
                  <div className="text-2xl font-bold text-emerald-400">€{client.zorgkosten.toLocaleString('nl-NL')}</div>
                  <div className="text-xs text-slate-400 mt-1">Maandelijkse Kosten</div>
                </div>
                <div className="text-center p-3 bg-slate-800/30 rounded-lg">
                  <div className="text-2xl font-bold text-white">{client.beschikkingsGebruikt}/{client.beschikkingsTotaal}</div>
                  <div className="text-xs text-slate-400 mt-1">{eenheidLabel}</div>
                </div>
                <div className="text-center p-3 bg-slate-800/30 rounded-lg">
                  <div className="text-2xl font-bold text-blue-400">{new Date(client.startDatum).toLocaleDateString('nl-NL', { month: 'short' })}</div>
                  <div className="text-xs text-slate-400 mt-1">Gestart</div>
                </div>
              </div>
            </div>
          </div>

          <Tabs defaultValue="overzicht" className="w-full">
            <TabsList className="bg-slate-800/50 border border-slate-700">
              <TabsTrigger 
                value="overzicht" 
                className="data-[state=active]:bg-slate-900 data-[state=active]:text-white"
              >
                Overzicht
              </TabsTrigger>
              <TabsTrigger 
                value="zorg" 
                className="data-[state=active]:bg-slate-900 data-[state=active]:text-white"
              >
                Zorg & Behandeling
              </TabsTrigger>
              <TabsTrigger 
                value="documenten" 
                className="data-[state=active]:bg-slate-900 data-[state=active]:text-white"
              >
                Documenten
              </TabsTrigger>
              <TabsTrigger 
                value="activiteit" 
                className="data-[state=active]:bg-slate-900 data-[state=active]:text-white"
              >
                Activiteit
              </TabsTrigger>
            </TabsList>

            <TabsContent value="overzicht" className="space-y-6 mt-6">
              {/* Contact Information */}
              <Card className="bg-slate-900/50 backdrop-blur-sm border-slate-800">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-lg bg-gradient-to-r from-blue-500/20 to-cyan-500/20">
                      <User className="h-5 w-5 text-blue-400" />
                    </div>
                    <CardTitle className="text-white">Contactgegevens</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-slate-400 flex items-center gap-2">
                        <Mail className="h-3.5 w-3.5" />
                        Email
                      </p>
                      <p className="font-semibold text-white">{client.email}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-slate-400 flex items-center gap-2">
                        <Phone className="h-3.5 w-3.5" />
                        Telefoon
                      </p>
                      <p className="font-semibold text-white">{client.telefoon}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-slate-400 flex items-center gap-2">
                        <User className="h-3.5 w-3.5" />
                        Coördinator
                      </p>
                      <p className="font-semibold text-white">{client.coordinator}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-slate-400 flex items-center gap-2">
                        <Heart className="h-3.5 w-3.5" />
                        Mentor
                      </p>
                      <p className="font-semibold text-white">{client.mentor || "Niet toegewezen"}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Zorgperiode & Status */}
              <Card className="bg-slate-900/50 backdrop-blur-sm border-slate-800">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-lg bg-gradient-to-r from-purple-500/20 to-pink-500/20">
                      <Calendar className="h-5 w-5 text-purple-400" />
                    </div>
                    <CardTitle className="text-white">Zorgperiode & Status</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <div className="space-y-3">
                      <p className="text-sm font-medium text-slate-400">Zorgperiode</p>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400">Start</span>
                          <span className="font-semibold text-white">{new Date(client.startDatum).toLocaleDateString('nl-NL')}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400">Eind</span>
                          <span className="font-semibold text-white">{new Date(client.eindDatum).toLocaleDateString('nl-NL')}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400">Herindicatie</span>
                          <span className="font-semibold text-emerald-400">{new Date(client.herindicatieDatum).toLocaleDateString('nl-NL')}</span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <p className="text-sm font-medium text-slate-400">Status Informatie</p>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400">Huidige Status</span>
                          <Badge 
                            variant="outline" 
                            className={`border ${
                              client.status === "actief" ? "border-green-500/30 text-green-400" :
                              client.status === "uitstroom" ? "border-blue-500/30 text-blue-400" :
                              client.status === "pauze" ? "border-amber-500/30 text-amber-400" :
                              "border-red-500/30 text-red-400"
                            }`}
                          >
                            {client.status === "actief" ? "Actief" :
                             client.status === "uitstroom" ? "Uitstroom" :
                             client.status === "pauze" ? "Pauze" : "Beëindigd"}
                          </Badge>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400">Zorgplan</span>
                          <Badge 
                            variant="outline" 
                            className={`border ${
                              client.zorgplanStatus === "compleet" ? "border-green-500/30 text-green-400" :
                              client.zorgplanStatus === "in_behandeling" ? "border-amber-500/30 text-amber-400" :
                              "border-red-500/30 text-red-400"
                            }`}
                          >
                            {client.zorgplanStatus === "compleet" ? "Compleet" :
                             client.zorgplanStatus === "in_behandeling" ? "In Behandeling" : "Ontbreekt"}
                          </Badge>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400">Laatste Contact</span>
                          <span className="font-semibold text-white">{new Date(client.laatsteContact).toLocaleDateString('nl-NL')}</span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <p className="text-sm font-medium text-slate-400">Locatie & Aanbieder</p>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400">Locatie</span>
                          <span className="font-semibold text-white truncate">{client.locatie}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400">Hoofdaanbieder</span>
                          <span className="font-semibold text-white truncate">{client.hoofdaanbieder}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400">Zorgvorm</span>
                          <div className="flex items-center gap-1">
                            <ZorgvormIcon className="h-3.5 w-3.5 text-purple-400" />
                            <span className="font-semibold text-white">{client.zorgvorm}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Beschikking & Kosten */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="bg-slate-900/50 backdrop-blur-sm border-slate-800">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="p-2 rounded-lg bg-gradient-to-r from-emerald-500/20 to-green-500/20">
                          <TrendingUp className="h-5 w-5 text-emerald-400" />
                        </div>
                        <CardTitle className="text-white">Beschikking</CardTitle>
                      </div>
                      <Badge className="bg-slate-800 text-slate-300">
                        {client.beschikkingsTotaal} {eenheidLabel} totaal
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-slate-400">Voortgang</span>
                          <span className="text-lg font-bold text-white">{Math.round(gebruikPercentage)}%</span>
                        </div>
                        <Progress value={gebruikPercentage} className="h-3 bg-slate-800" />
                      </div>
                      <div className="grid grid-cols-3 gap-4">
                        <div className="text-center p-3 bg-slate-800/30 rounded-lg">
                          <div className="text-2xl font-bold text-green-400">{client.beschikkingsGebruikt}</div>
                          <div className="text-xs text-slate-400 mt-1">Gebruikt</div>
                        </div>
                        <div className="text-center p-3 bg-slate-800/30 rounded-lg">
                          <div className="text-2xl font-bold text-amber-400">{client.beschikkingsTotaal - client.beschikkingsGebruikt}</div>
                          <div className="text-xs text-slate-400 mt-1">Resterend</div>
                        </div>
                        <div className="text-center p-3 bg-slate-800/30 rounded-lg">
                          <div className="text-2xl font-bold text-white">{client.beschikkingsTotaal}</div>
                          <div className="text-xs text-slate-400 mt-1">Totaal</div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-slate-900/50 backdrop-blur-sm border-slate-800">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="p-2 rounded-lg bg-gradient-to-r from-blue-500/20 to-cyan-500/20">
                          <Activity className="h-5 w-5 text-blue-400" />
                        </div>
                        <CardTitle className="text-white">Zorgkosten</CardTitle>
                      </div>
                      <Badge className={`${kostenPercentage > 90 ? 'bg-red-500/10 text-red-400' : 'bg-blue-500/10 text-blue-400'}`}>
                        {Math.round(kostenPercentage)}% van limiet
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-slate-400">Kosten vs Limiet</span>
                          <span className="text-lg font-bold text-white">€{client.zorgkosten.toLocaleString('nl-NL')}</span>
                        </div>
                        <Progress value={kostenPercentage} className="h-3 bg-slate-800" />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="text-center p-3 bg-slate-800/30 rounded-lg">
                          <div className="text-2xl font-bold text-white">€{client.zorgkosten.toLocaleString('nl-NL')}</div>
                          <div className="text-xs text-slate-400 mt-1">Huidige Kosten</div>
                        </div>
                        <div className="text-center p-3 bg-slate-800/30 rounded-lg">
                          <div className="text-2xl font-bold text-emerald-400">€{client.zorgkostenLimiet.toLocaleString('nl-NL')}</div>
                          <div className="text-xs text-slate-400 mt-1">Maandelijkse Limiet</div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="zorg" className="space-y-6 mt-6">
              <Card className="bg-slate-900/50 backdrop-blur-sm border-slate-800">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-lg bg-gradient-to-r from-purple-500/20 to-pink-500/20">
                      <Shield className="h-5 w-5 text-purple-400" />
                    </div>
                    <div>
                      <CardTitle className="text-white">Zorgplan & Behandeling</CardTitle>
                      <CardDescription className="text-slate-400">
                        Overzicht van zorgplan en behandeltraject
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <h4 className="font-semibold text-white">Doelstellingen</h4>
                      <div className="space-y-3">
                        {["Zelfredzaamheid verbeteren", "Sociale integratie", "Dagstructuur opbouwen", "Traumaverwerking"].map((doel, index) => (
                          <div key={index} className="flex items-center gap-3 p-3 bg-slate-800/30 rounded-lg">
                            <CheckCircle className="h-4 w-4 text-green-400" />
                            <span className="text-sm text-white">{doel}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="space-y-4">
                      <h4 className="font-semibold text-white">Interventies</h4>
                      <div className="space-y-3">
                        {["Wekelijkse therapie", "Groepssessies", "Begeleid wonen", "Gezinsondersteuning"].map((interventie, index) => (
                          <div key={index} className="flex items-center gap-3 p-3 bg-slate-800/30 rounded-lg">
                            <Activity className="h-4 w-4 text-blue-400" />
                            <span className="text-sm text-white">{interventie}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="documenten" className="space-y-6 mt-6">
              <Card className="bg-slate-900/50 backdrop-blur-sm border-slate-800">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-lg bg-gradient-to-r from-blue-500/20 to-cyan-500/20">
                      <FileText className="h-5 w-5 text-blue-400" />
                    </div>
                    <div>
                      <CardTitle className="text-white">Documenten</CardTitle>
                      <CardDescription className="text-slate-400">
                        Alle beschikbare documenten en rapportages
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[
                      { title: "Zorgplan", date: "15-11-2024", status: "compleet" },
                      { title: "Intake Rapportage", date: "01-11-2024", status: "compleet" },
                      { title: "Maandrapport December", date: "05-01-2025", status: "compleet" },
                      { title: "Evaluatie Q4 2024", date: "20-12-2024", status: "compleet" },
                      { title: "Behandelovereenkomst", date: "01-11-2024", status: "compleet" },
                      { title: "Toestemmingsformulieren", date: "01-11-2024", status: "compleet" },
                    ].map((doc, index) => (
                      <div key={index} className="p-4 bg-slate-800/30 rounded-lg border border-slate-700 hover:border-blue-500/30 transition-colors">
                        <div className="flex items-start justify-between mb-2">
                          <FileText className="h-5 w-5 text-blue-400" />
                          <Badge className="text-xs bg-green-500/10 text-green-400 border-green-500/30">
                            {doc.status}
                          </Badge>
                        </div>
                        <h5 className="font-semibold text-white mb-1">{doc.title}</h5>
                        <p className="text-xs text-slate-400">Aangemaakt: {doc.date}</p>
                        <div className="flex gap-2 mt-3">
                          <Button size="sm" variant="outline" className="flex-1 border-slate-700 text-slate-300 hover:text-white">
                            <Eye className="h-3.5 w-3.5 mr-2" />
                            Bekijken
                          </Button>
                          <Button size="sm" variant="outline" className="flex-1 border-slate-700 text-slate-300 hover:text-white">
                            <Download className="h-3.5 w-3.5 mr-2" />
                            Download
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="activiteit" className="space-y-6 mt-6">
              <Card className="bg-slate-900/50 backdrop-blur-sm border-slate-800">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-lg bg-gradient-to-r from-amber-500/20 to-yellow-500/20">
                      <Activity className="h-5 w-5 text-amber-400" />
                    </div>
                    <div>
                      <CardTitle className="text-white">Recent Activiteit</CardTitle>
                      <CardDescription className="text-slate-400">
                        Overzicht van recente activiteiten en updates
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {[
                      { action: "Zorgplan bijgewerkt", user: "Dr. Sarah van der Berg", time: "2 uur geleden", type: "update" },
                      { action: "Evaluatiegesprek", user: "Lisa van Dijk", time: "1 dag geleden", type: "meeting" },
                      { action: "Kostenrapportage", user: "Systeem", time: "3 dagen geleden", type: "report" },
                      { action: "Herindicatie gepland", user: "Dr. Mohammed El-Amin", time: "1 week geleden", type: "planning" },
                      { action: "Behandelovereenkomst getekend", user: "Systeem", time: "2 weken geleden", type: "document" },
                    ].map((activity, index) => (
                      <div key={index} className="flex items-center gap-4 p-3 bg-slate-800/30 rounded-lg border-l-4 border-l-blue-500">
                        <div className="p-2 rounded-lg bg-blue-500/10">
                          <Activity className="h-4 w-4 text-blue-400" />
                        </div>
                        <div className="flex-1">
                          <p className="font-medium text-white">{activity.action}</p>
                          <p className="text-sm text-slate-400">Door {activity.user} • {activity.time}</p>
                        </div>
                        <Badge variant="outline" className="border-slate-700 text-slate-400">
                          {activity.type}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-3 pt-6 border-t border-slate-800">
            <Button variant="outline" className="border-slate-700 text-slate-300 hover:text-white">
              <Edit className="h-4 w-4 mr-2" />
              Bewerken
            </Button>
            <Button variant="outline" className="border-slate-700 text-slate-300 hover:text-white">
              <Printer className="h-4 w-4 mr-2" />
              Printen
            </Button>
            <Button variant="outline" className="border-slate-700 text-slate-300 hover:text-white">
              <Share2 className="h-4 w-4 mr-2" />
              Delen
            </Button>
            <Button variant="outline" className="border-slate-700 text-slate-300 hover:text-white">
              <Download className="h-4 w-4 mr-2" />
              Export Dossier
            </Button>
            <Button className="ml-auto bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700">
              <BookOpen className="h-4 w-4 mr-2" />
              Volledig Dossier
            </Button>
          </div>
        </motion.div>
      </DialogContent>
    </Dialog>
  );
}