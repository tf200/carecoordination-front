"use client";

import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
    XCircle,
    CheckCircle,
    ArrowRight,
    MapPin,
    User,
    Users,
    Loader2,
    AlertCircle,
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

import { getInCareClients } from "@/lib/services/in-care";
import { getLocations } from "@/lib/services/locations";
import { getEmployees } from "@/lib/services/employees";
import {
    createLocationTransfer,
    CreateLocationTransferRequest,
} from "@/lib/services/location-transfers";
import { InCareClient } from "@/app/(dashboard)/inzorg/types";
import { Location } from "@/lib/types/locations";
import { Employee } from "@/lib/types/employees";

interface CreateTransferDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSuccess?: () => void;
}

export function CreateTransferDialog({
    open,
    onOpenChange,
    onSuccess,
}: CreateTransferDialogProps) {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isLoadingData, setIsLoadingData] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Data from API
    const [clients, setClients] = useState<InCareClient[]>([]);
    const [locations, setLocations] = useState<Location[]>([]);
    const [employees, setEmployees] = useState<Employee[]>([]);

    // Form state
    const [selectedClientId, setSelectedClientId] = useState("");
    const [selectedLocationId, setSelectedLocationId] = useState("");
    const [selectedCoordinatorId, setSelectedCoordinatorId] = useState("");

    // Get selected client details
    const selectedClient = useMemo(() => {
        return clients.find((c) => c.id === selectedClientId);
    }, [clients, selectedClientId]);

    // Filter out current location from available locations
    const availableLocations = useMemo(() => {
        if (!selectedClient) return locations;
        return locations.filter((loc) => loc.id !== selectedClient.locationId);
    }, [locations, selectedClient]);

    // Filter out current coordinator from available coordinators
    const availableCoordinators = useMemo(() => {
        if (!selectedClient) return employees;
        return employees.filter((emp) => emp.id !== selectedClient.coordinatorId);
    }, [employees, selectedClient]);

    // Load data on open
    useEffect(() => {
        if (open) {
            loadData();
        }
    }, [open]);

    // Reset form when dialog closes
    useEffect(() => {
        if (!open) {
            setSelectedClientId("");
            setSelectedLocationId("");
            setSelectedCoordinatorId("");
            setError(null);
        }
    }, [open]);

    // Reset location and coordinator when client changes
    useEffect(() => {
        setSelectedLocationId("");
        setSelectedCoordinatorId("");
    }, [selectedClientId]);

    const loadData = async () => {
        setIsLoadingData(true);
        setError(null);
        try {
            const [clientsRes, locationsRes, employeesRes] = await Promise.all([
                getInCareClients({ page: 1, page_size: 100 }),
                getLocations({ page: 1, page_size: 100 }),
                getEmployees({ page: 1, page_size: 100 }),
            ]);
            setClients(clientsRes.data || []);
            setLocations(locationsRes.data || []);
            setEmployees(employeesRes.data || []);
        } catch (err) {
            console.error("Failed to load data:", err);
            setError("Er is een fout opgetreden bij het laden van de gegevens.");
        } finally {
            setIsLoadingData(false);
        }
    };

    const handleSubmit = async () => {
        if (!selectedClientId || !selectedLocationId || !selectedCoordinatorId) {
            setError("Vul alle verplichte velden in.");
            return;
        }

        setIsSubmitting(true);
        setError(null);

        try {
            const request: CreateLocationTransferRequest = {
                clientId: selectedClientId,
                newLocationId: selectedLocationId,
                newCoordinatorId: selectedCoordinatorId,
            };

            await createLocationTransfer(request);
            onOpenChange(false);
            if (onSuccess) onSuccess();
        } catch (err) {
            console.error("Failed to create transfer:", err);
            setError("Er is een fout opgetreden bij het aanmaken van de doorstroom.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const getClientFullName = (client: InCareClient) => {
        return `${client.firstName} ${client.lastName}`;
    };

    const getEmployeeFullName = (employee: Employee) => {
        return `${employee.firstName} ${employee.lastName}`;
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto bg-background border-border">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                >
                    <DialogHeader className="space-y-3">
                        <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-foreground to-blue-400/50 bg-clip-text text-transparent">
                            Nieuwe Doorstroom Aanvraag
                        </DialogTitle>
                        <DialogDescription className="text-muted-foreground">
                            Maak een verzoek aan voor een locatie-overdracht
                        </DialogDescription>
                    </DialogHeader>

                    {isLoadingData ? (
                        <div className="flex flex-col items-center justify-center py-12">
                            <Loader2 className="h-8 w-8 text-blue-400 animate-spin mb-4" />
                            <p className="text-muted-foreground">Gegevens laden...</p>
                        </div>
                    ) : (
                        <div className="space-y-6 mt-4">
                            {error && (
                                <Alert className="bg-red-500/10 border-red-500/30">
                                    <AlertCircle className="h-4 w-4 text-red-400" />
                                    <AlertDescription className="text-red-300">
                                        {error}
                                    </AlertDescription>
                                </Alert>
                            )}

                            {/* Client Selection */}
                            <div className="space-y-4">
                                <div className="flex items-center gap-2 mb-4">
                                    <div className="p-2 rounded-lg bg-gradient-to-r from-blue-500/20 to-cyan-500/20">
                                        <Users className="h-5 w-5 text-blue-400" />
                                    </div>
                                    <h3 className="text-lg font-semibold text-foreground">
                                        Selecteer Cliënt
                                    </h3>
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-muted-foreground">Cliënt *</Label>
                                    <Select
                                        value={selectedClientId}
                                        onValueChange={setSelectedClientId}
                                    >
                                        <SelectTrigger className="bg-muted/50 border-input text-foreground">
                                            <SelectValue placeholder="Selecteer een cliënt" />
                                        </SelectTrigger>
                                        <SelectContent className="bg-popover border-border max-h-[200px]">
                                            {clients.length === 0 ? (
                                                <div className="p-2 text-muted-foreground text-center">
                                                    Geen cliënten beschikbaar
                                                </div>
                                            ) : (
                                                clients.map((client) => (
                                                    <SelectItem
                                                        key={client.id}
                                                        value={client.id}
                                                        className="text-foreground hover:bg-accent"
                                                    >
                                                        <div className="flex flex-col">
                                                            <span>{getClientFullName(client)}</span>
                                                            <span className="text-xs text-muted-foreground">
                                                                {client.locationName}
                                                            </span>
                                                        </div>
                                                    </SelectItem>
                                                ))
                                            )}
                                        </SelectContent>
                                    </Select>
                                </div>

                                {/* Current Info Display */}
                                {selectedClient && (
                                    <div className="p-4 bg-muted/30 rounded-lg border border-border space-y-3">
                                        <p className="text-sm font-medium text-muted-foreground">
                                            Huidige situatie
                                        </p>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-1">
                                                <p className="text-xs text-muted-foreground">Locatie</p>
                                                <p className="text-sm font-medium text-amber-400 flex items-center gap-1">
                                                    <MapPin className="h-3.5 w-3.5" />
                                                    {selectedClient.locationName}
                                                </p>
                                            </div>
                                            <div className="space-y-1">
                                                <p className="text-xs text-muted-foreground">Coördinator</p>
                                                <p className="text-sm font-medium text-amber-400 flex items-center gap-1">
                                                    <User className="h-3.5 w-3.5" />
                                                    {selectedClient.coordinatorFirstName}{" "}
                                                    {selectedClient.coordinatorLastName}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <Separator className="bg-border" />

                            {/* Transfer Details */}
                            <div className="space-y-4">
                                <div className="flex items-center gap-2 mb-4">
                                    <div className="p-2 rounded-lg bg-gradient-to-r from-green-500/20 to-emerald-500/20">
                                        <ArrowRight className="h-5 w-5 text-green-400" />
                                    </div>
                                    <h3 className="text-lg font-semibold text-foreground">
                                        Nieuwe Situatie
                                    </h3>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label className="text-muted-foreground">Nieuwe Locatie *</Label>
                                        <Select
                                            value={selectedLocationId}
                                            onValueChange={setSelectedLocationId}
                                            disabled={!selectedClientId}
                                        >
                                            <SelectTrigger className="bg-muted/50 border-input text-foreground">
                                                <SelectValue placeholder="Selecteer locatie" />
                                            </SelectTrigger>
                                            <SelectContent className="bg-popover border-border max-h-[200px]">
                                                {availableLocations.length === 0 ? (
                                                    <div className="p-2 text-muted-foreground text-center">
                                                        Geen andere locaties beschikbaar
                                                    </div>
                                                ) : (
                                                    availableLocations.map((location) => (
                                                        <SelectItem
                                                            key={location.id}
                                                            value={location.id}
                                                            className="text-foreground hover:bg-accent"
                                                        >
                                                            <div className="flex flex-col">
                                                                <span>{location.name}</span>
                                                                <span className="text-xs text-muted-foreground">
                                                                    {location.address}
                                                                </span>
                                                            </div>
                                                        </SelectItem>
                                                    ))
                                                )}
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="space-y-2">
                                        <Label className="text-muted-foreground">
                                            Nieuwe Coördinator *
                                        </Label>
                                        <Select
                                            value={selectedCoordinatorId}
                                            onValueChange={setSelectedCoordinatorId}
                                            disabled={!selectedClientId}
                                        >
                                            <SelectTrigger className="bg-muted/50 border-input text-foreground">
                                                <SelectValue placeholder="Selecteer coördinator" />
                                            </SelectTrigger>
                                            <SelectContent className="bg-popover border-border max-h-[200px]">
                                                {availableCoordinators.length === 0 ? (
                                                    <div className="p-2 text-muted-foreground text-center">
                                                        Geen andere coördinatoren beschikbaar
                                                    </div>
                                                ) : (
                                                    availableCoordinators.map((employee) => (
                                                        <SelectItem
                                                            key={employee.id}
                                                            value={employee.id}
                                                            className="text-foreground hover:bg-accent"
                                                        >
                                                            {getEmployeeFullName(employee)}
                                                        </SelectItem>
                                                    ))
                                                )}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                {/* Preview of change */}
                                {selectedClient && selectedLocationId && selectedCoordinatorId && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="p-4 bg-muted/30 rounded-lg border border-green-500/30"
                                    >
                                        <p className="text-sm font-medium text-green-400 mb-3">
                                            Overdracht overzicht
                                        </p>
                                        <div className="flex items-center justify-center gap-4">
                                            <div className="text-center">
                                                <p className="text-xs text-muted-foreground">Van</p>
                                                <p className="text-sm font-medium text-foreground">
                                                    {selectedClient.locationName}
                                                </p>
                                            </div>
                                            <ArrowRight className="h-5 w-5 text-green-400" />
                                            <div className="text-center">
                                                <p className="text-xs text-muted-foreground">Naar</p>
                                                <p className="text-sm font-medium text-foreground">
                                                    {
                                                        locations.find((l) => l.id === selectedLocationId)
                                                            ?.name
                                                    }
                                                </p>
                                            </div>
                                        </div>
                                    </motion.div>
                                )}
                            </div>

                            <Separator className="bg-border" />

                            {/* Action Buttons */}
                            <div className="flex flex-col sm:flex-row justify-end gap-3 pt-4">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => onOpenChange(false)}
                                    disabled={isSubmitting}
                                    className="border-input text-muted-foreground hover:text-foreground hover:bg-accent hover:border-red-500"
                                >
                                    <XCircle className="h-4 w-4 mr-2" />
                                    Annuleren
                                </Button>
                                <Button
                                    type="button"
                                    onClick={handleSubmit}
                                    disabled={
                                        isSubmitting ||
                                        !selectedClientId ||
                                        !selectedLocationId ||
                                        !selectedCoordinatorId
                                    }
                                    className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white"
                                >
                                    {isSubmitting ? (
                                        <>
                                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                            Bezig met aanmaken...
                                        </>
                                    ) : (
                                        <>
                                            <CheckCircle className="h-4 w-4 mr-2" />
                                            Doorstroom Aanvragen
                                        </>
                                    )}
                                </Button>
                            </div>
                        </div>
                    )}
                </motion.div>
            </DialogContent>
        </Dialog>
    );
}
