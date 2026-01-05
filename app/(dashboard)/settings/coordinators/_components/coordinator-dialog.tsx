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
            <DialogContent className="bg-background border-border max-w-2xl">
                <DialogHeader>
                    <DialogTitle className="text-foreground text-xl">
                        {isEditing ? "Coördinator Bewerken" : "Nieuwe Coördinator"}
                    </DialogTitle>
                    <DialogDescription className="text-muted-foreground">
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
                                <Label htmlFor="firstName" className="text-muted-foreground">
                                    Voornaam *
                                </Label>
                                <Input
                                    id="firstName"
                                    value={formData.firstName}
                                    onChange={(e) =>
                                        setFormData({ ...formData, firstName: e.target.value })
                                    }
                                    className="bg-muted/50 border-input text-foreground"
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="lastName" className="text-muted-foreground">
                                    Achternaam *
                                </Label>
                                <Input
                                    id="lastName"
                                    value={formData.lastName}
                                    onChange={(e) =>
                                        setFormData({ ...formData, lastName: e.target.value })
                                    }
                                    className="bg-muted/50 border-input text-foreground"
                                    required
                                />
                            </div>
                        </div>

                        {/* Contact Fields */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="email" className="text-muted-foreground">
                                    E-mailadres *
                                </Label>
                                <Input
                                    id="email"
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) =>
                                        setFormData({ ...formData, email: e.target.value })
                                    }
                                    className="bg-muted/50 border-input text-foreground"
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="phone" className="text-muted-foreground">
                                    Telefoonnummer *
                                </Label>
                                <Input
                                    id="phone"
                                    type="tel"
                                    value={formData.phone}
                                    onChange={(e) =>
                                        setFormData({ ...formData, phone: e.target.value })
                                    }
                                    className="bg-muted/50 border-input text-foreground"
                                    required
                                />
                            </div>
                        </div>

                        {/* Role and Location */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="role" className="text-muted-foreground">
                                    Rol *
                                </Label>
                                <Select
                                    value={formData.role}
                                    onValueChange={(value) =>
                                        setFormData({ ...formData, role: value })
                                    }
                                >
                                    <SelectTrigger className="bg-muted/50 border-input text-foreground">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent className="bg-popover border-border">
                                        <SelectItem value="Junior Coördinator" className="text-foreground hover:bg-accent">
                                            Junior Coördinator
                                        </SelectItem>
                                        <SelectItem value="Coördinator" className="text-foreground hover:bg-accent">
                                            Coördinator
                                        </SelectItem>
                                        <SelectItem value="Senior Coördinator" className="text-foreground hover:bg-accent">
                                            Senior Coördinator
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="location" className="text-muted-foreground">
                                    Locatie *
                                </Label>
                                <Select
                                    value={formData.location}
                                    onValueChange={(value) =>
                                        setFormData({ ...formData, location: value })
                                    }
                                >
                                    <SelectTrigger className="bg-muted/50 border-input text-foreground">
                                        <SelectValue placeholder="Selecteer locatie" />
                                    </SelectTrigger>
                                    <SelectContent className="bg-popover border-border">
                                        <SelectItem value="Amsterdam" className="text-foreground hover:bg-accent">
                                            Amsterdam
                                        </SelectItem>
                                        <SelectItem value="Rotterdam" className="text-foreground hover:bg-accent">
                                            Rotterdam
                                        </SelectItem>
                                        <SelectItem value="Utrecht" className="text-foreground hover:bg-accent">
                                            Utrecht
                                        </SelectItem>
                                        <SelectItem value="Den Haag" className="text-foreground hover:bg-accent">
                                            Den Haag
                                        </SelectItem>
                                        <SelectItem value="Eindhoven" className="text-foreground hover:bg-accent">
                                            Eindhoven
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        {/* Status */}
                        <div className="space-y-2">
                            <Label htmlFor="status" className="text-muted-foreground">
                                Status *
                            </Label>
                            <Select
                                value={formData.status}
                                onValueChange={(value: "active" | "inactive" | "pending") =>
                                    setFormData({ ...formData, status: value })
                                }
                            >
                                <SelectTrigger className="bg-muted/50 border-input text-foreground">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent className="bg-popover border-border">
                                    <SelectItem value="pending" className="text-foreground hover:bg-accent">
                                        In afwachting
                                    </SelectItem>
                                    <SelectItem value="active" className="text-foreground hover:bg-accent">
                                        Actief
                                    </SelectItem>
                                    <SelectItem value="inactive" className="text-foreground hover:bg-accent">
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
                            className="border-input text-muted-foreground hover:text-foreground hover:bg-accent"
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