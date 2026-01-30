"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
    Key,
    Search,
    Users,
    ClipboardList,
    Clock,
    BarChart3,
    Settings,
    Info,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import withAuth from "@/common/hocs/with-auth";

// ============ MOCK DATA ============
interface Permission {
    id: string;
    name: string;
    description: string;
}

interface PermissionCategory {
    name: string;
    icon: typeof Key;
    color: string;
    bgColor: string;
    permissions: Permission[];
}

const permissionCategories: PermissionCategory[] = [
    {
        name: "Cliënten",
        icon: Users,
        color: "text-blue-400",
        bgColor: "bg-blue-500/10",
        permissions: [
            {
                id: "clients:read",
                name: "clients:read",
                description: "Bekijk cliëntgegevens en dossiers",
            },
            {
                id: "clients:create",
                name: "clients:create",
                description: "Nieuwe cliënten registreren in het systeem",
            },
            {
                id: "clients:update",
                name: "clients:update",
                description: "Cliëntgegevens wijzigen en bijwerken",
            },
            {
                id: "clients:delete",
                name: "clients:delete",
                description: "Cliënten permanent uit het systeem verwijderen",
            },
        ],
    },
    {
        name: "Intakes",
        icon: ClipboardList,
        color: "text-emerald-400",
        bgColor: "bg-emerald-500/10",
        permissions: [
            {
                id: "intakes:read",
                name: "intakes:read",
                description: "Bekijk intake formulieren en statussen",
            },
            {
                id: "intakes:create",
                name: "intakes:create",
                description: "Nieuwe intake processen opstarten",
            },
            {
                id: "intakes:update",
                name: "intakes:update",
                description: "Intake gegevens wijzigen",
            },
            {
                id: "intakes:delete",
                name: "intakes:delete",
                description: "Intakes verwijderen uit het systeem",
            },
            {
                id: "intakes:manage",
                name: "intakes:manage",
                description: "Volledige controle over intake processen",
            },
        ],
    },
    {
        name: "Wachtlijst",
        icon: Clock,
        color: "text-amber-400",
        bgColor: "bg-amber-500/10",
        permissions: [
            {
                id: "waitlist:read",
                name: "waitlist:read",
                description: "Bekijk cliënten op de wachtlijst",
            },
            {
                id: "waitlist:manage",
                name: "waitlist:manage",
                description: "Cliënten toevoegen, verplaatsen en verwijderen van wachtlijst",
            },
            {
                id: "waitlist:prioritize",
                name: "waitlist:prioritize",
                description: "Prioriteit van wachtlijst cliënten aanpassen",
            },
        ],
    },
    {
        name: "Rapportages",
        icon: BarChart3,
        color: "text-purple-400",
        bgColor: "bg-purple-500/10",
        permissions: [
            {
                id: "reports:view",
                name: "reports:view",
                description: "Toegang tot rapportages en statistieken",
            },
            {
                id: "reports:export",
                name: "reports:export",
                description: "Exporteer rapporten naar Excel of PDF",
            },
            {
                id: "reports:create",
                name: "reports:create",
                description: "Maak aangepaste rapportages",
            },
            {
                id: "reports:schedule",
                name: "reports:schedule",
                description: "Plan automatische rapportages",
            },
        ],
    },
    {
        name: "Beheer",
        icon: Settings,
        color: "text-pink-400",
        bgColor: "bg-pink-500/10",
        permissions: [
            {
                id: "admin:users:read",
                name: "admin:users:read",
                description: "Bekijk gebruikersaccounts",
            },
            {
                id: "admin:users:manage",
                name: "admin:users:manage",
                description: "Gebruikersaccounts aanmaken en beheren",
            },
            {
                id: "admin:roles:read",
                name: "admin:roles:read",
                description: "Bekijk rollen en permissies",
            },
            {
                id: "admin:roles:manage",
                name: "admin:roles:manage",
                description: "Rollen en permissies configureren",
            },
            {
                id: "admin:settings",
                name: "admin:settings",
                description: "Systeembrede instellingen wijzigen",
            },
            {
                id: "admin:audit",
                name: "admin:audit",
                description: "Bekijk audit logs en systeemactiviteit",
            },
        ],
    },
];

// ============ COMPONENT ============
function PermissionsPage() {
    const [searchQuery, setSearchQuery] = useState("");

    // Filter permissions based on search
    const filteredCategories = permissionCategories
        .map((category) => ({
            ...category,
            permissions: category.permissions.filter(
                (p) =>
                    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    p.description.toLowerCase().includes(searchQuery.toLowerCase())
            ),
        }))
        .filter((category) => category.permissions.length > 0);

    const totalPermissions = permissionCategories.reduce(
        (sum, cat) => sum + cat.permissions.length,
        0
    );

    return (
        <div className="space-y-6">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
                <div>
                    <h1 className="text-3xl font-bold text-foreground">
                        Systeempermissies
                    </h1>
                    <p className="text-muted-foreground mt-2">
                        Overzicht van alle beschikbare permissies in het systeem
                    </p>
                </div>
                <TooltipProvider>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <div className="flex items-center gap-2 px-4 py-2 bg-muted/50 rounded-lg border border-border">
                                <Info className="h-4 w-4 text-muted-foreground" />
                                <span className="text-sm text-foreground">
                                    {totalPermissions} permissies
                                </span>
                            </div>
                        </TooltipTrigger>
                        <TooltipContent>
                            <p>Permissies zijn vooraf gedefinieerd en kunnen niet worden gewijzigd</p>
                        </TooltipContent>
                    </Tooltip>
                </TooltipProvider>
            </motion.div>

            {/* Info Banner */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/20 rounded-xl p-4"
            >
                <div className="flex items-start gap-3">
                    <div className="p-2 bg-blue-500/20 rounded-lg">
                        <Info className="h-4 w-4 text-blue-400" />
                    </div>
                    <div>
                        <h3 className="text-sm font-medium text-foreground">
                            Alleen-lezen overzicht
                        </h3>
                        <p className="text-sm text-muted-foreground mt-1">
                            Permissies zijn systeem-presets en kunnen niet worden aangepast.
                            Gebruik het{" "}
                            <a href="/settings/roles" className="text-purple-600 hover:underline">
                                rollenbeheer
                            </a>{" "}
                            om permissies aan rollen toe te wijzen.
                        </p>
                    </div>
                </div>
            </motion.div>

            {/* Search */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
            >
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Zoek permissies..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10 bg-muted/50 border-input text-foreground placeholder:text-muted-foreground"
                    />
                </div>
            </motion.div>

            {/* Permission Categories */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {filteredCategories.length === 0 ? (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="col-span-full text-center py-12"
                    >
                        <Key className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-foreground">
                            Geen permissies gevonden
                        </h3>
                        <p className="text-muted-foreground mt-1">
                            Probeer een andere zoekopdracht
                        </p>
                    </motion.div>
                ) : (
                    filteredCategories.map((category, categoryIndex) => (
                        <motion.div
                            key={category.name}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 + categoryIndex * 0.05 }}
                        >
                            <Card className="bg-card border-border h-full shadow-sm">
                                <CardHeader className="pb-3">
                                    <CardTitle className="flex items-center gap-3 text-foreground">
                                        <div className={`p-2 rounded-lg ${category.bgColor}`}>
                                            <category.icon className={`h-5 w-5 ${category.color}`} />
                                        </div>
                                        <span>{category.name}</span>
                                        <Badge
                                            variant="outline"
                                            className="ml-auto border-border text-muted-foreground"
                                        >
                                            {category.permissions.length}
                                        </Badge>
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-2">
                                    {category.permissions.map((permission, permIndex) => (
                                        <motion.div
                                            key={permission.id}
                                            initial={{ opacity: 0, x: -10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: 0.2 + permIndex * 0.03 }}
                                            className="flex items-start gap-3 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                                        >
                                            <div className="p-1.5 rounded bg-background border border-border">
                                                <Key className="h-3 w-3 text-muted-foreground" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <code className="text-sm font-mono text-purple-600 dark:text-purple-400">
                                                    {permission.name}
                                                </code>
                                                <p className="text-xs text-muted-foreground mt-1">
                                                    {permission.description}
                                                </p>
                                            </div>
                                        </motion.div>
                                    ))}
                                </CardContent>
                            </Card>
                        </motion.div>
                    ))
                )}
            </div>
        </div>
    );
}
export default withAuth(PermissionsPage);
