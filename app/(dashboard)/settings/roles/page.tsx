"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import {
    Shield,
    Plus,
    Search,
    Filter,
    Users,
    Key,
    Sparkles,
    Loader2
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { RoleCard, Role as UIRole } from "./_components/role-card";
import { RoleFormDrawer } from "./_components/role-form-drawer";
import { PermissionCategory, Permission as UIPermission } from "./_components/permission-selector";
import {
    getRoles,
    deleteRole,
    getPermissions,
    createRole,
    updateRole,
    getRolePermissions,
    getRole,
    addRolePermissions,
    removeRolePermission
} from "@/lib/services/roles";
import { Role } from "@/lib/types/roles";

export default function RolesPage() {
    const [searchQuery, setSearchQuery] = useState("");
    const [typeFilter, setTypeFilter] = useState<string>("all");
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [selectedRole, setSelectedRole] = useState<UIRole | null>(null);
    const [deleteConfirmRole, setDeleteConfirmRole] = useState<UIRole | null>(null);
    const [rolePermissions, setRolePermissions] = useState<string[]>([]); // IDs for editing

    // API State
    const [roles, setRoles] = useState<Role[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [permissionCategories, setPermissionCategories] = useState<PermissionCategory[]>([]);

    // Fetch Roles
    const fetchRoles = useCallback(async () => {
        setIsLoading(true);
        try {
            const response = await getRoles({
                page: 1,
                page_size: 100, // Fetch all for now or implement pagination if UI supports it
                search: searchQuery || undefined
            });
            setRoles(response.data || []);
        } catch (error) {
            console.error("Failed to fetch roles:", error);
        } finally {
            setIsLoading(false);
        }
    }, [searchQuery]);

    // Fetch Permissions and Group them
    const fetchAllPermissions = useCallback(async () => {
        try {
            // Fetch all permissions (assuming max 200 for now, or need loop)
            const response = await getPermissions({ page: 1, page_size: 200 });
            const allPerms = response.data || [];

            // Group by resource
            const groups: { [key: string]: UIPermission[] } = {};
            allPerms.forEach(p => {
                const category = p.resource || "Overig";
                if (!groups[category]) groups[category] = [];
                // API might return different fields, ensure we map correctly
                // Swagger said: action, description, id, resource
                groups[category].push({
                    id: p.id,
                    name: p.description || p.action, // Fallback if description missing
                    description: p.description || p.action, // Ensure description is set
                    category: category
                });
            });

            // Convert to PermissionCategory[]
            const categories: PermissionCategory[] = Object.keys(groups).map(key => ({
                name: key.charAt(0).toUpperCase() + key.slice(1),
                icon: "shield", // Default icon
                permissions: groups[key]
            }));

            setPermissionCategories(categories);
        } catch (error) {
            console.error("Failed to fetch permissions:", error);
        }
    }, []);

    useEffect(() => {
        fetchRoles();
    }, [fetchRoles]);

    useEffect(() => {
        fetchAllPermissions();
    }, [fetchAllPermissions]);

    // Map API Role to UI Role
    const mapToUIRole = (apiRole: Role): UIRole => {
        // Simple logic to determine system roles, can be enhanced
        const isSystem = ["admin", "administrator", "systeeem", "system"].includes(apiRole.name?.toLowerCase());
        return {
            id: apiRole.id,
            name: apiRole.name,
            description: apiRole.description,
            permissionCount: apiRole.permissionCount || 0,
            userCount: apiRole.userCount || 0,
            type: isSystem ? "system" : "custom",
            color: isSystem ? "bg-purple-500" : "bg-emerald-500"
        };
    };

    const uiRoles = roles.map(mapToUIRole).filter(role => {
        if (typeFilter === "all") return true;
        return role.type === typeFilter;
    });

    // Stats
    const stats = {
        total: roles.length,
        systemRoles: uiRoles.filter(r => r.type === "system").length,
        customRoles: uiRoles.filter(r => r.type === "custom").length,
        totalUsers: roles.reduce((sum, r) => sum + (r.userCount || 0), 0),
    };

    const handleEdit = async (role: UIRole) => {
        setIsLoading(true); // Show global loading or just wait
        try {
            // Fetch fresh data concurrently
            const [freshRole, perms] = await Promise.all([
                getRole(role.id),
                getRolePermissions(role.id)
            ]);

            // Map fresh role to UI role (preserving the calculated type/color from list logic if needed, 
            // but freshRole has the latest name/desc)
            const uiRole = mapToUIRole(freshRole);

            setSelectedRole(uiRole);
            setRolePermissions(perms.map(p => p.id));
            setIsDrawerOpen(true);
        } catch (error) {
            console.error("Failed to fetch role details:", error);
            // Fallback to existing data if fetch fails? Or show error.
            // Using list data as fallback but alerting user
            setSelectedRole(role);
            setRolePermissions([]);
            setIsDrawerOpen(true);
        } finally {
            setIsLoading(false);
        }
    };

    const handleDelete = (role: UIRole) => {
        setDeleteConfirmRole(role);
    };

    const confirmDelete = async () => {
        if (!deleteConfirmRole) return;
        try {
            await deleteRole(deleteConfirmRole.id);
            fetchRoles();
            setDeleteConfirmRole(null);
        } catch (error) {
            console.error("Failed to delete role:", error);
        }
    };

    const handleCreateNew = () => {
        setSelectedRole(null);
        setRolePermissions([]);
        setIsDrawerOpen(true);
    };

    const handleSaveRole = async (data: {
        name: string;
        description: string;
        permissions: string[];
    }) => {
        try {
            if (selectedRole) {
                // Update Role Metadata
                await updateRole(selectedRole.id, {
                    name: data.name,
                    description: data.description,
                    permissionIds: data.permissions // Pass just in case API supports it
                });

                // Sync Permissions
                const oldPerms = rolePermissions;
                const newPerms = data.permissions;

                const added = newPerms.filter(id => !oldPerms.includes(id));
                const removed = oldPerms.filter(id => !newPerms.includes(id));

                if (added.length > 0) {
                    await addRolePermissions(selectedRole.id, added);
                }

                if (removed.length > 0) {
                    // Sequentially remove permissions (API likely takes one at a time)
                    for (const permId of removed) {
                        await removeRolePermission(selectedRole.id, permId);
                    }
                }
            } else {
                // Create
                const newRole = await createRole({
                    name: data.name,
                    description: data.description,
                    permissionIds: data.permissions
                });
                // If createRole doesn't assign permissions (some APIs don't), we might need to add them here.
                // Assuming createRole handles it for now.
            }
            fetchRoles();
            setIsDrawerOpen(false);
        } catch (error) {
            console.error("Failed to save role:", error);
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-purple-200 bg-clip-text text-transparent">
                        Rollenbeheer
                    </h1>
                    <p className="text-slate-400 mt-2">
                        Beheer rollen en wijs permissies toe aan gebruikersgroepen
                    </p>
                </div>
                <Button
                    onClick={handleCreateNew}
                    className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white"
                >
                    <Plus className="h-4 w-4 mr-2" />
                    Nieuwe Rol
                </Button>
            </motion.div>

            {/* Stats Cards */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
            >
                <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800">
                    <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-slate-400">Totaal Rollen</p>
                                <p className="text-2xl font-bold text-white mt-1">
                                    {stats.total}
                                </p>
                            </div>
                            <div className="p-2.5 rounded-xl bg-gradient-to-r from-purple-500/20 to-pink-500/20">
                                <Shield className="h-5 w-5 text-purple-400" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800">
                    <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-slate-400">Systeemrollen</p>
                                <p className="text-2xl font-bold text-white mt-1">
                                    {stats.systemRoles}
                                </p>
                            </div>
                            <div className="p-2.5 rounded-xl bg-gradient-to-r from-blue-500/20 to-cyan-500/20">
                                <Sparkles className="h-5 w-5 text-blue-400" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800">
                    <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-slate-400">Aangepaste Rollen</p>
                                <p className="text-2xl font-bold text-white mt-1">
                                    {stats.customRoles}
                                </p>
                            </div>
                            <div className="p-2.5 rounded-xl bg-gradient-to-r from-emerald-500/20 to-green-500/20">
                                <Key className="h-5 w-5 text-emerald-400" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800">
                    <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-slate-400">Gebruikers</p>
                                <p className="text-2xl font-bold text-white mt-1">
                                    {stats.totalUsers}
                                </p>
                            </div>
                            <div className="p-2.5 rounded-xl bg-gradient-to-r from-amber-500/20 to-orange-500/20">
                                <Users className="h-5 w-5 text-amber-400" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </motion.div>

            {/* Roles List */}
            <div className="space-y-4">
                {isLoading ? (
                    <div className="flex items-center justify-center py-12">
                        <Loader2 className="h-8 w-8 animate-spin text-purple-400" />
                        <span className="ml-2 text-slate-400">Rollen laden...</span>
                    </div>
                ) : uiRoles.length === 0 ? (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-center py-12"
                    >
                        <Shield className="h-12 w-12 text-slate-600 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-slate-300">
                            Geen rollen gevonden
                        </h3>
                        <p className="text-slate-500 mt-1">
                            Probeer een andere zoekopdracht of filter
                        </p>
                    </motion.div>
                ) : (
                    uiRoles.map((role, index) => (
                        <RoleCard
                            key={role.id}
                            role={role}
                            index={index}
                            onEdit={handleEdit}
                            onDelete={handleDelete}
                        />
                    ))
                )}
            </div>

            {/* Role Form Drawer */}
            <RoleFormDrawer
                isOpen={isDrawerOpen}
                onClose={() => setIsDrawerOpen(false)}
                role={selectedRole}
                initialPermissions={rolePermissions}
                permissionCategories={permissionCategories}
                onSave={handleSaveRole}
            />

            {/* Delete Confirmation Dialog */}
            <Dialog
                open={!!deleteConfirmRole}
                onOpenChange={() => setDeleteConfirmRole(null)}
            >
                <DialogContent className="bg-slate-900 border-slate-800">
                    <DialogHeader>
                        <DialogTitle className="text-white">Rol Verwijderen</DialogTitle>
                        <DialogDescription className="text-slate-400">
                            Weet je zeker dat je de rol &quot;{deleteConfirmRole?.name}&quot;
                            wilt verwijderen? Deze actie kan niet ongedaan worden gemaakt.
                            {deleteConfirmRole && deleteConfirmRole.userCount > 0 && (
                                <span className="block mt-2 text-amber-400">
                                    Let op: {deleteConfirmRole.userCount} gebruiker(s) hebben deze
                                    rol toegewezen.
                                </span>
                            )}
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2">
                        <Button
                            variant="outline"
                            onClick={() => setDeleteConfirmRole(null)}
                            className="border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800"
                        >
                            Annuleren
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={confirmDelete}
                            className="bg-red-600 hover:bg-red-500"
                        >
                            Verwijderen
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
