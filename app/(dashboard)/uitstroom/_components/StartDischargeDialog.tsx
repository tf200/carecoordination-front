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
import { useSnackbar } from "notistack";
import { CheckCircle, User, Calendar, FileText, AlertTriangle, Search, MapPin, Sparkles, BadgeCheck, Loader2 } from "lucide-react";
import { useState, useEffect, useCallback } from "react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { motion, AnimatePresence } from "framer-motion";
import { getInCareClients } from "@/lib/services/in-care";
import { startDischarge } from "@/lib/services/discharged";
import { InCareClient, careTypeConfig, getFullName, formatShortDate } from "@/app/(dashboard)/inzorg/types";
import { DischargeReason, DischargeReasonLabels } from "@/lib/types/discharged";

// Discharge reason config for UI
const redenConfig: Record<DischargeReason, {
    label: string;
    color: string;
    bgColor: string;
    icon: typeof CheckCircle;
}> = {
    treatment_completed: {
        label: DischargeReasonLabels.treatment_completed,
        color: "text-green-400",
        bgColor: "bg-green-500/10",
        icon: BadgeCheck
    },
    terminated_by_mutual_agreement: {
        label: DischargeReasonLabels.terminated_by_mutual_agreement,
        color: "text-blue-400",
        bgColor: "bg-blue-500/10",
        icon: BadgeCheck
    },
    terminated_by_client: {
        label: DischargeReasonLabels.terminated_by_client,
        color: "text-amber-400",
        bgColor: "bg-amber-500/10",
        icon: AlertTriangle
    },
    terminated_by_provider: {
        label: DischargeReasonLabels.terminated_by_provider,
        color: "text-orange-400",
        bgColor: "bg-orange-500/10",
        icon: AlertTriangle
    },
    terminated_due_to_external_factors: {
        label: DischargeReasonLabels.terminated_due_to_external_factors,
        color: "text-purple-400",
        bgColor: "bg-purple-500/10",
        icon: AlertTriangle
    },
    other: {
        label: DischargeReasonLabels.other,
        color: "text-slate-400",
        bgColor: "bg-slate-500/10",
        icon: FileText
    },
};

const formSchema = z.object({
    clientId: z.string().min(1, "Selecteer een cliënt"),
    dischargeDate: z.string().min(1, "Uitstroomdatum is verplicht"),
    reasonForDischarge: z.enum([
        "treatment_completed",
        "terminated_by_mutual_agreement",
        "terminated_by_client",
        "terminated_by_provider",
        "terminated_due_to_external_factors",
        "other"
    ] as const),
});

interface StartDischargeDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSuccess?: () => void;
}

export function StartDischargeDialog({
    open,
    onOpenChange,
    onSuccess,
}: StartDischargeDialogProps) {
    const { enqueueSnackbar } = useSnackbar();
    const [isSaving, setIsSaving] = useState(false);
    const [success, setSuccess] = useState(false);
    const [clientSearchQuery, setClientSearchQuery] = useState("");
    const [inCareClients, setInCareClients] = useState<InCareClient[]>([]);
    const [filteredClients, setFilteredClients] = useState<InCareClient[]>([]);
    const [showClientList, setShowClientList] = useState(false);
    const [selectedClient, setSelectedClient] = useState<InCareClient | null>(null);
    const [loadingClients, setLoadingClients] = useState(false);

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            clientId: "",
            dischargeDate: new Date().toISOString().split('T')[0],
            reasonForDischarge: "treatment_completed",
        },
    });

    // Load in-care clients on mount
    const loadClients = useCallback(async (search?: string) => {
        try {
            setLoadingClients(true);
            const response = await getInCareClients({
                page: 1,
                page_size: 50,
                search: search || undefined,
            });
            setInCareClients(response.data || []);
            setFilteredClients(response.data || []);
        } catch (error) {
            console.error("Error loading in-care clients:", error);
            enqueueSnackbar("Fout bij laden van cliënten", { variant: "error" });
        } finally {
            setLoadingClients(false);
        }
    }, [enqueueSnackbar]);

    useEffect(() => {
        if (open) {
            loadClients();
            // Reset form when dialog opens
            form.reset({
                clientId: "",
                dischargeDate: new Date().toISOString().split('T')[0],
                reasonForDischarge: "treatment_completed",
            });
            setSelectedClient(null);
            setClientSearchQuery("");
            setSuccess(false);
        }
    }, [open, loadClients, form]);

    // Filter clients based on search
    useEffect(() => {
        if (clientSearchQuery) {
            const filtered = inCareClients.filter(client => {
                const fullName = getFullName(client).toLowerCase();
                return fullName.includes(clientSearchQuery.toLowerCase());
            });
            setFilteredClients(filtered);
            setShowClientList(true);
        } else {
            setFilteredClients(inCareClients.slice(0, 5));
            setShowClientList(false);
        }
    }, [clientSearchQuery, inCareClients]);

    const handleClientSelect = (client: InCareClient) => {
        setSelectedClient(client);
        form.setValue('clientId', client.id);
        setShowClientList(false);
        setClientSearchQuery(getFullName(client));
    };

    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        try {
            setIsSaving(true);

            await startDischarge(values.clientId, {
                dischargeDate: values.dischargeDate,
                reasonForDischarge: values.reasonForDischarge,
            });

            setSuccess(true);
            setTimeout(() => {
                setSuccess(false);
                enqueueSnackbar(
                    `Uitstroomproces gestart voor ${selectedClient ? getFullName(selectedClient) : 'cliënt'}.`,
                    { variant: "success" }
                );
                onOpenChange(false);
                form.reset();
                setSelectedClient(null);
                setClientSearchQuery("");
                onSuccess?.();
                setIsSaving(false);
            }, 1500);
        } catch (error: any) {
            console.error('Error starting discharge:', error);
            enqueueSnackbar(
                error?.response?.data?.message || error?.message || "Kon uitstroomproces niet starten",
                { variant: "error" }
            );
            setIsSaving(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[550px] max-h-[90vh] overflow-y-auto bg-background border-border">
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
                                    Uitstroom gestart!
                                </h3>
                                <p className="text-slate-400">
                                    Het uitstroomproces voor {selectedClient ? getFullName(selectedClient) : 'de cliënt'} is gestart.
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
                                    <div className="p-2.5 rounded-xl bg-gradient-to-r from-red-500/20 to-orange-500/20">
                                        <FileText className="w-6 h-6 text-red-400" />
                                    </div>
                                    <div>
                                        <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-foreground to-red-400/50 bg-clip-text text-transparent">
                                            Nieuwe Uitstroom
                                        </DialogTitle>
                                        <DialogDescription className="text-muted-foreground mt-1">
                                            Start het uitstroomproces voor een cliënt in zorg
                                        </DialogDescription>
                                    </div>
                                </div>
                            </DialogHeader>

                            <Separator className="bg-border" />

                            <Form {...form}>
                                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                                    {/* Client Selection */}
                                    <motion.div
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.1 }}
                                        className="space-y-4"
                                    >
                                        <div className="space-y-3">
                                            <div className="flex items-center gap-2">
                                                <User className="h-4 w-4 text-blue-400" />
                                                <FormLabel className="text-sm font-medium text-muted-foreground">
                                                    Selecteer Cliënt *
                                                </FormLabel>
                                            </div>

                                            <div className="relative">
                                                <Input
                                                    placeholder="Zoek cliënt op naam..."
                                                    value={clientSearchQuery}
                                                    onChange={(e) => setClientSearchQuery(e.target.value)}
                                                    onFocus={() => setShowClientList(true)}
                                                    className="bg-muted/50 border-input text-foreground placeholder:text-muted-foreground h-11 pl-10"
                                                    disabled={isSaving}
                                                />
                                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />

                                                {loadingClients && (
                                                    <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground animate-spin" />
                                                )}

                                                {showClientList && filteredClients.length > 0 && !loadingClients && (
                                                    <div className="absolute z-10 w-full mt-1 bg-popover border border-border rounded-lg shadow-lg max-h-60 overflow-y-auto">
                                                        {filteredClients.map((client) => {
                                                            const careConfig = careTypeConfig[client.careType];
                                                            return (
                                                                <button
                                                                    key={client.id}
                                                                    type="button"
                                                                    className="w-full text-left p-3 hover:bg-accent border-b border-border last:border-b-0 transition-colors"
                                                                    onClick={() => handleClientSelect(client)}
                                                                >
                                                                    <div className="flex items-center justify-between">
                                                                        <span className="text-foreground font-medium">
                                                                            {getFullName(client)}
                                                                        </span>
                                                                        <Badge
                                                                            variant="outline"
                                                                            className={`${careConfig?.color || 'text-muted-foreground'} ${careConfig?.bgColor || ''} border-current/30 text-xs`}
                                                                        >
                                                                            {careConfig?.label || client.careType}
                                                                        </Badge>
                                                                    </div>
                                                                    <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                                                                        <span className="flex items-center gap-1">
                                                                            <MapPin className="h-3 w-3" />
                                                                            {client.locationName}
                                                                        </span>
                                                                        <span className="flex items-center gap-1">
                                                                            <Calendar className="h-3 w-3" />
                                                                            Start: {formatShortDate(client.careStartDate)}
                                                                        </span>
                                                                    </div>
                                                                </button>
                                                            );
                                                        })}
                                                    </div>
                                                )}

                                                {showClientList && filteredClients.length === 0 && !loadingClients && clientSearchQuery && (
                                                    <div className="absolute z-10 w-full mt-1 bg-popover border border-border rounded-lg shadow-lg p-4 text-center">
                                                        <p className="text-muted-foreground text-sm">Geen cliënten gevonden</p>
                                                    </div>
                                                )}
                                            </div>

                                            {selectedClient && (
                                                <div className="p-4 bg-gradient-to-r from-green-500/10 to-emerald-500/10 rounded-lg border border-green-500/20">
                                                    <div className="flex items-center gap-2 mb-2">
                                                        <CheckCircle className="h-4 w-4 text-green-400" />
                                                        <span className="text-sm font-medium text-green-400">Cliënt geselecteerd</span>
                                                    </div>
                                                    <div className="grid grid-cols-2 gap-2 text-sm">
                                                        <div>
                                                            <span className="text-muted-foreground">Naam: </span>
                                                            <span className="text-foreground">{getFullName(selectedClient)}</span>
                                                        </div>
                                                        <div>
                                                            <span className="text-muted-foreground">BSN: </span>
                                                            <span className="text-foreground">{selectedClient.bsn}</span>
                                                        </div>
                                                        <div>
                                                            <span className="text-muted-foreground">Locatie: </span>
                                                            <span className="text-foreground">{selectedClient.locationName}</span>
                                                        </div>
                                                        <div>
                                                            <span className="text-muted-foreground">Coördinator: </span>
                                                            <span className="text-foreground">{selectedClient.coordinatorFirstName} {selectedClient.coordinatorLastName}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}

                                            {form.formState.errors.clientId && (
                                                <p className="text-sm text-red-400">{form.formState.errors.clientId.message}</p>
                                            )}
                                        </div>

                                        {/* Date and Reason */}
                                        <div className="grid grid-cols-2 gap-4">
                                            <FormField
                                                control={form.control}
                                                name="dischargeDate"
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel className="text-sm font-medium text-muted-foreground">
                                                            <div className="flex items-center gap-2">
                                                                <Calendar className="h-4 w-4 text-blue-400" />
                                                                Uitstroomdatum *
                                                            </div>
                                                        </FormLabel>
                                                        <FormControl>
                                                            <Input
                                                                type="date"
                                                                {...field}
                                                                className="bg-muted/50 border-input text-foreground h-11 [color-scheme:dark]"
                                                                disabled={isSaving}
                                                            />
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />

                                            <FormField
                                                control={form.control}
                                                name="reasonForDischarge"
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel className="text-sm font-medium text-muted-foreground">
                                                            Reden *
                                                        </FormLabel>
                                                        <Select
                                                            onValueChange={field.onChange}
                                                            defaultValue={field.value}
                                                            disabled={isSaving}
                                                        >
                                                            <FormControl>
                                                                <SelectTrigger className="bg-muted/50 border-input text-foreground h-11">
                                                                    <SelectValue />
                                                                </SelectTrigger>
                                                            </FormControl>
                                                            <SelectContent className="bg-popover border-border max-h-60">
                                                                {Object.entries(redenConfig).map(([key, config]) => {
                                                                    const Icon = config.icon;
                                                                    return (
                                                                        <SelectItem
                                                                            key={key}
                                                                            value={key}
                                                                            className="text-foreground hover:bg-accent"
                                                                        >
                                                                            <div className="flex items-center gap-2">
                                                                                <div className={`p-1 rounded-lg ${config.bgColor}`}>
                                                                                    <Icon className={`h-3 w-3 ${config.color}`} />
                                                                                </div>
                                                                                <span className="text-sm">{config.label}</span>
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
                                        </div>
                                    </motion.div>

                                    {/* Info Box */}
                                    <div className="p-4 bg-gradient-to-r from-blue-500/10 to-cyan-500/10 rounded-lg border border-blue-500/20">
                                        <div className="flex items-start gap-2">
                                            <AlertTriangle className="h-4 w-4 text-blue-400 mt-0.5 flex-shrink-0" />
                                            <p className="text-sm text-muted-foreground">
                                                De cliënt blijft in zorg met status <span className="text-blue-400 font-medium">in behandeling</span>.
                                                Het uitstroomproces kan later worden afgerond via het uitstroom overzicht.
                                            </p>
                                        </div>
                                    </div>

                                    {/* Submit Button */}
                                    <div className="flex justify-end gap-3 pt-2">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={() => onOpenChange(false)}
                                            className="border-input text-muted-foreground hover:text-foreground hover:bg-accent"
                                            disabled={isSaving}
                                        >
                                            Annuleren
                                        </Button>
                                        <Button
                                            type="submit"
                                            disabled={isSaving || !selectedClient}
                                            className="bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white min-w-[140px]"
                                        >
                                            {isSaving ? (
                                                <>
                                                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                                    Bezig...
                                                </>
                                            ) : (
                                                "Start Uitstroom"
                                            )}
                                        </Button>
                                    </div>
                                </form>
                            </Form>
                        </motion.div>
                    )}
                </AnimatePresence>
            </DialogContent>
        </Dialog>
    );
}
