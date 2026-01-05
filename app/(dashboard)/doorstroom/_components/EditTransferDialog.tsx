"use client";

import { useState, useEffect, useCallback } from "react";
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
import { Textarea } from "@/components/ui/textarea";
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/ui/command";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import {
    MapPin,
    User,
    ChevronsUpDown,
    Check,
    Loader2,
    Save,
    XCircle,
    FileText,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { getLocations } from "@/lib/services/locations";
import { getEmployees } from "@/lib/services/employees";
import {
    getLocationTransfer,
    updateLocationTransfer,
} from "@/lib/services/location-transfers";
import { Location } from "@/lib/types/locations";
import { Employee } from "@/lib/types/employees";
import {
    LocationTransfer,
    getClientFullName,
} from "../types";

interface EditTransferDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    transferId: string | null;
    onSuccess?: () => void;
}

export function EditTransferDialog({
    open,
    onOpenChange,
    transferId,
    onSuccess,
}: EditTransferDialogProps) {
    const [transfer, setTransfer] = useState<LocationTransfer | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Form state
    const [newLocationId, setNewLocationId] = useState("");
    const [newCoordinatorId, setNewCoordinatorId] = useState("");
    const [reason, setReason] = useState("");

    // Location select state
    const [locationOpen, setLocationOpen] = useState(false);
    const [locationSearch, setLocationSearch] = useState("");
    const [locations, setLocations] = useState<Location[]>([]);
    const [locationsLoading, setLocationsLoading] = useState(false);
    const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);

    // Coordinator select state
    const [coordinatorOpen, setCoordinatorOpen] = useState(false);
    const [coordinatorSearch, setCoordinatorSearch] = useState("");
    const [coordinators, setCoordinators] = useState<Employee[]>([]);
    const [coordinatorsLoading, setCoordinatorsLoading] = useState(false);
    const [selectedCoordinator, setSelectedCoordinator] = useState<Employee | null>(null);

    // Fetch locations
    const fetchLocations = useCallback(async (search: string) => {
        setLocationsLoading(true);
        try {
            const response = await getLocations({ search: search || undefined, page_size: 20 });
            setLocations(response.data || []);
        } catch (err) {
            console.error("Failed to fetch locations:", err);
            setLocations([]);
        } finally {
            setLocationsLoading(false);
        }
    }, []);

    // Fetch coordinators
    const fetchCoordinators = useCallback(async (search: string) => {
        setCoordinatorsLoading(true);
        try {
            const response = await getEmployees({ search: search || undefined, page_size: 20 });
            setCoordinators(response.data || []);
        } catch (err) {
            console.error("Failed to fetch coordinators:", err);
            setCoordinators([]);
        } finally {
            setCoordinatorsLoading(false);
        }
    }, []);

    // Debounced search effects
    useEffect(() => {
        const timer = setTimeout(() => {
            if (locationOpen) fetchLocations(locationSearch);
        }, 300);
        return () => clearTimeout(timer);
    }, [locationSearch, locationOpen, fetchLocations]);

    useEffect(() => {
        const timer = setTimeout(() => {
            if (coordinatorOpen) fetchCoordinators(coordinatorSearch);
        }, 300);
        return () => clearTimeout(timer);
    }, [coordinatorSearch, coordinatorOpen, fetchCoordinators]);

    // Load transfer data when dialog opens
    useEffect(() => {
        if (!open || !transferId) {
            setTransfer(null);
            setNewLocationId("");
            setNewCoordinatorId("");
            setReason("");
            setSelectedLocation(null);
            setSelectedCoordinator(null);
            return;
        }

        setIsLoading(true);
        getLocationTransfer(transferId)
            .then((data) => {
                setTransfer(data);
                setNewLocationId(data.toLocationId);
                setNewCoordinatorId(data.newCoordinatorId);
                setReason(data.reason || "");
                setSelectedLocation({
                    id: data.toLocationId,
                    name: data.toLocationName,
                } as Location);
                setSelectedCoordinator({
                    id: data.newCoordinatorId,
                    firstName: data.newCoordinatorFirstName,
                    lastName: data.newCoordinatorLastName,
                } as Employee);
            })
            .catch((err) => {
                console.error("Failed to load transfer:", err);
                alert("Kon overdracht niet laden");
                onOpenChange(false);
            })
            .finally(() => {
                setIsLoading(false);
            });
    }, [open, transferId, onOpenChange]);

    const handleSubmit = async () => {
        if (!transferId) return;

        setIsSubmitting(true);
        try {
            await updateLocationTransfer(transferId, {
                newLocationId: newLocationId || undefined,
                newCoordinatorId: newCoordinatorId || undefined,
                reason: reason || undefined,
            });
            onOpenChange(false);
            onSuccess?.();
        } catch (err: any) {
            console.error("Failed to update transfer:", err);
            alert(err.message || "Kon overdracht niet bijwerken");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto bg-background border-border">
                {isLoading ? (
                    <div className="flex flex-col items-center justify-center py-12">
                        <Loader2 className="h-8 w-8 animate-spin text-blue-400" />
                        <p className="mt-4 text-muted-foreground">Gegevens laden...</p>
                    </div>
                ) : transfer ? (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3 }}
                    >
                        <DialogHeader className="space-y-3">
                            <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-foreground to-blue-400/50 bg-clip-text text-transparent">
                                Doorstroom Bewerken
                            </DialogTitle>
                            <DialogDescription className="text-muted-foreground">
                                Bewerk de overdracht voor {getClientFullName(transfer)}
                            </DialogDescription>
                        </DialogHeader>

                        <div className="space-y-6 mt-6">
                            {/* New Location */}
                            <div className="space-y-2">
                                <div className="flex items-center gap-2">
                                    <MapPin className="h-4 w-4 text-green-400" />
                                    <Label className="text-muted-foreground">Nieuwe Locatie</Label>
                                </div>
                                <Popover open={locationOpen} onOpenChange={setLocationOpen}>
                                    <PopoverTrigger asChild>
                                        <Button
                                            variant="outline"
                                            role="combobox"
                                            aria-expanded={locationOpen}
                                            className="w-full justify-between bg-muted/50 border-input text-foreground hover:bg-accent"
                                        >
                                            {selectedLocation
                                                ? selectedLocation.name
                                                : "Selecteer locatie..."}
                                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-[400px] p-0 bg-popover border-border">
                                        <Command className="bg-transparent">
                                            <CommandInput
                                                placeholder="Zoek locatie..."
                                                value={locationSearch}
                                                onValueChange={setLocationSearch}
                                                className="text-foreground"
                                            />
                                            <CommandList>
                                                {locationsLoading && locations.length === 0 ? (
                                                    <div className="flex items-center justify-center py-6">
                                                        <Loader2 className="h-6 w-6 animate-spin text-purple-400" />
                                                    </div>
                                                ) : (
                                                    <>
                                                        <CommandEmpty className="text-muted-foreground py-6 text-center">
                                                            Geen locaties gevonden
                                                        </CommandEmpty>
                                                        <CommandGroup>
                                                            {locations.map((location) => (
                                                                <CommandItem
                                                                    key={location.id}
                                                                    value={location.name}
                                                                    onSelect={() => {
                                                                        setSelectedLocation(location);
                                                                        setNewLocationId(location.id);
                                                                        setLocationOpen(false);
                                                                    }}
                                                                    className="text-foreground hover:bg-accent"
                                                                >
                                                                    <Check
                                                                        className={cn(
                                                                            "mr-2 h-4 w-4",
                                                                            selectedLocation?.id === location.id ? "opacity-100" : "opacity-0"
                                                                        )}
                                                                    />
                                                                    <div className="flex flex-col">
                                                                        <span>{location.name}</span>
                                                                        <span className="text-xs text-muted-foreground">{location.address}</span>
                                                                    </div>
                                                                </CommandItem>
                                                            ))}
                                                        </CommandGroup>
                                                    </>
                                                )}
                                            </CommandList>
                                        </Command>
                                    </PopoverContent>
                                </Popover>
                            </div>

                            {/* New Coordinator */}
                            <div className="space-y-2">
                                <div className="flex items-center gap-2">
                                    <User className="h-4 w-4 text-blue-400" />
                                    <Label className="text-muted-foreground">Nieuwe Coördinator</Label>
                                </div>
                                <Popover open={coordinatorOpen} onOpenChange={setCoordinatorOpen}>
                                    <PopoverTrigger asChild>
                                        <Button
                                            variant="outline"
                                            role="combobox"
                                            aria-expanded={coordinatorOpen}
                                            className="w-full justify-between bg-muted/50 border-input text-foreground hover:bg-accent"
                                        >
                                            {selectedCoordinator
                                                ? `${selectedCoordinator.firstName} ${selectedCoordinator.lastName}`
                                                : "Selecteer coördinator..."}
                                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-[400px] p-0 bg-popover border-border">
                                        <Command className="bg-transparent">
                                            <CommandInput
                                                placeholder="Zoek coördinator..."
                                                value={coordinatorSearch}
                                                onValueChange={setCoordinatorSearch}
                                                className="text-foreground"
                                            />
                                            <CommandList>
                                                {coordinatorsLoading && coordinators.length === 0 ? (
                                                    <div className="flex items-center justify-center py-6">
                                                        <Loader2 className="h-6 w-6 animate-spin text-purple-400" />
                                                    </div>
                                                ) : (
                                                    <>
                                                        <CommandEmpty className="text-muted-foreground py-6 text-center">
                                                            Geen coördinatoren gevonden
                                                        </CommandEmpty>
                                                        <CommandGroup>
                                                            {coordinators.map((coordinator) => (
                                                                <CommandItem
                                                                    key={coordinator.id}
                                                                    value={`${coordinator.firstName} ${coordinator.lastName}`}
                                                                    onSelect={() => {
                                                                        setSelectedCoordinator(coordinator);
                                                                        setNewCoordinatorId(coordinator.id);
                                                                        setCoordinatorOpen(false);
                                                                    }}
                                                                    className="text-foreground hover:bg-accent"
                                                                >
                                                                    <Check
                                                                        className={cn(
                                                                            "mr-2 h-4 w-4",
                                                                            selectedCoordinator?.id === coordinator.id ? "opacity-100" : "opacity-0"
                                                                        )}
                                                                    />
                                                                    {coordinator.firstName} {coordinator.lastName}
                                                                </CommandItem>
                                                            ))}
                                                        </CommandGroup>
                                                    </>
                                                )}
                                            </CommandList>
                                        </Command>
                                    </PopoverContent>
                                </Popover>
                            </div>

                            {/* Reason */}
                            <div className="space-y-2">
                                <div className="flex items-center gap-2">
                                    <FileText className="h-4 w-4 text-amber-400" />
                                    <Label className="text-muted-foreground">Reden van Doorstroom</Label>
                                </div>
                                <Textarea
                                    placeholder="Beschrijf de reden voor deze doorstroom..."
                                    className="min-h-[100px] bg-muted/50 border-input text-foreground placeholder:text-muted-foreground"
                                    value={reason}
                                    onChange={(e) => setReason(e.target.value)}
                                />
                            </div>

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
                                    disabled={isSubmitting}
                                    className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white"
                                >
                                    {isSubmitting ? (
                                        <>
                                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                            Opslaan...
                                        </>
                                    ) : (
                                        <>
                                            <Save className="h-4 w-4 mr-2" />
                                            Wijzigingen Opslaan
                                        </>
                                    )}
                                </Button>
                            </div>
                        </div>
                    </motion.div>
                ) : null}
            </DialogContent>
        </Dialog>
    );
}
