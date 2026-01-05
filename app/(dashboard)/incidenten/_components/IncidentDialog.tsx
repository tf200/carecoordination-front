"use client";

import { useState, useEffect, useCallback } from "react";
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
import { Separator } from "@/components/ui/separator";
import {
  Calendar, Clock, User, MapPin, FileText, AlertTriangle,
  Shield, Pill, Activity, CheckCircle, Sparkles, Loader2, Search, HelpCircle
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useSnackbar } from "notistack";

// Import types
import {
  IncidentType,
  IncidentSeverity,
  IncidentStatus,
  IncidentTypeLabels,
  IncidentSeverityLabels,
  IncidentStatusLabels,
  Incident,
} from "../types";

// Import services
import { createIncident, updateIncident, getIncident } from "@/lib/services/incidents";
import { getInCareClients } from "@/lib/services/in-care";
import { getLocations } from "@/lib/services/locations";
import { getEmployees } from "@/lib/services/employees";
import { InCareClient, getFullName } from "@/app/(dashboard)/inzorg/types";

// Type config for UI
const typeConfig: Record<IncidentType, {
  label: string;
  icon: typeof AlertTriangle;
  color: string;
  bgColor: string;
}> = {
  aggression: {
    label: IncidentTypeLabels.aggression,
    icon: AlertTriangle,
    color: "text-red-400",
    bgColor: "bg-red-500/10"
  },
  medical_emergency: {
    label: IncidentTypeLabels.medical_emergency,
    icon: Pill,
    color: "text-blue-400",
    bgColor: "bg-blue-500/10"
  },
  safety_concern: {
    label: IncidentTypeLabels.safety_concern,
    icon: Shield,
    color: "text-orange-400",
    bgColor: "bg-orange-500/10"
  },
  unwanted_behavior: {
    label: IncidentTypeLabels.unwanted_behavior,
    icon: Activity,
    color: "text-purple-400",
    bgColor: "bg-purple-500/10"
  },
  other: {
    label: IncidentTypeLabels.other,
    icon: HelpCircle,
    color: "text-muted-foreground",
    bgColor: "bg-muted/10"
  },
};

const severityConfig: Record<IncidentSeverity, {
  label: string;
  color: string;
  bgColor: string;
}> = {
  minor: {
    label: IncidentSeverityLabels.minor,
    color: "text-green-400",
    bgColor: "bg-green-500/10"
  },
  moderate: {
    label: IncidentSeverityLabels.moderate,
    color: "text-amber-400",
    bgColor: "bg-amber-500/10"
  },
  severe: {
    label: IncidentSeverityLabels.severe,
    color: "text-red-400",
    bgColor: "bg-red-500/10"
  },
};

const statusConfig: Record<IncidentStatus, {
  label: string;
  color: string;
  bgColor: string;
}> = {
  pending: {
    label: IncidentStatusLabels.pending,
    color: "text-blue-400",
    bgColor: "bg-blue-500/10"
  },
  under_investigation: {
    label: IncidentStatusLabels.under_investigation,
    color: "text-amber-400",
    bgColor: "bg-amber-500/10"
  },
  completed: {
    label: IncidentStatusLabels.completed,
    color: "text-green-400",
    bgColor: "bg-green-500/10"
  },
};

const formSchema = z.object({
  clientId: z.string().min(1, "Selecteer een cliënt"),
  coordinatorId: z.string().min(1, "Selecteer een coördinator"),
  locationId: z.string().min(1, "Selecteer een locatie"),
  incidentDate: z.string().min(1, "Datum is verplicht"),
  incidentTime: z.string().min(1, "Tijd is verplicht"),
  incidentType: z.enum(["aggression", "medical_emergency", "safety_concern", "unwanted_behavior", "other"] as const),
  incidentSeverity: z.enum(["minor", "moderate", "severe"] as const),
  incidentDescription: z.string().min(20, "Beschrijving moet minimaal 20 karakters bevatten"),
  actionTaken: z.string().min(10, "Beschrijf de genomen actie"),
  otherParties: z.string().optional(),
  status: z.enum(["pending", "under_investigation", "completed"] as const),
});

interface Location {
  id: string;
  name: string;
}

interface Employee {
  id: string;
  firstName: string;
  lastName: string;
}

interface IncidentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  incident?: Incident;
  onSuccess?: () => void;
}

export function IncidentDialog({
  open,
  onOpenChange,
  incident,
  onSuccess,
}: IncidentDialogProps) {
  const { enqueueSnackbar } = useSnackbar();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  // Data for dropdowns
  const [clients, setClients] = useState<InCareClient[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [fetchingDetails, setFetchingDetails] = useState(false);

  // Search states
  const [clientSearch, setClientSearch] = useState("");
  const [showClientList, setShowClientList] = useState(false);
  const [selectedClient, setSelectedClient] = useState<InCareClient | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      clientId: "",
      coordinatorId: "",
      locationId: "",
      incidentDate: new Date().toISOString().split('T')[0],
      incidentTime: new Date().toTimeString().slice(0, 5),
      incidentType: "aggression",
      incidentSeverity: "moderate",
      incidentDescription: "",
      actionTaken: "",
      otherParties: "",
      status: "pending",
    },
  });

  // Load dropdown data
  const loadData = useCallback(async () => {
    try {
      setLoadingData(true);
      const [clientsRes, locationsRes, employeesRes] = await Promise.all([
        getInCareClients({ page: 1, page_size: 100 }),
        getLocations({ page: 1, page_size: 100 }),
        getEmployees({ page: 1, page_size: 100 }),
      ]);
      setClients(clientsRes.data || []);
      setLocations(locationsRes.data || []);
      setEmployees(employeesRes.data || []);
    } catch (error) {
      console.error("Error loading data:", error);
      enqueueSnackbar("Fout bij laden van gegevens", { variant: "error" });
    } finally {
      setLoadingData(false);
    }
  }, [enqueueSnackbar]);

  useEffect(() => {
    if (open) {
      loadData();
      setSuccess(false);

      if (incident) {
        const fetchDetails = async () => {
          try {
            setFetchingDetails(true);
            const detailedIncident = await getIncident(incident.id);

            form.reset({
              clientId: detailedIncident.clientId,
              coordinatorId: detailedIncident.coordinatorId,
              locationId: detailedIncident.locationId,
              // Parse date - handle both ISO format and YYYY-MM-DD
              incidentDate: detailedIncident.incidentDate?.includes('T')
                ? detailedIncident.incidentDate.split('T')[0]
                : detailedIncident.incidentDate,
              // Format time to HH:MM (remove seconds if present)
              incidentTime: detailedIncident.incidentTime?.slice(0, 5) || "",
              incidentType: detailedIncident.incidentType as any,
              incidentSeverity: detailedIncident.incidentSeverity as any,
              incidentDescription: detailedIncident.incidentDescription,
              actionTaken: detailedIncident.actionTaken,
              otherParties: detailedIncident.otherParties || "",
              status: detailedIncident.status as any,
            });

            // Set selected client for UI display
            const client = clients.find(c => c.id === detailedIncident.clientId);
            if (client) {
              setSelectedClient(client);
              setClientSearch(getFullName(client));
            } else if (detailedIncident.clientFirstName && detailedIncident.clientLastName) {
              // Fallback if client list isn't fully loaded or client not found, mock a client obj for display
              setSelectedClient({
                id: detailedIncident.clientId,
                firstName: detailedIncident.clientFirstName,
                lastName: detailedIncident.clientLastName,
                locationName: detailedIncident.locationName,
                // Add other required fields with dummy values if needed or make types optional
                locationId: detailedIncident.locationId,
                coordinatorId: detailedIncident.coordinatorId,
                dateOfBirth: "",
                careType: "",
                status: "active"
              } as any);
              setClientSearch(`${detailedIncident.clientFirstName} ${detailedIncident.clientLastName}`);
            }

          } catch (error) {
            console.error("Error fetching incident details:", error);
            enqueueSnackbar("Kon incident details niet ophalen", { variant: "error" });
          } finally {
            setFetchingDetails(false);
          }
        };

        if (clients.length > 0) {
          fetchDetails();
        } else {
          // Wait for clients to load? create dependency or just run it?
          // loadData is async. fetchDetails depends on 'clients' for perfect mapping but we can fetch incident concurrently.
          // We can run fetchDetails independent of loadData, but proper client mapping requires clients list.
          // But we can trigger it. 
          fetchDetails();
        }
      } else {
        form.reset({
          clientId: "",
          coordinatorId: "",
          locationId: "",
          incidentDate: new Date().toISOString().split('T')[0],
          incidentTime: new Date().toTimeString().slice(0, 5),
          incidentType: "aggression",
          incidentSeverity: "moderate",
          incidentDescription: "",
          actionTaken: "",
          otherParties: "",
          status: "pending",
        });
        setSelectedClient(null);
        setClientSearch("");
      }
      setSuccess(false);
    }
  }, [open, incident, form, loadData]);

  // Filter clients based on search
  const filteredClients = clients.filter(client => {
    const fullName = getFullName(client).toLowerCase();
    return fullName.includes(clientSearch.toLowerCase());
  });

  const handleClientSelect = (client: InCareClient) => {
    setSelectedClient(client);
    form.setValue('clientId', client.id);
    form.setValue('locationId', client.locationId);
    form.setValue('coordinatorId', client.coordinatorId);
    setShowClientList(false);
    setClientSearch(getFullName(client));
  };

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      setIsSubmitting(true);

      if (incident) {
        // Ensure time is in HH:MM format
        const formattedTime = values.incidentTime.slice(0, 5);

        await updateIncident(incident.id, {
          coordinatorId: values.coordinatorId,
          locationId: values.locationId,
          incidentDate: values.incidentDate,
          incidentTime: formattedTime,
          incidentType: values.incidentType,
          incidentSeverity: values.incidentSeverity,
          incidentDescription: values.incidentDescription,
          actionTaken: values.actionTaken,
          otherParties: values.otherParties || undefined,
          status: values.status,
        });
      } else {
        await createIncident({
          clientId: values.clientId,
          coordinatorId: values.coordinatorId,
          locationId: values.locationId,
          incidentDate: values.incidentDate,
          incidentTime: values.incidentTime,
          incidentType: values.incidentType,
          incidentSeverity: values.incidentSeverity,
          incidentDescription: values.incidentDescription,
          actionTaken: values.actionTaken,
          otherParties: values.otherParties || undefined,
          status: values.status,
        });
      }

      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        enqueueSnackbar(
          `Incident voor ${selectedClient ? getFullName(selectedClient) : 'cliënt'} is succesvol geregistreerd.`,
          { variant: "success" }
        );
        onOpenChange(false);
        form.reset();
        setSelectedClient(null);
        setClientSearch("");
        onSuccess?.();
        setIsSubmitting(false);
      }, 1500);
    } catch (error: any) {
      console.error('Error creating incident:', error);
      enqueueSnackbar(
        error?.response?.data?.message || error?.message || "Kon incident niet registreren",
        { variant: "error" }
      );
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto bg-card border-border">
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
                <h3 className="text-2xl font-bold text-foreground">
                  {incident ? "Incident bijgewerkt!" : "Incident geregistreerd!"}
                </h3>
                <p className="text-muted-foreground">
                  Het incident is succesvol opgeslagen.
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
                    <DialogTitle className="text-2xl font-bold text-foreground">
                      {incident ? "Incident bewerken" : "Nieuw incident registreren"}
                    </DialogTitle>
                    <DialogDescription className="text-muted-foreground mt-1">
                      {incident
                        ? "Bewerk de incidentgegevens"
                        : "Registreer een nieuw incident voor een cliënt in zorg"
                      }
                    </DialogDescription>
                  </div>
              </DialogHeader>

              <Separator className="bg-border" />

              {loadingData || fetchingDetails ? (
                <div className="py-12 text-center">
                  <Loader2 className="h-8 w-8 text-orange-400 animate-spin mx-auto mb-4" />
                  <p className="text-muted-foreground">Gegevens laden...</p>
                </div>
              ) : (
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
                          <FormLabel className="text-sm font-medium text-foreground">
                            Selecteer Cliënt *
                          </FormLabel>
                        </div>

                        <div className="relative">
                          <Input
                            placeholder="Zoek cliënt op naam..."
                            value={clientSearch}
                            onChange={(e) => setClientSearch(e.target.value)}
                            onFocus={() => setShowClientList(true)}
                            className="bg-muted/50 border-input text-foreground placeholder:text-muted-foreground h-11 pl-10"
                            disabled={isSubmitting}
                          />
                          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />

                          {showClientList && filteredClients.length > 0 && (
                            <div className="absolute z-10 w-full mt-1 bg-popover border border-border rounded-lg shadow-lg max-h-60 overflow-y-auto">
                              {filteredClients.slice(0, 10).map((client) => (
                                <button
                                  key={client.id}
                                  type="button"
                                  className="w-full text-left p-3 hover:bg-accent hover:text-accent-foreground border-b border-border last:border-b-0 transition-colors"
                                  onClick={() => handleClientSelect(client)}
                                >
                                  <div className="flex items-center justify-between">
                                    <span className="text-foreground font-medium">
                                      {getFullName(client)}
                                    </span>
                                    <span className="text-xs text-muted-foreground">
                                      {client.locationName}
                                    </span>
                                  </div>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>

                        {selectedClient && (
                          <div className="p-3 bg-gradient-to-r from-green-500/10 to-emerald-500/10 rounded-lg border border-green-500/20">
                            <p className="text-sm text-green-400 flex items-center gap-2">
                              <CheckCircle className="h-4 w-4" />
                              Cliënt: {getFullName(selectedClient)} - {selectedClient.locationName}
                            </p>
                          </div>
                        )}

                        {form.formState.errors.clientId && (
                          <p className="text-sm text-red-400">{form.formState.errors.clientId.message}</p>
                        )}
                      </div>

                      {/* Date and Time */}
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="incidentDate"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-sm font-medium text-foreground">
                                <div className="flex items-center gap-2">
                                  <Calendar className="h-4 w-4 text-blue-400" />
                                  Datum *
                                </div>
                              </FormLabel>
                              <FormControl>
                                <Input
                                  type="date"
                                  {...field}
                                  className="bg-muted/50 border-input text-foreground h-11"
                                  disabled={isSubmitting}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="incidentTime"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-sm font-medium text-foreground">
                                <div className="flex items-center gap-2">
                                  <Clock className="h-4 w-4 text-blue-400" />
                                  Tijd *
                                </div>
                              </FormLabel>
                              <FormControl>
                                <Input
                                  type="time"
                                  {...field}
                                  className="bg-muted/50 border-input text-foreground h-11"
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
                          name="incidentType"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-sm font-medium text-foreground">
                                Type Incident *
                              </FormLabel>
                              <Select
                                onValueChange={field.onChange}
                                defaultValue={field.value}
                                disabled={isSubmitting}
                              >
                                <FormControl>
                                  <SelectTrigger className="bg-muted/50 border-input text-foreground h-11">
                                    <SelectValue placeholder="Selecteer type" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent className="bg-popover border-border">
                                  {Object.entries(typeConfig).map(([key, config]) => {
                                    const Icon = config.icon;
                                    return (
                                      <SelectItem
                                        key={key}
                                        value={key}
                                        className="text-foreground hover:bg-accent hover:text-accent-foreground"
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
                          name="incidentSeverity"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-sm font-medium text-foreground">
                                Ernst *
                              </FormLabel>
                              <Select
                                onValueChange={field.onChange}
                                defaultValue={field.value}
                                disabled={isSubmitting}
                              >
                                <FormControl>
                                  <SelectTrigger className="bg-muted/50 border-input text-foreground h-11">
                                    <SelectValue placeholder="Selecteer ernst" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent className="bg-popover border-border">
                                  {Object.entries(severityConfig).map(([key, config]) => (
                                    <SelectItem
                                      key={key}
                                      value={key}
                                      className="text-foreground hover:bg-accent hover:text-accent-foreground"
                                    >
                                      <div className="flex items-center gap-2">
                                        <div className={`w-2 h-2 rounded-full ${config.bgColor.replace('/10', '')}`} />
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

                      {/* Location and Coordinator */}
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="locationId"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-sm font-medium text-foreground">
                                <div className="flex items-center gap-2">
                                  <MapPin className="h-4 w-4 text-blue-400" />
                                  Locatie *
                                </div>
                              </FormLabel>
                              <Select
                                onValueChange={field.onChange}
                                value={field.value}
                                disabled={isSubmitting}
                              >
                                <FormControl>
                                  <SelectTrigger className="bg-muted/50 border-input text-foreground h-11">
                                    <SelectValue placeholder="Selecteer locatie" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent className="bg-popover border-border">
                                  {locations.map((location) => (
                                    <SelectItem
                                      key={location.id}
                                      value={location.id}
                                      className="text-foreground hover:bg-accent hover:text-accent-foreground"
                                    >
                                      {location.name}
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
                          name="coordinatorId"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-sm font-medium text-foreground">
                                <div className="flex items-center gap-2">
                                  <User className="h-4 w-4 text-blue-400" />
                                  Coördinator *
                                </div>
                              </FormLabel>
                              <Select
                                onValueChange={field.onChange}
                                value={field.value}
                                disabled={isSubmitting}
                              >
                                <FormControl>
                                  <SelectTrigger className="bg-muted/50 border-input text-foreground h-11">
                                    <SelectValue placeholder="Selecteer coördinator" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent className="bg-popover border-border">
                                  {employees.map((employee) => (
                                    <SelectItem
                                      key={employee.id}
                                      value={employee.id}
                                      className="text-foreground hover:bg-accent hover:text-accent-foreground"
                                    >
                                      {employee.firstName} {employee.lastName}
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
                        name="incidentDescription"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm font-medium text-foreground">
                              <div className="flex items-center gap-2">
                                <FileText className="h-4 w-4 text-blue-400" />
                                Beschrijving Incident *
                              </div>
                            </FormLabel>
                            <FormControl>
                              <Textarea
                                placeholder="Gedetailleerde beschrijving van het incident..."
                                className="min-h-[100px] bg-muted/50 border-input text-foreground placeholder:text-muted-foreground resize-none"
                                {...field}
                                disabled={isSubmitting}
                              />
                            </FormControl>
                            <FormDescription className="text-muted-foreground text-xs">
                              Minimaal 20 karakters
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {/* Action Taken */}
                      <FormField
                        control={form.control}
                        name="actionTaken"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm font-medium text-foreground">
                              <div className="flex items-center gap-2">
                                <Shield className="h-4 w-4 text-green-400" />
                                Genomen Actie *
                              </div>
                            </FormLabel>
                            <FormControl>
                              <Textarea
                                placeholder="Beschrijf de direct genomen actie..."
                                className="min-h-[80px] bg-muted/50 border-input text-foreground placeholder:text-muted-foreground resize-none"
                                {...field}
                                disabled={isSubmitting}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {/* Other Parties */}
                      <FormField
                        control={form.control}
                        name="otherParties"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm font-medium text-foreground">
                              Andere Betrokkenen
                            </FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Namen andere betrokkenen (optioneel)"
                                {...field}
                                className="bg-muted/50 border-input text-foreground placeholder:text-muted-foreground h-11"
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
                            <FormLabel className="text-sm font-medium text-foreground">
                              Status *
                            </FormLabel>
                            <Select
                              onValueChange={field.onChange}
                              defaultValue={field.value}
                              disabled={isSubmitting}
                            >
                              <FormControl>
                                <SelectTrigger className="bg-muted/50 border-input text-foreground h-11">
                                  <SelectValue />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent className="bg-popover border-border">
                                {Object.entries(statusConfig).map(([key, config]) => (
                                  <SelectItem
                                    key={key}
                                    value={key}
                                    className="text-foreground hover:bg-accent hover:text-accent-foreground"
                                  >
                                    <div className="flex items-center gap-2">
                                      <div className={`w-2 h-2 rounded-full ${config.bgColor.replace('/10', '')}`} />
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

                    {/* Submit Buttons */}
                    <div className="flex justify-end gap-3 pt-4">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                        className="border-border text-foreground hover:text-foreground hover:bg-accent"
                        disabled={isSubmitting}
                      >
                        Annuleren
                      </Button>
                      <Button
                        type="submit"
                        disabled={isSubmitting || !selectedClient}
                        className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white min-w-[160px]"
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            Bezig...
                          </>
                        ) : (
                          incident ? "Opslaan" : "Incident Registreren"
                        )}
                      </Button>
                    </div>
                  </form>
                </Form>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}