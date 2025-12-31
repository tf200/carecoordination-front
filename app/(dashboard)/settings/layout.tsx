"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Shield, Key, Users, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const settingsNav = [
    { icon: Shield, label: "Rollen", href: "/settings/roles" },
    { icon: Key, label: "Permissies", href: "/settings/permissions" },
    { icon: Users, label: "Coördinators", href: "/settings/coordinators" }, // Future
];

export default function SettingsLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const pathname = usePathname();

    return (
        <div className="flex flex-col lg:flex-row gap-6 min-h-full">
            {/* Settings Sidebar */}
            <motion.aside
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="lg:w-64 flex-shrink-0"
            >
                <div className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border border-slate-800 rounded-xl p-4">
                    <h2 className="text-lg font-semibold text-white mb-4 px-2">
                        Instellingen
                    </h2>
                    <nav className="space-y-1">
                        {settingsNav.map((item) => {
                            const isActive = pathname === item.href;
                            return (
                                <Link key={item.href} href={item.href}>
                                    <Button
                                        variant={isActive ? "secondary" : "ghost"}
                                        className={`w-full justify-start h-10 ${isActive
                                                ? "bg-gradient-to-r from-purple-600/20 to-pink-600/20 border border-purple-500/30 text-white"
                                                : "text-slate-400 hover:text-white hover:bg-slate-800/50"
                                            }`}
                                    >
                                        <item.icon className="h-4 w-4 mr-3" />
                                        {item.label}
                                        {isActive && (
                                            <ChevronRight className="h-4 w-4 ml-auto" />
                                        )}
                                    </Button>
                                </Link>
                            );
                        })}
                    </nav>
                </div>
            </motion.aside>

            {/* Main Content */}
            <main className="flex-1">{children}</main>
        </div>
    );
}
