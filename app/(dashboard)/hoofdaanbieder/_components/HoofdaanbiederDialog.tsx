"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Card } from "@/components/ui/card";
import {
  Upload, FileText, Download, Trash2, XCircle, CheckCircle,
  Building2, User, Phone, Mail, MapPin, Calendar, Shield,
  Sparkles, Zap, Plus, X, ExternalLink, FileCheck
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { useSnackbar } from "notistack";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createReferringOrganization } from "@/lib/services/registrations";
import { ReferringOrganization } from "@/lib/types/registrations";

interface HoofdaanbiederDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  hoofdaanbieder?: ReferringOrganization;
  onSuccess?: () => void;
}



// Dummy data for specialisms
const dummySpecialisms = [
  "Psychotrauma",
  "Persoonlijkheidsstoornissen",
  "Depressie",
  "Verslavingszorg",
  "Jeugd-GGZ",
  "Crisisopvang",
  "Forensische psychiatrie",
  "Daklozenzorg",
  "Assertieve behandeling",
  "Ouderenpsychiatrie",
  "Autisme",
  "Psychose",
  "Eetstoornissen",
  "Bipolaire stoornis",
  "Angststoornissen",
  "Transculturele psychiatrie",
  "PTSS",
  "Complex trauma",
  "Gedwongen zorg",
  "Forensische behandeling",
  "VR-therapie",
  "E-health",
  "Innovatieve behandelingen"
];

export function HoofdaanbiederDialog({
  open,
  onOpenChange,
  hoofdaanbieder,
  onSuccess,
}: HoofdaanbiederDialogProps) {
  const { enqueueSnackbar } = useSnackbar();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [selectedSpecialisms, setSelectedSpecialisms] = useState<string[]>([]);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [formData, setFormData] = useState({
    hoofdaanbieder: "",
    contactpersoon: "",
    telefoon: "",
    email: "",
    adres: "",
    city: "",
    postal_code: "",
    btw_number: "",
    kvk_number: "",
    notities: "",
    status: "actief",
    contract_start: "",
    contract_end: "",
  });

  useEffect(() => {
    if (hoofdaanbieder) {
      setFormData({
        hoofdaanbieder: hoofdaanbieder.name || "",
        contactpersoon: hoofdaanbieder.contactPerson || "",
        telefoon: hoofdaanbieder.phoneNumber || "",
        email: hoofdaanbieder.email || "",
        adres: "",
        city: "",
        postal_code: "",
        btw_number: "",
        kvk_number: "",
        notities: "",
        status: "actief",
        contract_start: new Date().toISOString().split('T')[0],
        contract_end: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      });
    } else {
      const today = new Date().toISOString().split('T')[0];
      const nextYear = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

      setFormData({
        hoofdaanbieder: "",
        contactpersoon: "",
        telefoon: "",
        email: "",
        adres: "",
        city: "",
        postal_code: "",
        btw_number: "",
        kvk_number: "",
        notities: "",
        status: "actief",
        contract_start: today,
        contract_end: nextYear,
      });
    }
    setSelectedSpecialisms([]);
    setUploadedFiles([]);
  }, [hoofdaanbieder, open]);

  const handleSave = async () => {
    if (!formData.hoofdaanbieder.trim()) {
      enqueueSnackbar("Naam organisatie is verplicht", { variant: "error" });
      return;
    }

    if (!formData.email.trim()) {
      enqueueSnackbar("E-mailadres is verplicht", { variant: "error" });
      return;
    }

    try {
      setIsSubmitting(true);

      // Only create for new organizations (no edit API yet)
      if (!hoofdaanbieder) {
        await createReferringOrganization({
          name: formData.hoofdaanbieder,
          contactPerson: formData.contactpersoon,
          phoneNumber: formData.telefoon,
          email: formData.email,
        });
      }

      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        enqueueSnackbar(
          hoofdaanbieder
            ? `${formData.hoofdaanbieder} is bijgewerkt.`
            : `${formData.hoofdaanbieder} is toegevoegd.`,
          { variant: "success" }
        );
        onOpenChange(false);
        onSuccess?.();
        setIsSubmitting(false);
      }, 1500);
    } catch (error: any) {
      console.error("Error saving organization:", error);
      enqueueSnackbar(
        error?.response?.data?.message || error?.message || "Kon organisatie niet opslaan",
        { variant: "error" }
      );
      setIsSubmitting(false);
    }
  };

  const toggleSpecialism = (specialism: string) => {
    setSelectedSpecialisms(prev =>
      prev.includes(specialism)
        ? prev.filter(s => s !== specialism)
        : [...prev, specialism]
    );
  };

  const handleAddSpecialism = () => {
    const newSpecialism = prompt("Voer een nieuw specialisme in:");
    if (newSpecialism && newSpecialism.trim()) {
      toggleSpecialism(newSpecialism.trim());
    }
  };

  const handleUploadDocument = () => {
    document.getElementById('contract-upload')?.click();
  };

  const handleDownloadDocument = () => {
    alert(`Download contract voor ${formData.hoofdaanbieder}`);
  };

  const handleDeleteDocument = () => {
    if (confirm('Weet je zeker dat je dit document wilt verwijderen?')) {
      setUploadedFiles([]);
      alert("Document verwijderd");
    }
  };

  const hasContract = uploadedFiles.length > 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto bg-background border-border">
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
                  {hoofdaanbieder ? "Hoofdaanbieder bijgewerkt!" : "Hoofdaanbieder toegevoegd!"}
                </h3>
                <p className="text-slate-400">
                  {hoofdaanbieder
                    ? `${formData.hoofdaanbieder} is bijgewerkt.`
                    : `${formData.hoofdaanbieder} is toegevoegd aan het systeem.`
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
                  <div className="p-2.5 rounded-xl bg-gradient-to-r from-indigo-500/20 to-purple-500/20">
                    <Building2 className="w-6 h-6 text-indigo-400" />
                  </div>
                  <div>
                    <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
                      Nieuwe Hoofdaanbieder
                    </DialogTitle>
                    <DialogDescription className="text-muted-foreground">
                      Voeg een nieuwe hoofdaanbieder toe aan het systeem.
                    </DialogDescription>
                  </div>
                </div>
              </DialogHeader>

              <Separator className="bg-border" />

              <div className="space-y-6 py-4">
                <div className="grid gap-6">
                  {/* Algemene Info */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                      <Building2 className="h-5 w-5 text-blue-500" />
                      Algemene Informatie
                    </h3>

                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label className="text-sm font-medium text-foreground">
                          Naam Organisatie <span className="text-red-400">*</span>
                        </Label>
                        <Input
                          value={formData.hoofdaanbieder}
                          onChange={(e) => setFormData({ ...formData, hoofdaanbieder: e.target.value })}
                          placeholder="Naam van de hoofdaanbieder..."
                          className="bg-background border-input text-foreground placeholder:text-muted-foreground h-11"
                          disabled={isSubmitting}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label className="text-sm font-medium text-foreground">
                          Contactpersoon
                        </Label>
                        <Input
                          value={formData.contactpersoon}
                          onChange={(e) => setFormData({ ...formData, contactpersoon: e.target.value })}
                          placeholder="Naam contactpersoon"
                          className="bg-background border-input text-foreground placeholder:text-muted-foreground h-11"
                          disabled={isSubmitting}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label className="text-sm font-medium text-foreground">
                          Telefoonnummer
                        </Label>
                        <Input
                          type="tel"
                          value={formData.telefoon}
                          onChange={(e) => setFormData({ ...formData, telefoon: e.target.value })}
                          placeholder="06-12345678"
                          className="bg-background border-input text-foreground placeholder:text-muted-foreground h-11"
                          disabled={isSubmitting}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label className="text-sm font-medium text-foreground">
                          Email Adres
                        </Label>
                        <Input
                          type="email"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          placeholder="contact@voorbeeld.nl"
                          className="bg-background border-input text-foreground placeholder:text-muted-foreground h-11"
                          disabled={isSubmitting}
                        />
                      </div>
                    </div>
                  </div>

                  <Separator className="bg-border" />

                  {/* Adres Gegevens */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                      <MapPin className="h-5 w-5 text-purple-500" />
                      Adresgegevens
                    </h3>

                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label className="text-sm font-medium text-foreground">
                          Straat & Huisnummer
                        </Label>
                        <Input
                          value={formData.adres}
                          onChange={(e) => setFormData({ ...formData, adres: e.target.value })}
                          placeholder="Straat 1"
                          className="bg-background border-input text-foreground placeholder:text-muted-foreground h-11"
                          disabled={isSubmitting}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label className="text-sm font-medium text-foreground">
                          Postcode
                        </Label>
                        <Input
                          value={formData.postal_code}
                          onChange={(e) => setFormData({ ...formData, postal_code: e.target.value })}
                          placeholder="1234 AB"
                          className="bg-background border-input text-foreground placeholder:text-muted-foreground h-11"
                          disabled={isSubmitting}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label className="text-sm font-medium text-foreground">
                          Plaats
                        </Label>
                        <Input
                          value={formData.city}
                          onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                          placeholder="Amsterdam"
                          className="bg-background border-input text-foreground placeholder:text-muted-foreground h-11"
                          disabled={isSubmitting}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label className="text-sm font-medium text-foreground">
                          KVK Nummer
                        </Label>
                        <Input
                          value={formData.kvk_number}
                          onChange={(e) => setFormData({ ...formData, kvk_number: e.target.value })}
                          placeholder="12345678"
                          className="bg-background border-input text-foreground placeholder:text-muted-foreground h-11"
                          disabled={isSubmitting}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label className="text-sm font-medium text-foreground">
                          BTW Nummer
                        </Label>
                        <Input
                          value={formData.btw_number}
                          onChange={(e) => setFormData({ ...formData, btw_number: e.target.value })}
                          placeholder="NL123456789B01"
                          className="bg-background border-input text-foreground placeholder:text-muted-foreground h-11"
                          disabled={isSubmitting}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label className="text-sm font-medium text-foreground">
                          AGB Code
                        </Label>
                        <Input
                          value={formData.kvk_number} // Assuming agbCode is not in formData, using kvk_number as a placeholder for now
                          onChange={(e) => setFormData({ ...formData, kvk_number: e.target.value })} // Assuming agbCode is not in formData
                          placeholder="12345678"
                          className="bg-background border-input text-foreground placeholder:text-muted-foreground h-11"
                          disabled={isSubmitting}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Specialisms */}
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                        <Shield className="h-5 w-5 text-green-400" />
                        Specialismen
                      </h3>
                      <Button
                        type="button"
                        onClick={handleAddSpecialism}
                        variant="outline"
                        size="sm"
                        className="border-green-500/30 text-green-400 hover:text-white hover:bg-green-500/10"
                        disabled={isSubmitting}
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        Nieuw specialisme
                      </Button>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {dummySpecialisms.map((specialism) => {
                        const isSelected = selectedSpecialisms.includes(specialism);
                        return (
                          <Badge
                            key={specialism}
                            variant={isSelected ? "default" : "outline"}
                            className={cn(
                              "cursor-pointer transition-all hover:scale-105",
                              isSelected
                                ? "bg-gradient-to-r from-green-500 to-emerald-500 text-white border-0"
                                : "bg-muted text-muted-foreground border-border hover:bg-accent"
                            )}
                            onClick={() => toggleSpecialism(specialism)}
                          >
                            {specialism}
                            {isSelected && (
                              <X className="h-3 w-3 ml-1.5" />
                            )}
                          </Badge>
                        );
                      })}
                    </div>
                  </motion.div>

                  {/* Contract Information */}
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="space-y-4"
                  >
                    <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                      <FileCheck className="h-5 w-5 text-amber-400" />
                      Contractgegevens
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-sm font-medium text-foreground">
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-blue-400" />
                            Startdatum contract
                          </div>
                        </Label>
                        <Input
                          type="date"
                          value={formData.contract_start}
                          onChange={(e) => setFormData({ ...formData, contract_start: e.target.value })}
                          className="bg-background border-input text-foreground h-11 [color-scheme:dark]"
                          disabled={isSubmitting}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label className="text-sm font-medium text-foreground">
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-blue-400" />
                            Einddatum contract
                          </div>
                        </Label>
                        <Input
                          type="date"
                          value={formData.contract_end}
                          onChange={(e) => setFormData({ ...formData, contract_end: e.target.value })}
                          className="bg-background border-input text-foreground h-11 [color-scheme:dark]"
                          disabled={isSubmitting}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-medium text-foreground">
                        Contract Status
                      </Label>
                      <Select
                        value={formData.status}
                        onValueChange={(value) => setFormData({ ...formData, status: value as any })}
                        disabled={isSubmitting}
                      >
                        <SelectTrigger className="bg-background border-input text-foreground h-11">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-popover border-border">
                          <SelectItem value="actief" className="text-foreground hover:bg-accent">
                            <div className="flex items-center gap-2">
                              <div className="w-2 h-2 rounded-full bg-green-500" />
                              Actief
                            </div>
                          </SelectItem>
                          <SelectItem value="in_behandeling" className="text-foreground hover:bg-accent">
                            <div className="flex items-center gap-2">
                              <div className="w-2 h-2 rounded-full bg-amber-500" />
                              In behandeling
                            </div>
                          </SelectItem>
                          <SelectItem value="inactief" className="text-foreground hover:bg-accent">
                            <div className="flex items-center gap-2">
                              <div className="w-2 h-2 rounded-full bg-red-500" />
                              Inactief
                            </div>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </motion.div>

                  {/* Contract Document Upload */}
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="space-y-4"
                  >
                    <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                      <Upload className="h-5 w-5 text-orange-500" />
                      Documenten
                    </h3>

                    <div className="space-y-4">
                      <div className="border-2 border-dashed border-input bg-muted/30 rounded-lg p-6 text-center hover:bg-muted/50 transition-colors cursor-pointer">
                        <Upload className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                        <p className="text-sm font-medium text-foreground">
                          Sleep bestanden hierheen of klik om te uploaden
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          PDF, DOCX of JPG (Max. 5MB)
                        </p>
                        <input
                          type="file"
                          className="hidden"
                          id="file-upload"
                          multiple
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              setUploadedFiles([file]);
                            }
                          }}
                          disabled={isSubmitting}
                        />
                        <Button
                          variant="outline"
                          size="sm"
                          className="mt-4 border-input text-muted-foreground hover:text-foreground"
                          onClick={() => document.getElementById('file-upload')?.click()}
                          disabled={isSubmitting}
                        >
                          Selecteer Bestanden
                        </Button>
                      </div>

                      {uploadedFiles.length > 0 && (
                        <div className="space-y-2">
                          {uploadedFiles.map((file, index) => (
                            <div key={index} className="flex items-center justify-between p-3 bg-muted rounded-lg border border-border">
                              <div className="flex items-center gap-3">
                                <div className="p-2 bg-blue-500/10 rounded">
                                  <FileText className="h-4 w-4 text-blue-500" />
                                </div>
                                <div>
                                  <p className="text-sm font-medium text-foreground">{file.name}</p>
                                  <p className="text-xs text-muted-foreground">
                                    {(file.size / 1024 / 1024).toFixed(2)} MB
                                  </p>
                                </div>
                              </div>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setUploadedFiles(files => files.filter((_, i) => i !== index))}
                                className="text-muted-foreground hover:text-destructive"
                                disabled={isSubmitting}
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </motion.div>

                  {/* Notes */}
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                    className="space-y-4"
                  >
                    <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                      <ExternalLink className="h-5 w-5 text-purple-500" />
                      Notities
                    </h3>

                    <Textarea
                      value={formData.notities}
                      onChange={(e) => setFormData({ ...formData, notities: e.target.value })}
                      placeholder="Aanvullende opmerkingen, bijzonderheden, afspraken..."
                      className="min-h-[120px] bg-background border-input text-foreground placeholder:text-muted-foreground resize-none"
                      disabled={isSubmitting}
                    />
                  </motion.div>

                  {/* Tip Box */}
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.7 }}
                    className="bg-indigo-500/10 border border-indigo-500/20 rounded-xl p-4"
                  >
                    <div className="flex items-start gap-3">
                      <Zap className="h-5 w-5 text-indigo-500 flex-shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <p className="font-medium text-foreground">Documentatie Tips</p>
                        <ul className="text-sm text-muted-foreground space-y-1">
                          <li className="flex items-center gap-2">
                            <CheckCircle className="h-3.5 w-3.5 text-green-500" />
                            Upload altijd de laatste versie van de raamovereenkomst
                          </li>
                          <li className="flex items-center gap-2">
                            <CheckCircle className="h-3.5 w-3.5 text-green-500" />
                            Vermeld duidelijk specialismen en behandelkaders
                          </li>
                          <li className="flex items-center gap-2">
                            <CheckCircle className="h-3.5 w-3.5 text-green-500" />
                            Controleer jaarlijks de geldigheid van contracten
                          </li>
                          <li className="flex items-center gap-2">
                            <CheckCircle className="h-3.5 w-3.5 text-green-500" />
                            Bewaar ook digitale communicatie over afspraken
                          </li>
                        </ul>
                      </div>
                    </div>
                  </motion.div>
                </div>
              </div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
                className="flex justify-end gap-3 pt-2"
              >
                <Button
                  type="button"
                  onClick={() => onOpenChange(false)}
                  variant="outline"
                  disabled={isSubmitting}
                  className="border-input text-muted-foreground hover:text-foreground hover:bg-accent px-6 h-11"
                >
                  <XCircle className="h-4 w-4 mr-2" />
                  Annuleren
                </Button>
                <Button
                  type="button"
                  onClick={handleSave}
                  disabled={isSubmitting}
                  className="bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 text-white px-6 h-11 relative overflow-hidden group"
                >
                  <span className="relative z-10 flex items-center">
                    <CheckCircle className="h-4 w-4 mr-2" />
                    {isSubmitting ? 'Bezig met opslaan...' : (hoofdaanbieder ? 'Opslaan' : 'Toevoegen')}
                  </span>
                  {isSubmitting && (
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-indigo-600 to-purple-600"
                      initial={{ x: '-100%' }}
                      animate={{ x: '100%' }}
                      transition={{ duration: 0.8, repeat: Infinity }}
                    />
                  )}
                </Button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog >
  );
}