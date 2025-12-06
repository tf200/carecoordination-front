"use client";

import { motion } from "framer-motion";
import {
    Plus,
    XCircle,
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

export interface NewLocationData {
    name: string;
    postalCode: string;
    address: string;
    capacity: string;
}

interface CreateLocationDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    newLocation: NewLocationData;
    onNewLocationChange: (data: NewLocationData) => void;
    onSubmit: () => void;
}

export function CreateLocationDialog({
    open,
    onOpenChange,
    newLocation,
    onNewLocationChange,
    onSubmit,
}: CreateLocationDialogProps) {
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
                            Nieuwe Locatie Toevoegen
                        </DialogTitle>
                        <DialogDescription className="text-slate-400">
                            Voeg een nieuwe locatie toe aan het systeem
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-6 mt-4">
                        <div className="space-y-2">
                            <Label className="text-slate-300">Locatienaam *</Label>
                            <Input
                                placeholder="Bijv. De Haven"
                                value={newLocation.name}
                                onChange={(e) => onNewLocationChange({ ...newLocation, name: e.target.value })}
                                className="bg-slate-800/50 border-slate-700 text-white"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label className="text-slate-300">Postcode *</Label>
                            <Input
                                placeholder="1234 AB"
                                value={newLocation.postalCode}
                                onChange={(e) => onNewLocationChange({ ...newLocation, postalCode: e.target.value })}
                                className="bg-slate-800/50 border-slate-700 text-white"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label className="text-slate-300">Adres *</Label>
                            <Input
                                placeholder="Straatnaam 123, Plaats"
                                value={newLocation.address}
                                onChange={(e) => onNewLocationChange({ ...newLocation, address: e.target.value })}
                                className="bg-slate-800/50 border-slate-700 text-white"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label className="text-slate-300">Capaciteit *</Label>
                            <Input
                                type="number"
                                placeholder="Aantal plaatsen"
                                value={newLocation.capacity}
                                onChange={(e) => onNewLocationChange({ ...newLocation, capacity: e.target.value })}
                                className="bg-slate-800/50 border-slate-700 text-white"
                                min="1"
                            />
                        </div>

                        <Separator className="bg-slate-800" />

                        <div className="flex justify-end gap-3">
                            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => onOpenChange(false)}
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
                                    className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                                >
                                    <Plus className="h-4 w-4 mr-2" />
                                    Locatie Toevoegen
                                </Button>
                            </motion.div>
                        </div>
                    </div>
                </motion.div>
            </DialogContent>
        </Dialog>
    );
}
