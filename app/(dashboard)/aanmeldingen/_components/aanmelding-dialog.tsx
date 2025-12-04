"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { motion, AnimatePresence } from "framer-motion";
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
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { DatePickerInput } from "@/components/ui/date-picker-input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useState, useEffect } from "react";
import {
  Upload,
  X,
  XCircle,
  CheckCircle,
  User,
  Building,
  Calendar,
  FileText,
  Phone,
  Mail,
  Shield,
  Home,
  Heart,
  Clock,
  AlertCircle,
  Plus,
  FileCheck,
  ChevronDown,
  Trash2
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

const createReferringOrgSchema = z.object({
  name: z.string().min(2, "Organisatienaam is verplicht"),
  contactPerson: z.string().min(2, "Contactpersoon is verplicht"),
  phoneNumber: z.string().min(10, "Geldig telefoonnummer is verplicht"),
  email: z.string().email("Ongeldig e-mailadres"),
});

const formSchema = z.object({
  firstName: z.string().min(2, "Voornaam is verplicht"),
  lastName: z.string().min(2, "Achternaam is verplicht"),
  bsn: z.string().min(9, "BSN moet 9 cijfers bevatten").max(9),
  dateOfBirth: z.string().min(1, "Geboortedatum is verplicht"),
  gender: z.enum(["male", "female", "other"]),
  refferingOrgId: z.string().min(1, "Verwijzende organisatie is verplicht"),
  newOrganization: createReferringOrgSchema.optional(),
  careType: z.enum([
    "protected_living",
    "semi_independent_living",
    "independent_assisted_living",
    "ambulatory_care"
  ]),
  registrationDate: z.string().min(1, "Aanmelddatum is verplicht"),
  registrationReason: z.string().min(10, "Reden moet minimaal 10 karakters bevatten"),
  additionalNotes: z.string().optional(),
  attachmentIds: z.array(z.string()).optional(),
}).superRefine((data, ctx) => {
  if (data.refferingOrgId === "custom" && !data.newOrganization) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Nieuwe organisatie gegevens zijn verplicht",
      path: ["newOrganization"],
    });
  }
});

interface AanmeldingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  aanmelding?: any;
}

// Mock data for organizations
const veelVoorkomendOrganisaties = [
  { id: 1, organisatie_naam: "GGZ Centraal", contactpersoon: "Dr. S. van Dijk" },
  { id: 2, organisatie_naam: "Jeugdzorg Nederland", contactpersoon: "Mevr. L. Jansen" },
  { id: 3, organisatie_naam: "UMC Utrecht", contactpersoon: "Prof. Dr. K. Bakker" },
  { id: 4, organisatie_naam: "Erasmus MC", contactpersoon: "Dr. R. de Vries" },
  { id: 5, organisatie_naam: "Parnassia Groep", contactpersoon: "Drs. M. Peters" },
  { id: 6, organisatie_naam: "Arkin", contactpersoon: "Mevr. A. van den Berg" },
  { id: 7, organisatie_naam: "Lentis", contactpersoon: "Dr. T. Mulder" },
];

// Care types configuration
const zorgvormen = [
  { value: "protected_living", label: "Beschermd Wonen 24/7", icon: Shield, color: "text-purple-400" },
  { value: "semi_independent_living", label: "Semi Zelfstandig Wonen", icon: Home, color: "text-blue-400" },
  { value: "independent_assisted_living", label: "Zelfstandig Begeleid Wonen", icon: Heart, color: "text-pink-400" },
  { value: "ambulatory_care", label: "Ambulante begeleiding", icon: User, color: "text-emerald-400" },
];

// Status configuration
const statusOptions = [
  { value: "nieuw", label: "Nieuw", icon: Plus, color: "text-blue-400", bgColor: "bg-blue-500/10" },
  { value: "in_behandeling", label: "In Behandeling", icon: Clock, color: "text-amber-400", bgColor: "bg-amber-500/10" },
  { value: "compleet", label: "Compleet", icon: CheckCircle, color: "text-green-400", bgColor: "bg-green-500/10" },
  { value: "afgewezen", label: "Afgewezen", icon: XCircle, color: "text-red-400", bgColor: "bg-red-500/10" },
];

// Coordinators
const coordinators = [
  { value: "Dr. Sarah van der Berg", label: "Dr. Sarah van der Berg" },
  { value: "Dr. Mohammed El-Amin", label: "Dr. Mohammed El-Amin" },
  { value: "Drs. Linda Bakker", label: "Drs. Linda Bakker" },
];

export function AanmeldingDialog({
  open,
  onOpenChange,
  aanmelding,
}: AanmeldingDialogProps) {
  const [gezinsplanFile, setGezinsplanFile] = useState<File | null>(null);
  const [andereDocumenten, setAndereDocumenten] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [showCustomOrg, setShowCustomOrg] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: aanmelding || {
      firstName: "",
      lastName: "",
      bsn: "",
      dateOfBirth: "",
      gender: undefined,
      refferingOrgId: "",
      careType: undefined,
      registrationDate: new Date().toISOString().split('T')[0],
      registrationReason: "",
      additionalNotes: "",
      attachmentIds: [],
      newOrganization: {
        name: "",
        contactPerson: "",
        phoneNumber: "",
        email: "",
      }
    },
  });

  const selectedOrgId = form.watch("refferingOrgId");
  const showNewOrgFields = selectedOrgId === "custom";

  useEffect(() => {
    if (open && !aanmelding) {
      form.reset();
      setGezinsplanFile(null);
      setAndereDocumenten([]);
      setShowCustomOrg(false);
    }
  }, [open, aanmelding, form]);

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      setIsUploading(true);

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));

      console.log("Form submitted:", values);
      console.log("Gezinsplan file:", gezinsplanFile);
      console.log("Other documents:", andereDocumenten.length);

      // Show success message
      alert(`Aanmelding succesvol ${aanmelding ? 'bijgewerkt' : 'toegevoegd'} voor ${values.firstName} ${values.lastName}`);

      onOpenChange(false);
    } catch (error) {
      console.error('Error submitting aanmelding:', error);
      alert("Kon aanmelding niet opslaan");
    } finally {
      setIsUploading(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>, setter: (file: File | null) => void) => {
    const file = e.target.files?.[0];
    if (file) {
      setter(file);
    }
  };

  const handleMultipleFilesSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      setAndereDocumenten([...andereDocumenten, ...files]);
    }
  };

  const removeDocument = (index: number) => {
    setAndereDocumenten(andereDocumenten.filter((_, i) => i !== index));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto bg-gradient-to-br from-slate-900 to-slate-950 border-slate-800">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <DialogHeader className="space-y-3">
            <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-white to-purple-200 bg-clip-text text-transparent">
              {aanmelding ? "Aanmelding Bewerken" : "Nieuwe Aanmelding"}
            </DialogTitle>
            <DialogDescription className="text-slate-400">
              {aanmelding
                ? "Bewerk de gegevens van de aanmelding"
                : "Voeg een nieuwe cliënt aanmelding toe aan het systeem"}
            </DialogDescription>
          </DialogHeader>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 mt-4">
              {/* Client Information Section */}
              <Card className="bg-slate-900/50 backdrop-blur-sm border-slate-800">
                <div className="p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 rounded-lg bg-gradient-to-r from-purple-500/20 to-pink-500/20">
                      <User className="h-5 w-5 text-purple-400" />
                    </div>
                    <h3 className="text-lg font-semibold text-white">Cliëntgegevens</h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="firstName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-slate-300">Voornaam *</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Voornaam"
                              className="bg-slate-800/50 border-slate-700 text-white"
                              {...field}
                              value={field.value as string || ""}
                            />
                          </FormControl>
                          <FormMessage className="text-red-400" />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="lastName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-slate-300">Achternaam *</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Achternaam"
                              className="bg-slate-800/50 border-slate-700 text-white"
                              {...field}
                              value={field.value as string || ""}
                            />
                          </FormControl>
                          <FormMessage className="text-red-400" />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="dateOfBirth"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-slate-300">Geboortedatum *</FormLabel>
                          <FormControl>
                            <DatePickerInput
                              value={field.value ? new Date(field.value) : undefined}
                              onChange={(date) => {
                                if (date) {
                                  const year = date.getFullYear();
                                  const month = String(date.getMonth() + 1).padStart(2, '0');
                                  const day = String(date.getDate()).padStart(2, '0');
                                  field.onChange(`${year}-${month}-${day}`);
                                } else {
                                  field.onChange("");
                                }
                              }}
                              placeholder="Selecteer geboortedatum"
                            />
                          </FormControl>
                          <FormMessage className="text-red-400" />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="gender"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-slate-300">Geslacht *</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger className="bg-slate-800/50 border-slate-700 text-white">
                                <SelectValue placeholder="Selecteer geslacht" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent className="bg-slate-900 border-slate-700">
                              <SelectItem value="male" className="text-white hover:bg-slate-800">Man</SelectItem>
                              <SelectItem value="female" className="text-white hover:bg-slate-800">Vrouw</SelectItem>
                              <SelectItem value="other" className="text-white hover:bg-slate-800">Anders</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage className="text-red-400" />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="bsn"
                    render={({ field }) => (
                      <FormItem className="mt-4">
                        <FormLabel className="text-slate-300">BSN *</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Shield className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-500" />
                            <Input
                              placeholder="123456789"
                              maxLength={9}
                              className="bg-slate-800/50 border-slate-700 text-white pl-10"
                              {...field}
                              value={field.value as string || ""}
                            />
                          </div>
                        </FormControl>
                        <FormMessage className="text-red-400" />
                      </FormItem>
                    )}
                  />
                </div>
              </Card>

              {/* Referrer Information Section */}
              <Card className="bg-slate-900/50 backdrop-blur-sm border-slate-800">
                <div className="p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 rounded-lg bg-gradient-to-r from-blue-500/20 to-cyan-500/20">
                      <Building className="h-5 w-5 text-blue-400" />
                    </div>
                    <h3 className="text-lg font-semibold text-white">Verwijzende Instantie</h3>
                  </div>

                  <FormField
                    control={form.control}
                    name="refferingOrgId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-slate-300">Organisatie *</FormLabel>
                        <Select
                          onValueChange={(value) => {
                            field.onChange(value);
                          }}
                          value={field.value}
                        >
                          <FormControl>
                            <SelectTrigger className="bg-slate-800/50 border-slate-700 text-white">
                              <SelectValue placeholder="Selecteer organisatie" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="bg-slate-900 border-slate-700">
                            <SelectItem value="select" className="text-slate-400" disabled>
                              Selecteer organisatie
                            </SelectItem>
                            {veelVoorkomendOrganisaties.map((org) => (
                              <SelectItem
                                key={org.id}
                                value={org.id.toString()}
                                className="text-white hover:bg-slate-800"
                              >
                                {org.organisatie_naam}
                              </SelectItem>
                            ))}
                            <SelectItem value="custom" className="text-purple-400 hover:bg-slate-800">
                              <div className="flex items-center gap-2">
                                <Plus className="h-4 w-4" />
                                Nieuwe organisatie toevoegen
                              </div>
                            </SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage className="text-red-400" />
                      </FormItem>
                    )}
                  />

                  <AnimatePresence>
                    {showNewOrgFields && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="space-y-4 mt-4 overflow-hidden"
                      >
                        <div className="p-4 rounded-lg bg-slate-800/30 border border-slate-700/50 space-y-4">
                          <h4 className="text-sm font-medium text-purple-300 mb-2">Nieuwe Organisatie Gegevens</h4>

                          <FormField
                            control={form.control}
                            name="newOrganization.name"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="text-slate-300">Naam Organisatie *</FormLabel>
                                <FormControl>
                                  <Input
                                    placeholder="Naam organisatie"
                                    className="bg-slate-800/50 border-slate-700 text-white"
                                    {...field}
                                    value={field.value as string || ""}
                                  />
                                </FormControl>
                                <FormMessage className="text-red-400" />
                              </FormItem>
                            )}
                          />

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <FormField
                              control={form.control}
                              name="newOrganization.contactPerson"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel className="text-slate-300">Contactpersoon *</FormLabel>
                                  <FormControl>
                                    <div className="relative">
                                      <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-500" />
                                      <Input
                                        placeholder="Naam contactpersoon"
                                        className="bg-slate-800/50 border-slate-700 text-white pl-10"
                                        {...field}
                                        value={field.value as string || ""}
                                      />
                                    </div>
                                  </FormControl>
                                  <FormMessage className="text-red-400" />
                                </FormItem>
                              )}
                            />

                            <FormField
                              control={form.control}
                              name="newOrganization.phoneNumber"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel className="text-slate-300">Telefoonnummer *</FormLabel>
                                  <FormControl>
                                    <div className="relative">
                                      <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-500" />
                                      <Input
                                        placeholder="06-12345678"
                                        className="bg-slate-800/50 border-slate-700 text-white pl-10"
                                        {...field}
                                        value={field.value as string || ""}
                                      />
                                    </div>
                                  </FormControl>
                                  <FormMessage className="text-red-400" />
                                </FormItem>
                              )}
                            />

                            <FormField
                              control={form.control}
                              name="newOrganization.email"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel className="text-slate-300">E-mailadres *</FormLabel>
                                  <FormControl>
                                    <div className="relative">
                                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-500" />
                                      <Input
                                        type="email"
                                        placeholder="email@organisatie.nl"
                                        className="bg-slate-800/50 border-slate-700 text-white pl-10"
                                        {...field}
                                        value={field.value as string || ""}
                                      />
                                    </div>
                                  </FormControl>
                                  <FormMessage className="text-red-400" />
                                </FormItem>
                              )}
                            />
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </Card>

              {/* Registration Details Section */}
              <Card className="bg-slate-900/50 backdrop-blur-sm border-slate-800">
                <div className="p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 rounded-lg bg-gradient-to-r from-emerald-500/20 to-green-500/20">
                      <Calendar className="h-5 w-5 text-emerald-400" />
                    </div>
                    <h3 className="text-lg font-semibold text-white">Aanmelding Voor</h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="careType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-slate-300">Zorgvorm *</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger className="bg-slate-800/50 border-slate-700 text-white">
                                <SelectValue placeholder="Selecteer zorgvorm" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent className="bg-slate-900 border-slate-700">
                              {zorgvormen.map((zorg) => {
                                const Icon = zorg.icon;
                                return (
                                  <SelectItem
                                    key={zorg.value}
                                    value={zorg.value}
                                    className="text-white hover:bg-slate-800"
                                  >
                                    <div className="flex items-center gap-2">
                                      <Icon className={`h-4 w-4 ${zorg.color}`} />
                                      {zorg.label}
                                    </div>
                                  </SelectItem>
                                );
                              })}
                            </SelectContent>
                          </Select>
                          <FormMessage className="text-red-400" />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="registrationDate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-slate-300">Aanmelddatum *</FormLabel>
                          <FormControl>
                            <DatePickerInput
                              value={field.value ? new Date(field.value) : undefined}
                              onChange={(date) => {
                                if (date) {
                                  const year = date.getFullYear();
                                  const month = String(date.getMonth() + 1).padStart(2, '0');
                                  const day = String(date.getDate()).padStart(2, '0');
                                  field.onChange(`${year}-${month}-${day}`);
                                } else {
                                  field.onChange("");
                                }
                              }}
                              placeholder="Selecteer aanmelddatum"
                            />
                          </FormControl>
                          <FormMessage className="text-red-400" />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              </Card>

              {/* Additional Information Section */}
              <div className="grid grid-cols-1 gap-6">
                <Card className="bg-slate-900/50 backdrop-blur-sm border-slate-800">
                  <div className="p-4">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="p-2 rounded-lg bg-gradient-to-r from-amber-500/20 to-yellow-500/20">
                        <AlertCircle className="h-5 w-5 text-amber-400" />
                      </div>
                      <h3 className="text-lg font-semibold text-white">Reden van Aanmelding *</h3>
                    </div>

                    <FormField
                      control={form.control}
                      name="registrationReason"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <Textarea
                              placeholder="Beschrijf de reden van aanmelding..."
                              className="min-h-[120px] bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500"
                              {...field}
                              value={field.value as string || ""}
                            />
                          </FormControl>
                          <FormMessage className="text-red-400" />
                        </FormItem>
                      )}
                    />
                  </div>
                </Card>

                <Card className="bg-slate-900/50 backdrop-blur-sm border-slate-800">
                  <div className="p-4">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="p-2 rounded-lg bg-gradient-to-r from-slate-500/20 to-gray-500/20">
                        <FileText className="h-5 w-5 text-slate-400" />
                      </div>
                      <h3 className="text-lg font-semibold text-white">Bijzonderheden</h3>
                    </div>

                    <FormField
                      control={form.control}
                      name="additionalNotes"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <Textarea
                              placeholder="Eventuele bijzonderheden..."
                              className="min-h-[120px] bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500"
                              {...field}
                              value={field.value as string || ""}
                            />
                          </FormControl>
                          <FormMessage className="text-red-400" />
                        </FormItem>
                      )}
                    />
                  </div>
                </Card>
              </div>

              {/* Documents Section */}
              <Card className="bg-slate-900/50 backdrop-blur-sm border-slate-800">
                <div className="p-4">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 rounded-lg bg-gradient-to-r from-blue-500/20 to-cyan-500/20">
                      <FileCheck className="h-5 w-5 text-blue-400" />
                    </div>
                    <h3 className="text-lg font-semibold text-white">Documenten</h3>
                  </div>

                  <div className="space-y-6">
                    {/* Gezinsplan */}
                    <div className="space-y-3">
                      <Label className="text-slate-300 font-medium flex items-center gap-2">
                        <FileText className="h-4 w-4" />
                        Gezinsplan
                      </Label>
                      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                        <div className="flex-1">
                          <input
                            id="gezinsplan-upload"
                            type="file"
                            className="hidden"
                            accept=".pdf,.doc,.docx"
                            onChange={(e) => handleFileSelect(e, setGezinsplanFile)}
                          />
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => document.getElementById('gezinsplan-upload')?.click()}
                            className="w-full sm:w-auto border-slate-700 text-slate-300 hover:text-white hover:border-blue-500"
                          >
                            <Upload className="h-4 w-4 mr-2" />
                            {gezinsplanFile ? "Ander bestand kiezen" : "Gezinsplan uploaden"}
                          </Button>
                        </div>
                        {gezinsplanFile && (
                          <div className="flex items-center gap-2 bg-slate-800/50 p-2 rounded-lg border border-slate-700">
                            <FileText className="h-4 w-4 text-blue-400" />
                            <span className="text-sm text-slate-300 truncate max-w-[200px]">
                              {gezinsplanFile.name}
                            </span>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => setGezinsplanFile(null)}
                              className="h-6 w-6 text-red-400 hover:text-red-300 hover:bg-red-900/20"
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>

                    <Separator className="bg-slate-800" />

                    {/* Other Documents */}
                    <div className="space-y-3">
                      <Label className="text-slate-300 font-medium flex items-center gap-2">
                        <FileCheck className="h-4 w-4" />
                        Andere Documenten
                      </Label>

                      <div className="space-y-3">
                        <input
                          id="andere-documenten-upload"
                          type="file"
                          className="hidden"
                          multiple
                          accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                          onChange={handleMultipleFilesSelect}
                        />
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => document.getElementById('andere-documenten-upload')?.click()}
                          className="w-full border-slate-700 text-slate-300 hover:text-white hover:border-blue-500"
                        >
                          <Upload className="h-4 w-4 mr-2" />
                          Documenten toevoegen
                        </Button>

                        <AnimatePresence>
                          {andereDocumenten.length > 0 && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              className="space-y-2"
                            >
                              {andereDocumenten.map((file, index) => (
                                <motion.div
                                  key={index}
                                  initial={{ opacity: 0, x: -20 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  exit={{ opacity: 0, x: 20 }}
                                  className="flex items-center justify-between p-3 bg-slate-800/30 rounded-lg border border-slate-700"
                                >
                                  <div className="flex items-center gap-3">
                                    <div className="p-2 rounded-md bg-blue-500/10">
                                      <FileText className="h-4 w-4 text-blue-400" />
                                    </div>
                                    <div>
                                      <p className="text-sm font-medium text-white truncate max-w-[200px]">
                                        {file.name}
                                      </p>
                                      <p className="text-xs text-slate-400">
                                        {(file.size / 1024).toFixed(1)} KB
                                      </p>
                                    </div>
                                  </div>
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => removeDocument(index)}
                                    className="h-8 w-8 text-red-400 hover:text-red-300 hover:bg-red-900/20"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </motion.div>
                              ))}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row justify-end gap-3 pt-6 border-t border-slate-800">
                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => onOpenChange(false)}
                    disabled={isUploading}
                    className="border-slate-700 text-slate-300 hover:text-white hover:border-red-500"
                  >
                    <XCircle className="h-4 w-4 mr-2" />
                    Annuleren
                  </Button>
                </motion.div>

                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                  <Button
                    type="submit"
                    disabled={isUploading}
                    className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white"
                  >
                    {isUploading ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Bezig met opslaan...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="h-4 w-4 mr-2" />
                        {aanmelding ? "Wijzigingen Opslaan" : "Aanmelding Toevoegen"}
                      </>
                    )}
                  </Button>
                </motion.div>
              </div>
            </form>
          </Form>
        </motion.div>
      </DialogContent>
    </Dialog>
  );
}