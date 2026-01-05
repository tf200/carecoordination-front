"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Shield, Save, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
    PermissionSelector,
    PermissionCategory,
    Permission,
} from "./permission-selector";
import { Role } from "./role-card";

interface RoleFormDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    role?: Role | null;
    initialPermissions?: string[]; // Add this
    permissionCategories: PermissionCategory[];
    onSave: (data: { name: string; description: string; permissions: string[] }) => void;
}

export function RoleFormDrawer({
    isOpen,
    onClose,
    role,
    initialPermissions = [], // Default to empty
    permissionCategories,
    onSave,
}: RoleFormDrawerProps) {
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);
    const [isSaving, setIsSaving] = useState(false);

    const isEditing = !!role;

    useEffect(() => {
        if (role) {
            setName(role.name);
            setDescription(role.description);
            setSelectedPermissions(initialPermissions);
        } else {
            setName("");
            setDescription("");
            setSelectedPermissions([]);
        }
    }, [role, isOpen, initialPermissions]);

    const handleTogglePermission = (permissionId: string) => {
        setSelectedPermissions((prev) =>
            prev.includes(permissionId)
                ? prev.filter((id) => id !== permissionId)
                : [...prev, permissionId]
        );
    };

    const handleToggleCategory = (categoryName: string, permissions: Permission[]) => {
        const permissionIds = permissions.map((p) => p.id);
        const allSelected = permissionIds.every((id) =>
            selectedPermissions.includes(id)
        );

        if (allSelected) {
            setSelectedPermissions((prev) =>
                prev.filter((id) => !permissionIds.includes(id))
            );
        } else {
            setSelectedPermissions((prev) => [
                ...prev.filter((id) => !permissionIds.includes(id)),
                ...permissionIds,
            ]);
        }
    };

    const handleSubmit = async () => {
        setIsSaving(true);
        // Simulate API call
        await new Promise((resolve) => setTimeout(resolve, 500));
        onSave({ name, description, permissions: selectedPermissions });
        setIsSaving(false);
        onClose();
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
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
                    />

                    {/* Drawer */}
                    <motion.div
                        initial={{ x: "100%" }}
                        animate={{ x: 0 }}
                        exit={{ x: "100%" }}
                        transition={{ type: "spring", damping: 25, stiffness: 200 }}
                        className="fixed right-0 top-0 h-full w-full max-w-lg bg-background border-l border-border z-50 flex flex-col"
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between p-6 border-b border-border">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-gradient-to-r from-purple-600/20 to-pink-600/20 rounded-lg">
                                    <Shield className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                                </div>
                                <div>
                                    <h2 className="text-xl font-semibold text-foreground">
                                        {isEditing ? "Rol Bewerken" : "Nieuwe Rol"}
                                    </h2>
                                    <p className="text-sm text-muted-foreground">
                                        {isEditing
                                            ? "Wijzig de rolgegevens en permissies"
                                            : "Maak een nieuwe rol aan"}
                                    </p>
                                </div>
                            </div>
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={onClose}
                                className="text-muted-foreground hover:text-foreground hover:bg-accent"
                            >
                                <X className="h-5 w-5" />
                            </Button>
                        </div>

                        {/* Form Content */}
                        <div className="flex-1 overflow-y-auto p-6 space-y-6">
                            {/* Role Name */}
                            <div className="space-y-2">
                                <Label htmlFor="name" className="text-muted-foreground">
                                    Rolnaam <span className="text-red-500">*</span>
                                </Label>
                                <Input
                                    id="name"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="bijv. Zorgcoördinator"
                                    className="bg-background border-input text-foreground placeholder:text-muted-foreground"
                                />
                            </div>

                            {/* Description */}
                            <div className="space-y-2">
                                <Label htmlFor="description" className="text-muted-foreground">
                                    Beschrijving
                                </Label>
                                <Textarea
                                    id="description"
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    placeholder="Korte beschrijving van deze rol..."
                                    rows={3}
                                    className="bg-background border-input text-foreground placeholder:text-muted-foreground resize-none"
                                />
                            </div>

                            {/* Permissions */}
                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <Label className="text-muted-foreground">Permissies Toewijzen</Label>
                                    <span className="text-xs text-muted-foreground">
                                        {selectedPermissions.length} geselecteerd
                                    </span>
                                </div>
                                <PermissionSelector
                                    categories={permissionCategories}
                                    selectedPermissions={selectedPermissions}
                                    onTogglePermission={handleTogglePermission}
                                    onToggleCategory={handleToggleCategory}
                                />
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="p-6 border-t border-border flex items-center gap-3">
                            <Button
                                variant="outline"
                                onClick={onClose}
                                className="flex-1 border-input text-muted-foreground hover:text-foreground hover:bg-accent"
                            >
                                Annuleren
                            </Button>
                            <Button
                                onClick={handleSubmit}
                                disabled={!name.trim() || isSaving}
                                className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white"
                            >
                                {isSaving ? (
                                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                ) : (
                                    <Save className="h-4 w-4 mr-2" />
                                )}
                                {isEditing ? "Opslaan" : "Rol Aanmaken"}
                            </Button>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
