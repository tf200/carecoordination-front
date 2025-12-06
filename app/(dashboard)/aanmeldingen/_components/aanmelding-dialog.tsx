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
import { useState, useEffect, useCallback } from "react";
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
  AlertCircle,
  Plus,
  FileCheck,
  Trash2,
  Search,
  Loader2,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  getReferringOrganizations,
  createReferringOrganization,
  uploadAttachment,
  createRegistration,
} from "@/lib/services/registrations";
import { ReferringOrganization, CreateRegistrationRequest } from "@/lib/types/registrations";

const createReferringOrgSchema = z.object({
  name: z.string().optional(),
  contactPerson: z.string().optional(),
  phoneNumber: z.string().optional(),
  email: z.string().optional(),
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
}).superRefine((data, ctx) => {
  // Only validate new organization fields when creating a new org
  if (data.refferingOrgId === "custom") {
    if (!data.newOrganization?.name || data.newOrganization.name.length < 2) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Organisatienaam is verplicht",
        path: ["newOrganization", "name"],
      });
    }
    if (!data.newOrganization?.contactPerson || data.newOrganization.contactPerson.length < 2) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Contactpersoon is verplicht",
        path: ["newOrganization", "contactPerson"],
      });
    }
    if (!data.newOrganization?.phoneNumber || data.newOrganization.phoneNumber.length < 10) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Geldig telefoonnummer is verplicht",
        path: ["newOrganization", "phoneNumber"],
      });
    }
    if (!data.newOrganization?.email || !data.newOrganization.email.includes("@")) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Geldig e-mailadres is verplicht",
        path: ["newOrganization", "email"],
      });
    }
  }
});

interface AanmeldingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  aanmelding?: any;
  onSuccess?: () => void;
}

// Care types configuration
const zorgvormen = [
  { value: "protected_living", label: "Beschermd Wonen 24/7", icon: Shield, color: "text-purple-400" },
  { value: "semi_independent_living", label: "Semi Zelfstandig Wonen", icon: Home, color: "text-blue-400" },
  { value: "independent_assisted_living", label: "Zelfstandig Begeleid Wonen", icon: Heart, color: "text-pink-400" },
  { value: "ambulatory_care", label: "Ambulante begeleiding", icon: User, color: "text-emerald-400" },
];

interface UploadedFile {
  file: File;
  id?: string;
  uploading: boolean;
  error?: string;
}

export function AanmeldingDialog({
  open,
  onOpenChange,
  aanmelding,
  onSuccess,
}: AanmeldingDialogProps) {
  // Organization search state
  const [orgSearch, setOrgSearch] = useState("");
  const [organizations, setOrganizations] = useState<ReferringOrganization[]>([]);
  const [orgsLoading, setOrgsLoading] = useState(false);
  const [showOrgDropdown, setShowOrgDropdown] = useState(false);
  const [selectedOrg, setSelectedOrg] = useState<ReferringOrganization | null>(null);

  // File upload state
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);

  // Form state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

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

  // Search organizations from API
  const searchOrganizations = useCallback(async (search: string) => {
    if (search.length < 2) {
      setOrganizations([]);
      return;
    }

    setOrgsLoading(true);
    try {
      const response = await getReferringOrganizations({
        search,
        page: 1,
        page_size: 10,
      });
      setOrganizations(response.data || []);
    } catch (error) {
      console.error("Failed to search organizations:", error);
      setOrganizations([]);
    } finally {
      setOrgsLoading(false);
    }
  }, []);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (orgSearch) {
        searchOrganizations(orgSearch);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [orgSearch, searchOrganizations]);

  // Reset form when dialog opens/closes
  useEffect(() => {
    if (open && !aanmelding) {
      form.reset();
      setUploadedFiles([]);
      setSelectedOrg(null);
      setOrgSearch("");
      setSubmitError(null);
    }
  }, [open, aanmelding, form]);

  // Handle file upload
  const handleFileUpload = async (files: FileList | null) => {
    if (!files) return;

    const newFiles: UploadedFile[] = Array.from(files).map(file => ({
      file,
      uploading: true,
    }));

    setUploadedFiles(prev => [...prev, ...newFiles]);

    // Upload each file
    for (let i = 0; i < newFiles.length; i++) {
      const fileIndex = uploadedFiles.length + i;
      try {
        const response = await uploadAttachment(newFiles[i].file);
        setUploadedFiles(prev => prev.map((f, idx) =>
          idx === fileIndex ? { ...f, id: response.id, uploading: false } : f
        ));
      } catch (error) {
        console.error("Failed to upload file:", error);
        setUploadedFiles(prev => prev.map((f, idx) =>
          idx === fileIndex ? { ...f, uploading: false, error: "Upload mislukt" } : f
        ));
      }
    }
  };

  const removeFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const selectOrganization = (org: ReferringOrganization) => {
    setSelectedOrg(org);
    form.setValue("refferingOrgId", org.id);
    setShowOrgDropdown(false);
    setOrgSearch("");
  };

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      let orgId = values.refferingOrgId;

      // If creating new organization, create it first
      if (values.refferingOrgId === "custom" && values.newOrganization) {
        const newOrg = await createReferringOrganization({
          name: values.newOrganization.name!,
          contactPerson: values.newOrganization.contactPerson!,
          phoneNumber: values.newOrganization.phoneNumber!,
          email: values.newOrganization.email!,
        });
        orgId = newOrg.id;
      }

      // Get uploaded file IDs
      const attachmentIds = uploadedFiles
        .filter(f => f.id && !f.error)
        .map(f => f.id!);

      // Create registration
      const registrationData: CreateRegistrationRequest = {
        firstName: values.firstName,
        lastName: values.lastName,
        bsn: values.bsn,
        dateOfBirth: values.dateOfBirth,
        gender: values.gender,
        refferingOrgId: orgId,
        careType: values.careType,
        registrationDate: values.registrationDate,
        registrationReason: values.registrationReason,
        additionalNotes: values.additionalNotes,
        attachmentIds: attachmentIds.length > 0 ? attachmentIds : undefined,
      };

      await createRegistration(registrationData);

      // Success
      onOpenChange(false);
      onSuccess?.();
    } catch (error: any) {
      console.error('Error submitting registration:', error);
      setSubmitError(error.response?.data?.message || "Kon aanmelding niet opslaan");
    } finally {
      setIsSubmitting(false);
    }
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
              {/* Error Message */}
              {submitError && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg"
                >
                  <div className="flex items-center gap-2 text-red-400">
                    <AlertCircle className="h-5 w-5" />
                    <span>{submitError}</span>
                  </div>
                </motion.div>
              )}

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

                  {/* Organization Search */}
                  <div className="space-y-3 relative">
                    <Label className="text-slate-300">Zoek Organisatie *</Label>
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-500" />
                      <Input
                        placeholder="Zoek op naam, contactpersoon of e-mail..."
                        value={selectedOrg ? selectedOrg.name : orgSearch}
                        onChange={(e) => {
                          setOrgSearch(e.target.value);
                          setSelectedOrg(null);
                          form.setValue("refferingOrgId", "");
                          setShowOrgDropdown(true);
                        }}
                        onFocus={() => setShowOrgDropdown(true)}
                        onBlur={() => setTimeout(() => setShowOrgDropdown(false), 200)}
                        className="bg-slate-800/50 border-slate-700 text-white pl-10"
                      />
                      {orgsLoading && (
                        <Loader2 className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400 animate-spin" />
                      )}

                      {/* Search Results Dropdown */}
                      <AnimatePresence>
                        {showOrgDropdown && (orgSearch.length >= 2 || organizations.length > 0) && (
                          <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="absolute left-0 right-0 top-full mt-1 bg-slate-900 border border-slate-700 rounded-lg shadow-2xl max-h-60 overflow-y-auto"
                            style={{ zIndex: 9999 }}
                          >
                            {organizations.length > 0 ? (
                              organizations.map((org) => (
                                <button
                                  key={org.id}
                                  type="button"
                                  onMouseDown={() => selectOrganization(org)}
                                  className="w-full px-4 py-3 text-left hover:bg-slate-800 transition-colors border-b border-slate-800 last:border-0"
                                >
                                  <p className="text-white font-medium">{org.name}</p>
                                  <p className="text-sm text-slate-400">
                                    {org.contactPerson} • {org.email}
                                  </p>
                                </button>
                              ))
                            ) : !orgsLoading && orgSearch.length >= 2 ? (
                              <div className="px-4 py-3 text-slate-400 text-sm">
                                Geen organisaties gevonden
                              </div>
                            ) : null}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* Create New Organization Button - Always visible */}
                    {!selectedOrg && !showNewOrgFields && (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          form.setValue("refferingOrgId", "custom");
                          setShowOrgDropdown(false);
                          setSelectedOrg(null);
                        }}
                        className="w-full border-purple-500/50 text-purple-400 hover:bg-purple-500/10 hover:text-purple-300 hover:border-purple-500"
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        Nieuwe organisatie toevoegen
                      </Button>
                    )}

                    {/* Selected Organization Display */}
                    {selectedOrg && (
                      <div className="p-3 bg-slate-800/30 rounded-lg border border-slate-700/50 flex items-center justify-between">
                        <div>
                          <p className="text-white font-medium">{selectedOrg.name}</p>
                          <p className="text-sm text-slate-400">
                            {selectedOrg.contactPerson} • {selectedOrg.phoneNumber}
                          </p>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setSelectedOrg(null);
                            form.setValue("refferingOrgId", "");
                          }}
                          className="text-red-400 hover:text-red-300"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                  </div>

                  {/* New Organization Form */}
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

              {/* Reason and Notes Section */}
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

              {/* Documents Section - Single Upload */}
              <Card className="bg-slate-900/50 backdrop-blur-sm border-slate-800">
                <div className="p-4">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 rounded-lg bg-gradient-to-r from-blue-500/20 to-cyan-500/20">
                      <FileCheck className="h-5 w-5 text-blue-400" />
                    </div>
                    <h3 className="text-lg font-semibold text-white">Documenten</h3>
                  </div>

                  <div className="space-y-4">
                    <input
                      id="documents-upload"
                      type="file"
                      className="hidden"
                      multiple
                      accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                      onChange={(e) => handleFileUpload(e.target.files)}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => document.getElementById('documents-upload')?.click()}
                      className="w-full border-slate-700 text-slate-300 hover:text-white hover:border-blue-500"
                    >
                      <Upload className="h-4 w-4 mr-2" />
                      Documenten uploaden
                    </Button>

                    <AnimatePresence>
                      {uploadedFiles.length > 0 && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className="space-y-2"
                        >
                          {uploadedFiles.map((fileItem, index) => (
                            <motion.div
                              key={index}
                              initial={{ opacity: 0, x: -20 }}
                              animate={{ opacity: 1, x: 0 }}
                              exit={{ opacity: 0, x: 20 }}
                              className="flex items-center justify-between p-3 bg-slate-800/30 rounded-lg border border-slate-700"
                            >
                              <div className="flex items-center gap-3">
                                <div className={`p-2 rounded-md ${fileItem.error ? 'bg-red-500/10' : fileItem.id ? 'bg-green-500/10' : 'bg-blue-500/10'}`}>
                                  {fileItem.uploading ? (
                                    <Loader2 className="h-4 w-4 text-blue-400 animate-spin" />
                                  ) : fileItem.error ? (
                                    <XCircle className="h-4 w-4 text-red-400" />
                                  ) : (
                                    <CheckCircle className="h-4 w-4 text-green-400" />
                                  )}
                                </div>
                                <div>
                                  <p className="text-sm font-medium text-white truncate max-w-[200px]">
                                    {fileItem.file.name}
                                  </p>
                                  <p className="text-xs text-slate-400">
                                    {fileItem.error || (fileItem.uploading ? 'Uploaden...' : `${(fileItem.file.size / 1024).toFixed(1)} KB`)}
                                  </p>
                                </div>
                              </div>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                onClick={() => removeFile(index)}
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
              </Card>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row justify-end gap-3 pt-6 border-t border-slate-800">
                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => onOpenChange(false)}
                    disabled={isSubmitting}
                    className="border-slate-700 text-slate-300 hover:text-white hover:border-red-500"
                  >
                    <XCircle className="h-4 w-4 mr-2" />
                    Annuleren
                  </Button>
                </motion.div>

                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                  <Button
                    type="submit"
                    disabled={isSubmitting || uploadedFiles.some(f => f.uploading)}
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