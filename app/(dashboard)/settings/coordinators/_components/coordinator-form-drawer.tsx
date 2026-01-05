"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Save, Loader2, UserCircle, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Coordinator } from "../page";
import { getEmployeeById, updateEmployee, createEmployee } from "@/lib/services/employees";
import { getLocations } from "@/lib/services/locations";
import { Employee, UpdateEmployeeRequest, CreateEmployeeRequest } from "@/lib/types/employees";
import { Location } from "@/lib/types/locations";

interface CoordinatorFormDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    coordinator?: Coordinator | null;
    onSave: (data: Partial<Coordinator>) => void;
}

export function CoordinatorFormDrawer({
    isOpen,
    onClose,
    coordinator,
    onSave,
}: CoordinatorFormDrawerProps) {
    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        email: "",
        phoneNumber: "",
        locationId: "",
        contractType: "self_employed",
        contractHours: 40,
        gender: "" as "" | "male" | "female" | "other",
        dateOfBirth: "",
        bsn: "",
        password: "",
    });
    const [isSaving, setIsSaving] = useState(false);
    const [isLoadingEmployee, setIsLoadingEmployee] = useState(false);
    const [isLoadingLocations, setIsLoadingLocations] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [locations, setLocations] = useState<Location[]>([]);
    const [employeeData, setEmployeeData] = useState<Employee | null>(null);

    const isEditing = !!coordinator;

    // Fetch locations on mount
    useEffect(() => {
        if (isOpen) {
            fetchLocations();
        }
    }, [isOpen]);

    // Fetch employee details when editing
    useEffect(() => {
        if (isOpen && coordinator?.id) {
            fetchEmployeeDetails(coordinator.id);
        } else if (!isOpen) {
            resetForm();
        }
    }, [isOpen, coordinator?.id]);

    const fetchLocations = async () => {
        setIsLoadingLocations(true);
        try {
            const response = await getLocations({ page: 1, page_size: 100 });
            setLocations(response.data);
        } catch (err) {
            console.error("Failed to fetch locations:", err);
        } finally {
            setIsLoadingLocations(false);
        }
    };

    const fetchEmployeeDetails = async (id: string) => {
        setIsLoadingEmployee(true);
        setError(null);
        try {
            const data = await getEmployeeById(id);
            setEmployeeData(data);
            setFormData({
                firstName: data.firstName || "",
                lastName: data.lastName || "",
                email: data.email || "",
                phoneNumber: data.phoneNumber || "",
                locationId: data.locationId || "",
                contractType: data.contractType || "self_employed",
                contractHours: data.contractHours || 40,
                gender: (data.gender as "" | "male" | "female" | "other") || "",
                dateOfBirth: data.dateOfBirth || "",
                bsn: data.bsn || "",
                password: "",
            });
        } catch (err) {
            console.error("Failed to fetch employee details:", err);
            setError(err instanceof Error ? err.message : "Er is een fout opgetreden bij het ophalen van de gegevens");
        } finally {
            setIsLoadingEmployee(false);
        }
    };

    const resetForm = () => {
        setFormData({
            firstName: "",
            lastName: "",
            email: "",
            phoneNumber: "",
            locationId: "",
            contractType: "self_employed",
            contractHours: 40,
            gender: "",
            dateOfBirth: "",
            bsn: "",
            password: "",
        });
        setEmployeeData(null);
        setError(null);
    };

    const handleSubmit = async () => {
        setIsSaving(true);
        setError(null);

        try {
            if (isEditing && coordinator?.id) {
                // Update existing employee
                const updateData: UpdateEmployeeRequest = {
                    firstName: formData.firstName,
                    lastName: formData.lastName,
                    email: formData.email,
                    phoneNumber: formData.phoneNumber,
                    locationId: formData.locationId || undefined,
                    contractType: formData.contractType,
                    contractHours: formData.contractHours,
                    gender: formData.gender || undefined,
                    dateOfBirth: formData.dateOfBirth || undefined,
                    bsn: formData.bsn || undefined,
                    password: formData.password || undefined,
                };
                await updateEmployee(coordinator.id, updateData);
            } else {
                // Create new employee
                const createData: CreateEmployeeRequest = {
                    firstName: formData.firstName,
                    lastName: formData.lastName,
                    email: formData.email,
                    password: formData.password,
                    phoneNumber: formData.phoneNumber || undefined,
                    locationId: formData.locationId || undefined,
                    contractType: formData.contractType || undefined,
                    contractHours: formData.contractHours || undefined,
                    gender: formData.gender || undefined,
                    dateOfBirth: formData.dateOfBirth || undefined,
                    bsn: formData.bsn || undefined,
                    role: "coordinator",
                };
                await createEmployee(createData);
            }

            onSave(formData as unknown as Partial<Coordinator>);
            onClose();
        } catch (err) {
            console.error("Failed to save employee:", err);
            const errorMessage = err instanceof Error ? err.message : "Er is een fout opgetreden bij het opslaan";
            setError(errorMessage);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
                    />
                    <motion.div
                        initial={{ x: "100%" }}
                        animate={{ x: 0 }}
                        exit={{ x: "100%" }}
                        transition={{ type: "spring", damping: 25, stiffness: 200 }}
                        className="fixed right-0 top-0 h-full w-full max-w-lg bg-background border-l border-border z-50 flex flex-col"
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between p-5 border-b border-border">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-purple-500/10 rounded-lg">
                                    <UserCircle className="h-5 w-5 text-purple-600" />
                                </div>
                                <div>
                                    <h2 className="text-lg font-semibold text-foreground">
                                        {isEditing ? "Coördinator Bewerken" : "Nieuwe Coördinator"}
                                    </h2>
                                    <p className="text-xs text-muted-foreground">
                                        {isEditing ? "Wijzig de gegevens" : "Voeg een nieuwe coördinator toe"}
                                    </p>
                                </div>
                            </div>
                            <Button variant="ghost" size="icon" onClick={onClose} className="text-muted-foreground hover:text-foreground hover:bg-accent">
                                <X className="h-5 w-5" />
                            </Button>
                        </div>

                        {/* Form Content */}
                        <div className="flex-1 overflow-y-auto p-5">
                            {isLoadingEmployee ? (
                                <div className="flex items-center justify-center py-12">
                                    <Loader2 className="h-8 w-8 animate-spin text-purple-400" />
                                    <span className="ml-3 text-muted-foreground">Laden...</span>
                                </div>
                            ) : error && isEditing && !employeeData ? (
                                <div className="flex flex-col items-center justify-center py-12">
                                    <AlertCircle className="h-12 w-12 text-red-500 mb-4" />
                                    <h3 className="text-lg font-medium text-foreground">Fout bij laden</h3>
                                    <p className="text-muted-foreground mt-1 text-center">{error}</p>
                                    <Button
                                        onClick={() => coordinator?.id && fetchEmployeeDetails(coordinator.id)}
                                        variant="outline"
                                        className="mt-4 border-input text-foreground hover:text-foreground hover:bg-accent"
                                    >
                                        Opnieuw proberen
                                    </Button>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {/* Personal Information */}
                                    <div className="rounded-lg border border-border bg-card p-4">
                                        <h3 className="text-xs font-semibold text-purple-600 uppercase tracking-wider mb-3">Persoonlijke gegevens</h3>
                                        <div className="grid grid-cols-2 gap-3">
                                            <div className="space-y-1">
                                                <Label className="text-muted-foreground text-xs">Voornaam <span className="text-red-500">*</span></Label>
                                                <Input
                                                    value={formData.firstName}
                                                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                                                    placeholder="Sophie"
                                                    className="bg-background border-input text-foreground placeholder:text-muted-foreground h-9 text-sm"
                                                />
                                            </div>
                                            <div className="space-y-1">
                                                <Label className="text-muted-foreground text-xs">Achternaam <span className="text-red-500">*</span></Label>
                                                <Input
                                                    value={formData.lastName}
                                                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                                                    placeholder="van der Berg"
                                                    className="bg-background border-input text-foreground placeholder:text-muted-foreground h-9 text-sm"
                                                />
                                            </div>
                                            <div className="space-y-1">
                                                <Label className="text-muted-foreground text-xs">Geslacht</Label>
                                                <Select value={formData.gender} onValueChange={(value: "" | "male" | "female" | "other") => setFormData({ ...formData, gender: value })}>
                                                    <SelectTrigger className="bg-background border-input text-foreground h-9 text-sm">
                                                        <SelectValue placeholder="Selecteer" />
                                                    </SelectTrigger>
                                                    <SelectContent className="bg-popover border-border">
                                                        <SelectItem value="male" className="text-foreground hover:bg-accent">Man</SelectItem>
                                                        <SelectItem value="female" className="text-foreground hover:bg-accent">Vrouw</SelectItem>
                                                        <SelectItem value="other" className="text-foreground hover:bg-accent">Anders</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                            <div className="space-y-1">
                                                <Label className="text-muted-foreground text-xs">Geboortedatum</Label>
                                                <Input
                                                    type="date"
                                                    value={formData.dateOfBirth}
                                                    onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                                                    className="bg-background border-input text-foreground h-9 text-sm"
                                                />
                                            </div>
                                            <div className="col-span-2 space-y-1">
                                                <Label className="text-muted-foreground text-xs">BSN</Label>
                                                <Input
                                                    value={formData.bsn}
                                                    onChange={(e) => setFormData({ ...formData, bsn: e.target.value })}
                                                    placeholder="123456789"
                                                    className="bg-background border-input text-foreground placeholder:text-muted-foreground h-9 text-sm"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Contact Information */}
                                    <div className="rounded-lg border border-border bg-card p-4">
                                        <h3 className="text-xs font-semibold text-blue-600 uppercase tracking-wider mb-3">Contactgegevens</h3>
                                        <div className="space-y-3">
                                            <div className="space-y-1">
                                                <Label className="text-muted-foreground text-xs">E-mailadres <span className="text-red-500">*</span></Label>
                                                <Input
                                                    type="email"
                                                    value={formData.email}
                                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                                    placeholder="naam@zorg.nl"
                                                    className="bg-background border-input text-foreground placeholder:text-muted-foreground h-9 text-sm"
                                                />
                                            </div>
                                            <div className="space-y-1">
                                                <Label className="text-muted-foreground text-xs">Telefoonnummer</Label>
                                                <Input
                                                    type="tel"
                                                    value={formData.phoneNumber}
                                                    onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                                                    placeholder="+31 6 1234 5678"
                                                    className="bg-background border-input text-foreground placeholder:text-muted-foreground h-9 text-sm"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Contract Information */}
                                    <div className="rounded-lg border border-border bg-card p-4">
                                        <h3 className="text-xs font-semibold text-emerald-600 uppercase tracking-wider mb-3">Contract & Werk</h3>
                                        <div className="space-y-3">
                                            <div className="space-y-1">
                                                <Label className="text-muted-foreground text-xs">Locatie</Label>
                                                <Select value={formData.locationId} onValueChange={(value) => setFormData({ ...formData, locationId: value })} disabled={isLoadingLocations}>
                                                    <SelectTrigger className="bg-background border-input text-foreground h-9 text-sm">
                                                        {isLoadingLocations ? <span className="text-muted-foreground">Laden...</span> : <SelectValue placeholder="Selecteer locatie" />}
                                                    </SelectTrigger>
                                                    <SelectContent className="bg-popover border-border h-[200px]">
                                                        {locations.map((location) => (
                                                            <SelectItem key={location.id} value={location.id} className="text-foreground hover:bg-accent">{location.name}</SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                            <div className="grid grid-cols-2 gap-3">
                                                <div className="space-y-1">
                                                    <Label className="text-muted-foreground text-xs">Contracttype</Label>
                                                    <Select value={formData.contractType} onValueChange={(value) => setFormData({ ...formData, contractType: value })}>
                                                        <SelectTrigger className="bg-background border-input text-foreground h-9 text-sm">
                                                            <SelectValue />
                                                        </SelectTrigger>
                                                        <SelectContent className="bg-popover border-border">
                                                            <SelectItem value="self_employed" className="text-foreground hover:bg-accent">Loondienst</SelectItem>
                                                            <SelectItem value="payroll_service" className="text-foreground hover:bg-accent">ZZP</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                                <div className="space-y-1">
                                                    <Label className="text-muted-foreground text-xs">Uren/week</Label>
                                                    <Input
                                                        type="number"
                                                        min="1"
                                                        max="40"
                                                        value={formData.contractHours}
                                                        onChange={(e) => setFormData({ ...formData, contractHours: parseInt(e.target.value) || 0 })}
                                                        className="bg-background border-input text-foreground h-9 text-sm"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Security */}
                                    <div className="rounded-lg border border-border bg-card p-4">
                                        <h3 className="text-xs font-semibold text-amber-600 uppercase tracking-wider mb-3">Beveiliging</h3>
                                        <div className="space-y-1">
                                            <Label className="text-muted-foreground text-xs">Nieuw wachtwoord</Label>
                                            <div className="flex gap-2">
                                                <Input
                                                    type="text"
                                                    value={formData.password}
                                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                                    placeholder="Laat leeg om niet te wijzigen"
                                                    className="bg-background border-input text-foreground placeholder:text-muted-foreground h-9 text-sm flex-1"
                                                />
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    onClick={() => {
                                                        const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+";
                                                        let newPassword = "";
                                                        for (let i = 0; i < 12; i++) {
                                                            newPassword += chars.charAt(Math.floor(Math.random() * chars.length));
                                                        }
                                                        setFormData({ ...formData, password: newPassword });
                                                    }}
                                                    className="border-input text-muted-foreground hover:text-foreground hover:bg-accent h-9"
                                                    title="Genereer wachtwoord"
                                                >
                                                    <span className="text-xs">Genereer</span>
                                                </Button>
                                            </div>
                                            <p className="text-[10px] text-muted-foreground mt-1">Laat leeg om het huidige wachtwoord te behouden</p>
                                        </div>
                                    </div>

                                    {error && (
                                        <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                                            {error}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Footer */}
                        <div className="p-4 border-t border-border flex items-center gap-3">
                            <Button variant="outline" onClick={onClose} className="flex-1 border-input text-muted-foreground hover:text-foreground hover:bg-accent h-10">
                                Annuleren
                            </Button>
                            <Button
                                onClick={handleSubmit}
                                disabled={!formData.firstName.trim() || !formData.lastName.trim() || !formData.email.trim() || isSaving || isLoadingEmployee}
                                className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white h-10"
                            >
                                {isSaving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
                                {isEditing ? "Opslaan" : "Aanmaken"}
                            </Button>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}