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
  AlertCircle,
  AlertTriangle,
  CheckCircle,
  FileCheck,
  Upload, Circle,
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
      <DialogContent className="sm:max-w-[1000px] max-h-[90vh] overflow-y-auto bg-background border-border">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <DialogHeader className="space-y-3">
            <DialogTitle className="text-2xl font-bold text-foreground flex items-center gap-3">
              {client.naam}
              <Badge variant={client.status === 'Actief' ? 'default' : 'secondary'}>
                {client.status}
              </Badge>
            </DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Volledig dossier en details
            </DialogDescription>
          </DialogHeader>

          {/* Header Info */}
          <div className="flex items-start gap-6 p-6 bg-muted/50 rounded-xl border border-border mb-6">
            <Avatar className="h-20 w-20 border-2 border-border">
              <AvatarFallback className="bg-gradient-to-r from-purple-600 to-pink-600 text-2xl">
                {getInitials(client.naam)}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-xl font-semibold text-foreground">{client.naam}</h3>
                  <p className="text-muted-foreground mt-1">{client.leeftijd} jaar • {client.locatie}</p>
                </div>
                <div className="flex gap-2">
                  <Badge className="bg-gradient-to-r from-purple-600 to-pink-600 gap-1.5 px-3 py-1.5 text-white">
                    <ZorgvormIcon className="h-3.5 w-3.5" />
                    {client.zorgvorm}
                  </Badge>
                  <Badge
                    variant="outline"
                    className={`border ${client.alertStatus === "verlopen" ? "border-red-500/30 text-red-400" :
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

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                <div className="text-center p-3 bg-muted rounded-lg">
                  <div className="text-sm font-medium text-foreground">Wlz</div>
                  <div className="text-xs text-muted-foreground mt-1">Beschikking</div>
                </div>
                <div className="text-center p-3 bg-muted rounded-lg">
                  <div className="text-2xl font-bold text-emerald-400">€{client.zorgkosten.toLocaleString('nl-NL')}</div>
                  <div className="text-xs text-muted-foreground mt-1">Maandelijkse Kosten</div>
                </div>
                <div className="text-center p-3 bg-muted rounded-lg">
                  <div className="text-2xl font-bold text-foreground">{client.beschikkingsGebruikt}/{client.beschikkingsTotaal}</div>
                  <div className="text-xs text-muted-foreground mt-1">{eenheidLabel}</div>
                </div>
                <div className="text-center p-3 bg-muted rounded-lg">
                  <div className="text-2xl font-bold text-blue-400">{new Date(client.startDatum).toLocaleDateString('nl-NL', { month: 'short' })}</div>
                  <div className="text-xs text-muted-foreground mt-1">Gestart</div>
                </div>
              </div>
            </div>
          </div>

          <Tabs defaultValue="overzicht" className="w-full">
            <TabsList className="bg-muted/50 border border-border">
              <TabsTrigger value="overzicht" className="data-[state=active]:bg-background data-[state=active]:text-foreground">Overzicht</TabsTrigger>
              <TabsTrigger value="financieel" className="data-[state=active]:bg-background data-[state=active]:text-foreground">Financieel</TabsTrigger>
              <TabsTrigger value="zorg" className="data-[state=active]:bg-background data-[state=active]:text-foreground">Zorg & Behandeling</TabsTrigger>
              <TabsTrigger value="documenten" className="data-[state=active]:bg-background data-[state=active]:text-foreground">Documenten</TabsTrigger>
              <TabsTrigger value="tijdlijn" className="data-[state=active]:bg-background data-[state=active]:text-foreground">Tijdlijn</TabsTrigger>
            </TabsList>

            <TabsContent value="overzicht" className="space-y-6 mt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Contact Information */}
                <Card className="bg-muted/50 backdrop-blur-sm border-border">
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <div className="p-2 rounded-lg bg-gradient-to-r from-blue-500/20 to-cyan-500/20">
                        <User className="h-5 w-5 text-blue-400" />
                      </div>
                      <CardTitle className="text-foreground">Contactgegevens</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                          <Mail className="h-5 w-5 text-blue-400" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                            Email
                            <Badge variant="outline" className="text-[10px] h-5">Privé</Badge>
                          </p>
                          <p className="text-foreground">{client.email}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-lg bg-purple-500/10 flex items-center justify-center">
                          <Phone className="h-5 w-5 text-purple-400" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-muted-foreground">Telefoon</p>
                          <p className="text-foreground">{client.telefoon}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                          <MapPin className="h-5 w-5 text-green-400" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-muted-foreground">Adres</p>
                          <p className="text-foreground">Straatnaam 123, 1234 AB, Stad</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Zorgperiode & Status */}
                <Card className="bg-muted/50 backdrop-blur-sm border-border">
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <div className="p-2 rounded-lg bg-gradient-to-r from-purple-500/20 to-pink-500/20">
                        <Calendar className="h-5 w-5 text-purple-400" />
                      </div>
                      <CardTitle className="text-foreground">Zorgperiode & Status</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      <div className="space-y-3">
                        <p className="text-sm font-medium text-muted-foreground">Zorgperiode</p>
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-muted-foreground">Start</span>
                            <span className="font-semibold text-foreground">{new Date(client.startDatum).toLocaleDateString('nl-NL')}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-muted-foreground">Eind</span>
                            <span className="font-semibold text-foreground">{new Date(client.eindDatum).toLocaleDateString('nl-NL')}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-muted-foreground">Herindicatie</span>
                            <span className="font-semibold text-emerald-400">{new Date(client.herindicatieDatum).toLocaleDateString('nl-NL')}</span>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <p className="text-sm font-medium text-muted-foreground">Status Informatie</p>
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-muted-foreground">Huidige Status</span>
                            <Badge
                              variant="outline"
                              className={`border ${client.status === "actief" ? "border-green-500/30 text-green-400" :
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
                            <span className="text-muted-foreground">Zorgplan</span>
                            <Badge
                              variant="outline"
                              className={`border ${client.zorgplanStatus === "compleet" ? "border-green-500/30 text-green-400" :
                                client.zorgplanStatus === "in_behandeling" ? "border-amber-500/30 text-amber-400" :
                                  "border-red-500/30 text-red-400"
                                }`}
                            >
                              {client.zorgplanStatus === "compleet" ? "Compleet" :
                                client.zorgplanStatus === "in_behandeling" ? "In Behandeling" : "Ontbreekt"}
                            </Badge>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-muted-foreground">Laatste Contact</span>
                            <span className="font-semibold text-foreground">{new Date(client.laatsteContact).toLocaleDateString('nl-NL')}</span>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <p className="text-sm font-medium text-muted-foreground">Locatie & Aanbieder</p>
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-muted-foreground">Locatie</span>
                            <span className="font-semibold text-foreground truncate">{client.locatie}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-muted-foreground">Hoofdaanbieder</span>
                            <span className="font-semibold text-foreground truncate">{client.hoofdaanbieder}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-muted-foreground">Zorgvorm</span>
                            <div className="flex items-center gap-1">
                              <ZorgvormIcon className="h-3.5 w-3.5 text-purple-400" />
                              <span className="font-semibold text-foreground">{client.zorgvorm}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="financieel" className="mt-6">
              <div className="grid md:grid-cols-2 gap-6">
                <Card className="bg-muted/50 backdrop-blur-sm border-border">
                  <CardHeader>
                    <CardTitle className="text-foreground">Budget Overzicht</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-6">
                      <div>
                        <div className="flex justify-between mb-2">
                          <span className="text-sm font-medium text-muted-foreground">Totaal Budget</span>
                          <span className="text-sm font-bold text-foreground">€ {client.budget.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between mb-2">
                          <span className="text-sm font-medium text-muted-foreground">Verbruikt</span>
                          <span className="text-sm font-bold text-blue-400">€ 45.250</span>
                        </div>
                        <div className="flex justify-between mb-4">
                          <span className="text-sm font-medium text-muted-foreground">Resterend</span>
                          <span className="text-sm font-bold text-green-400">€ {(client.budget - 45250).toLocaleString()}</span>
                        </div>
                        <div className="space-y-2">
                          <div className="flex justify-between text-xs">
                            <span className="text-sm font-medium text-muted-foreground">Voortgang</span>
                            <span className="text-foreground">{gebruikPercentage.toFixed(1)}%</span>
                          </div>
                          <Progress value={gebruikPercentage} className="h-3 bg-muted" />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="text-center p-3 bg-muted rounded-lg">
                          <div className="text-xs text-muted-foreground">Gem. per maand</div>
                          <div className="text-lg font-bold text-foreground">€ 3.750</div>
                        </div>
                        <div className="text-center p-3 bg-muted rounded-lg">
                          <div className="text-xs text-muted-foreground">Prognose</div>
                          <div className="text-lg font-bold text-foreground">€ 52.000</div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-muted/50 backdrop-blur-sm border-border">
                  <CardHeader>
                    <CardTitle className="text-foreground">Kostenverdeling</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-6">
                      <div>
                        <div className="flex justify-between mb-2">
                          <span className="text-sm font-medium text-muted-foreground">Personeelskosten</span>
                          <span className="text-sm font-bold text-foreground">€ 32.500</span>
                        </div>
                        <Progress value={70} className="h-2 bg-muted mb-4" />
                      </div>
                      <div>
                        <div className="flex justify-between mb-2">
                          <span className="text-sm font-medium text-muted-foreground">Verblijfskosten</span>
                          <span className="text-sm font-bold text-foreground">€ 12.750</span>
                        </div>
                        <Progress value={30} className="h-2 bg-muted mb-4" />
                      </div>

                      <div className="mt-6 pt-6 border-t border-border">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <AlertTriangle className="h-5 w-5 text-yellow-500" />
                            <span className="text-sm font-medium text-muted-foreground">Kosten vs Limiet</span>
                          </div>
                          <Badge variant="outline" className="border-yellow-500/50 text-yellow-500">
                            Let op
                          </Badge>
                        </div>
                        <div className="mt-3">
                          <Progress value={kostenPercentage} className="h-3 bg-muted" />
                        </div>
                        <div className="grid grid-cols-2 gap-4 mt-4">
                          <div className="text-center p-3 bg-muted rounded-lg">
                            <div className="text-xs text-muted-foreground">Huidige kosten</div>
                            <div className="text-lg font-bold text-foreground">€ {client.zorgkosten.toLocaleString()}</div>
                          </div>
                          <div className="text-center p-3 bg-muted rounded-lg">
                            <div className="text-xs text-muted-foreground">Limiet</div>
                            <div className="text-lg font-bold text-foreground">€ {client.zorgkostenLimiet.toLocaleString()}</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="zorg" className="space-y-6 mt-6">
              <Card className="bg-muted/50 backdrop-blur-sm border-border">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-lg bg-gradient-to-r from-purple-500/20 to-pink-500/20">
                      <Shield className="h-5 w-5 text-purple-400" />
                    </div>
                    <div>
                      <CardTitle className="text-foreground">Zorgplan & Behandeling</CardTitle>
                      <CardDescription className="text-muted-foreground">
                        Overzicht van zorgplan en behandeltraject
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <h4 className="font-semibold text-foreground">Doelstellingen</h4>
                      <div className="space-y-3">
                        {["Zelfredzaamheid verbeteren", "Sociale integratie", "Dagstructuur opbouwen", "Traumaverwerking"].map((doel, index) => (
                          <div key={index} className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                            <CheckCircle className="h-4 w-4 text-green-400" />
                            <span className="text-sm text-foreground">{doel}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="space-y-4">
                      <h4 className="font-semibold text-foreground">Interventies</h4>
                      <div className="space-y-3">
                        {["Wekelijkse therapie", "Groepssessies", "Begeleid wonen", "Gezinsondersteuning"].map((interventie, index) => (
                          <div key={index} className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                            <Activity className="h-4 w-4 text-blue-400" />
                            <span className="text-sm text-foreground">{interventie}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="documenten" className="mt-6">
              <Card className="bg-muted/50 backdrop-blur-sm border-border">
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <div>
                      <CardTitle className="text-foreground">Dossier Documenten</CardTitle>
                      <CardDescription className="text-muted-foreground">
                        Beheer alle documenten voor {client.naam}
                      </CardDescription>
                    </div>
                    <Button>
                      <Upload className="mr-2 h-4 w-4" />
                      Uploaden
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[
                      { name: 'Indicatiebesluit.pdf', date: '12-03-2024', type: 'Besluit' },
                      { name: 'Zorgplan_v2.docx', date: '10-03-2024', type: 'Plan' },
                      { name: 'Intake_Verslag.pdf', date: '01-03-2024', type: 'Verslag' },
                      { name: 'ID_Kaart_Kopie.jpg', date: '01-03-2024', type: 'ID' },
                      { name: 'Medicatie_Overzicht.pdf', date: '15-02-2024', type: 'Medisch' },
                    ].map((doc, index) => (
                      <div key={index} className="flex items-center gap-3 p-3 bg-muted rounded-lg border border-border hover:border-blue-500/30 transition-colors group">
                        <div className="h-10 w-10 bg-blue-500/10 rounded flex items-center justify-center">
                          <FileText className="h-5 w-5 text-blue-400" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-foreground truncate">{doc.name}</p>
                          <p className="text-xs text-muted-foreground">Aangemaakt: {doc.date}</p>
                        </div>
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button size="sm" variant="ghost" className="h-8 w-8 p-0">
                            <Download className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                          </Button>
                        </div>
                      </div>
                    ))}

                    {/* Upload Placeholder */}
                    <div className="flex flex-col items-center justify-center p-3 bg-muted/50 rounded-lg border border-dashed border-border hover:border-blue-500/50 hover:bg-blue-500/5 transition-all cursor-pointer">
                      <Upload className="h-8 w-8 text-muted-foreground mb-2" />
                      <span className="text-sm font-medium text-muted-foreground">Nieuw bestand</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="tijdlijn" className="mt-6">
              <Card className="bg-muted/50 backdrop-blur-sm border-border">
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <div>
                      <CardTitle className="text-foreground">Activiteiten Logboek</CardTitle>
                      <CardDescription className="text-muted-foreground">
                        Recente activiteiten en wijzigingen
                      </CardDescription>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" className="border-input text-muted-foreground hover:text-foreground">
                        Filteren
                      </Button>
                      <Button size="sm" variant="outline" className="border-input text-muted-foreground hover:text-foreground">
                        Exporteren
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="relative pl-4 border-l-2 border-border space-y-8">
                    {[
                      { title: 'Zorgplan geüpdatet', time: 'Vandaag, 14:30', user: 'Dr. J. van de Berg', type: 'Zorg' },
                      { title: 'Nieuw document toegevoegd', time: 'Gisteren, 09:15', user: 'Admin', type: 'Document' },
                      { title: 'Status gewijzigd naar Actief', time: '12-03-2024', user: 'Systeem', type: 'Status' },
                      { title: 'Intake gesprek afgerond', time: '10-03-2024', user: 'M. Jansen', type: 'Afspraak' },
                    ].map((activity, index) => (
                      <div key={index} className="relative">
                        <div className="absolute -left-[21px] top-0 h-4 w-4 rounded-full bg-blue-500 border-4 border-background" />
                        <div className="p-4 bg-muted rounded-lg border border-border hover:border-blue-500/30 transition-colors">
                          <div className="flex justify-between items-start mb-1">
                            <p className="font-medium text-foreground">{activity.title}</p>
                            <Badge variant="secondary" className="text-[10px]">{activity.type}</Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">Door {activity.user} • {activity.time}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-3 pt-6 border-t border-border">
            <Button variant="outline" className="border-input text-muted-foreground hover:text-foreground">
              <Download className="mr-2 h-4 w-4" />
              Download Dossier
            </Button>
            <Button variant="outline" className="border-input text-muted-foreground hover:text-foreground">
              <Printer className="mr-2 h-4 w-4" />
              Afdrukken
            </Button>
            <div className="flex-1" />
            <Button variant="destructive" onClick={() => onOpenChange(false)}>
              Sluiten
            </Button>
            <Button className="bg-blue-600 hover:bg-blue-700 text-white">
              <Edit className="mr-2 h-4 w-4" />
              Bewerk Dossier
            </Button>
          </div>
        </motion.div>
      </DialogContent>
    </Dialog>
  );
}