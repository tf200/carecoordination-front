"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { TimeInput } from "@/components/ui/time-input";
import { DatePickerInput } from "@/components/ui/date-picker-input";
import {
  Calendar,
  User,
  XCircle,
  CheckCircle,
  ChevronsUpDown,
  Check,
  FileText,
  Loader2,
  Plus,
  X,
  Target,
  Clock,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { getLocations } from "@/lib/services/locations";
import { getRegistrations } from "@/lib/services/registrations";
import { getEmployees } from "@/lib/services/employees";
import { createIntake, updateIntake, getIntake } from "@/lib/services/intakes";
import { Location } from "@/lib/types/locations";
import { Registration } from "@/lib/types/registrations";
import { Employee } from "@/lib/types/employees";
import { CreateIntakeRequest, Intake, GoalDTO } from "../types";

interface IntakeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  intake?: Intake;
  onSuccess?: () => void;
}

export function IntakeDialog({
  open,
  onOpenChange,
  intake,
  onSuccess,
}: IntakeDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const isEditMode = !!intake;

  // Form state
  const [formData, setFormData] = useState<Partial<CreateIntakeRequest>>({
    registrationFormId: "",
    intakeDate: "",
    intakeTime: "09:00",
    locationId: "",
    coordinatorId: "",
    mainProvider: "",
    familySituation: "",
    focusAreas: "",
    goals: [],
    limitations: "",
    notes: "",
    evaluationIntervalWeeks: 6,
  });

  // Searchable select states
  const [locationOpen, setLocationOpen] = useState(false);
  const [locationSearch, setLocationSearch] = useState("");
  const [locations, setLocations] = useState<Location[]>([]);
  const [locationsLoading, setLocationsLoading] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);

  const [registrationOpen, setRegistrationOpen] = useState(false);
  const [registrationSearch, setRegistrationSearch] = useState("");
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [registrationsLoading, setRegistrationsLoading] = useState(false);
  const [selectedRegistration, setSelectedRegistration] = useState<Registration | null>(null);

  const [coordinatorOpen, setCoordinatorOpen] = useState(false);
  const [coordinatorSearch, setCoordinatorSearch] = useState("");
  const [coordinators, setCoordinators] = useState<Employee[]>([]);
  const [coordinatorsLoading, setCoordinatorsLoading] = useState(false);
  const [selectedCoordinator, setSelectedCoordinator] = useState<Employee | null>(null);

  // Fetch locations
  const fetchLocations = useCallback(async (search: string) => {
    setLocationsLoading(true);
    try {
      const response = await getLocations({ search: search || undefined, page_size: 20 });
      setLocations(response.data || []);
    } catch (err) {
      console.error("Failed to fetch locations:", err);
      setLocations([]);
    } finally {
      setLocationsLoading(false);
    }
  }, []);

  // Fetch registrations (only those without an intake)
  const fetchRegistrations = useCallback(async (search: string) => {
    setRegistrationsLoading(true);
    try {
      const response = await getRegistrations({
        search: search || undefined,
        page_size: 20,
        intakeCompleted: false,
      });
      setRegistrations(response.data || []);
    } catch (err) {
      console.error("Failed to fetch registrations:", err);
      setRegistrations([]);
    } finally {
      setRegistrationsLoading(false);
    }
  }, []);

  // Fetch coordinators (employees)
  const fetchCoordinators = useCallback(async (search: string) => {
    setCoordinatorsLoading(true);
    try {
      const response = await getEmployees({ search: search || undefined, page_size: 20 });
      setCoordinators(response.data || []);
    } catch (err) {
      console.error("Failed to fetch coordinators:", err);
      setCoordinators([]);
    } finally {
      setCoordinatorsLoading(false);
    }
  }, []);

  // Debounced search effects
  useEffect(() => {
    const timer = setTimeout(() => {
      if (locationOpen) fetchLocations(locationSearch);
    }, 300);
    return () => clearTimeout(timer);
  }, [locationSearch, locationOpen, fetchLocations]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (registrationOpen) fetchRegistrations(registrationSearch);
    }, 300);
    return () => clearTimeout(timer);
  }, [registrationSearch, registrationOpen, fetchRegistrations]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (coordinatorOpen) fetchCoordinators(coordinatorSearch);
    }, 300);
    return () => clearTimeout(timer);
  }, [coordinatorSearch, coordinatorOpen, fetchCoordinators]);

  // Reset form when dialog opens/closes or load existing intake data
  useEffect(() => {
    if (!open) {
      setFormData({
        registrationFormId: "",
        intakeDate: "",
        intakeTime: "09:00",
        locationId: "",
        coordinatorId: "",
        mainProvider: "",
        familySituation: "",
        focusAreas: "",
        goals: [],
        limitations: "",
        notes: "",
        evaluationIntervalWeeks: 6,
      });
      setSelectedLocation(null);
      setSelectedRegistration(null);
      setSelectedCoordinator(null);
    } else if (intake) {
      // Load existing intake data for editing
      setIsLoading(true);
      getIntake(intake.id)
        .then((data) => {
          setFormData({
            registrationFormId: data.registrationFormId,
            intakeDate: data.intakeDate?.split('T')[0] || "",
            intakeTime: data.intakeTime || "09:00",
            locationId: data.locationId,
            coordinatorId: data.coordinatorId,
            mainProvider: data.mainProvider || "",
            familySituation: data.familySituation || "",
            focusAreas: data.focusAreas || "",
            goals: data.goals || [],
            limitations: data.limitations || "",
            notes: data.notes || "",
            evaluationIntervalWeeks: data.evaluationIntervalWeeks ?? 6,
          });
          // Set selected values for display
          setSelectedLocation({ id: data.locationId, name: data.locationName } as Location);
          setSelectedCoordinator({
            id: data.coordinatorId,
            firstName: data.coordinatorFirstName,
            lastName: data.coordinatorLastName,
          } as Employee);
        })
        .catch((err) => {
          console.error("Failed to load intake:", err);
          alert("Kon intake gegevens niet laden");
        })
        .finally(() => {
          setIsLoading(false);
        });
    }
  }, [open, intake]);

  const handleSubmit = async () => {
    // Validation
    if (!formData.locationId || !formData.coordinatorId ||
      !formData.intakeDate || !formData.intakeTime) {
      alert("Vul alle verplichte velden in");
      return;
    }

    // For create mode, registrationFormId is required
    if (!isEditMode && !formData.registrationFormId) {
      alert("Selecteer een aanmelding");
      return;
    }

    setIsSubmitting(true);

    try {
      if (isEditMode && intake) {
        // Update existing intake
        await updateIntake(intake.id, {
          intakeDate: formData.intakeDate!,
          intakeTime: formData.intakeTime!,
          locationId: formData.locationId!,
          coordinatorId: formData.coordinatorId!,
          mainProvider: formData.mainProvider || "",
          familySituation: formData.familySituation || "",
          focusAreas: formData.focusAreas || "",
          goals: formData.goals || [],
          limitations: formData.limitations || "",
          notes: formData.notes || "",
          evaluationIntervalWeeks: formData.evaluationIntervalWeeks,
        });
      } else {
        // Create new intake
        await createIntake({
          registrationFormId: formData.registrationFormId!,
          intakeDate: formData.intakeDate!,
          intakeTime: formData.intakeTime!,
          locationId: formData.locationId!,
          coordinatorId: formData.coordinatorId!,
          mainProvider: formData.mainProvider || "",
          familySituation: formData.familySituation || "",
          focusAreas: formData.focusAreas || "",
          goals: formData.goals || [],
          limitations: formData.limitations || "",
          notes: formData.notes || "",
          evaluationIntervalWeeks: formData.evaluationIntervalWeeks,
        });
      }

      onOpenChange(false);
      onSuccess?.();
    } catch (err: any) {
      console.error(`Failed to ${isEditMode ? 'update' : 'create'} intake:`, err);
      alert(err.response?.data?.message || `Kon intake niet ${isEditMode ? 'bijwerken' : 'aanmaken'}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto bg-background border-border">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <DialogHeader className="space-y-3">
            <DialogTitle className="text-2xl font-bold text-foreground">
              {intake ? "Intake Bewerken" : "Nieuwe Intake"}
            </DialogTitle>
            <DialogDescription className="text-muted-foreground">
              {intake
                ? "Bewerk de gegevens van de intake"
                : "Plan een nieuwe intake gesprek"}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 mt-4">
            {/* Client Selection */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-4">
                <div className="p-2 rounded-lg bg-gradient-to-r from-purple-500/20 to-pink-500/20">
                  <FileText className="h-5 w-5 text-purple-400" />
                </div>
                <h3 className="text-lg font-semibold text-foreground">Aanmelding Selecteren</h3>
              </div>

              <div className="space-y-2">
                <Label className="text-foreground">Aanmelding (Cliënt) *</Label>
                <Popover open={registrationOpen} onOpenChange={setRegistrationOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={registrationOpen}
                      className="w-full justify-between bg-muted border-input text-foreground hover:bg-accent hover:text-accent-foreground"
                    >
                      {selectedRegistration
                        ? `${selectedRegistration.firstName} ${selectedRegistration.lastName}`
                        : "Zoek en selecteer cliënt..."}
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-[400px] p-0 bg-popover border-border">
                    <Command className="bg-transparent">
                      <CommandInput
                        placeholder="Zoek op naam..."
                        value={registrationSearch}
                        onValueChange={setRegistrationSearch}
                        className="text-foreground"
                      />
                      <CommandList>
                        {registrationsLoading && registrations.length === 0 ? (
                          <div className="flex items-center justify-center py-6">
                            <Loader2 className="h-6 w-6 animate-spin text-purple-400" />
                          </div>
                        ) : (
                          <>
                            <CommandEmpty className="text-muted-foreground py-6 text-center">
                              Geen aanmeldingen gevonden
                            </CommandEmpty>
                            <CommandGroup>
                              {registrations.map((registration) => (
                                <CommandItem
                                  key={registration.id}
                                  value={`${registration.firstName} ${registration.lastName}`}
                                  onSelect={() => {
                                    setSelectedRegistration(registration);
                                    setFormData(prev => ({ ...prev, registrationFormId: registration.id }));
                                    setRegistrationOpen(false);
                                  }}
                                  className="text-foreground hover:bg-accent hover:text-accent-foreground"
                                >
                                  <Check
                                    className={cn(
                                      "mr-2 h-4 w-4",
                                      selectedRegistration?.id === registration.id ? "opacity-100" : "opacity-0"
                                    )}
                                  />
                                  <div className="flex flex-col">
                                    <span className="font-medium">{registration.firstName} {registration.lastName}</span>
                                    <span className="text-xs text-muted-foreground">BSN: {registration.bsn}</span>
                                  </div>
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          </>
                        )}
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            <Separator className="bg-border" />

            {/* Intake Details */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-4">
                <div className="p-2 rounded-lg bg-blue-500/20">
                  <Calendar className="h-5 w-5 text-blue-400" />
                </div>
                <h3 className="text-lg font-semibold text-foreground">Intake Details</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-foreground">Datum *</Label>
                  <DatePickerInput
                    value={formData.intakeDate ? new Date(formData.intakeDate) : undefined}
                    onChange={(date) => {
                      if (date) {
                        const year = date.getFullYear();
                        const month = String(date.getMonth() + 1).padStart(2, '0');
                        const day = String(date.getDate()).padStart(2, '0');
                        setFormData(prev => ({ ...prev, intakeDate: `${year}-${month}-${day}` }));
                      } else {
                        setFormData(prev => ({ ...prev, intakeDate: '' }));
                      }
                    }}
                    placeholder="Selecteer intake datum"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-foreground">Tijd *</Label>
                  <TimeInput
                    value={formData.intakeTime}
                    onChange={(time) => setFormData(prev => ({ ...prev, intakeTime: time }))}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-foreground">Locatie *</Label>
                  <Popover open={locationOpen} onOpenChange={setLocationOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={locationOpen}
                        className="w-full justify-between bg-muted border-input text-foreground hover:bg-accent hover:text-accent-foreground"
                      >
                        {selectedLocation
                          ? selectedLocation.name
                          : "Selecteer locatie..."}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-[300px] p-0 bg-popover border-border">
                      <Command className="bg-transparent">
                        <CommandInput
                          placeholder="Zoek locatie..."
                          value={locationSearch}
                          onValueChange={setLocationSearch}
                          className="text-foreground"
                        />
                        <CommandList>
                          {locationsLoading && locations.length === 0 ? (
                            <div className="flex items-center justify-center py-6">
                              <Loader2 className="h-6 w-6 animate-spin text-purple-400" />
                            </div>
                          ) : (
                            <>
                              <CommandEmpty className="text-muted-foreground py-6 text-center">
                                Geen locaties gevonden
                              </CommandEmpty>
                              <CommandGroup>
                                {locations.map((location) => (
                                  <CommandItem
                                    key={location.id}
                                    value={location.name}
                                    onSelect={() => {
                                      setSelectedLocation(location);
                                      setFormData(prev => ({ ...prev, locationId: location.id }));
                                      setLocationOpen(false);
                                    }}
                                    className="text-foreground hover:bg-accent hover:text-accent-foreground"
                                  >
                                    <Check
                                      className={cn(
                                        "mr-2 h-4 w-4",
                                        selectedLocation?.id === location.id ? "opacity-100" : "opacity-0"
                                      )}
                                    />
                                    <div className="flex flex-col">
                                      <span>{location.name}</span>
                                      <span className="text-xs text-muted-foreground">{location.address}</span>
                                    </div>
                                  </CommandItem>
                                ))}
                              </CommandGroup>
                            </>
                          )}
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                </div>

                <div className="space-y-2">
                  <Label className="text-foreground">Coördinator *</Label>
                  <Popover open={coordinatorOpen} onOpenChange={setCoordinatorOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={coordinatorOpen}
                        className="w-full justify-between bg-muted border-input text-foreground hover:bg-accent hover:text-accent-foreground"
                      >
                        {selectedCoordinator
                          ? `${selectedCoordinator.firstName} ${selectedCoordinator.lastName}`
                          : "Selecteer coördinator..."}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-[300px] p-0 bg-popover border-border">
                      <Command className="bg-transparent">
                        <CommandInput
                          placeholder="Zoek coördinator..."
                          value={coordinatorSearch}
                          onValueChange={setCoordinatorSearch}
                          className="text-foreground"
                        />
                        <CommandList>
                          {coordinatorsLoading && coordinators.length === 0 ? (
                            <div className="flex items-center justify-center py-6">
                              <Loader2 className="h-6 w-6 animate-spin text-purple-400" />
                            </div>
                          ) : (
                            <>
                              <CommandEmpty className="text-muted-foreground py-6 text-center">
                                Geen coördinatoren gevonden
                              </CommandEmpty>
                              <CommandGroup>
                                {coordinators.map((coordinator) => (
                                  <CommandItem
                                    key={coordinator.id}
                                    value={`${coordinator.firstName} ${coordinator.lastName}`}
                                    onSelect={() => {
                                      setSelectedCoordinator(coordinator);
                                      setFormData(prev => ({ ...prev, coordinatorId: coordinator.id }));
                                      setCoordinatorOpen(false);
                                    }}
                                    className="text-foreground hover:bg-accent hover:text-accent-foreground"
                                  >
                                    <Check
                                      className={cn(
                                        "mr-2 h-4 w-4",
                                        selectedCoordinator?.id === coordinator.id ? "opacity-100" : "opacity-0"
                                      )}
                                    />
                                    {coordinator.firstName} {coordinator.lastName}
                                  </CommandItem>
                                ))}
                              </CommandGroup>
                            </>
                          )}
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-foreground">Verwijzer</Label>
                  <Input
                    placeholder="Naam van de hoofdaanbieder..."
                    className="bg-muted border-input text-foreground"
                    value={formData.mainProvider}
                    onChange={(e) => setFormData(prev => ({ ...prev, mainProvider: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-foreground flex items-center gap-2">
                    Evaluatie Interval (weken)
                  </Label>
                  <Input
                    type="number"
                    min={1}
                    max={52}
                    placeholder="6"
                    className="bg-muted border-input text-foreground"
                    value={formData.evaluationIntervalWeeks ?? 6}
                    onChange={(e) => setFormData(prev => ({ ...prev, evaluationIntervalWeeks: parseInt(e.target.value) || 6 }))}
                  />
                  <p className="text-xs text-muted-foreground">
                    Aantal weken tussen evaluatiemomenten
                  </p>
                </div>
              </div>
            </div>

            <Separator className="bg-border" />

            {/* Additional Information */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-4">
                <div className="p-2 rounded-lg bg-green-500/20">
                  <User className="h-5 w-5 text-green-400" />
                </div>
                <h3 className="text-lg font-semibold text-foreground">Aanvullende Informatie</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-foreground">Gezinssituatie</Label>
                  <Textarea
                    placeholder="Beschrijf de gezinssituatie..."
                    className="min-h-[80px] bg-muted border-input text-foreground placeholder:text-muted-foreground"
                    value={formData.familySituation}
                    onChange={(e) => setFormData(prev => ({ ...prev, familySituation: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-foreground">Aandachtsgebieden</Label>
                  <Textarea
                    placeholder="Belangrijke aandachtsgebieden..."
                    className="min-h-[80px] bg-muted border-input text-foreground placeholder:text-muted-foreground"
                    value={formData.focusAreas}
                    onChange={(e) => setFormData(prev => ({ ...prev, focusAreas: e.target.value }))}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-foreground">Beperkingen</Label>
                <Textarea
                  placeholder="Eventuele beperkingen..."
                  className="min-h-[80px] bg-muted border-input text-foreground placeholder:text-muted-foreground"
                  value={formData.limitations}
                  onChange={(e) => setFormData(prev => ({ ...prev, limitations: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <Label className="text-foreground">Notities</Label>
                <Textarea
                  placeholder="Optionele notities voor deze intake..."
                  className="min-h-[100px] bg-muted border-input text-foreground placeholder:text-muted-foreground"
                  value={formData.notes}
                  onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                />
              </div>
            </div>

            <Separator className="bg-border" />

            {/* Doelen Section - Separated and Full Width */}
            <div className="space-y-4">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-lg bg-purple-500/20">
                    <Target className="h-5 w-5 text-purple-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-foreground">Zorgdoelen</h3>
                    <p className="text-sm text-muted-foreground">Definieer de doelen voor deze intake</p>
                  </div>
                </div>
                <Badge variant="outline" className="border-purple-500/30 text-purple-400 bg-purple-500/10 hidden sm:flex">
                  {formData.goals?.length || 0} Doelen
                </Badge>
              </div>

              <div className="space-y-3">
                <AnimatePresence mode="popLayout">
                  {(formData.goals || []).map((goal, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
                      transition={{ delay: index * 0.05 }}
                      layout
                      className="group relative p-4 bg-muted/50 rounded-xl border border-border hover:border-purple-500/30 transition-all duration-300 shadow-sm"
                    >
                      <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            const newGoals = (formData.goals || []).filter((_, i) => i !== index);
                            setFormData(prev => ({ ...prev, goals: newGoals }));
                          }}
                          className="h-8 w-8 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-full"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>

                      <div className="space-y-4">
                        <div className="flex items-center gap-3">
                          <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-muted border border-border text-xs font-medium text-muted-foreground">
                            {index + 1}
                          </span>
                          <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Doelstelling</span>
                        </div>

                        <div className="grid gap-3 pl-0 sm:pl-9">
                          <Input
                            placeholder="Titel van het doel..."
                            className="bg-background border-border focus:border-purple-500/50 text-foreground font-medium hover:bg-muted/50 transition-colors"
                            value={goal.title || ""}
                            onChange={(e) => {
                              const newGoals = [...(formData.goals || [])];
                              newGoals[index] = { ...newGoals[index], title: e.target.value };
                              setFormData(prev => ({ ...prev, goals: newGoals }));
                            }}
                          />
                          <Textarea
                            placeholder="Beschrijving en details van het doel..."
                            className="min-h-[80px] bg-background border-border focus:border-purple-500/50 text-foreground placeholder:text-muted-foreground resize-none hover:bg-muted/50 transition-colors"
                            value={goal.description || ""}
                            onChange={(e) => {
                              const newGoals = [...(formData.goals || [])];
                              newGoals[index] = { ...newGoals[index], description: e.target.value };
                              setFormData(prev => ({ ...prev, goals: newGoals }));
                            }}
                          />
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>

                <motion.div
                  layout
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setFormData(prev => ({ ...prev, goals: [...(prev.goals || []), { title: "", description: "" }] }));
                    }}
                    className="w-full h-12 border-dashed border-border bg-muted/30 text-muted-foreground hover:text-purple-400 hover:border-purple-500/50 hover:bg-purple-500/5 transition-all duration-300 group"
                  >
                    <div className="p-1 rounded-full bg-muted group-hover:bg-purple-500/20 mr-2 transition-colors">
                      <Plus className="h-4 w-4" />
                    </div>
                    Nieuw Doel Toevoegen
                  </Button>
                </motion.div>
              </div>
            </div>

            <Separator className="bg-border" />

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row justify-end gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isSubmitting}
                className="border-border text-muted-foreground hover:text-foreground hover:border-red-500"
              >
                <XCircle className="h-4 w-4 mr-2" />
                Annuleren
              </Button>
              <Button
                type="button"
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Bezig met opslaan...
                  </>
                ) : (
                  <>
                    <CheckCircle className="h-4 w-4 mr-2" />
                    {intake ? "Wijzigingen Opslaan" : "Intake Plannen"}
                  </>
                )}
              </Button>
            </div>
          </div>
        </motion.div>
      </DialogContent>
    </Dialog>
  );
}