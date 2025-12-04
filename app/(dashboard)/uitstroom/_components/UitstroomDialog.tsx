"use client";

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
import { useSnackbar } from "notistack";
import { Upload, XCircle, CheckCircle, User, Calendar, FileText, AlertTriangle, 
  ExternalLink, Building2, Sparkles, Zap, ChevronDown, BadgeCheck, X, 
  Search} from "lucide-react";
import { useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

const formSchema = z.object({
  clientNaam: z.string().min(2, "Naam moet minimaal 2 karakters bevatten"),
  uitstroomDatum: z.string().min(1, "Uitstroomdatum is verplicht"),
  reden: z.enum([
    "volgens_plan",
    "overeenstemming",
    "eenzijdig_client",
    "eenzijdig_aanbieder",
    "externe_omstandigheden",
    "anders"
  ]),
  naarOrganisatie: z.string().optional(),
  coordinator: z.string().min(1, "Coördinator is verplicht"),
  status: z.enum(["in_behandeling", "afgerond", "bevestigd"]),
  afsluitRapport: z.string().optional(),
  evaluatie: z.string().optional(),
  opmerkingen: z.string().optional(),
});

const redenConfig = {
  volgens_plan: { 
    label: "Volgens Plan", 
    color: "text-green-400",
    bgColor: "bg-green-500/10",
    icon: BadgeCheck
  },
  overeenstemming: { 
    label: "In Overeenstemming", 
    color: "text-blue-400",
    bgColor: "bg-blue-500/10",
    icon: BadgeCheck
  },
  eenzijdig_client: { 
    label: "Eenzijdig Cliënt", 
    color: "text-amber-400",
    bgColor: "bg-amber-500/10",
    icon: AlertTriangle
  },
  eenzijdig_aanbieder: { 
    label: "Eenzijdig Aanbieder", 
    color: "text-orange-400",
    bgColor: "bg-orange-500/10",
    icon: AlertTriangle
  },
  externe_omstandigheden: { 
    label: "Externe Omstandigheden", 
    color: "text-purple-400",
    bgColor: "bg-purple-500/10",
    icon: AlertTriangle
  },
  anders: { 
    label: "Anders", 
    color: "text-slate-400",
    bgColor: "bg-slate-500/10",
    icon: FileText
  },
};

const statusConfig = {
  in_behandeling: { 
    label: "In Behandeling", 
    color: "text-amber-400",
    bgColor: "bg-amber-500/10",
    icon: FileText
  },
  afgerond: { 
    label: "Afgerond", 
    color: "text-green-400",
    bgColor: "bg-green-500/10",
    icon: CheckCircle
  },
  bevestigd: { 
    label: "Bevestigd", 
    color: "text-purple-400",
    bgColor: "bg-purple-500/10",
    icon: CheckCircle
  },
};

// Dummy data for ClientData interface
const dummyClientData = [
  {
    id: "1",
    first_name: "Jan",
    last_name: "Jansen",
    contract_end_date: "2024-12-31",
    contract_status: "completed",
    current_status: "Out Of Care",
    departure_reason: "volgens_plan",
    discharge_type: "regular",
    follow_up_plan: "Maandelijks contact met mentor, doorverwijzing naar sociale werkplaats",
    scheduled_status: "completed",
    status_change_date: "2024-01-15",
    status_change_reason: "Treatment completed successfully"
  },
  {
    id: "2",
    first_name: "Maria",
    last_name: "de Vries",
    contract_end_date: "2024-11-30",
    contract_status: "terminated",
    current_status: "Out Of Care",
    departure_reason: "eenzijdig_client",
    discharge_type: "early",
    follow_up_plan: "Crisisplan beschikbaar, wekelijkse check-ins eerste maand",
    scheduled_status: "terminated",
    status_change_date: "2024-01-10",
    status_change_reason: "Client requested early termination"
  },
  {
    id: "3",
    first_name: "Peter",
    last_name: "Bakker",
    contract_end_date: "2024-10-31",
    contract_status: "completed",
    current_status: "Out Of Care",
    departure_reason: "overeenstemming",
    discharge_type: "mutual",
    follow_up_plan: "Verwijzing naar psycholoog voor nazorg, medicatie monitoring",
    scheduled_status: "completed",
    status_change_date: "2024-01-05",
    status_change_reason: "Mutual agreement on treatment completion"
  },
  {
    id: "4",
    first_name: "Sarah",
    last_name: "van Dijk",
    contract_end_date: "2024-09-30",
    contract_status: "terminated",
    current_status: "Out Of Care",
    departure_reason: "eenzijdig_aanbieder",
    discharge_type: "provider_decision",
    follow_up_plan: "Crisisinterventie team ingeschakeld, veiligheidsplan geactiveerd",
    scheduled_status: "terminated",
    status_change_date: "2024-01-01",
    status_change_reason: "Safety concerns requiring different care setting"
  },
  {
    id: "5",
    first_name: "Thomas",
    last_name: "Visser",
    contract_end_date: "2024-08-31",
    contract_status: "completed",
    current_status: "Out Of Care",
    departure_reason: "externe_omstandigheden",
    discharge_type: "external",
    follow_up_plan: "Herplaatsing in ander zorgsysteem, gegevensoverdracht compleet",
    scheduled_status: "completed",
    status_change_date: "2023-12-28",
    status_change_reason: "Client relocated to different region"
  },
  {
    id: "6",
    first_name: "Lisa",
    last_name: "Mulder",
    contract_end_date: "2024-07-31",
    contract_status: "completed",
    current_status: "Out Of Care",
    departure_reason: "volgens_plan",
    discharge_type: "regular",
    follow_up_plan: "Zelfhulpgroep participatie, wekelijkse coaching sessies",
    scheduled_status: "completed",
    status_change_date: "2023-12-15",
    status_change_reason: "Treatment goals achieved"
  },
  {
    id: "7",
    first_name: "David",
    last_name: "Smit",
    contract_end_date: "2024-06-30",
    contract_status: "terminated",
    current_status: "Out Of Care",
    departure_reason: "eenzijdig_client",
    discharge_type: "early",
    follow_up_plan: "Contact informatie crisisdienst, follow-up na 2 weken",
    scheduled_status: "terminated",
    status_change_date: "2023-11-30",
    status_change_reason: "Client decided to pursue alternative treatment"
  }
];

interface UitstroomDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  uitstroom?: any;
  onSuccess?: () => void;
}

export function UitstroomDialog({
  open,
  onOpenChange,
  uitstroom,
  onSuccess,
}: UitstroomDialogProps) {
  const { enqueueSnackbar } = useSnackbar();
  const [isSaving, setIsSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [clientId, setClientId] = useState<string | null>(uitstroom?.id || null);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [clientSearchQuery, setClientSearchQuery] = useState("");
  const [filteredClients, setFilteredClients] = useState(dummyClientData);
  const [showClientList, setShowClientList] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: uitstroom || {
      clientNaam: "",
      uitstroomDatum: new Date().toISOString().split('T')[0],
      reden: "volgens_plan",
      naarOrganisatie: "",
      coordinator: "",
      status: "in_behandeling",
      afsluitRapport: "",
      evaluatie: "",
      opmerkingen: "",
    },
  });

  useEffect(() => {
    if (uitstroom?.id) {
      setClientId(uitstroom.id);
      const client = dummyClientData.find(c => c.id === uitstroom.id);
      if (client) {
        form.setValue('clientNaam', `${client.first_name} ${client.last_name}`);
      }
    } else {
      setClientId(null);
    }
  }, [uitstroom, form]);

  const redenValue = form.watch("reden");
  const showOpmerkingen = redenValue === "anders";

  useEffect(() => {
    if (clientSearchQuery) {
      const filtered = dummyClientData.filter(client => {
        const fullName = `${client.first_name} ${client.last_name}`.toLowerCase();
        return fullName.includes(clientSearchQuery.toLowerCase());
      });
      setFilteredClients(filtered);
      setShowClientList(true);
    } else {
      setFilteredClients(dummyClientData.slice(0, 3));
    }
  }, [clientSearchQuery]);

  const handleClientSelect = (clientId: string, clientName: string) => {
    setClientId(clientId);
    form.setValue('clientNaam', clientName);
    setShowClientList(false);
    setClientSearchQuery(clientName);
  };

  const findClientByName = async (clientName: string): Promise<string | null> => {
    try {
      // In real implementation, this would be an API call
      const found = dummyClientData.find(client => {
        const fullName = `${client.first_name} ${client.last_name}`.trim();
        return fullName.toLowerCase() === clientName.trim().toLowerCase();
      });
      return found ? found.id : null;
    } catch (error) {
      console.error('Error finding client:', error);
      return null;
    }
  };

  const uploadDocuments = async (): Promise<string[]> => {
    if (uploadedFiles.length === 0) return [];

    const attachmentIds: string[] = [];
    // Simulate file upload - in real app this would be API calls
    for (const file of uploadedFiles) {
      await new Promise(resolve => setTimeout(resolve, 500)); // Simulate upload
      attachmentIds.push(`attachment-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`);
    }
    return attachmentIds;
  };

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      setIsSaving(true);

      let targetClientId = clientId;

      if (!targetClientId) {
        targetClientId = await findClientByName(values.clientNaam);
        if (!targetClientId) {
          throw new Error(`Cliënt "${values.clientNaam}" niet gevonden. Controleer de naam of selecteer een cliënt uit de lijst.`);
        }
      }

      const documentIds = await uploadDocuments();

      await new Promise(resolve => setTimeout(resolve, 800)); // Simulate API call

      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        enqueueSnackbar(`Uitstroom voor ${values.clientNaam} is succesvol ${uitstroom ? "bijgewerkt" : "geregistreerd"}.`, { variant: "success" });
        onOpenChange(false);
        form.reset();
        setUploadedFiles([]);
        setClientSearchQuery("");
        setShowClientList(false);
        onSuccess?.();
        setIsSaving(false);
      }, 1500);
    } catch (error: any) {
      console.error('Error saving uitstroom:', error);
      enqueueSnackbar(
        error?.message || "Kon uitstroom niet opslaan",
        { variant: "error" }
      );
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto bg-gradient-to-br from-slate-900 to-slate-950 border-slate-800">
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
                  {uitstroom ? "Uitstroom bijgewerkt!" : "Uitstroom geregistreerd!"}
                </h3>
                <p className="text-slate-400">
                  {uitstroom 
                    ? `De uitstroom voor ${form.getValues().clientNaam} is bijgewerkt.`
                    : `De uitstroom voor ${form.getValues().clientNaam} is geregistreerd.`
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
                  <div className="p-2.5 rounded-xl bg-gradient-to-r from-red-500/20 to-orange-500/20">
                    <FileText className="w-6 h-6 text-red-400" />
                  </div>
                  <div>
                    <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-white to-red-200 bg-clip-text text-transparent">
                      {uitstroom ? "Uitstroom bewerken" : "Nieuwe uitstroom"}
                    </DialogTitle>
                    <DialogDescription className="text-slate-400 mt-1">
                      {uitstroom
                        ? "Bewerk de gegevens van de uitstroom"
                        : "Registreer een cliënt die uit zorg gaat"
                      }
                    </DialogDescription>
                  </div>
                </div>
              </DialogHeader>

              <Separator className="bg-slate-800" />

              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  {/* Client Selection */}
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="space-y-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-blue-400" />
                        <FormLabel className="text-sm font-medium text-slate-300">
                          Cliënt Naam *
                        </FormLabel>
                      </div>
                      
                      <div className="relative">
                        <Input 
                          placeholder="Zoek cliënt op naam..." 
                          value={clientSearchQuery}
                          onChange={(e) => {
                            setClientSearchQuery(e.target.value);
                            if (!uitstroom?.id) {
                              form.setValue('clientNaam', e.target.value);
                            }
                          }}
                          className="bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500 h-11 pl-10"
                          disabled={!!uitstroom?.id || isSaving}
                        />
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                        
                        {showClientList && filteredClients.length > 0 && (
                          <div className="absolute z-10 w-full mt-1 bg-slate-900 border border-slate-800 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                            {filteredClients.map((client) => (
                              <button
                                key={client.id}
                                type="button"
                                className="w-full text-left p-3 hover:bg-slate-800 border-b border-slate-800 last:border-b-0 transition-colors"
                                onClick={() => handleClientSelect(
                                  client.id, 
                                  `${client.first_name} ${client.last_name}`
                                )}
                              >
                                <div className="flex items-center justify-between">
                                  <span className="text-white font-medium">
                                    {client.first_name} {client.last_name}
                                  </span>
                                  <Badge 
                                    variant="outline" 
                                    className={`${client.contract_status === 'completed' ? 'border-green-500/30 text-green-400' : 'border-red-500/30 text-red-400'} text-xs`}
                                  >
                                    {client.contract_status === 'completed' ? 'Afgerond' : 'Beëindigd'}
                                  </Badge>
                                </div>
                                <p className="text-xs text-slate-400 mt-1">
                                  Laatste status: {new Date(client.status_change_date).toLocaleDateString('nl-NL')}
                                </p>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                      
                      {uitstroom?.id && (
                        <div className="p-3 bg-gradient-to-r from-green-500/10 to-emerald-500/10 rounded-lg border border-green-500/20">
                          <p className="text-sm text-green-400 flex items-center gap-2">
                            <CheckCircle className="h-4 w-4" />
                            Cliënt is geselecteerd uit de lijst
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Date and Coordinator */}
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="uitstroomDatum"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm font-medium text-slate-300">
                              <div className="flex items-center gap-2">
                                <Calendar className="h-4 w-4 text-blue-400" />
                                Uitstroomdatum *
                              </div>
                            </FormLabel>
                            <FormControl>
                              <Input 
                                type="date" 
                                {...field} 
                                className="bg-slate-800/50 border-slate-700 text-white h-11 [color-scheme:dark]"
                                disabled={isSaving}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="coordinator"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm font-medium text-slate-300">
                              <div className="flex items-center gap-2">
                                <User className="h-4 w-4 text-blue-400" />
                                Coördinator *
                              </div>
                            </FormLabel>
                            <Select 
                              onValueChange={field.onChange} 
                              defaultValue={field.value}
                              disabled={isSaving}
                            >
                              <FormControl>
                                <SelectTrigger className="bg-slate-800/50 border-slate-700 text-white h-11">
                                  <SelectValue placeholder="Selecteer coördinator" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent className="bg-slate-900 border-slate-800">
                                <SelectItem value="Dr. Sarah van der Berg" className="text-white hover:bg-slate-800">
                                  Dr. Sarah van der Berg
                                </SelectItem>
                                <SelectItem value="Dr. Mohammed El-Amin" className="text-white hover:bg-slate-800">
                                  Dr. Mohammed El-Amin
                                </SelectItem>
                                <SelectItem value="Drs. Linda Bakker" className="text-white hover:bg-slate-800">
                                  Drs. Linda Bakker
                                </SelectItem>
                                <SelectItem value="Dr. Thomas de Vries" className="text-white hover:bg-slate-800">
                                  Dr. Thomas de Vries
                                </SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    {/* Reason and Status */}
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="reden"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm font-medium text-slate-300">
                              Reden van Uitstroom *
                            </FormLabel>
                            <Select 
                              onValueChange={field.onChange} 
                              defaultValue={field.value}
                              disabled={isSaving}
                            >
                              <FormControl>
                                <SelectTrigger className="bg-slate-800/50 border-slate-700 text-white h-11">
                                  <SelectValue />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent className="bg-slate-900 border-slate-800">
                                {Object.entries(redenConfig).map(([key, config]) => {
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
                        name="status"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm font-medium text-slate-300">
                              Status *
                            </FormLabel>
                            <Select 
                              onValueChange={field.onChange} 
                              defaultValue={field.value}
                              disabled={isSaving}
                            >
                              <FormControl>
                                <SelectTrigger className="bg-slate-800/50 border-slate-700 text-white h-11">
                                  <SelectValue />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent className="bg-slate-900 border-slate-800">
                                {Object.entries(statusConfig).map(([key, config]) => {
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
                    </div>

                    {/* Additional Organization */}
                    <FormField
                      control={form.control}
                      name="naarOrganisatie"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-medium text-slate-300">
                            <div className="flex items-center gap-2">
                              <Building2 className="h-4 w-4 text-blue-400" />
                              Naar Organisatie
                            </div>
                          </FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="Naam van nieuwe zorgaanbieder..." 
                              {...field} 
                              className="bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500 h-11"
                              disabled={isSaving}
                            />
                          </FormControl>
                          <FormDescription className="text-slate-500 text-xs">
                            Vul in als de cliënt naar een andere organisatie gaat
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Remarks if reason is "anders" */}
                    {showOpmerkingen && (
                      <FormField
                        control={form.control}
                        name="opmerkingen"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm font-medium text-slate-300">
                              <div className="flex items-center gap-2">
                                <AlertTriangle className="h-4 w-4 text-amber-400" />
                                Toelichting *
                              </div>
                            </FormLabel>
                            <FormControl>
                              <Textarea 
                                placeholder="Geef een toelichting bij de uitstroomreden..."
                                className="min-h-[100px] bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500 resize-none"
                                {...field} 
                                disabled={isSaving}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    )}

                    {/* Closing Report */}
                    <FormField
                      control={form.control}
                      name="afsluitRapport"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-medium text-slate-300">
                            <div className="flex items-center gap-2">
                              <FileText className="h-4 w-4 text-blue-400" />
                              Afsluitrapport
                            </div>
                          </FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Samenvatting van het zorgtraject, bereikte doelen, aanbevelingen..."
                              className="min-h-[120px] bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500 resize-none"
                              {...field} 
                              disabled={isSaving}
                            />
                          </FormControl>
                          <FormDescription className="text-slate-500 text-xs">
                            Dit rapport wordt toegevoegd aan het cliëntdossier
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Evaluation */}
                    <FormField
                      control={form.control}
                      name="evaluatie"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-medium text-slate-300">
                            Evaluatie
                          </FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Evaluatie van de uitstroom (optioneel, vaak na 3 maanden)..."
                              className="min-h-[80px] bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500 resize-none"
                              {...field} 
                              disabled={isSaving}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </motion.div>

                  {/* Document Upload */}
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="space-y-4"
                  >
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
                            onClick={() => document.getElementById('uitstroom-documents-upload')?.click()}
                            variant="outline"
                            className="border-blue-500/30 text-blue-400 hover:text-white hover:bg-blue-500/10"
                            disabled={isSaving}
                          >
                            <Upload className="h-4 w-4 mr-2" />
                            Kies bestanden
                          </Button>
                          <input
                            id="uitstroom-documents-upload"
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
                            disabled={isSaving}
                          />
                          
                          {uploadedFiles.length > 0 && (
                            <Button
                              type="button"
                              onClick={() => setUploadedFiles([])}
                              variant="outline"
                              className="border-red-500/30 text-red-400 hover:text-white hover:bg-red-500/10"
                              disabled={isSaving}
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
                                  disabled={isSaving}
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
                    transition={{ delay: 0.3 }}
                    className="bg-gradient-to-r from-red-500/10 to-orange-500/10 border border-red-500/20 rounded-xl p-4"
                  >
                    <div className="flex items-start gap-3">
                      <Zap className="h-5 w-5 text-red-400 flex-shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <p className="font-medium text-white">Uitstroom Checklist</p>
                        <ul className="text-sm text-slate-400 space-y-1">
                          <li className="flex items-center gap-2">
                            <CheckCircle className="h-3.5 w-3.5 text-green-400" />
                            Alle financiële afwikkelingen zijn geregeld
                          </li>
                          <li className="flex items-center gap-2">
                            <CheckCircle className="h-3.5 w-3.5 text-green-400" />
                            Medicatieoverdracht is voltooid
                          </li>
                          <li className="flex items-center gap-2">
                            <CheckCircle className="h-3.5 w-3.5 text-green-400" />
                            Nazorgplan is opgesteld en besproken
                          </li>
                          <li className="flex items-center gap-2">
                            <CheckCircle className="h-3.5 w-3.5 text-green-400" />
                            Cliënt heeft kopie van afsluitrapport ontvangen
                          </li>
                        </ul>
                      </div>
                    </div>
                  </motion.div>

                  {/* Action Buttons */}
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="flex justify-end gap-3 pt-2"
                  >
                    <Button
                      type="button"
                      onClick={() => onOpenChange(false)}
                      variant="outline"
                      disabled={isSaving}
                      className="border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 px-6 h-11"
                    >
                      <XCircle className="h-4 w-4 mr-2" />
                      Annuleren
                    </Button>
                    <Button
                      type="submit"
                      disabled={isSaving}
                      className="bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white px-6 h-11 relative overflow-hidden group"
                    >
                      <span className="relative z-10 flex items-center">
                        <CheckCircle className="h-4 w-4 mr-2" />
                        {isSaving ? 'Bezig met opslaan...' : (uitstroom ? 'Opslaan' : 'Registreren')}
                      </span>
                      {isSaving && (
                        <motion.div
                          className="absolute inset-0 bg-gradient-to-r from-red-600 to-orange-600"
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