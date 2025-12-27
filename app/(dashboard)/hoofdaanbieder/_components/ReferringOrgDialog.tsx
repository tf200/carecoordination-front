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
import { Separator } from "@/components/ui/separator";
import {
    Building2, User, Phone, Mail, CheckCircle, XCircle, Sparkles, Loader2
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useSnackbar } from "notistack";
import { createReferringOrganization, updateReferringOrganization } from "@/lib/services/registrations";
import { ReferringOrganization } from "@/lib/types/registrations";

interface ReferringOrgDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    organization?: ReferringOrganization;
    onSuccess?: () => void;
}

export function ReferringOrgDialog({
    open,
    onOpenChange,
    organization,
    onSuccess,
}: ReferringOrgDialogProps) {
    const { enqueueSnackbar } = useSnackbar();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [success, setSuccess] = useState(false);
    const [formData, setFormData] = useState({
        name: "",
        contactPerson: "",
        phoneNumber: "",
        email: "",
    });

    const isEditMode = !!organization;

    useEffect(() => {
        if (organization) {
            setFormData({
                name: organization.name || "",
                contactPerson: organization.contactPerson || "",
                phoneNumber: organization.phoneNumber || "",
                email: organization.email || "",
            });
        } else {
            setFormData({
                name: "",
                contactPerson: "",
                phoneNumber: "",
                email: "",
            });
        }
        setSuccess(false);
    }, [organization, open]);

    const handleSubmit = async () => {
        if (!formData.name.trim()) {
            enqueueSnackbar("Naam organisatie is verplicht", { variant: "error" });
            return;
        }

        if (!formData.email.trim()) {
            enqueueSnackbar("E-mailadres is verplicht", { variant: "error" });
            return;
        }

        try {
            setIsSubmitting(true);

            if (isEditMode && organization) {
                await updateReferringOrganization(organization.id, {
                    name: formData.name,
                    contactPerson: formData.contactPerson,
                    phoneNumber: formData.phoneNumber,
                    email: formData.email,
                });
            } else {
                await createReferringOrganization({
                    name: formData.name,
                    contactPerson: formData.contactPerson,
                    phoneNumber: formData.phoneNumber,
                    email: formData.email,
                });
            }

            setSuccess(true);
            setTimeout(() => {
                setSuccess(false);
                enqueueSnackbar(
                    isEditMode
                        ? `${formData.name} is bijgewerkt.`
                        : `${formData.name} is toegevoegd.`,
                    { variant: "success" }
                );
                onOpenChange(false);
                onSuccess?.();
                setIsSubmitting(false);
            }, 1200);
        } catch (error: any) {
            console.error("Error saving organization:", error);
            enqueueSnackbar(
                error?.response?.data?.message || error?.message || "Kon organisatie niet opslaan",
                { variant: "error" }
            );
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[500px] bg-gradient-to-br from-slate-900 to-slate-950 border-slate-800">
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
                                    {isEditMode ? "Organisatie bijgewerkt!" : "Organisatie toegevoegd!"}
                                </h3>
                                <p className="text-slate-400">
                                    {isEditMode
                                        ? `${formData.name} is bijgewerkt.`
                                        : `${formData.name} is toegevoegd aan het systeem.`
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
                                        <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-white to-indigo-200 bg-clip-text text-transparent">
                                            {isEditMode ? "Organisatie bewerken" : "Nieuwe organisatie"}
                                        </DialogTitle>
                                        <DialogDescription className="text-slate-400 mt-1">
                                            {isEditMode ? "Wijzig de gegevens van de organisatie" : "Vul de gegevens van de nieuwe organisatie in"}
                                        </DialogDescription>
                                    </div>
                                </div>
                            </DialogHeader>

                            <Separator className="bg-slate-800" />

                            <div className="space-y-4">
                                {/* Organization Name */}
                                <div className="space-y-2">
                                    <Label className="text-sm font-medium text-slate-300">
                                        <div className="flex items-center gap-2">
                                            <Building2 className="h-4 w-4 text-indigo-400" />
                                            Naam Organisatie <span className="text-red-400">*</span>
                                        </div>
                                    </Label>
                                    <Input
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        placeholder="Naam van de organisatie..."
                                        className="bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500 h-11"
                                        disabled={isSubmitting}
                                    />
                                </div>

                                {/* Contact Person */}
                                <div className="space-y-2">
                                    <Label className="text-sm font-medium text-slate-300">
                                        <div className="flex items-center gap-2">
                                            <User className="h-4 w-4 text-purple-400" />
                                            Contactpersoon
                                        </div>
                                    </Label>
                                    <Input
                                        value={formData.contactPerson}
                                        onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                                        placeholder="Naam contactpersoon"
                                        className="bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500 h-11"
                                        disabled={isSubmitting}
                                    />
                                </div>

                                {/* Phone and Email Row */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label className="text-sm font-medium text-slate-300">
                                            <div className="flex items-center gap-2">
                                                <Phone className="h-4 w-4 text-blue-400" />
                                                Telefoonnummer
                                            </div>
                                        </Label>
                                        <Input
                                            type="tel"
                                            value={formData.phoneNumber}
                                            onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                                            placeholder="06-12345678"
                                            className="bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500 h-11"
                                            disabled={isSubmitting}
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label className="text-sm font-medium text-slate-300">
                                            <div className="flex items-center gap-2">
                                                <Mail className="h-4 w-4 text-green-400" />
                                                E-mailadres <span className="text-red-400">*</span>
                                            </div>
                                        </Label>
                                        <Input
                                            type="email"
                                            value={formData.email}
                                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                            placeholder="contact@voorbeeld.nl"
                                            className="bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500 h-11"
                                            disabled={isSubmitting}
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex justify-end gap-3 pt-2">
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
                                    type="button"
                                    onClick={handleSubmit}
                                    disabled={isSubmitting}
                                    className="bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 text-white px-6 h-11 relative overflow-hidden"
                                >
                                    {isSubmitting ? (
                                        <>
                                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                            Bezig...
                                        </>
                                    ) : (
                                        <>
                                            <CheckCircle className="h-4 w-4 mr-2" />
                                            {isEditMode ? 'Opslaan' : 'Toevoegen'}
                                        </>
                                    )}
                                </Button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </DialogContent>
        </Dialog>
    );
}
