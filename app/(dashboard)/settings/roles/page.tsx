"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
    Shield,
    Plus,
    Search,
    Filter,
    Users,
    Key,
    Sparkles,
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
import { RoleCard, Role } from "./_components/role-card";
import { RoleFormDrawer } from "./_components/role-form-drawer";
import { PermissionCategory } from "./_components/permission-selector";

// ============ MOCK DATA ============
const mockRoles: Role[] = [
    {
        id: "1",
        name: "Administrator",
        description:
            "Volledige toegang tot alle systeemfuncties. Kan gebruikers, rollen en permissies beheren.",
        permissionCount: 24,
        userCount: 2,
        type: "system",
        color: "bg-purple-500",
    },
    {
        id: "2",
        name: "Zorgcoördinator",
        description:
            "Beheert cliënten door het hele zorgtraject. Kan intakes, wachtlijst en in-zorg cliënten beheren.",
        permissionCount: 18,
        userCount: 8,
        type: "custom",
        color: "bg-blue-500",
    },
    {
        id: "3",
        name: "Medewerker",
        description:
            "Basis toegang voor dagelijkse werkzaamheden. Kan cliëntgegevens bekijken en beperkte wijzigingen maken.",
        permissionCount: 12,
        userCount: 15,
        type: "custom",
        color: "bg-emerald-500",
    },
    {
        id: "4",
        name: "Rapportage Viewer",
        description:
            "Alleen-lezen toegang tot rapporten en statistieken. Geen toegang tot cliëntgegevens.",
        permissionCount: 4,
        userCount: 5,
        type: "custom",
        color: "bg-amber-500",
    },
    {
        id: "5",
        name: "Gast",
        description: "Minimale toegang voor externe gebruikers. Alleen dashboard zichtbaar.",
        permissionCount: 2,
        userCount: 3,
        type: "system",
        color: "bg-slate-500",
    },
];

const mockPermissionCategories: PermissionCategory[] = [
    {
        name: "Cliënten",
        icon: "users",
        permissions: [
            {
                id: "clients:read",
                name: "Cliënten bekijken",
                description: "Bekijk cliëntgegevens en dossiers",
                category: "Cliënten",
            },
            {
                id: "clients:create",
                name: "Cliënten aanmaken",
                description: "Nieuwe cliënten registreren in het systeem",
                category: "Cliënten",
            },
            {
                id: "clients:update",
                name: "Cliënten bewerken",
                description: "Cliëntgegevens wijzigen en bijwerken",
                category: "Cliënten",
            },
            {
                id: "clients:delete",
                name: "Cliënten verwijderen",
                description: "Cliënten permanent uit het systeem verwijderen",
                category: "Cliënten",
            },
        ],
    },
    {
        name: "Intakes",
        icon: "clipboard",
        permissions: [
            {
                id: "intakes:read",
                name: "Intakes bekijken",
                description: "Bekijk intake formulieren en statussen",
                category: "Intakes",
            },
            {
                id: "intakes:create",
                name: "Intakes starten",
                description: "Nieuwe intake processen opstarten",
                category: "Intakes",
            },
            {
                id: "intakes:manage",
                name: "Intakes beheren",
                description: "Volledige controle over intake processen",
                category: "Intakes",
            },
        ],
    },
    {
        name: "Wachtlijst",
        icon: "clock",
        permissions: [
            {
                id: "waitlist:read",
                name: "Wachtlijst bekijken",
                description: "Bekijk cliënten op de wachtlijst",
                category: "Wachtlijst",
            },
            {
                id: "waitlist:manage",
                name: "Wachtlijst beheren",
                description: "Cliënten toevoegen, verplaatsen en verwijderen van wachtlijst",
                category: "Wachtlijst",
            },
        ],
    },
    {
        name: "Rapportages",
        icon: "chart",
        permissions: [
            {
                id: "reports:view",
                name: "Rapporten bekijken",
                description: "Toegang tot rapportages en statistieken",
                category: "Rapportages",
            },
            {
                id: "reports:export",
                name: "Rapporten exporteren",
                description: "Exporteer rapporten naar Excel of PDF",
                category: "Rapportages",
            },
            {
                id: "reports:create",
                name: "Rapporten maken",
                description: "Maak aangepaste rapportages",
                category: "Rapportages",
            },
        ],
    },
    {
        name: "Beheer",
        icon: "settings",
        permissions: [
            {
                id: "admin:users",
                name: "Gebruikers beheren",
                description: "Gebruikersaccounts aanmaken en beheren",
                category: "Beheer",
            },
            {
                id: "admin:roles",
                name: "Rollen beheren",
                description: "Rollen en permissies configureren",
                category: "Beheer",
            },
            {
                id: "admin:settings",
                name: "Systeem instellingen",
                description: "Systeembrede instellingen wijzigen",
                category: "Beheer",
            },
        ],
    },
];

// ============ COMPONENT ============
export default function RolesPage() {
    const [searchQuery, setSearchQuery] = useState("");
    const [typeFilter, setTypeFilter] = useState<string>("all");
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [selectedRole, setSelectedRole] = useState<Role | null>(null);
    const [deleteConfirmRole, setDeleteConfirmRole] = useState<Role | null>(null);

    // Filter roles
    const filteredRoles = mockRoles.filter((role) => {
        const matchesSearch =
            role.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            role.description.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesType = typeFilter === "all" || role.type === typeFilter;
        return matchesSearch && matchesType;
    });

    // Stats
    const stats = {
        total: mockRoles.length,
        systemRoles: mockRoles.filter((r) => r.type === "system").length,
        customRoles: mockRoles.filter((r) => r.type === "custom").length,
        totalUsers: mockRoles.reduce((sum, r) => sum + r.userCount, 0),
    };

    const handleEdit = (role: Role) => {
        setSelectedRole(role);
        setIsDrawerOpen(true);
    };

    const handleDelete = (role: Role) => {
        setDeleteConfirmRole(role);
    };

    const confirmDelete = () => {
        // In real app, this would call API
        console.log("Deleting role:", deleteConfirmRole?.name);
        setDeleteConfirmRole(null);
    };

    const handleCreateNew = () => {
        setSelectedRole(null);
        setIsDrawerOpen(true);
    };

    const handleSaveRole = (data: {
        name: string;
        description: string;
        permissions: string[];
    }) => {
        console.log("Saving role:", data);
        // In real app, this would call API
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

            {/* Search and Filters */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="flex flex-col md:flex-row gap-4"
            >
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                    <Input
                        placeholder="Zoek op rolnaam of beschrijving..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10 bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500"
                    />
                </div>
                <Select value={typeFilter} onValueChange={setTypeFilter}>
                    <SelectTrigger className="w-full md:w-[180px] bg-slate-800/50 border-slate-700 text-white">
                        <Filter className="h-4 w-4 mr-2" />
                        <SelectValue placeholder="Type rol" />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-900 border-slate-700">
                        <SelectItem value="all" className="text-white hover:bg-slate-800">
                            Alle types
                        </SelectItem>
                        <SelectItem value="system" className="text-white hover:bg-slate-800">
                            Systeemrollen
                        </SelectItem>
                        <SelectItem value="custom" className="text-white hover:bg-slate-800">
                            Aangepaste rollen
                        </SelectItem>
                    </SelectContent>
                </Select>
            </motion.div>

            {/* Roles List */}
            <div className="space-y-4">
                {filteredRoles.length === 0 ? (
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
                    filteredRoles.map((role, index) => (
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
                permissionCategories={mockPermissionCategories}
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
