"use client";

import { motion } from "framer-motion";
import {
    XCircle,
    CheckCircle,
    Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Location } from "@/lib/types/locations";

export { type Location } from "@/lib/types/locations";

interface EditLocationDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    location: Location | null;
    onLocationChange: (location: Location | null) => void;
    onSubmit: () => void;
    isSaving?: boolean;
}

export function EditLocationDialog({
    open,
    onOpenChange,
    location,
    onLocationChange,
    onSubmit,
    isSaving = false,
}: EditLocationDialogProps) {
    if (!location) return null;

    const available = location.capacity - location.occupied;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[600px] bg-gradient-to-br from-slate-900 to-slate-950 border-slate-800">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                >
                    <DialogHeader>
                        <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-white to-purple-200 bg-clip-text text-transparent">
                            Locatie Bewerken
                        </DialogTitle>
                        <DialogDescription className="text-slate-400">
                            Wijzig de gegevens van {location.name}
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-6 mt-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label className="text-slate-300">Locatienaam *</Label>
                                <Input
                                    value={location.name}
                                    onChange={(e) => onLocationChange({ ...location, name: e.target.value })}
                                    className="bg-slate-800/50 border-slate-700 text-white"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label className="text-slate-300">Postcode *</Label>
                                <Input
                                    value={location.postalCode}
                                    onChange={(e) => onLocationChange({ ...location, postalCode: e.target.value })}
                                    className="bg-slate-800/50 border-slate-700 text-white"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label className="text-slate-300">Adres *</Label>
                            <Input
                                value={location.address}
                                onChange={(e) => onLocationChange({ ...location, address: e.target.value })}
                                className="bg-slate-800/50 border-slate-700 text-white"
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label className="text-slate-300">Capaciteit</Label>
                                <Input
                                    type="number"
                                    value={location.capacity}
                                    onChange={(e) => {
                                        const newCapacity = parseInt(e.target.value) || 0;
                                        onLocationChange({ ...location, capacity: newCapacity });
                                    }}
                                    className="bg-slate-800/50 border-slate-700 text-white"
                                    min="0"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label className="text-slate-300">Bezet</Label>
                                <Input
                                    type="number"
                                    value={location.occupied}
                                    onChange={(e) => {
                                        const newOccupied = parseInt(e.target.value) || 0;
                                        onLocationChange({ ...location, occupied: newOccupied });
                                    }}
                                    className="bg-slate-800/50 border-slate-700 text-white"
                                    min="0"
                                    max={location.capacity}
                                />
                            </div>
                        </div>

                        <div className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="text-center">
                                    <div className="text-2xl font-bold text-white">{location.capacity}</div>
                                    <div className="text-sm text-slate-400">Capaciteit</div>
                                </div>
                                <div className="text-center">
                                    <div className={`text-2xl font-bold ${available <= 0 ? 'text-red-400' : 'text-green-400'}`}>
                                        {available}
                                    </div>
                                    <div className="text-sm text-slate-400">Beschikbaar</div>
                                </div>
                            </div>
                        </div>

                        <Separator className="bg-slate-800" />

                        <div className="flex justify-end gap-3">
                            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => onOpenChange(false)}
                                    disabled={isSaving}
                                    className="border-slate-700 text-slate-300 hover:text-white"
                                >
                                    <XCircle className="h-4 w-4 mr-2" />
                                    Annuleren
                                </Button>
                            </motion.div>
                            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                                <Button
                                    type="button"
                                    onClick={onSubmit}
                                    disabled={isSaving}
                                    className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                                >
                                    {isSaving ? (
                                        <>
                                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                            Opslaan...
                                        </>
                                    ) : (
                                        <>
                                            <CheckCircle className="h-4 w-4 mr-2" />
                                            Wijzigingen Opslaan
                                        </>
                                    )}
                                </Button>
                            </motion.div>
                        </div>
                    </div>
                </motion.div>
            </DialogContent>
        </Dialog>
    );
}
