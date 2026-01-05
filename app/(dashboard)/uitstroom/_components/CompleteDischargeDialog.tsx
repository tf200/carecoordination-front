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
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useSnackbar } from "notistack";
import {
    CheckCircle, FileText, Sparkles, Loader2, Upload, X,
    Calendar, User, MapPin, AlertTriangle
} from "lucide-react";
import { useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { motion, AnimatePresence } from "framer-motion";
import { completeDischarge } from "@/lib/services/discharged";
import { DischargedClient, DischargeReasonLabels, CareTypeLabels } from "@/lib/types/discharged";

const formSchema = z.object({
    closingReport: z.string().min(10, "Afsluitrapport moet minimaal 10 karakters bevatten"),
    evaluationReport: z.string().min(10, "Evaluatierapport moet minimaal 10 karakters bevatten"),
});

// Helper function to format date
const formatDate = (dateString?: string): string => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString('nl-NL', { day: '2-digit', month: '2-digit', year: 'numeric' });
};

interface CompleteDischargeDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    client: DischargedClient | null;
    onSuccess?: () => void;
}

export function CompleteDischargeDialog({
    open,
    onOpenChange,
    client,
    onSuccess,
}: CompleteDischargeDialogProps) {
    const { enqueueSnackbar } = useSnackbar();
    const [isSaving, setIsSaving] = useState(false);
    const [success, setSuccess] = useState(false);
    const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            closingReport: client?.closingReport || "",
            evaluationReport: client?.evaluationReport || "",
        },
    });

    // Reset form when client changes
    useEffect(() => {
        if (client) {
            form.reset({
                closingReport: client.closingReport || "",
                evaluationReport: client.evaluationReport || "",
            });
        }
        setSuccess(false);
        setUploadedFiles([]);
    }, [client, form]);

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (files) {
            setUploadedFiles(prev => [...prev, ...Array.from(files)]);
        }
    };

    const removeFile = (index: number) => {
        setUploadedFiles(prev => prev.filter((_, i) => i !== index));
    };

    const uploadDocuments = async (): Promise<string[]> => {
        if (uploadedFiles.length === 0) return [];

        const attachmentIds: string[] = [];
        // TODO: In real implementation, this would upload files to the server
        // For now, we'll simulate upload
        for (const file of uploadedFiles) {
            await new Promise(resolve => setTimeout(resolve, 200));
            attachmentIds.push(`attachment-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`);
        }
        return attachmentIds;
    };

    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        if (!client) return;

        try {
            setIsSaving(true);

            const attachmentIds = await uploadDocuments();

            await completeDischarge(client.id, {
                closingReport: values.closingReport,
                evaluationReport: values.evaluationReport,
                dischargeAttachmentIds: attachmentIds.length > 0 ? attachmentIds : undefined,
            });

            setSuccess(true);
            setTimeout(() => {
                setSuccess(false);
                enqueueSnackbar(
                    `Uitstroom voor ${client.firstName} ${client.lastName} is succesvol afgerond.`,
                    { variant: "success" }
                );
                onOpenChange(false);
                form.reset();
                setUploadedFiles([]);
                onSuccess?.();
                setIsSaving(false);
            }, 1500);
        } catch (error: any) {
            console.error('Error completing discharge:', error);
            enqueueSnackbar(
                error?.response?.data?.message || error?.message || "Kon uitstroom niet afronden",
                { variant: "error" }
            );
            setIsSaving(false);
        }
    };

    if (!client) return null;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[650px] max-h-[90vh] overflow-y-auto bg-background border-border">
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
                                <h3 className="text-2xl font-bold text-foreground">
                                    Uitstroom Afgerond!
                                </h3>
                                <p className="text-muted-foreground">
                                    De uitstroom voor {client.firstName} {client.lastName} is succesvol afgerond.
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
                                    <div className="p-2.5 rounded-xl bg-gradient-to-r from-green-500/20 to-emerald-500/20">
                                        <CheckCircle className="w-6 h-6 text-green-400" />
                                    </div>
                                    <div>
                                        <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-foreground to-green-400/50 bg-clip-text text-transparent">
                                            Uitstroom Afronden
                                        </DialogTitle>
                                        <DialogDescription className="text-muted-foreground mt-1">
                                            Voeg de benodigde rapporten toe om de uitstroom af te ronden
                                        </DialogDescription>
                                    </div>
                                </div>
                            </DialogHeader>

                            <Separator className="bg-border" />

                            {/* Client Info Card */}
                            <div className="p-4 bg-muted/30 rounded-lg border border-border">
                                <h4 className="text-sm font-medium text-muted-foreground mb-3">Cliënt Informatie</h4>
                                <div className="grid grid-cols-2 gap-4 text-sm">
                                    <div className="flex items-center gap-2">
                                        <User className="h-4 w-4 text-muted-foreground" />
                                        <span className="text-muted-foreground">Naam:</span>
                                        <span className="text-foreground font-medium">{client.firstName} {client.lastName}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Calendar className="h-4 w-4 text-muted-foreground" />
                                        <span className="text-muted-foreground">Uitstroomdatum:</span>
                                        <span className="text-foreground">{formatDate(client.dischargeDate)}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <MapPin className="h-4 w-4 text-muted-foreground" />
                                        <span className="text-muted-foreground">Locatie:</span>
                                        <span className="text-foreground">{client.locationName}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <FileText className="h-4 w-4 text-muted-foreground" />
                                        <span className="text-muted-foreground">Reden:</span>
                                        <Badge variant="outline" className="text-xs">
                                            {DischargeReasonLabels[client.reasonForDischarge] || client.reasonForDischarge}
                                        </Badge>
                                    </div>
                                    <div className="flex items-center gap-2 col-span-2">
                                        <span className="text-muted-foreground">Zorgtype:</span>
                                        <span className="text-foreground">{CareTypeLabels[client.careType] || client.careType}</span>
                                    </div>
                                </div>
                            </div>

                            <Form {...form}>
                                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                                    {/* Closing Report */}
                                    <FormField
                                        control={form.control}
                                        name="closingReport"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel className="text-sm font-medium text-muted-foreground">
                                                    <div className="flex items-center gap-2">
                                                        <FileText className="h-4 w-4 text-blue-400" />
                                                        Afsluitrapport *
                                                    </div>
                                                </FormLabel>
                                                <FormControl>
                                                    <Textarea
                                                        placeholder="Samenvatting van het zorgtraject, bereikte doelen, aanbevelingen voor nazorg..."
                                                        className="min-h-[120px] bg-muted/50 border-input text-foreground placeholder:text-muted-foreground resize-none"
                                                        {...field}
                                                        disabled={isSaving}
                                                    />
                                                </FormControl>
                                                <FormDescription className="text-muted-foreground text-xs">
                                                    Dit rapport wordt toegevoegd aan het cliëntdossier
                                                </FormDescription>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    {/* Evaluation Report */}
                                    <FormField
                                        control={form.control}
                                        name="evaluationReport"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel className="text-sm font-medium text-muted-foreground">
                                                    <div className="flex items-center gap-2">
                                                        <FileText className="h-4 w-4 text-green-400" />
                                                        Evaluatierapport *
                                                    </div>
                                                </FormLabel>
                                                <FormControl>
                                                    <Textarea
                                                        placeholder="Evaluatie van het zorgtraject, leerpunten, aanbevelingen voor de organisatie..."
                                                        className="min-h-[120px] bg-muted/50 border-input text-foreground placeholder:text-muted-foreground resize-none"
                                                        {...field}
                                                        disabled={isSaving}
                                                    />
                                                </FormControl>
                                                <FormDescription className="text-muted-foreground text-xs">
                                                    Dit rapport wordt gebruikt voor kwaliteitsbewaking
                                                </FormDescription>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    {/* Document Upload */}
                                    <div className="space-y-3">
                                        <div className="flex items-center gap-2">
                                            <Upload className="h-4 w-4 text-blue-400" />
                                            <FormLabel className="text-sm font-medium text-muted-foreground">
                                                Bijlagen (optioneel)
                                            </FormLabel>
                                        </div>

                                        <div className="border-2 border-dashed border-border rounded-xl p-4 text-center hover:border-blue-500/50 transition-colors group">
                                            <Upload className="w-6 h-6 mx-auto mb-2 text-muted-foreground group-hover:text-blue-400 transition-colors" />
                                            <p className="text-sm text-muted-foreground mb-2">
                                                Sleep hier bestanden of klik om te uploaden
                                            </p>
                                            <Button
                                                type="button"
                                                onClick={() => document.getElementById('complete-discharge-upload')?.click()}
                                                variant="outline"
                                                size="sm"
                                                className="border-blue-500/30 text-blue-400 hover:text-white hover:bg-blue-500/10"
                                                disabled={isSaving}
                                            >
                                                <Upload className="h-4 w-4 mr-2" />
                                                Kies bestanden
                                            </Button>
                                            <input
                                                id="complete-discharge-upload"
                                                type="file"
                                                className="hidden"
                                                multiple
                                                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                                                onChange={handleFileUpload}
                                                disabled={isSaving}
                                            />
                                        </div>

                                        {uploadedFiles.length > 0 && (
                                            <div className="space-y-2">
                                                {uploadedFiles.map((file, index) => (
                                                    <div
                                                        key={index}
                                                        className="flex items-center justify-between p-2 bg-muted/50 rounded-lg border border-border"
                                                    >
                                                        <div className="flex items-center gap-2">
                                                            <FileText className="h-4 w-4 text-blue-400" />
                                                            <span className="text-sm text-foreground truncate max-w-[300px]">
                                                                {file.name}
                                                            </span>
                                                            <span className="text-xs text-muted-foreground">
                                                                ({(file.size / 1024).toFixed(1)} KB)
                                                            </span>
                                                        </div>
                                                        <Button
                                                            type="button"
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => removeFile(index)}
                                                            className="text-muted-foreground hover:text-red-400"
                                                            disabled={isSaving}
                                                        >
                                                            <X className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    {/* Warning Box */}
                                    <div className="p-4 bg-gradient-to-r from-amber-500/10 to-orange-500/10 rounded-lg border border-amber-500/20">
                                        <div className="flex items-start gap-2">
                                            <AlertTriangle className="h-4 w-4 text-amber-400 mt-0.5 flex-shrink-0" />
                                            <p className="text-sm text-muted-foreground">
                                                Na het afronden van de uitstroom wordt de status van de cliënt gewijzigd naar{" "}
                                                <span className="text-green-400 font-medium">afgerond</span>.
                                                Deze actie kan niet ongedaan worden gemaakt.
                                            </p>
                                        </div>
                                    </div>

                                    {/* Submit Buttons */}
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
                                            disabled={isSaving}
                                            className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white min-w-[160px]"
                                        >
                                            {isSaving ? (
                                                <>
                                                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                                    Bezig...
                                                </>
                                            ) : (
                                                <>
                                                    <CheckCircle className="h-4 w-4 mr-2" />
                                                    Uitstroom Afronden
                                                </>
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
