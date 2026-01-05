"use client";

import { motion } from "framer-motion";
import { Shield, Edit, Trash2, Users, Key } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export interface Role {
    id: string;
    name: string;
    description: string;
    permissionCount: number;
    userCount: number;
    type: "system" | "custom";
    color: string;
}

interface RoleCardProps {
    role: Role;
    index: number;
    onEdit: (role: Role) => void;
    onDelete: (role: Role) => void;
}

const roleTypeConfig = {
    system: {
        label: "Systeem",
        color: "text-purple-400",
        bgColor: "bg-purple-500/10",
        borderColor: "border-purple-500/30",
    },
    custom: {
        label: "Aangepast",
        color: "text-emerald-400",
        bgColor: "bg-emerald-500/10",
        borderColor: "border-emerald-500/30",
    },
};

export function RoleCard({ role, index, onEdit, onDelete }: RoleCardProps) {
    const typeConfig = roleTypeConfig[role.type];

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            whileHover={{ y: -3 }}
            className="group"
        >
            <Card className="bg-card backdrop-blur-sm border-border overflow-hidden hover:border-purple-500/30 transition-all duration-300 shadow-sm">
                <CardContent className="p-0">
                    <div className="flex">
                        {/* Color Accent Bar */}
                        <div className={`w-1.5 ${role.color}`} />

                        {/* Main Content */}
                        <div className="flex-1 p-6">
                            <div className="flex items-start justify-between gap-4">
                                {/* Role Info */}
                                <div className="flex items-start gap-4 flex-1">
                                    <div className={`p-3 rounded-xl ${typeConfig.bgColor}`}>
                                        <Shield className={`h-6 w-6 ${typeConfig.color}`} />
                                    </div>

                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-3 flex-wrap">
                                            <h3 className="text-lg font-semibold text-foreground group-hover:text-purple-600 dark:group-hover:text-purple-300 transition-colors">
                                                {role.name}
                                            </h3>
                                            <Badge
                                                variant="outline"
                                                className={`${typeConfig.borderColor} ${typeConfig.color}`}
                                            >
                                                {typeConfig.label}
                                            </Badge>
                                        </div>
                                        <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                                            {role.description}
                                        </p>

                                        {/* Meta Info */}
                                        <div className="flex items-center gap-4 mt-4">
                                            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                                                <Key className="h-3.5 w-3.5" />
                                                <span>{role.permissionCount} permissies</span>
                                            </div>
                                            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                                                <Users className="h-3.5 w-3.5" />
                                                <span>{role.userCount} gebruikers</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="flex items-center gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => onEdit(role)}
                                        className="bg-blue-500/10 text-blue-600 border-blue-500/20 hover:bg-blue-500/20 hover:text-blue-700"
                                    >
                                        <Edit className="h-3.5 w-3.5 mr-1.5" />
                                        Bewerken
                                    </Button>
                                    {role.type !== "system" && (
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => onDelete(role)}
                                            className="bg-red-500/10 text-red-600 border-red-500/20 hover:bg-red-500/20 hover:text-red-700"
                                        >
                                            <Trash2 className="h-3.5 w-3.5" />
                                        </Button>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </motion.div>
    );
}
