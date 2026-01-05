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
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
  Calendar,
  User,
  Phone,
  MapPin,
  XCircle,
  CheckCircle,
  AlertCircle,
  Heart,
  FileUser,
} from "lucide-react";
import {
  CareType,
  Gender,
  WaitingListPriority,
  careTypeConfig,
  genderConfig,
  priorityConfig,
} from "../types";

interface ToevoegenWachtlijstDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function ToevoegenWachtlijstDialog({
  open,
  onOpenChange,
  onSuccess,
}: ToevoegenWachtlijstDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    bsn: "",
    dateOfBirth: "",
    phoneNumber: "",
    gender: "" as Gender | "",
    careType: "" as CareType | "",
    waitingListPriority: "normal" as WaitingListPriority,
    focusAreas: "",
    notes: "",
    locationId: "",
    coordinatorId: "",
    referringOrgName: "",
  });

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500));

    console.log("Form data:", formData);
    alert("Cliënt succesvol toegevoegd aan de wachtlijst");
    onOpenChange(false);
    if (onSuccess) onSuccess();
    setIsSubmitting(false);

    // Reset form
    setFormData({
      firstName: "",
      lastName: "",
      bsn: "",
      dateOfBirth: "",
      phoneNumber: "",
      gender: "",
      careType: "",
      waitingListPriority: "normal",
      focusAreas: "",
      notes: "",
      locationId: "",
      coordinatorId: "",
      referringOrgName: "",
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[650px] max-h-[90vh] overflow-y-auto bg-background border-border">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <DialogHeader className="space-y-3">
            <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent">
              Toevoegen aan Wachtlijst
            </DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Voeg een nieuwe cliënt toe aan de wachtlijst
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 mt-4">
            {/* Client Information */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-4">
                <div className="p-2 rounded-lg bg-gradient-to-r from-purple-500/20 to-pink-500/20">
                  <User className="h-5 w-5 text-purple-400" />
                </div>
                <h3 className="text-lg font-semibold text-foreground">
                  Cliënt Informatie
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-muted-foreground">Voornaam *</Label>
                  <Input
                    placeholder="Voornaam"
                    value={formData.firstName}
                    onChange={(e) => handleChange("firstName", e.target.value)}
                    className="bg-muted/50 border-input text-foreground"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-muted-foreground">Achternaam *</Label>
                  <Input
                    placeholder="Achternaam"
                    value={formData.lastName}
                    onChange={(e) => handleChange("lastName", e.target.value)}
                    className="bg-muted/50 border-input text-foreground"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-muted-foreground">BSN *</Label>
                  <div className="relative">
                    <FileUser className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="123456789"
                      value={formData.bsn}
                      onChange={(e) => handleChange("bsn", e.target.value)}
                      className="bg-muted/50 border-input text-foreground pl-10"
                      maxLength={9}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-muted-foreground">Geboortedatum *</Label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      type="date"
                      value={formData.dateOfBirth}
                      onChange={(e) =>
                        handleChange("dateOfBirth", e.target.value)
                      }
                      className="bg-muted/50 border-input text-foreground pl-10"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-muted-foreground">Geslacht *</Label>
                  <Select
                    value={formData.gender}
                    onValueChange={(value) => handleChange("gender", value)}
                  >
                    <SelectTrigger className="bg-muted/50 border-input text-foreground">
                      <SelectValue placeholder="Selecteer geslacht" />
                    </SelectTrigger>
                    <SelectContent className="bg-popover border-border">
                      {(Object.keys(genderConfig) as Gender[]).map((gender) => (
                        <SelectItem
                          key={gender}
                          value={gender}
                          className="text-foreground hover:bg-accent"
                        >
                          {genderConfig[gender].label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-muted-foreground">Telefoonnummer</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="06-12345678"
                      value={formData.phoneNumber}
                      onChange={(e) =>
                        handleChange("phoneNumber", e.target.value)
                      }
                      className="bg-muted/50 border-input text-foreground pl-10"
                    />
                  </div>
                </div>
              </div>
            </div>

            <Separator className="bg-border" />

            {/* Care & Location */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-4">
                <div className="p-2 rounded-lg bg-gradient-to-r from-emerald-500/20 to-green-500/20">
                  <Heart className="h-5 w-5 text-emerald-400" />
                </div>
                <h3 className="text-lg font-semibold text-foreground">
                  Zorg & Locatie
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-muted-foreground">Zorgtype *</Label>
                  <Select
                    value={formData.careType}
                    onValueChange={(value) => handleChange("careType", value)}
                  >
                    <SelectTrigger className="bg-muted/50 border-input text-foreground">
                      <SelectValue placeholder="Selecteer zorgtype" />
                    </SelectTrigger>
                    <SelectContent className="bg-popover border-border">
                      {(Object.keys(careTypeConfig) as CareType[]).map(
                        (careType) => (
                          <SelectItem
                            key={careType}
                            value={careType}
                            className="text-foreground hover:bg-accent"
                          >
                            {careTypeConfig[careType].label}
                          </SelectItem>
                        )
                      )}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-muted-foreground">Prioriteit *</Label>
                  <Select
                    value={formData.waitingListPriority}
                    onValueChange={(value) =>
                      handleChange("waitingListPriority", value)
                    }
                  >
                    <SelectTrigger className="bg-muted/50 border-input text-foreground">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-popover border-border">
                      {(
                        Object.keys(priorityConfig) as WaitingListPriority[]
                      ).map((priority) => (
                        <SelectItem
                          key={priority}
                          value={priority}
                          className="text-foreground hover:bg-accent"
                        >
                          {priorityConfig[priority].label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-muted-foreground">Locatie *</Label>
                  <Select
                    value={formData.locationId}
                    onValueChange={(value) => handleChange("locationId", value)}
                  >
                    <SelectTrigger className="bg-muted/50 border-input text-foreground">
                      <SelectValue placeholder="Selecteer locatie" />
                    </SelectTrigger>
                    <SelectContent className="bg-popover border-border">
                      <SelectItem
                        value="loc-1"
                        className="text-foreground hover:bg-accent"
                      >
                        De Haven, Rotterdam
                      </SelectItem>
                      <SelectItem
                        value="loc-2"
                        className="text-foreground hover:bg-accent"
                      >
                        Zonnewende, Amsterdam
                      </SelectItem>
                      <SelectItem
                        value="loc-3"
                        className="text-foreground hover:bg-accent"
                      >
                        Begeleid Wonen Noord, Utrecht
                      </SelectItem>
                      <SelectItem
                        value="loc-4"
                        className="text-foreground hover:bg-accent"
                      >
                        Zelfstandig Plus, Den Haag
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-muted-foreground">Coördinator *</Label>
                  <Select
                    value={formData.coordinatorId}
                    onValueChange={(value) =>
                      handleChange("coordinatorId", value)
                    }
                  >
                    <SelectTrigger className="bg-muted/50 border-input text-foreground">
                      <SelectValue placeholder="Selecteer coördinator" />
                    </SelectTrigger>
                    <SelectContent className="bg-popover border-border">
                      <SelectItem
                        value="coord-1"
                        className="text-foreground hover:bg-accent"
                      >
                        Sarah van der Berg
                      </SelectItem>
                      <SelectItem
                        value="coord-2"
                        className="text-foreground hover:bg-accent"
                      >
                        Mohammed El-Amin
                      </SelectItem>
                      <SelectItem
                        value="coord-3"
                        className="text-foreground hover:bg-accent"
                      >
                        Linda Bakker
                      </SelectItem>
                      <SelectItem
                        value="coord-4"
                        className="text-foreground hover:bg-accent"
                      >
                        Thomas de Vries
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-muted-foreground">
                  Verwijzende Organisatie
                </Label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="GGZ Centraal, Huisarts, etc."
                    value={formData.referringOrgName}
                    onChange={(e) =>
                      handleChange("referringOrgName", e.target.value)
                    }
                    className="bg-muted/50 border-input text-foreground pl-10"
                  />
                </div>
              </div>
            </div>

            <Separator className="bg-border" />

            {/* Additional Information */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-4">
                <div className="p-2 rounded-lg bg-gradient-to-r from-amber-500/20 to-yellow-500/20">
                  <AlertCircle className="h-5 w-5 text-amber-400" />
                </div>
                <h3 className="text-lg font-semibold text-foreground">
                  Extra Informatie
                </h3>
              </div>

              <div className="space-y-2">
                <Label className="text-muted-foreground">Aandachtsgebieden</Label>
                <Input
                  placeholder="Verslavingszorg, Psychiatrie, Dagbesteding, etc."
                  value={formData.focusAreas}
                  onChange={(e) => handleChange("focusAreas", e.target.value)}
                  className="bg-muted/50 border-input text-foreground"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-muted-foreground">Opmerkingen</Label>
                <Textarea
                  placeholder="Optionele opmerkingen of speciale aandachtspunten..."
                  value={formData.notes}
                  onChange={(e) => handleChange("notes", e.target.value)}
                  className="min-h-[100px] bg-muted/50 border-input text-foreground placeholder:text-muted-foreground"
                />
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
                className="border-input text-muted-foreground hover:text-foreground hover:bg-accent"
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
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Bezig met toevoegen...
                  </>
                ) : (
                  <>
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Toevoegen aan Wachtlijst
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