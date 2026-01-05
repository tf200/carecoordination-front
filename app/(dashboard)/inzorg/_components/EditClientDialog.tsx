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
import { Calendar, Clock, User, Mail, Phone, MapPin, XCircle, CheckCircle, Heart } from "lucide-react";

interface EditClientDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  client?: any;
  onSave?: (clientId: string, updates: any) => void;
}

export function EditClientDialog({
  open,
  onOpenChange,
  client,
  onSave,
}: EditClientDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    setIsSubmitting(true);

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));

    if (client && onSave) {
      onSave(client.id, {
        mentor: "Nieuwe mentor",
        // Add other fields as needed
      });
    }

    onOpenChange(false);
    setIsSubmitting(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] bg-background border-border">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <DialogHeader className="space-y-3">
            <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-foreground to-purple-400/50 bg-clip-text text-transparent">
              Cliënt Bewerken
            </DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Wijzig de gegevens van {client?.naam}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 mt-4">
            {/* Basic Information */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-4">
                <div className="p-2 rounded-lg bg-gradient-to-r from-purple-500/20 to-pink-500/20">
                  <User className="h-5 w-5 text-purple-400" />
                </div>
                <h3 className="text-lg font-semibold text-foreground">Basisinformatie</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-muted-foreground">Naam</Label>
                  <Input
                    defaultValue={client?.naam || ""}
                    className="bg-muted/50 border-input text-foreground"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-muted-foreground">Email</Label>
                  <Input
                    type="email"
                    defaultValue={client?.email || ""}
                    className="bg-muted/50 border-input text-foreground"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-muted-foreground">Telefoon</Label>
                  <Input
                    defaultValue={client?.telefoon || ""}
                    className="bg-muted/50 border-input text-foreground"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-muted-foreground">Mentor</Label>
                  <Input
                    defaultValue={client?.mentor || ""}
                    className="bg-muted/50 border-input text-foreground"
                    placeholder="Naam mentor"
                  />
                </div>
              </div>
            </div>

            <Separator className="bg-border" />

            {/* Care Information */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-4">
                <div className="p-2 rounded-lg bg-gradient-to-r from-blue-500/20 to-cyan-500/20">
                  <Heart className="h-5 w-5 text-blue-400" />
                </div>
                <h3 className="text-lg font-semibold text-foreground">Zorginformatie</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-muted-foreground">Coördinator</Label>
                  <Input
                    defaultValue={client?.coordinator || ""}
                    className="bg-muted/50 border-input text-foreground"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-muted-foreground">Locatie</Label>
                  <Select defaultValue={client?.locatie || ""}>
                    <SelectTrigger className="bg-muted/50 border-input text-foreground">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-popover border-border">
                      <SelectItem value="De Haven, Rotterdam" className="text-foreground hover:bg-accent">De Haven, Rotterdam</SelectItem>
                      <SelectItem value="Zonnewende, Amsterdam" className="text-foreground hover:bg-accent">Zonnewende, Amsterdam</SelectItem>
                      <SelectItem value="Begeleid Wonen Noord, Utrecht" className="text-foreground hover:bg-accent">Begeleid Wonen Noord, Utrecht</SelectItem>
                      <SelectItem value="Zelfstandig Plus, Den Haag" className="text-foreground hover:bg-accent">Zelfstandig Plus, Den Haag</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-muted-foreground">Status</Label>
                  <Select defaultValue={client?.status || "actief"}>
                    <SelectTrigger className="bg-muted/50 border-input text-foreground">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-popover border-border">
                      <SelectItem value="actief" className="text-foreground hover:bg-accent">Actief</SelectItem>
                      <SelectItem value="uitstroom" className="text-foreground hover:bg-accent">Uitstroom</SelectItem>
                      <SelectItem value="pauze" className="text-foreground hover:bg-accent">Pauze</SelectItem>
                      <SelectItem value="beëindigd" className="text-foreground hover:bg-accent">Beëindigd</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-muted-foreground">Zorgplan Status</Label>
                  <Select defaultValue={client?.zorgplanStatus || "in_behandeling"}>
                    <SelectTrigger className="bg-muted/50 border-input text-foreground">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-popover border-border">
                      <SelectItem value="compleet" className="text-foreground hover:bg-accent">Compleet</SelectItem>
                      <SelectItem value="in_behandeling" className="text-foreground hover:bg-accent">In Behandeling</SelectItem>
                      <SelectItem value="ontbreekt" className="text-foreground hover:bg-accent">Ontbreekt</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-muted-foreground">Opmerkingen</Label>
                <Textarea
                  className="min-h-[100px] bg-muted/50 border-input text-foreground placeholder:text-muted-foreground"
                  placeholder="Optionele opmerkingen..."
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
                    Bezig met opslaan...
                  </>
                ) : (
                  <>
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Wijzigingen Opslaan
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