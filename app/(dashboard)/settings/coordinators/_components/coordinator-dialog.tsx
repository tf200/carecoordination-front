"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { X, Save, Loader2 } from "lucide-react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Coordinator } from "../page";

interface CoordinatorDialogProps {
    isOpen: boolean;
    onClose: () => void;
    coordinator: Coordinator | null;
    onSave: (data: Partial<Coordinator>) => void;
}

export function CoordinatorDialog({
    isOpen,
    onClose,
    coordinator,
    onSave,
}: CoordinatorDialogProps) {
    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        location: "",
        role: "Coördinator",
        status: "pending" as "active" | "inactive" | "pending",
    });
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (coordinator) {
            setFormData({
                firstName: coordinator.firstName,
                lastName: coordinator.lastName,
                email: coordinator.email,
                phone: coordinator.phone,
                location: coordinator.location,
                role: coordinator.role,
                status: coordinator.status,
            });
        } else {
            setFormData({
                firstName: "",
                lastName: "",
                email: "",
                phone: "",
                location: "",
                role: "Coördinator",
                status: "pending",
            });
        }
    }, [coordinator, isOpen]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);

        // Simulate API call
        await new Promise((resolve) => setTimeout(resolve, 1000));

        onSave(formData);
        setIsSaving(false);
        onClose();
    };

    const isEditing = !!coordinator;

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="bg-slate-900 border-slate-800 max-w-2xl">
                <DialogHeader>
                    <DialogTitle className="text-white text-xl">
                        {isEditing ? "Coördinator Bewerken" : "Nieuwe Coördinator"}
                    </DialogTitle>
                    <DialogDescription className="text-slate-400">
                        {isEditing
                            ? "Wijzig de gegevens van de coördinator"
                            : "Voeg een nieuwe coördinator toe aan het systeem"}
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit}>
                    <div className="space-y-6 py-4">
                        {/* Name Fields */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="firstName" className="text-slate-300">
                                    Voornaam *
                                </Label>
                                <Input
                                    id="firstName"
                                    value={formData.firstName}
                                    onChange={(e) =>
                                        setFormData({ ...formData, firstName: e.target.value })
                                    }
                                    className="bg-slate-800/50 border-slate-700 text-white"
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="lastName" className="text-slate-300">
                                    Achternaam *
                                </Label>
                                <Input
                                    id="lastName"
                                    value={formData.lastName}
                                    onChange={(e) =>
                                        setFormData({ ...formData, lastName: e.target.value })
                                    }
                                    className="bg-slate-800/50 border-slate-700 text-white"
                                    required
                                />
                            </div>
                        </div>

                        {/* Contact Fields */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="email" className="text-slate-300">
                                    E-mailadres *
                                </Label>
                                <Input
                                    id="email"
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) =>
                                        setFormData({ ...formData, email: e.target.value })
                                    }
                                    className="bg-slate-800/50 border-slate-700 text-white"
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="phone" className="text-slate-300">
                                    Telefoonnummer *
                                </Label>
                                <Input
                                    id="phone"
                                    type="tel"
                                    value={formData.phone}
                                    onChange={(e) =>
                                        setFormData({ ...formData, phone: e.target.value })
                                    }
                                    className="bg-slate-800/50 border-slate-700 text-white"
                                    required
                                />
                            </div>
                        </div>

                        {/* Role and Location */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="role" className="text-slate-300">
                                    Rol *
                                </Label>
                                <Select
                                    value={formData.role}
                                    onValueChange={(value) =>
                                        setFormData({ ...formData, role: value })
                                    }
                                >
                                    <SelectTrigger className="bg-slate-800/50 border-slate-700 text-white">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent className="bg-slate-900 border-slate-700">
                                        <SelectItem value="Junior Coördinator" className="text-white hover:bg-slate-800">
                                            Junior Coördinator
                                        </SelectItem>
                                        <SelectItem value="Coördinator" className="text-white hover:bg-slate-800">
                                            Coördinator
                                        </SelectItem>
                                        <SelectItem value="Senior Coördinator" className="text-white hover:bg-slate-800">
                                            Senior Coördinator
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="location" className="text-slate-300">
                                    Locatie *
                                </Label>
                                <Select
                                    value={formData.location}
                                    onValueChange={(value) =>
                                        setFormData({ ...formData, location: value })
                                    }
                                >
                                    <SelectTrigger className="bg-slate-800/50 border-slate-700 text-white">
                                        <SelectValue placeholder="Selecteer locatie" />
                                    </SelectTrigger>
                                    <SelectContent className="bg-slate-900 border-slate-700">
                                        <SelectItem value="Amsterdam" className="text-white hover:bg-slate-800">
                                            Amsterdam
                                        </SelectItem>
                                        <SelectItem value="Rotterdam" className="text-white hover:bg-slate-800">
                                            Rotterdam
                                        </SelectItem>
                                        <SelectItem value="Utrecht" className="text-white hover:bg-slate-800">
                                            Utrecht
                                        </SelectItem>
                                        <SelectItem value="Den Haag" className="text-white hover:bg-slate-800">
                                            Den Haag
                                        </SelectItem>
                                        <SelectItem value="Eindhoven" className="text-white hover:bg-slate-800">
                                            Eindhoven
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        {/* Status */}
                        <div className="space-y-2">
                            <Label htmlFor="status" className="text-slate-300">
                                Status *
                            </Label>
                            <Select
                                value={formData.status}
                                onValueChange={(value: "active" | "inactive" | "pending") =>
                                    setFormData({ ...formData, status: value })
                                }
                            >
                                <SelectTrigger className="bg-slate-800/50 border-slate-700 text-white">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent className="bg-slate-900 border-slate-700">
                                    <SelectItem value="pending" className="text-white hover:bg-slate-800">
                                        In afwachting
                                    </SelectItem>
                                    <SelectItem value="active" className="text-white hover:bg-slate-800">
                                        Actief
                                    </SelectItem>
                                    <SelectItem value="inactive" className="text-white hover:bg-slate-800">
                                        Inactief
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <DialogFooter className="gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onClose}
                            className="border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800"
                            disabled={isSaving}
                        >
                            Annuleren
                        </Button>
                        <Button
                            type="submit"
                            className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white"
                            disabled={isSaving}
                        >
                            {isSaving ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Opslaan...
                                </>
                            ) : (
                                <>
                                    <Save className="mr-2 h-4 w-4" />
                                    {isEditing ? "Wijzigingen Opslaan" : "Coördinator Toevoegen"}
                                </>
                            )}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}