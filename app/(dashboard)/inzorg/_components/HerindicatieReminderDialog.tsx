"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { format } from "date-fns";
import { nl } from "date-fns/locale";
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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Bell, CalendarIcon, XCircle, CheckCircle, Mail, Bell as BellIcon, Shield, Home, Heart, Users, Clock, AlertTriangle, Sparkles, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";

const formSchema = z.object({
  herinneringsDatum: z.date({
    error: "Herinneringsdatum is verplicht",
  }),
  herinneringsType: z.enum(["email", "dashboard", "beide"]),
  notitie: z.string().optional(),
});

interface HerindicatieReminderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  client: any;
  onUpdate?: (clientId: string, newDate: string) => void;
}

const herinneringsTypeConfig = {
  dashboard: { 
    label: "Dashboard notificatie", 
    icon: BellIcon,
    color: "text-blue-400",
    bgColor: "bg-blue-500/10"
  },
  email: { 
    label: "Email notificatie", 
    icon: Mail,
    color: "text-emerald-400",
    bgColor: "bg-emerald-500/10"
  },
  beide: { 
    label: "Dashboard + Email", 
    icon: Bell,
    color: "text-purple-400",
    bgColor: "bg-purple-500/10"
  },
};

export function HerindicatieReminderDialog({
  open,
  onOpenChange,
  client,
  onUpdate,
}: HerindicatieReminderDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  // Bereken een standaard herinneringsdatum (2 maanden voor herindicatie)
  const getDefaultReminderDate = () => {
    if (!client) return new Date();
    const herindicatieDatum = new Date(client.herindicatieDatum || client.herindicatie);
    const defaultDatum = new Date(herindicatieDatum);
    defaultDatum.setMonth(defaultDatum.getMonth() - 2);
    return defaultDatum;
  };

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      herinneringsDatum: getDefaultReminderDate(),
      herinneringsType: "beide",
      notitie: "",
    },
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    setIsSubmitting(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 800));
    
    console.log("Herinnering ingesteld:", values);
    
    if (client?.id && onUpdate) {
      onUpdate(client.id, values.herinneringsDatum.toISOString());
    }
    
    setSuccess(true);
    setTimeout(() => {
      setSuccess(false);
      onOpenChange(false);
      form.reset();
      setIsSubmitting(false);
    }, 1500);
  };

  if (!client) return null;

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const getDaysUntil = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = date.getTime() - now.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const daysUntilHerindicatie = getDaysUntil(client.herindicatieDatum || client.herindicatie);
  const initials = getInitials(client.naam);
  const avatarColors = [
    "from-purple-600 to-pink-600",
    "from-blue-600 to-cyan-600",
    "from-emerald-600 to-green-600",
    "from-amber-600 to-orange-600"
  ];
  const randomColor = avatarColors[Math.floor(Math.random() * avatarColors.length)];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] bg-gradient-to-br from-slate-900 to-slate-950 border-slate-800">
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
                <h3 className="text-2xl font-bold text-white">Herinnering ingesteld!</h3>
                <p className="text-slate-400">
                  Je ontvangt op {format(form.getValues().herinneringsDatum, "d MMMM yyyy", { locale: nl })} een melding voor {client.naam}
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
            >
              <DialogHeader>
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-gradient-to-r from-amber-500/20 to-orange-500/20">
                    <Bell className="w-6 h-6 text-amber-400" />
                  </div>
                  <div>
                    <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-white to-amber-200 bg-clip-text text-transparent">
                      Herindicatie Herinnering
                    </DialogTitle>
                    <DialogDescription className="text-slate-400 mt-1">
                      Stel een herinnering in voor de herindicatie
                    </DialogDescription>
                  </div>
                </div>
              </DialogHeader>

              {/* Client Info Card */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-xl p-4 space-y-4"
              >
                <div className="flex items-center gap-3">
                  <Avatar className="h-12 w-12 border-2 border-amber-500/30">
                    <AvatarFallback className={`bg-gradient-to-r ${randomColor} text-white`}>
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <h3 className="font-semibold text-white text-lg">{client.naam}</h3>
                      <Badge 
                        variant="outline" 
                        className={`${daysUntilHerindicatie <= 0 ? 'border-red-500/30 text-red-400' : daysUntilHerindicatie <= 30 ? 'border-amber-500/30 text-amber-400' : 'border-green-500/30 text-green-400'} gap-1.5`}
                      >
                        <AlertTriangle className="h-3 w-3" />
                        {daysUntilHerindicatie <= 0 ? 'Verlopen' : `${daysUntilHerindicatie} dagen`}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-slate-400 mt-1">
                      <div className="flex items-center gap-1">
                        <CalendarIcon className="h-3.5 w-3.5" />
                        Herindicatie: {new Date(client.herindicatieDatum || client.herindicatie).toLocaleDateString('nl-NL')}
                      </div>
                      <Separator orientation="vertical" className="h-4 bg-slate-700" />
                      <div className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        Leeftijd: {client.leeftijd} jaar
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-2">
                  <div className="space-y-1">
                    <p className="text-xs text-slate-500">Zorgvorm</p>
                    <p className="font-medium text-white">{client.zorgvorm}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-slate-500">Locatie</p>
                    <p className="font-medium text-white">{client.locatie}</p>
                  </div>
                </div>
              </motion.div>

              <Separator className="my-6 bg-slate-800" />

              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="space-y-4"
                  >
                    <FormField
                      control={form.control}
                      name="herinneringsDatum"
                      render={({ field }) => (
                        <FormItem className="flex flex-col">
                          <FormLabel className="text-sm font-medium text-slate-300">
                            Herinneringsdatum
                          </FormLabel>
                          <Popover>
                            <PopoverTrigger asChild>
                              <FormControl>
                                <Button
                                  variant="outline"
                                  className={cn(
                                    "w-full pl-4 text-left font-normal bg-slate-800/50 border-slate-700 text-white hover:bg-slate-800 hover:text-white h-12",
                                    !field.value && "text-slate-500"
                                  )}
                                >
                                  <CalendarIcon className="mr-3 h-4 w-4 text-slate-500" />
                                  {field.value ? (
                                    format(field.value, "d MMMM yyyy", { locale: nl })
                                  ) : (
                                    <span className="text-slate-500">Kies een datum</span>
                                  )}
                                </Button>
                              </FormControl>
                            </PopoverTrigger>
                            <PopoverContent 
                              className="w-auto p-0 bg-slate-900 border-slate-800" 
                              align="start"
                            >
                              <Calendar
                                mode="single"
                                selected={field.value}
                                onSelect={field.onChange}
                                disabled={(date) => date > new Date(client.herindicatieDatum || client.herindicatie)}
                                initialFocus
                                className="p-3 pointer-events-auto"
                                classNames={{
                                  day_selected: "bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:bg-gradient-to-r hover:from-amber-600 hover:to-orange-600",
                                  day_today: "bg-slate-800 border border-amber-500/30",
                                  day_range_middle: "bg-slate-800/50",
                                }}
                              />
                            </PopoverContent>
                          </Popover>
                          <FormDescription className="text-slate-500 text-xs mt-2">
                            Kies wanneer je de herinnering wilt ontvangen (maximaal tot herindicatiedatum)
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="herinneringsType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-medium text-slate-300">
                            Herinneringstype
                          </FormLabel>
                          <Select 
                            onValueChange={field.onChange} 
                            defaultValue={field.value}
                            disabled={isSubmitting}
                          >
                            <FormControl>
                              <SelectTrigger className="bg-slate-800/50 border-slate-700 text-white h-12">
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent className="bg-slate-900 border-slate-800">
                              {Object.entries(herinneringsTypeConfig).map(([key, config]) => {
                                const Icon = config.icon;
                                return (
                                  <SelectItem 
                                    key={key} 
                                    value={key}
                                    className="text-white hover:bg-slate-800 focus:bg-slate-800"
                                  >
                                    <div className="flex items-center gap-3">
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
                          <FormDescription className="text-slate-500 text-xs mt-2">
                            Kies hoe je de herinnering wilt ontvangen
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="notitie"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-medium text-slate-300">
                            Notitie (optioneel)
                          </FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="Bijv. urgentie of specifieke aandachtspunten" 
                              {...field} 
                              className="bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500 h-12"
                              disabled={isSubmitting}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="pt-2"
                  >
                    <div className="bg-slate-800/30 rounded-lg border border-slate-700 p-4 mb-6">
                      <div className="flex items-start gap-3">
                        <Zap className="h-5 w-5 text-amber-400 flex-shrink-0 mt-0.5" />
                        <p className="text-sm text-slate-400">
                          Tip: Stel herinneringen 1-2 maanden van tevoren in om voldoende tijd te hebben voor de herindicatieprocedure.
                        </p>
                      </div>
                    </div>

                    <div className="flex justify-end gap-3">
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
                        className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white px-6 h-11 relative overflow-hidden group"
                      >
                        <span className="relative z-10 flex items-center">
                          <Bell className="h-4 w-4 mr-2" />
                          {isSubmitting ? 'Instellen...' : 'Herinnering instellen'}
                        </span>
                        {isSubmitting && (
                          <motion.div
                            className="absolute inset-0 bg-gradient-to-r from-amber-600 to-orange-600"
                            initial={{ x: '-100%' }}
                            animate={{ x: '100%' }}
                            transition={{ duration: 0.8, repeat: Infinity }}
                          />
                        )}
                      </Button>
                    </div>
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