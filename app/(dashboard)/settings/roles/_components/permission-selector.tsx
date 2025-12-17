"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, ChevronRight, Check } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";

export interface Permission {
    id: string;
    name: string;
    description: string;
    category: string;
}

export interface PermissionCategory {
    name: string;
    icon: string;
    permissions: Permission[];
}

interface PermissionSelectorProps {
    categories: PermissionCategory[];
    selectedPermissions: string[];
    onTogglePermission: (permissionId: string) => void;
    onToggleCategory: (categoryName: string, permissions: Permission[]) => void;
}

export function PermissionSelector({
    categories,
    selectedPermissions,
    onTogglePermission,
    onToggleCategory,
}: PermissionSelectorProps) {
    const [expandedCategories, setExpandedCategories] = useState<string[]>(
        categories.map((c) => c.name)
    );

    const toggleCategory = (categoryName: string) => {
        setExpandedCategories((prev) =>
            prev.includes(categoryName)
                ? prev.filter((c) => c !== categoryName)
                : [...prev, categoryName]
        );
    };

    const getCategorySelectionState = (permissions: Permission[]) => {
        const selectedCount = permissions.filter((p) =>
            selectedPermissions.includes(p.id)
        ).length;
        if (selectedCount === 0) return "none";
        if (selectedCount === permissions.length) return "all";
        return "partial";
    };

    return (
        <div className="space-y-2">
            {categories.map((category) => {
                const isExpanded = expandedCategories.includes(category.name);
                const selectionState = getCategorySelectionState(category.permissions);

                return (
                    <div
                        key={category.name}
                        className="border border-slate-700 rounded-lg overflow-hidden"
                    >
                        {/* Category Header */}
                        <button
                            onClick={() => toggleCategory(category.name)}
                            className="w-full flex items-center justify-between p-3 bg-slate-800/50 hover:bg-slate-800 transition-colors"
                        >
                            <div className="flex items-center gap-3">
                                <div
                                    className="w-5 h-5 rounded border border-slate-600 flex items-center justify-center cursor-pointer hover:border-purple-400 transition-colors"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onToggleCategory(category.name, category.permissions);
                                    }}
                                >
                                    {selectionState === "all" && (
                                        <Check className="h-3 w-3 text-purple-400" />
                                    )}
                                    {selectionState === "partial" && (
                                        <div className="w-2 h-2 bg-purple-400 rounded-sm" />
                                    )}
                                </div>
                                <span className="text-sm font-medium text-white">
                                    {category.name}
                                </span>
                                <span className="text-xs text-slate-500">
                                    ({category.permissions.length})
                                </span>
                            </div>
                            {isExpanded ? (
                                <ChevronDown className="h-4 w-4 text-slate-400" />
                            ) : (
                                <ChevronRight className="h-4 w-4 text-slate-400" />
                            )}
                        </button>

                        {/* Permissions List */}
                        <AnimatePresence>
                            {isExpanded && (
                                <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: "auto", opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    transition={{ duration: 0.2 }}
                                    className="overflow-hidden"
                                >
                                    <div className="p-2 space-y-1 bg-slate-900/50">
                                        {category.permissions.map((permission) => (
                                            <label
                                                key={permission.id}
                                                className="flex items-start gap-3 p-2 rounded-lg hover:bg-slate-800/50 cursor-pointer transition-colors"
                                            >
                                                <Checkbox
                                                    checked={selectedPermissions.includes(permission.id)}
                                                    onCheckedChange={() =>
                                                        onTogglePermission(permission.id)
                                                    }
                                                    className="mt-0.5 border-slate-600 data-[state=checked]:bg-purple-600 data-[state=checked]:border-purple-600"
                                                />
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-medium text-slate-300">
                                                        {permission.name}
                                                    </p>
                                                    <p className="text-xs text-slate-500 mt-0.5">
                                                        {permission.description}
                                                    </p>
                                                </div>
                                            </label>
                                        ))}
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                );
            })}
        </div>
    );
}
