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
import { XCircle, CheckCircle, MapPin, User, Calendar, FileText, ArrowRight, Sparkles, Zap, AlertTriangle } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { cn } from "@/lib/utils";

const formSchema = z.object({
  clientNaam: z.string().min(2, "Naam moet minimaal 2 karakters bevatten"),
  vanLocatie: z.string().min(1, "Van locatie is verplicht"),
  naarLocatie: z.string().min(1, "Naar locatie is verplicht"),
  oudeMentor: z.string().min(1, "Oude mentor is verplicht"),
  nieuweMentor: z.string().min(1, "Nieuwe mentor is verplicht"),
  aanvraagDatum: z.string().min(1, "Aanvraagdatum is verplicht"),
  reden: z.string().min(10, "Reden moet minimaal 10 karakters bevatten"),
  status: z.enum(["aanvraag", "akkoord", "verwerkt"]),
  urgentie: z.enum(["laag", "gemiddeld", "hoog"]).optional(),
  overdrachtsRapport: z.string().optional(),
});

const statusConfig = {
  aanvraag: { 
    label: "Aanvraag", 
    color: "text-amber-400",
    bgColor: "bg-amber-500/10",
    icon: FileText
  },
  akkoord: { 
    label: "Akkoord", 
    color: "text-green-400",
    bgColor: "bg-green-500/10",
    icon: CheckCircle
  },
  verwerkt: { 
    label: "Verwerkt", 
    color: "text-purple-400",
    bgColor: "bg-purple-500/10",
    icon: CheckCircle
  },
};

const urgentieConfig = {
  laag: { 
    label: "Laag", 
    color: "text-blue-400",
    bgColor: "bg-blue-500/10",
    borderColor: "border-blue-500/30"
  },
  gemiddeld: { 
    label: "Gemiddeld", 
    color: "text-amber-400",
    bgColor: "bg-amber-500/10",
    borderColor: "border-amber-500/30"
  },
  hoog: { 
    label: "Hoog", 
    color: "text-red-400",
    bgColor: "bg-red-500/10",
    borderColor: "border-red-500/30"
  },
};

interface DoorstroomDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  doorstroom?: any;
}

export function DoorstroomDialog({
  open,
  onOpenChange,
  doorstroom,
}: DoorstroomDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: doorstroom || {
      clientNaam: "",
      vanLocatie: "",
      naarLocatie: "",
      oudeMentor: "",
      nieuweMentor: "",
      aanvraagDatum: new Date().toISOString().split('T')[0],
      reden: "",
      status: "aanvraag",
      urgentie: "gemiddeld",
      overdrachtsRapport: "",
    },
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    setIsSubmitting(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 800));
    
    console.log(values);
    
    setSuccess(true);
    setTimeout(() => {
      setSuccess(false);
      onOpenChange(false);
      form.reset();
      setIsSubmitting(false);
    }, 1500);
  };

  const locationOptions = [
    "Amsterdam Zuid",
    "Amsterdam Noord", 
    "Rotterdam Centrum",
    "Rotterdam West",
    "Utrecht West",
    "Utrecht Oost",
    "Den Haag Centrum",
    "Den Haag Zuid",
    "Eindhoven Noord",
    "Eindhoven Zuid"
  ];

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
                  {doorstroom ? "Doorstroom bijgewerkt!" : "Doorstroom aangemaakt!"}
                </h3>
                <p className="text-slate-400">
                  {doorstroom 
                    ? `De doorstroom voor ${form.getValues().clientNaam} is succesvol bijgewerkt.`
                    : `De nieuwe doorstroom voor ${form.getValues().clientNaam} is aangemaakt.`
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
                  <div className="p-2.5 rounded-xl bg-gradient-to-r from-blue-500/20 to-cyan-500/20">
                    <ArrowRight className="w-6 h-6 text-blue-400" />
                  </div>
                  <div>
                    <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-white to-blue-200 bg-clip-text text-transparent">
                      {doorstroom ? "Doorstroom bewerken" : "Nieuwe interne doorstroom"}
                    </DialogTitle>
                    <DialogDescription className="text-slate-400 mt-1">
                      {doorstroom
                        ? "Bewerk de gegevens van de interne doorstroom"
                        : "Registreer een interne doorstroom naar een andere locatie"
                      }
                    </DialogDescription>
                  </div>
                </div>
              </DialogHeader>

              <Separator className="bg-slate-800" />

              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  {/* Client Info */}
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="space-y-4"
                  >
                    <FormField
                      control={form.control}
                      name="clientNaam"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-medium text-slate-300">
                            <div className="flex items-center gap-2">
                              <User className="h-4 w-4 text-blue-400" />
                              Cliënt Naam *
                            </div>
                          </FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="Volledige naam" 
                              {...field} 
                              className="bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500 h-11"
                              disabled={isSubmitting}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Location Transfer */}
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-purple-400" />
                        <FormLabel className="text-sm font-medium text-slate-300">
                          Locatie Overdracht *
                        </FormLabel>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="vanLocatie"
                          render={({ field }) => (
                            <FormItem>
                              <FormDescription className="text-xs text-slate-500 mb-2">
                                Van Locatie
                              </FormDescription>
                              <Select 
                                onValueChange={field.onChange} 
                                defaultValue={field.value}
                                disabled={isSubmitting}
                              >
                                <FormControl>
                                  <SelectTrigger className="bg-slate-800/50 border-slate-700 text-white h-11">
                                    <SelectValue placeholder="Selecteer huidige locatie" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent className="bg-slate-900 border-slate-800 max-h-[200px]">
                                  {locationOptions.map((location) => (
                                    <SelectItem 
                                      key={location} 
                                      value={location}
                                      className="text-white hover:bg-slate-800 focus:bg-slate-800"
                                    >
                                      {location}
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
                          name="naarLocatie"
                          render={({ field }) => (
                            <FormItem>
                              <FormDescription className="text-xs text-slate-500 mb-2">
                                Naar Locatie
                              </FormDescription>
                              <Select 
                                onValueChange={field.onChange} 
                                defaultValue={field.value}
                                disabled={isSubmitting}
                              >
                                <FormControl>
                                  <SelectTrigger className="bg-slate-800/50 border-slate-700 text-white h-11">
                                    <SelectValue placeholder="Selecteer nieuwe locatie" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent className="bg-slate-900 border-slate-800 max-h-[200px]">
                                  {locationOptions.map((location) => (
                                    <SelectItem 
                                      key={location} 
                                      value={location}
                                      className="text-white hover:bg-slate-800 focus:bg-slate-800"
                                    >
                                      {location}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      
                      {/* Arrow between locations */}
                      <div className="flex items-center justify-center pt-2">
                        <div className="p-2 rounded-full bg-gradient-to-r from-slate-800/50 to-slate-900/50 border border-slate-700">
                          <ArrowRight className="h-5 w-5 text-slate-500" />
                        </div>
                      </div>
                    </div>

                    {/* Mentors */}
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="oudeMentor"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm font-medium text-slate-300">
                              Huidige Mentor *
                            </FormLabel>
                            <FormControl>
                              <Input 
                                placeholder="Naam huidige mentor" 
                                {...field} 
                                className="bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500 h-11"
                                disabled={isSubmitting}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="nieuweMentor"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm font-medium text-slate-300">
                              Nieuwe Mentor *
                            </FormLabel>
                            <FormControl>
                              <Input 
                                placeholder="Naam nieuwe mentor" 
                                {...field} 
                                className="bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500 h-11"
                                disabled={isSubmitting}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    {/* Date and Urgency */}
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="aanvraagDatum"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm font-medium text-slate-300">
                              <div className="flex items-center gap-2">
                                <Calendar className="h-4 w-4 text-blue-400" />
                                Aanvraagdatum *
                              </div>
                            </FormLabel>
                            <FormControl>
                              <Input 
                                type="date" 
                                {...field} 
                                className="bg-slate-800/50 border-slate-700 text-white h-11 [color-scheme:dark]"
                                disabled={isSubmitting}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="urgentie"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm font-medium text-slate-300">
                              <div className="flex items-center gap-2">
                                <AlertTriangle className="h-4 w-4 text-amber-400" />
                                Urgentie
                              </div>
                            </FormLabel>
                            <Select 
                              onValueChange={field.onChange} 
                              defaultValue={field.value}
                              disabled={isSubmitting}
                            >
                              <FormControl>
                                <SelectTrigger className="bg-slate-800/50 border-slate-700 text-white h-11">
                                  <SelectValue placeholder="Selecteer urgentie" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent className="bg-slate-900 border-slate-800">
                                {Object.entries(urgentieConfig).map(([key, config]) => (
                                  <SelectItem 
                                    key={key} 
                                    value={key}
                                    className="text-white hover:bg-slate-800 focus:bg-slate-800"
                                  >
                                    <div className="flex items-center gap-2">
                                      <div className={`w-2 h-2 rounded-full ${config.bgColor.replace('bg-', 'bg-')}`} />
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

                    {/* Reason */}
                    <FormField
                      control={form.control}
                      name="reden"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-medium text-slate-300">
                            <div className="flex items-center gap-2">
                              <FileText className="h-4 w-4 text-blue-400" />
                              Reden van Doorstroom *
                            </div>
                          </FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Beschrijf de reden van de interne doorstroom..."
                              className="min-h-[120px] bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500 resize-none"
                              {...field} 
                              disabled={isSubmitting}
                            />
                          </FormControl>
                          <FormDescription className="text-slate-500 text-xs">
                            Minimaal 10 karakters
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Status and Report */}
                    <div className="grid grid-cols-2 gap-4">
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
                              disabled={isSubmitting}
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
                                      className="text-white hover:bg-slate-800 focus:bg-slate-800"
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
                        name="overdrachtsRapport"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm font-medium text-slate-300">
                              Overdrachtsrapport
                            </FormLabel>
                            <FormControl>
                              <Textarea 
                                placeholder="Belangrijke informatie voor overdracht..."
                                className="min-h-[100px] bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500 resize-none"
                                {...field} 
                                disabled={isSubmitting}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </motion.div>

                  {/* Tip Box */}
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="bg-gradient-to-r from-blue-500/10 to-cyan-500/10 border border-blue-500/20 rounded-xl p-4"
                  >
                    <div className="flex items-start gap-3">
                      <Zap className="h-5 w-5 text-blue-400 flex-shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <p className="font-medium text-white">Tips voor soepele overdracht</p>
                        <ul className="text-sm text-slate-400 space-y-1 list-disc list-inside">
                          <li>Zorg voor minimaal 2 weken overlap tussen mentoren</li>
                          <li>Plan een gezamenlijk overdrachtsgesprek in</li>
                          <li>Documenteer belangrijke gedragingen en routines</li>
                          <li>Update alle relevante systemen en dossiers</li>
                        </ul>
                      </div>
                    </div>
                  </motion.div>

                  {/* Action Buttons */}
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="flex justify-end gap-3 pt-2"
                  >
                    <Button
                      type="button"
                      onClick={() => onOpenChange(false)}
                      variant="outline"
                      disabled={isSubmitting}
                      className="border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 px-6 h-11"
                    >
                      <XCircle className="h-4 w-4 mr-2" />
                      Annuleren
                    </Button>
                    <Button
                      type="submit"
                      disabled={isSubmitting}
                      className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white px-6 h-11 relative overflow-hidden group"
                    >
                      <span className="relative z-10 flex items-center">
                        <CheckCircle className="h-4 w-4 mr-2" />
                        {isSubmitting ? 'Verwerken...' : (doorstroom ? 'Opslaan' : 'Aanmaken')}
                      </span>
                      {isSubmitting && (
                        <motion.div
                          className="absolute inset-0 bg-gradient-to-r from-blue-600 to-cyan-600"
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