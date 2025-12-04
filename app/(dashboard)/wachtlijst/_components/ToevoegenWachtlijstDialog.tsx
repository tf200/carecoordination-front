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
import { Calendar, Clock, User, Mail, Phone, MapPin, XCircle, CheckCircle, AlertCircle } from "lucide-react";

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

  const handleSubmit = async () => {
    setIsSubmitting(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    alert("Item succesvol toegevoegd aan de wachtlijst");
    onOpenChange(false);
    if (onSuccess) onSuccess();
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
              Toevoegen aan Wachtlijst
            </DialogTitle>
            <DialogDescription className="text-slate-400">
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
                <h3 className="text-lg font-semibold text-white">Cliënt Informatie</h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-slate-300">Naam Cliënt *</Label>
                  <Input 
                    placeholder="Volledige naam"
                    className="bg-slate-800/50 border-slate-700 text-white"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-slate-300">Geboortedatum *</Label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-500" />
                    <Input 
                      type="date"
                      className="bg-slate-800/50 border-slate-700 text-white pl-10"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-slate-300">Email</Label>
                  <Input 
                    type="email"
                    placeholder="email@voorbeeld.nl"
                    className="bg-slate-800/50 border-slate-700 text-white"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-slate-300">Telefoonnummer</Label>
                  <Input 
                    placeholder="06-12345678"
                    className="bg-slate-800/50 border-slate-700 text-white"
                  />
                </div>
              </div>
            </div>

            <Separator className="bg-slate-800" />

            {/* Intake & Priority */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-4">
                <div className="p-2 rounded-lg bg-gradient-to-r from-blue-500/20 to-cyan-500/20">
                  <Calendar className="h-5 w-5 text-blue-400" />
                </div>
                <h3 className="text-lg font-semibold text-white">Intake & Prioriteit</h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-slate-300">Intake Datum *</Label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-500" />
                    <Input 
                      type="date"
                      className="bg-slate-800/50 border-slate-700 text-white pl-10"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-slate-300">Coördinator *</Label>
                  <Select>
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

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-slate-300">Prioriteit *</Label>
                  <Select>
                    <SelectTrigger className="bg-slate-800/50 border-slate-700 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-900 border-slate-700">
                      <SelectItem value="hoog">Hoog</SelectItem>
                      <SelectItem value="normaal">Normaal</SelectItem>
                      <SelectItem value="laag">Laag</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-slate-300">Urgentie Score</Label>
                  <Select defaultValue="5">
                    <SelectTrigger className="bg-slate-800/50 border-slate-700 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-900 border-slate-700">
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(num => (
                        <SelectItem key={num} value={num.toString()}>
                          {num} - {num <= 3 ? "Laag" : num <= 7 ? "Medium" : "Hoog"}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <Separator className="bg-slate-800" />

            {/* Care & Location */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-4">
                <div className="p-2 rounded-lg bg-gradient-to-r from-emerald-500/20 to-green-500/20">
                  <MapPin className="h-5 w-5 text-emerald-400" />
                </div>
                <h3 className="text-lg font-semibold text-white">Zorg & Locatie</h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-slate-300">Gewenste Zorgvorm *</Label>
                  <Select>
                    <SelectTrigger className="bg-slate-800/50 border-slate-700 text-white">
                      <SelectValue placeholder="Selecteer zorgvorm" />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-900 border-slate-700">
                      <SelectItem value="beschermd_wonen">Beschermd Wonen</SelectItem>
                      <SelectItem value="zelfstandig_wonen">Zelfstandig Wonen</SelectItem>
                      <SelectItem value="ambulant">Ambulant</SelectItem>
                      <SelectItem value="psychiatrische_zorg">Psychiatrische Zorg</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-slate-300">Gewenste Locatie *</Label>
                  <Select>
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
              </div>

              <div className="space-y-2">
                <Label className="text-slate-300">Referent / Doorverwijzer</Label>
                <Input 
                  placeholder="GGZ Centraal, Huisarts, etc."
                  className="bg-slate-800/50 border-slate-700 text-white"
                />
              </div>
            </div>

            <Separator className="bg-slate-800" />

            {/* Additional Information */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-4">
                <div className="p-2 rounded-lg bg-gradient-to-r from-amber-500/20 to-yellow-500/20">
                  <AlertCircle className="h-5 w-5 text-amber-400" />
                </div>
                <h3 className="text-lg font-semibold text-white">Extra Informatie</h3>
              </div>
              
              <div className="space-y-2">
                <Label className="text-slate-300">Opmerkingen</Label>
                <Textarea 
                  placeholder="Optionele opmerkingen of speciale aandachtspunten..."
                  className="min-h-[100px] bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-slate-300">Documenten Status</Label>
                <Select defaultValue="incompleet">
                  <SelectTrigger className="bg-slate-800/50 border-slate-700 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-900 border-slate-700">
                    <SelectItem value="compleet">Compleet</SelectItem>
                    <SelectItem value="incompleet">Incompleet</SelectItem>
                    <SelectItem value="in_behandeling">In Behandeling</SelectItem>
                  </SelectContent>
                </Select>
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