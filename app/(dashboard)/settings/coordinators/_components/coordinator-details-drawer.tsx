"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Mail, Phone, MapPin, Calendar, Award, Edit, Users, Briefcase, Loader2, AlertCircle, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Coordinator } from "../page";
import { getEmployeeById } from "@/lib/services/employees";
import { Employee } from "@/lib/types/employees";

interface CoordinatorDetailsDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    coordinator: Coordinator | null;
    onEdit: (coordinator: Coordinator) => void;
}

export function CoordinatorDetailsDrawer({
    isOpen,
    onClose,
    coordinator,
    onEdit,
}: CoordinatorDetailsDrawerProps) {
    const [employeeDetails, setEmployeeDetails] = useState<Employee | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Fetch employee details when drawer opens
    useEffect(() => {
        if (isOpen && coordinator?.id) {
            fetchEmployeeDetails(coordinator.id);
        } else {
            // Reset state when drawer closes
            setEmployeeDetails(null);
            setError(null);
        }
    }, [isOpen, coordinator?.id]);

    const fetchEmployeeDetails = async (id: string) => {
        setIsLoading(true);
        setError(null);
        try {
            const data = await getEmployeeById(id);
            setEmployeeDetails(data);
        } catch (err) {
            console.error("Failed to fetch employee details:", err);
            setError(err instanceof Error ? err.message : "Er is een fout opgetreden bij het ophalen van de gegevens");
        } finally {
            setIsLoading(false);
        }
    };

    if (!coordinator) return null;

    // Use API data if available, fallback to coordinator prop
    const displayData = employeeDetails ? {
        firstName: employeeDetails.firstName,
        lastName: employeeDetails.lastName,
        email: employeeDetails.email || "",
        phone: employeeDetails.phoneNumber || "",
        location: employeeDetails.locationName || "-",
        role: employeeDetails.roleName || "Coördinator",
        contractType: employeeDetails.contractType || "Loondienst",
        hours: employeeDetails.contractHours || 0,
        clientsManaged: employeeDetails.clientCount || 0,
        dateOfBirth: employeeDetails.dateOfBirth,
        gender: employeeDetails.gender,
        bsn: employeeDetails.bsn,
    } : {
        firstName: coordinator.firstName,
        lastName: coordinator.lastName,
        email: coordinator.email,
        phone: coordinator.phone,
        location: coordinator.location,
        role: coordinator.role,
        contractType: coordinator.contractType,
        hours: coordinator.hours,
        clientsManaged: coordinator.clientsManaged,
        dateOfBirth: null,
        gender: null,
        bsn: null,
    };

    const getContractTypeColor = (contractType: string) => {
        return contractType === "ZZP"
            ? "bg-blue-500/20 text-blue-400 border-blue-500/30"
            : "bg-purple-500/20 text-purple-400 border-purple-500/30";
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
                    />

                    {/* Drawer */}
                    <motion.div
                        initial={{ x: "100%" }}
                        animate={{ x: 0 }}
                        exit={{ x: "100%" }}
                        transition={{ type: "spring", damping: 25, stiffness: 300 }}
                        className="fixed right-0 top-0 h-full w-full md:w-[500px] bg-gradient-to-b from-slate-900 to-slate-950 border-l border-slate-800 z-50 overflow-y-auto"
                    >
                        {/* Header */}
                        <div className="sticky top-0 bg-gradient-to-b from-slate-900 to-slate-900/95 backdrop-blur-xl border-b border-slate-800 p-6 z-10">
                            <div className="flex items-start justify-between">
                                <div>
                                    <h2 className="text-2xl font-bold text-white">
                                        Coördinator Details
                                    </h2>
                                    <p className="text-slate-400 mt-1">
                                        Bekijk en beheer coördinatorgegevens
                                    </p>
                                </div>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={onClose}
                                    className="text-slate-400 hover:text-white hover:bg-slate-800"
                                >
                                    <X className="h-5 w-5" />
                                </Button>
                            </div>
                        </div>

                        {/* Content */}
                        <div className="p-6 space-y-6">
                            {isLoading ? (
                                <div className="flex items-center justify-center py-12">
                                    <Loader2 className="h-8 w-8 animate-spin text-purple-400" />
                                    <span className="ml-3 text-slate-400">Laden...</span>
                                </div>
                            ) : error ? (
                                <div className="flex flex-col items-center justify-center py-12">
                                    <AlertCircle className="h-12 w-12 text-red-400 mb-4" />
                                    <h3 className="text-lg font-medium text-slate-300">
                                        Fout bij laden
                                    </h3>
                                    <p className="text-slate-500 mt-1 text-center">
                                        {error}
                                    </p>
                                    <Button
                                        onClick={() => fetchEmployeeDetails(coordinator.id)}
                                        variant="outline"
                                        className="mt-4 border-slate-700 text-slate-300 hover:text-white"
                                    >
                                        Opnieuw proberen
                                    </Button>
                                </div>
                            ) : (
                                <>
                                    {/* Profile Section */}
                                    <Card className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 border-slate-700">
                                        <CardContent className="p-6">
                                            <div className="flex items-start gap-4">
                                                <Avatar className="h-20 w-20 border-4 border-purple-500/30">
                                                    <AvatarImage src={undefined} />
                                                    <AvatarFallback className="bg-gradient-to-r from-purple-600 to-pink-600 text-white text-xl">
                                                        {displayData.firstName[0] || "?"}
                                                        {displayData.lastName[0] || "?"}
                                                    </AvatarFallback>
                                                </Avatar>
                                                <div className="flex-1">
                                                    <h3 className="text-xl font-bold text-white">
                                                        {displayData.firstName} {displayData.lastName}
                                                    </h3>
                                                    <p className="text-slate-400 mt-1">{displayData.role}</p>
                                                    <Badge className="border mt-3 bg-emerald-500/20 text-emerald-400 border-emerald-500/30">
                                                        Actief
                                                    </Badge>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>

                                    {/* Contact Information */}
                                    <div>
                                        <h3 className="text-lg font-semibold text-white mb-4">
                                            Contactgegevens
                                        </h3>
                                        <Card className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 border-slate-700">
                                            <CardContent className="p-6 space-y-4">
                                                {displayData.email && (
                                                    <>
                                                        <div className="flex items-start gap-3">
                                                            <div className="p-2 rounded-lg bg-purple-500/20">
                                                                <Mail className="h-4 w-4 text-purple-400" />
                                                            </div>
                                                            <div className="flex-1">
                                                                <p className="text-sm text-slate-400">E-mailadres</p>
                                                                <p className="text-white mt-1">{displayData.email}</p>
                                                            </div>
                                                        </div>
                                                        <Separator className="bg-slate-700" />
                                                    </>
                                                )}
                                                {displayData.phone && (
                                                    <>
                                                        <div className="flex items-start gap-3">
                                                            <div className="p-2 rounded-lg bg-blue-500/20">
                                                                <Phone className="h-4 w-4 text-blue-400" />
                                                            </div>
                                                            <div className="flex-1">
                                                                <p className="text-sm text-slate-400">Telefoonnummer</p>
                                                                <p className="text-white mt-1">{displayData.phone}</p>
                                                            </div>
                                                        </div>
                                                        <Separator className="bg-slate-700" />
                                                    </>
                                                )}
                                                <div className="flex items-start gap-3">
                                                    <div className="p-2 rounded-lg bg-emerald-500/20">
                                                        <MapPin className="h-4 w-4 text-emerald-400" />
                                                    </div>
                                                    <div className="flex-1">
                                                        <p className="text-sm text-slate-400">Locatie</p>
                                                        <p className="text-white mt-1">{displayData.location}</p>
                                                    </div>
                                                </div>
                                                {displayData.dateOfBirth && (
                                                    <>
                                                        <Separator className="bg-slate-700" />
                                                        <div className="flex items-start gap-3">
                                                            <div className="p-2 rounded-lg bg-amber-500/20">
                                                                <Calendar className="h-4 w-4 text-amber-400" />
                                                            </div>
                                                            <div className="flex-1">
                                                                <p className="text-sm text-slate-400">Geboortedatum</p>
                                                                <p className="text-white mt-1">
                                                                    {new Date(displayData.dateOfBirth).toLocaleDateString('nl-NL', {
                                                                        year: 'numeric',
                                                                        month: 'long',
                                                                        day: 'numeric'
                                                                    })}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </>
                                                )}
                                                {displayData.gender && (
                                                    <>
                                                        <Separator className="bg-slate-700" />
                                                        <div className="flex items-start gap-3">
                                                            <div className="p-2 rounded-lg bg-pink-500/20">
                                                                <Shield className="h-4 w-4 text-pink-400" />
                                                            </div>
                                                            <div className="flex-1">
                                                                <p className="text-sm text-slate-400">Geslacht</p>
                                                                <p className="text-white mt-1">{displayData.gender}</p>
                                                            </div>
                                                        </div>
                                                    </>
                                                )}
                                            </CardContent>
                                        </Card>
                                    </div>

                                    {/* Contract Information */}
                                    <div>
                                        <h3 className="text-lg font-semibold text-white mb-4">
                                            Contract & Werk
                                        </h3>
                                        <Card className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 border-slate-700">
                                            <CardContent className="p-6 space-y-4">
                                                <div className="flex items-start gap-3">
                                                    <div className="p-2 rounded-lg bg-cyan-500/20">
                                                        <Briefcase className="h-4 w-4 text-cyan-400" />
                                                    </div>
                                                    <div className="flex-1">
                                                        <p className="text-sm text-slate-400">Contract & Uren</p>
                                                        <div className="mt-1 flex items-center gap-2">
                                                            <Badge className={`border ${getContractTypeColor(displayData.contractType)}`}>
                                                                {displayData.contractType}
                                                            </Badge>
                                                            {displayData.hours > 0 && (
                                                                <span className="text-white">{displayData.hours} uur/week</span>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                                <Separator className="bg-slate-700" />
                                                <div className="flex items-start gap-3">
                                                    <div className="p-2 rounded-lg bg-purple-500/20">
                                                        <Award className="h-4 w-4 text-purple-400" />
                                                    </div>
                                                    <div className="flex-1">
                                                        <p className="text-sm text-slate-400">Rol</p>
                                                        <p className="text-white mt-1">{displayData.role}</p>
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    </div>

                                    {/* Statistics */}
                                    <div>
                                        <h3 className="text-lg font-semibold text-white mb-4">
                                            Statistieken
                                        </h3>
                                        <div className="grid grid-cols-1 gap-3">
                                            <Card className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 border-purple-500/20">
                                                <CardContent className="p-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="p-2 rounded-lg bg-purple-500/20">
                                                            <Users className="h-4 w-4 text-purple-400" />
                                                        </div>
                                                        <div>
                                                            <p className="text-2xl font-bold text-white">
                                                                {displayData.clientsManaged}
                                                            </p>
                                                            <p className="text-xs text-slate-400">Cliënten</p>
                                                        </div>
                                                    </div>
                                                </CardContent>
                                            </Card>
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="sticky bottom-0 pt-6 pb-2 bg-gradient-to-t from-slate-950 via-slate-950 to-transparent">
                                        <Button
                                            onClick={() => onEdit(coordinator)}
                                            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white"
                                        >
                                            <Edit className="h-4 w-4 mr-2" />
                                            Coördinator Bewerken
                                        </Button>
                                    </div>
                                </>
                            )}
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}