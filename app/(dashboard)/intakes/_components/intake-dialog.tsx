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
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, User, Mail, Phone, MapPin, XCircle, CheckCircle } from "lucide-react";

interface IntakeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  intake?: any;
}

export function IntakeDialog({
  open,
  onOpenChange,
  intake,
}: IntakeDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    setIsSubmitting(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    alert(`Intake succesvol ${intake ? 'bijgewerkt' : 'toegevoegd'}`);
    onOpenChange(false);
    setIsSubmitting(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] bg-gradient-to-br from-slate-900 to-slate-950 border-slate-800">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <DialogHeader className="space-y-3">
            <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-white to-purple-200 bg-clip-text text-transparent">
              {intake ? "Intake Bewerken" : "Nieuwe Intake"}
            </DialogTitle>
            <DialogDescription className="text-slate-400">
              {intake
                ? "Bewerk de gegevens van de intake"
                : "Plan een nieuwe intake gesprek"}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 mt-4">
            {/* Client Information */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-4">
                <div className="p-2 rounded-lg bg-gradient-to-r from-purple-500/20 to-pink-500/20">
                  <User className="h-5 w-5 text-purple-400" />
                </div>
                <h3 className="text-lg font-semibold text-white">Cliënt Informatie</h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-slate-300">Naam Cliënt</Label>
                  <Input 
                    placeholder="Volledige naam"
                    className="bg-slate-800/50 border-slate-700 text-white"
                    defaultValue={intake?.clientNaam || ""}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-slate-300">Email</Label>
                  <Input 
                    type="email"
                    placeholder="email@voorbeeld.nl"
                    className="bg-slate-800/50 border-slate-700 text-white"
                    defaultValue={intake?.clientEmail || ""}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-slate-300">Telefoonnummer</Label>
                  <Input 
                    placeholder="06-12345678"
                    className="bg-slate-800/50 border-slate-700 text-white"
                    defaultValue={intake?.clientPhone || ""}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-slate-300">Coördinator</Label>
                  <Select defaultValue={intake?.coordinator || ""}>
                    <SelectTrigger className="bg-slate-800/50 border-slate-700 text-white">
                      <SelectValue placeholder="Selecteer coördinator" />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-900 border-slate-700">
                      <SelectItem value="Dr. Sarah van der Berg">Dr. Sarah van der Berg</SelectItem>
                      <SelectItem value="Dr. Mohammed El-Amin">Dr. Mohammed El-Amin</SelectItem>
                      <SelectItem value="Drs. Linda Bakker">Drs. Linda Bakker</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <Separator className="bg-slate-800" />

            {/* Intake Details */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-4">
                <div className="p-2 rounded-lg bg-gradient-to-r from-blue-500/20 to-cyan-500/20">
                  <Calendar className="h-5 w-5 text-blue-400" />
                </div>
                <h3 className="text-lg font-semibold text-white">Intake Details</h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-slate-300">Datum</Label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-500" />
                    <Input 
                      type="date"
                      className="bg-slate-800/50 border-slate-700 text-white pl-10"
                      defaultValue={intake?.intakeDatum || ""}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-slate-300">Tijd</Label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-500" />
                    <Input 
                      type="time"
                      className="bg-slate-800/50 border-slate-700 text-white pl-10"
                      defaultValue={intake?.intakeTijd || "09:00"}
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-slate-300">Locatie</Label>
                  <Select defaultValue={intake?.locatie || ""}>
                    <SelectTrigger className="bg-slate-800/50 border-slate-700 text-white">
                      <SelectValue placeholder="Selecteer locatie" />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-900 border-slate-700">
                      <SelectItem value="De Haven, Rotterdam">De Haven, Rotterdam</SelectItem>
                      <SelectItem value="Zonnewende, Amsterdam">Zonnewende, Amsterdam</SelectItem>
                      <SelectItem value="Begeleid Wonen Noord, Utrecht">Begeleid Wonen Noord, Utrecht</SelectItem>
                      <SelectItem value="Zelfstandig Plus, Den Haag">Zelfstandig Plus, Den Haag</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-slate-300">Duur (minuten)</Label>
                  <Select defaultValue={intake?.duration?.toString() || "60"}>
                    <SelectTrigger className="bg-slate-800/50 border-slate-700 text-white">
                      <SelectValue placeholder="Selecteer duur" />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-900 border-slate-700">
                      <SelectItem value="30">30 minuten</SelectItem>
                      <SelectItem value="45">45 minuten</SelectItem>
                      <SelectItem value="60">60 minuten</SelectItem>
                      <SelectItem value="90">90 minuten</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-slate-300">Status</Label>
                  <Select defaultValue={intake?.status || "gepland"}>
                    <SelectTrigger className="bg-slate-800/50 border-slate-700 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-900 border-slate-700">
                      <SelectItem value="gepland">Gepland</SelectItem>
                      <SelectItem value="afgerond">Afgerond</SelectItem>
                      <SelectItem value="in_afwachting">In Afwachting</SelectItem>
                      <SelectItem value="geannuleerd">Geannuleerd</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-slate-300">Urgentie</Label>
                  <Select defaultValue={intake?.urgency || "medium"}>
                    <SelectTrigger className="bg-slate-800/50 border-slate-700 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-900 border-slate-700">
                      <SelectItem value="laag">Laag</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="hoog">Hoog</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-slate-300">Notities</Label>
                <Textarea 
                  placeholder="Optionele notities voor deze intake..."
                  className="min-h-[100px] bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500"
                  defaultValue={intake?.notes || ""}
                />
              </div>
            </div>

            <Separator className="bg-slate-800" />

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row justify-end gap-3 pt-4">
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
              <Button
                type="button"
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white"
              >
                {isSubmitting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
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