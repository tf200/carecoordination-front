"use client";

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
    Building,
    MapPin,
    Bed,
    Users,
    CheckCircle,
    AlertTriangle,
    Activity
} from "lucide-react";
import { Location } from "@/lib/types/locations";
import { motion } from "framer-motion";

interface ViewLocationDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    location: Location | null;
}

export function ViewLocationDialog({
    open,
    onOpenChange,
    location,
}: ViewLocationDialogProps) {
    if (!location) return null;

    const available = location.capacity - location.occupied;
    const percentage = location.capacity > 0 ? Math.round((location.occupied / location.capacity) * 100) : 0;
    const isCritical = available <= 2;
    const isFull = available === 0;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[600px] bg-background border-border overflow-hidden flex flex-col p-0 gap-0">
                <DialogHeader className="p-6 pb-4 border-b border-border bg-muted/20">
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex items-center gap-4">
                            <div className="h-16 w-16 rounded-full bg-slate-100 dark:bg-slate-700/50 flex items-center justify-center border-2 border-slate-200 dark:border-slate-600">
                                <Building className="h-8 w-8 text-slate-600 dark:text-slate-300" />
                            </div>
                            <div className="space-y-1">
                                <DialogTitle className="text-2xl font-bold text-foreground">
                                    {location.name}
                                </DialogTitle>
                                <div className="flex flex-wrap gap-2 text-sm text-foreground">
                                    <span className="text-muted-foreground flex items-center gap-1">
                                        <MapPin className="h-3.5 w-3.5" /> {location.address}, {location.postalCode}
                                    </span>
                                </div>
                            </div>
                        </div>
                        {isFull ? (
                            <Badge variant="destructive" className="gap-1.5 h-7">
                                <AlertTriangle className="h-3.5 w-3.5" />
                                Vol
                            </Badge>
                        ) : (
                            <Badge variant="outline" className="bg-green-100 text-green-700 border-green-200 dark:bg-green-500/20 dark:text-green-400 dark:border-green-500/30 gap-1.5 h-7">
                                <CheckCircle className="h-3.5 w-3.5" />
                                Beschikbaar
                            </Badge>
                        )}
                    </div>
                    <DialogDescription className="hidden">
                        Details van locatie {location.name}
                    </DialogDescription>
                </DialogHeader>

                <ScrollArea className="flex-1">
                    <div className="p-6 space-y-8">

                        {/* Capacity Statistics */}
                        <section className="space-y-3">
                            <div className="flex items-center gap-2 text-sm font-semibold text-foreground uppercase tracking-wider">
                                <Activity className="h-4 w-4 text-blue-500" />
                                Capaciteit & Bezetting
                            </div>

                            <div className="bg-muted/30 p-6 rounded-lg border border-border space-y-6">
                                {/* Progress Bar */}
                                <div className="space-y-2">
                                    <div className="flex justify-between items-end">
                                        <span className="text-sm font-medium text-foreground">Bezettingsgraad</span>
                                        <span className={`text-xl font-bold ${isFull ? 'text-red-500' : isCritical ? 'text-orange-500' : 'text-green-500'}`}>
                                            {percentage}%
                                        </span>
                                    </div>
                                    <div className="h-3 w-full bg-muted rounded-full overflow-hidden border border-border/50">
                                        <motion.div
                                            initial={{ width: 0 }}
                                            animate={{ width: `${percentage}%` }}
                                            className={`h-full ${isFull ? 'bg-red-500' : isCritical ? 'bg-orange-500' : 'bg-green-500'}`}
                                        />
                                    </div>
                                </div>

                                {/* Grid Stats */}
                                <div className="grid grid-cols-3 gap-4">
                                    <div className="text-center p-3 bg-background rounded-md border border-border shadow-sm">
                                        <div className="flex justify-center mb-2">
                                            <Bed className="h-5 w-5 text-blue-500" />
                                        </div>
                                        <p className="text-2xl font-bold text-foreground">{location.capacity}</p>
                                        <p className="text-xs text-muted-foreground uppercase tracking-wide">Totaal</p>
                                    </div>

                                    <div className="text-center p-3 bg-background rounded-md border border-border shadow-sm">
                                        <div className="flex justify-center mb-2">
                                            <Users className="h-5 w-5 text-amber-500" />
                                        </div>
                                        <p className="text-2xl font-bold text-foreground">{location.occupied}</p>
                                        <p className="text-xs text-muted-foreground uppercase tracking-wide">Bezet</p>
                                    </div>

                                    <div className="text-center p-3 bg-background rounded-md border border-border shadow-sm">
                                        <div className="flex justify-center mb-2">
                                            {isFull ? <AlertTriangle className="h-5 w-5 text-red-500" /> : <CheckCircle className="h-5 w-5 text-green-500" />}
                                        </div>
                                        <p className={`text-2xl font-bold ${isFull ? 'text-red-500' : 'text-green-500'}`}>{available}</p>
                                        <p className="text-xs text-muted-foreground uppercase tracking-wide">Beschikbaar</p>
                                    </div>
                                </div>
                            </div>
                        </section>

                    </div>
                </ScrollArea>
            </DialogContent>
        </Dialog>
    );
}
