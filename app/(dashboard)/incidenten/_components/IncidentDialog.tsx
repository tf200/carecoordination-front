"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Card } from "@/components/ui/card";
import { 
  Plus, Calendar, Clock, User, MapPin, FileText, AlertTriangle, 
  Shield, Pill, Activity, CheckCircle, XCircle, X, Sparkles, Zap,
  BadgeCheck, ChevronDown, Upload, ExternalLink
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

const verbeteringSchema = z.object({
  verbeterpunt: z.string().min(1, "Verbeterpunt is verplicht"),
  verantwoordelijke: z.string().min(1, "Verantwoordelijke is verplicht"),
  deadline: z.string().optional(),
});

const formSchema = z.object({
  clientNaam: z.string().min(2, "Cliënt naam is verplicht"),
  datum: z.string().min(1, "Datum is verplicht"),
  tijd: z.string().min(1, "Tijd is verplicht"),
  type: z.enum(["agressie", "medicatie", "veiligheid", "ongewenst_gedrag"]),
  ernst: z.enum(["laag", "middel", "hoog"]),
  locatie: z.string().min(1, "Locatie is verplicht"),
  medewerker: z.string().min(1, "Medewerker is verplicht"),
  beschrijving: z.string().min(20, "Beschrijving moet minimaal 20 karakters bevatten"),
  genomenActie: z.string().min(10, "Beschrijf de genomen actie"),
  betrokkenen: z.string().optional(),
  status: z.enum(["nieuw", "in_onderzoek", "afgerond"]),
  verbeteringen: z.array(verbeteringSchema).optional(),
});

// Dummy data for clients
const dummyClients = [
  "Jan Jansen",
  "Maria de Vries",
  "Peter Bakker",
  "Sarah van Dijk",
  "Thomas Visser",
  "Lisa Mulder",
  "David de Boer",
  "Emma Schouten",
  "Noah van den Berg",
  "Sophie Koster"
];

// Dummy data for locations
const dummyLocations = [
  "Amsterdam Zuid",
  "Amsterdam Noord",
  "Rotterdam Centrum",
  "Rotterdam West",
  "Utrecht West",
  "Utrecht Oost",
  "Den Haag Zuid",
  "Den Haag Centrum",
  "Eindhoven Noord",
  "Eindhoven Zuid"
];

// Dummy data for medewerkers
const dummyMedewerkers = [
  "Dr. Sarah van der Berg",
  "Dr. Mohammed El-Amin",
  "Drs. Linda Bakker",
  "Dr. Thomas de Vries",
  "Anna de Wit",
  "Mark Smit",
  "Lisa Jansen",
  "David Bakker",
  "Sarah van den Berg",
  "Thomas de Vries"
];

const typeConfig = {
  agressie: { 
    label: "Agressie", 
    icon: AlertTriangle, 
    color: "text-red-400",
    bgColor: "bg-red-500/10"
  },
  medicatie: { 
    label: "Medicatie", 
    icon: Pill, 
    color: "text-blue-400",
    bgColor: "bg-blue-500/10"
  },
  veiligheid: { 
    label: "Veiligheid", 
    icon: Shield, 
    color: "text-orange-400",
    bgColor: "bg-orange-500/10"
  },
  ongewenst_gedrag: { 
    label: "Ongewenst Gedrag", 
    icon: Activity, 
    color: "text-purple-400",
    bgColor: "bg-purple-500/10"
  },
};

const ernstConfig = {
  laag: { 
    label: "Laag", 
    color: "text-green-400",
    bgColor: "bg-green-500/10"
  },
  middel: { 
    label: "Middel", 
    color: "text-amber-400",
    bgColor: "bg-amber-500/10"
  },
  hoog: { 
    label: "Hoog", 
    color: "text-red-400",
    bgColor: "bg-red-500/10"
  },
};

const statusConfig = {
  nieuw: { 
    label: "Nieuw", 
    color: "text-blue-400",
    bgColor: "bg-blue-500/10"
  },
  in_onderzoek: { 
    label: "In Onderzoek", 
    color: "text-amber-400",
    bgColor: "bg-amber-500/10"
  },
  afgerond: { 
    label: "Afgerond", 
    color: "text-green-400",
    bgColor: "bg-green-500/10"
  },
};

interface IncidentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  incident?: any;
}

export function IncidentDialog({
  open,
  onOpenChange,
  incident,
}: IncidentDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [verbeteringen, setVerbeteringen] = useState<Array<{ 
    verbeterpunt: string; 
    verantwoordelijke: string; 
    deadline: string 
  }>>([]);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: incident || {
      clientNaam: "",
      datum: new Date().toISOString().split('T')[0],
      tijd: new Date().toTimeString().slice(0, 5),
      type: "agressie",
      ernst: "middel",
      locatie: "",
      medewerker: "",
      beschrijving: "",
      genomenActie: "",
      betrokkenen: "",
      status: "nieuw",
      verbeteringen: [],
    },
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    setIsSubmitting(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 800));
    
    console.log("Incident data:", values);
    console.log("Verbeteringen:", verbeteringen);
    console.log("Uploaded files:", uploadedFiles);
    
    setSuccess(true);
    setTimeout(() => {
      setSuccess(false);
      onOpenChange(false);
      form.reset();
      setVerbeteringen([]);
      setUploadedFiles([]);
      setIsSubmitting(false);
    }, 1500);
  };

  const addVerbetering = () => {
    setVerbeteringen([...verbeteringen, { verbeterpunt: "", verantwoordelijke: "", deadline: "" }]);
  };

  const removeVerbetering = (index: number) => {
    setVerbeteringen(verbeteringen.filter((_, i) => i !== index));
  };

  const updateVerbetering = (index: number, field: string, value: string) => {
    const updated = [...verbeteringen];
    updated[index] = { ...updated[index], [field]: value };
    setVerbeteringen(updated);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto bg-gradient-to-br from-slate-900 to-slate-950 border-slate-800">
        <AnimatePresence mode="wait">
          {success ? (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="py-12 text-center space-y-6"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", duration: 0.5 }}
                className="mx-auto w-20 h-20 rounded-full bg-gradient-to-r from-green-500/20 to-emerald-500/20 flex items-center justify-center"
              >
                <CheckCircle className="h-10 w-10 text-emerald-400" />
              </motion.div>
              <div className="space-y-2">
                <h3 className="text-2xl font-bold text-white">
                  {incident ? "Incident bijgewerkt!" : "Incident geregistreerd!"}
                </h3>
                <p className="text-slate-400">
                  {incident 
                    ? `Het incident voor ${form.getValues().clientNaam} is bijgewerkt.`
                    : `Het incident voor ${form.getValues().clientNaam} is geregistreerd.`
                  }
                </p>
              </div>
              <div className="pt-4">
                <Sparkles className="h-6 w-6 text-amber-400 mx-auto" />
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="form"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <DialogHeader>
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-gradient-to-r from-orange-500/20 to-amber-500/20">
                    <AlertTriangle className="w-6 h-6 text-orange-400" />
                  </div>
                  <div>
                    <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-white to-orange-200 bg-clip-text text-transparent">
                      {incident ? "Incident bewerken" : "Nieuw incident registreren"}
                    </DialogTitle>
                    <DialogDescription className="text-slate-400 mt-1">
                      {incident
                        ? "Bewerk de incidentgegevens"
                        : "Registreer een nieuw incident"
                      }
                    </DialogDescription>
                  </div>
                </div>
              </DialogHeader>

              <Separator className="bg-slate-800" />

              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  {/* Basic Information */}
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="space-y-4"
                  >
                    <FormField
                      control={form.control}
                      name="clientNaam"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-medium text-slate-300">
                            <div className="flex items-center gap-2">
                              <User className="h-4 w-4 text-blue-400" />
                              Cliënt Naam *
                            </div>
                          </FormLabel>
                          <Select 
                            onValueChange={field.onChange} 
                            defaultValue={field.value}
                            disabled={isSubmitting}
                          >
                            <FormControl>
                              <SelectTrigger className="bg-slate-800/50 border-slate-700 text-white h-11">
                                <SelectValue placeholder="Selecteer cliënt" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent className="bg-slate-900 border-slate-800">
                              {dummyClients.map((client) => (
                                <SelectItem 
                                  key={client} 
                                  value={client}
                                  className="text-white hover:bg-slate-800"
                                >
                                  {client}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Date and Time */}
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="datum"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm font-medium text-slate-300">
                              <div className="flex items-center gap-2">
                                <Calendar className="h-4 w-4 text-blue-400" />
                                Datum *
                              </div>
                            </FormLabel>
                            <FormControl>
                              <Input 
                                type="date" 
                                {...field} 
                                className="bg-slate-800/50 border-slate-700 text-white h-11 [color-scheme:dark]"
                                disabled={isSubmitting}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="tijd"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm font-medium text-slate-300">
                              <div className="flex items-center gap-2">
                                <Clock className="h-4 w-4 text-blue-400" />
                                Tijd *
                              </div>
                            </FormLabel>
                            <FormControl>
                              <Input 
                                type="time" 
                                {...field} 
                                className="bg-slate-800/50 border-slate-700 text-white h-11 [color-scheme:dark]"
                                disabled={isSubmitting}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    {/* Type and Severity */}
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="type"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm font-medium text-slate-300">
                              Type Incident *
                            </FormLabel>
                            <Select 
                              onValueChange={field.onChange} 
                              defaultValue={field.value}
                              disabled={isSubmitting}
                            >
                              <FormControl>
                                <SelectTrigger className="bg-slate-800/50 border-slate-700 text-white h-11">
                                  <SelectValue placeholder="Selecteer type" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent className="bg-slate-900 border-slate-800">
                                {Object.entries(typeConfig).map(([key, config]) => {
                                  const Icon = config.icon;
                                  return (
                                    <SelectItem 
                                      key={key} 
                                      value={key}
                                      className="text-white hover:bg-slate-800"
                                    >
                                      <div className="flex items-center gap-2">
                                        <div className={`p-1.5 rounded-lg ${config.bgColor}`}>
                                          <Icon className={`h-4 w-4 ${config.color}`} />
                                        </div>
                                        {config.label}
                                      </div>
                                    </SelectItem>
                                  );
                                })}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="ernst"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm font-medium text-slate-300">
                              Ernst *
                            </FormLabel>
                            <Select 
                              onValueChange={field.onChange} 
                              defaultValue={field.value}
                              disabled={isSubmitting}
                            >
                              <FormControl>
                                <SelectTrigger className="bg-slate-800/50 border-slate-700 text-white h-11">
                                  <SelectValue placeholder="Selecteer ernst" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent className="bg-slate-900 border-slate-800">
                                {Object.entries(ernstConfig).map(([key, config]) => (
                                  <SelectItem 
                                    key={key} 
                                    value={key}
                                    className="text-white hover:bg-slate-800"
                                  >
                                    <div className="flex items-center gap-2">
                                      <div className={`w-2 h-2 rounded-full ${config.bgColor.replace('bg-', 'bg-')}`} />
                                      {config.label}
                                    </div>
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    {/* Location and Employee */}
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="locatie"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm font-medium text-slate-300">
                              <div className="flex items-center gap-2">
                                <MapPin className="h-4 w-4 text-blue-400" />
                                Locatie *
                              </div>
                            </FormLabel>
                            <Select 
                              onValueChange={field.onChange} 
                              defaultValue={field.value}
                              disabled={isSubmitting}
                            >
                              <FormControl>
                                <SelectTrigger className="bg-slate-800/50 border-slate-700 text-white h-11">
                                  <SelectValue placeholder="Selecteer locatie" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent className="bg-slate-900 border-slate-800">
                                {dummyLocations.map((location) => (
                                  <SelectItem 
                                    key={location} 
                                    value={location}
                                    className="text-white hover:bg-slate-800"
                                  >
                                    {location}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="medewerker"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm font-medium text-slate-300">
                              <div className="flex items-center gap-2">
                                <User className="h-4 w-4 text-blue-400" />
                                Medewerker *
                              </div>
                            </FormLabel>
                            <Select 
                              onValueChange={field.onChange} 
                              defaultValue={field.value}
                              disabled={isSubmitting}
                            >
                              <FormControl>
                                <SelectTrigger className="bg-slate-800/50 border-slate-700 text-white h-11">
                                  <SelectValue placeholder="Selecteer medewerker" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent className="bg-slate-900 border-slate-800">
                                {dummyMedewerkers.map((medewerker) => (
                                  <SelectItem 
                                    key={medewerker} 
                                    value={medewerker}
                                    className="text-white hover:bg-slate-800"
                                  >
                                    {medewerker}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    {/* Description */}
                    <FormField
                      control={form.control}
                      name="beschrijving"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-medium text-slate-300">
                            <div className="flex items-center gap-2">
                              <FileText className="h-4 w-4 text-blue-400" />
                              Beschrijving Incident *
                            </div>
                          </FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Gedetailleerde beschrijving van het incident..."
                              className="min-h-[120px] bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500 resize-none"
                              {...field} 
                              disabled={isSubmitting}
                            />
                          </FormControl>
                          <FormDescription className="text-slate-500 text-xs">
                            Minimaal 20 karakters
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Action Taken */}
                    <FormField
                      control={form.control}
                      name="genomenActie"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-medium text-slate-300">
                            <div className="flex items-center gap-2">
                              <Shield className="h-4 w-4 text-green-400" />
                              Genomen Actie *
                            </div>
                          </FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Beschrijf de direct genomen actie..."
                              className="min-h-[80px] bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500 resize-none"
                              {...field} 
                              disabled={isSubmitting}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Other Involved */}
                    <FormField
                      control={form.control}
                      name="betrokkenen"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-medium text-slate-300">
                            Andere Betrokkenen
                          </FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="Namen andere betrokkenen" 
                              {...field} 
                              className="bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500 h-11"
                              disabled={isSubmitting}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Status */}
                    <FormField
                      control={form.control}
                      name="status"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-medium text-slate-300">
                            Status *
                          </FormLabel>
                          <Select 
                            onValueChange={field.onChange} 
                            defaultValue={field.value}
                            disabled={isSubmitting}
                          >
                            <FormControl>
                              <SelectTrigger className="bg-slate-800/50 border-slate-700 text-white h-11">
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent className="bg-slate-900 border-slate-800">
                              {Object.entries(statusConfig).map(([key, config]) => (
                                <SelectItem 
                                  key={key} 
                                  value={key}
                                  className="text-white hover:bg-slate-800"
                                >
                                  <div className="flex items-center gap-2">
                                    <div className={`w-2 h-2 rounded-full ${config.bgColor.replace('bg-', 'bg-')}`} />
                                    {config.label}
                                  </div>
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </motion.div>

                  {/* Improvements Section (only for new incidents) */}
                  {!incident && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 }}
                      className="space-y-4"
                    >
                      <Separator className="bg-slate-800" />
                      
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="text-lg font-semibold text-white">Verbeterpunten</h3>
                            <p className="text-sm text-slate-400">
                              Voeg direct verbeterpunten toe die gekoppeld worden aan dit incident
                            </p>
                          </div>
                          <Button
                            type="button"
                            onClick={addVerbetering}
                            variant="outline"
                            className="border-blue-500/30 text-blue-400 hover:text-white hover:bg-blue-500/10"
                            disabled={isSubmitting}
                          >
                            <Plus className="h-4 w-4 mr-2" />
                            Toevoegen
                          </Button>
                        </div>

                        {verbeteringen.length === 0 ? (
                          <div className="text-center py-6 border-2 border-dashed border-slate-700 rounded-lg">
                            <FileText className="h-8 w-8 text-slate-600 mx-auto mb-2" />
                            <p className="text-sm text-slate-400">
                              Nog geen verbeterpunten toegevoegd
                            </p>
                          </div>
                        ) : (
                          <div className="space-y-4">
                            {verbeteringen.map((verbetering, index) => (
                              <Card key={index} className="bg-slate-800/30 border-slate-700 p-4">
                                <div className="space-y-3">
                                  <div className="flex items-start justify-between gap-2">
                                    <h4 className="text-sm font-medium text-white">Verbeterpunt {index + 1}</h4>
                                    <Button
                                      type="button"
                                      onClick={() => removeVerbetering(index)}
                                      variant="ghost"
                                      size="sm"
                                      className="text-red-400 hover:text-red-300 hover:bg-red-500/10 h-8 w-8 p-0"
                                      disabled={isSubmitting}
                                    >
                                      <X className="h-4 w-4" />
                                    </Button>
                                  </div>
                                  
                                  <div className="space-y-3">
                                    <div>
                                      <label className="text-sm font-medium text-slate-300">
                                        Verbeterpunt *
                                      </label>
                                      <Textarea
                                        placeholder="Beschrijf wat er verbeterd moet worden..."
                                        value={verbetering.verbeterpunt}
                                        onChange={(e) => updateVerbetering(index, "verbeterpunt", e.target.value)}
                                        className="mt-1 bg-slate-800/50 border-slate-700 text-white resize-none"
                                        disabled={isSubmitting}
                                      />
                                    </div>
                                    
                                    <div className="grid grid-cols-2 gap-3">
                                      <div>
                                        <label className="text-sm font-medium text-slate-300">
                                          Verantwoordelijke *
                                        </label>
                                        <Input
                                          placeholder="Naam verantwoordelijke"
                                          value={verbetering.verantwoordelijke}
                                          onChange={(e) => updateVerbetering(index, "verantwoordelijke", e.target.value)}
                                          className="mt-1 bg-slate-800/50 border-slate-700 text-white"
                                          disabled={isSubmitting}
                                        />
                                      </div>
                                      <div>
                                        <label className="text-sm font-medium text-slate-300">
                                          Deadline
                                        </label>
                                        <Input
                                          type="date"
                                          value={verbetering.deadline}
                                          onChange={(e) => updateVerbetering(index, "deadline", e.target.value)}
                                          className="mt-1 bg-slate-800/50 border-slate-700 text-white [color-scheme:dark]"
                                          disabled={isSubmitting}
                                        />
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </Card>
                            ))}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}

                  {/* Document Upload */}
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="space-y-4"
                  >
                    <Separator className="bg-slate-800" />
                    
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Upload className="h-4 w-4 text-blue-400" />
                        <FormLabel className="text-sm font-medium text-slate-300">
                          Document Upload
                        </FormLabel>
                      </div>
                      
                      <div className="border-2 border-dashed border-slate-700 rounded-xl p-6 text-center hover:border-blue-500/50 transition-colors group">
                        <Upload className="w-8 h-8 mx-auto mb-3 text-slate-500 group-hover:text-blue-400 transition-colors" />
                        <p className="text-sm text-slate-400 mb-4">
                          Sleep hier bestanden of klik om te uploaden
                        </p>
                        <p className="text-xs text-slate-500 mb-4">
                          Ondersteunde formaten: PDF, DOC, DOCX, JPG, PNG (max. 10MB per bestand)
                        </p>
                        
                        <div className="flex justify-center gap-2">
                          <Button
                            type="button"
                            onClick={() => document.getElementById('incident-documents-upload')?.click()}
                            variant="outline"
                            className="border-blue-500/30 text-blue-400 hover:text-white hover:bg-blue-500/10"
                            disabled={isSubmitting}
                          >
                            <Upload className="h-4 w-4 mr-2" />
                            Kies bestanden
                          </Button>
                          <input
                            id="incident-documents-upload"
                            type="file"
                            className="hidden"
                            multiple
                            accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                            onChange={(e) => {
                              const files = Array.from(e.target.files || []);
                              if (files.length > 0) {
                                setUploadedFiles([...uploadedFiles, ...files]);
                              }
                            }}
                            disabled={isSubmitting}
                          />
                          
                          {uploadedFiles.length > 0 && (
                            <Button
                              type="button"
                              onClick={() => setUploadedFiles([])}
                              variant="outline"
                              className="border-red-500/30 text-red-400 hover:text-white hover:bg-red-500/10"
                              disabled={isSubmitting}
                            >
                              <X className="h-4 w-4 mr-2" />
                              Wis alle
                            </Button>
                          )}
                        </div>
                      </div>
                      
                      {uploadedFiles.length > 0 && (
                        <div className="space-y-2">
                          <p className="text-sm font-medium text-slate-400">
                            {uploadedFiles.length} bestand{uploadedFiles.length !== 1 ? 'en' : ''} geselecteerd:
                          </p>
                          <div className="space-y-2 max-h-40 overflow-y-auto">
                            {uploadedFiles.map((file, index) => (
                              <div key={index} className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg border border-slate-700">
                                <div className="flex items-center gap-3">
                                  <FileText className="h-4 w-4 text-blue-400" />
                                  <div>
                                    <p className="text-sm font-medium text-white">{file.name}</p>
                                    <p className="text-xs text-slate-500">
                                      {(file.size / 1024 / 1024).toFixed(2)} MB
                                    </p>
                                  </div>
                                </div>
                                <Button
                                  type="button"
                                  onClick={() => {
                                    setUploadedFiles(uploadedFiles.filter((_, i) => i !== index));
                                  }}
                                  variant="ghost"
                                  size="sm"
                                  className="text-red-400 hover:text-red-300 hover:bg-red-500/10 h-8 w-8 p-0"
                                  disabled={isSubmitting}
                                >
                                  <X className="h-4 w-4" />
                                </Button>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </motion.div>

                  {/* Tip Box */}
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="bg-gradient-to-r from-orange-500/10 to-amber-500/10 border border-orange-500/20 rounded-xl p-4"
                  >
                    <div className="flex items-start gap-3">
                      <Zap className="h-5 w-5 text-orange-400 flex-shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <p className="font-medium text-white">Documentatie Tips</p>
                        <ul className="text-sm text-slate-400 space-y-1">
                          <li className="flex items-center gap-2">
                            <BadgeCheck className="h-3.5 w-3.5 text-green-400" />
                            Zorg voor feitelijke en objectieve beschrijvingen
                          </li>
                          <li className="flex items-center gap-2">
                            <BadgeCheck className="h-3.5 w-3.5 text-green-400" />
                            Voeg altijd getuigenverklaringen toe als bijlage
                          </li>
                          <li className="flex items-center gap-2">
                            <BadgeCheck className="h-3.5 w-3.5 text-green-400" />
                            Registreer exacte tijden en betrokken personen
                          </li>
                          <li className="flex items-center gap-2">
                            <BadgeCheck className="h-3.5 w-3.5 text-green-400" />
                            Beschrijf zowel de situatie als de gekozen interventies
                          </li>
                        </ul>
                      </div>
                    </div>
                  </motion.div>

                  {/* Action Buttons */}
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="flex justify-end gap-3 pt-2"
                  >
                    <Button
                      type="button"
                      onClick={() => onOpenChange(false)}
                      variant="outline"
                      disabled={isSubmitting}
                      className="border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 px-6 h-11"
                    >
                      <XCircle className="h-4 w-4 mr-2" />
                      Annuleren
                    </Button>
                    <Button
                      type="submit"
                      disabled={isSubmitting}
                      className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white px-6 h-11 relative overflow-hidden group"
                    >
                      <span className="relative z-10 flex items-center">
                        <CheckCircle className="h-4 w-4 mr-2" />
                        {isSubmitting ? 'Bezig met opslaan...' : (incident ? 'Opslaan' : 'Registreren')}
                      </span>
                      {isSubmitting && (
                        <motion.div
                          className="absolute inset-0 bg-gradient-to-r from-orange-600 to-amber-600"
                          initial={{ x: '-100%' }}
                          animate={{ x: '100%' }}
                          transition={{ duration: 0.8, repeat: Infinity }}
                        />
                      )}
                    </Button>
                  </motion.div>
                </form>
              </Form>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}