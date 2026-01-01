"use client";

import { useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { WaitingListClient, MoveClientInCareRequest } from "../types";
import { useRouter } from "next/navigation";
import { moveToInCare } from "@/lib/services/waiting-list";
import { useSnackbar } from "notistack";

interface MoveToCareDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    client: WaitingListClient | null;
    onSuccess?: () => void;
}

export function MoveToCareDialog({
    open,
    onOpenChange,
    client,
    onSuccess,
}: MoveToCareDialogProps) {
    const router = useRouter();
    const { enqueueSnackbar } = useSnackbar();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState<MoveClientInCareRequest>({
        careStartDate: new Date().toISOString().split("T")[0],
        careEndDate: "",
        ambulatoryWeeklyHours: 0,
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!client) return;

        setLoading(true);
        try {
            // Send date strings directly (YYYY-MM-DD)
            const payload: MoveClientInCareRequest = {
                careStartDate: formData.careStartDate,
                careEndDate: formData.careEndDate,
            };

            if (client.careType === "ambulatory_care") {
                payload.ambulatoryWeeklyHours = Number(formData.ambulatoryWeeklyHours) || 0;
            }

            await moveToInCare(client.id, payload);

            enqueueSnackbar("Cliënt succesvol verplaatst naar in zorg", { variant: "success" });
            if (onSuccess) onSuccess();

            onOpenChange(false);
            router.refresh();
        } catch (error) {
            console.error("Error moving client to care:", error);
            enqueueSnackbar("Er is een fout opgetreden bij het verplaatsen van de cliënt.", { variant: "error" });
        } finally {
            setLoading(false);
        }
    };

    if (!client) return null;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="bg-slate-900 border-slate-800 text-slate-200">
                <DialogHeader>
                    <DialogTitle>Naar Zorg Verplaatsen</DialogTitle>
                    <DialogDescription className="text-slate-400">
                        Verplaats {client.firstName} {client.lastName} van de wachtlijst naar
                        in zorg.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4 py-4">
                    <div className="space-y-2">
                        <Label htmlFor="careStartDate">Startdatum Zorg *</Label>
                        <Input
                            id="careStartDate"
                            type="date"
                            required
                            value={formData.careStartDate}
                            onChange={(e) =>
                                setFormData({ ...formData, careStartDate: e.target.value })
                            }
                            className="bg-slate-950 border-slate-800"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="careEndDate">Einddatum Zorg *</Label>
                        <Input
                            id="careEndDate"
                            type="date"
                            required
                            value={formData.careEndDate}
                            onChange={(e) =>
                                setFormData({ ...formData, careEndDate: e.target.value })
                            }
                            className="bg-slate-950 border-slate-800"
                        />
                    </div>

                    {client.careType === "ambulatory_care" && (
                        <div className="space-y-2">
                            <Label htmlFor="ambulatoryHours">
                                Ambulante Uren per Week
                            </Label>
                            <Input
                                id="ambulatoryHours"
                                type="number"
                                min="0"
                                step="0.5"
                                value={formData.ambulatoryWeeklyHours}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        ambulatoryWeeklyHours: parseFloat(e.target.value),
                                    })
                                }
                                className="bg-slate-950 border-slate-800"
                            />
                        </div>
                    )}

                    <DialogFooter>
                        <Button
                            type="button"
                            variant="ghost"
                            onClick={() => onOpenChange(false)}
                            disabled={loading}
                            className="hover:bg-slate-800"
                        >
                            Annuleren
                        </Button>
                        <Button
                            type="submit"
                            disabled={loading}
                            className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white"
                        >
                            {loading ? "Verwerken..." : "Bevestigen"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
