"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  FileText,
  Calendar,
  Settings,
  HelpCircle,
  LogOut,
  Bell,
  Search,
  ChevronLeft,
  ChevronRight,
  Home,
  BarChart3,
  CreditCard,
  Cloud,
  Zap,
  Sparkles,
  Stethoscope,
  HeartPulse,
  TrendingUp,
  DoorOpen,
  AlertTriangle,
  Building,
  BarChart,
  ClipboardCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const navItems = [
  // { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard", badge: null },
  { icon: Calendar, label: "Agenda", href: "/agenda", badge: null },
  { icon: Home, label: "Aanmeldingen", href: "/aanmeldingen", badge: "3" },
  { icon: FileText, label: "Intake", href: "/intakes", badge: null },
  { icon: Calendar, label: "Wachtlijst", href: "/wachtlijst", badge: null },
  { icon: Stethoscope, label: "In Zorg (contracten)", href: "/inzorg", badge: null },
  { icon: ClipboardCheck, label: "Evaluaties", href: "/evaluaties", badge: null },
  { icon: TrendingUp, label: "Doorstroom", href: "/doorstroom", badge: null },
  { icon: DoorOpen, label: "Uitstroom", href: "/uitstroom", badge: null },
  { icon: AlertTriangle, label: "MIC meldingen (incidenten)", href: "/incidenten", badge: null },
  { icon: Building, label: "Netwerkpartners (Hoofdaanbieders en verwijzers)", href: "/hoofdaanbieder", badge: null },
  { icon: Users, label: "Capaciteit", href: "/capaciteit", badge: null },
  // { icon: BarChart, label: "Rapportages", href: "/rapportages", badge: null },
];

const quickActions = [
  { icon: Zap, label: "Quick Report", color: "text-yellow-400" },
  { icon: Cloud, label: "Cloud Sync", color: "text-blue-400" },
  { icon: Sparkles, label: "AI Assistant", color: "text-purple-400" },
];

export default function Sidebar() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [activeItem, setActiveItem] = useState("/dashboard");
  const pathname = usePathname();

  return (
    <motion.aside
      initial={{ x: -100, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className={`flex flex-col h-screen bg-gradient-to-b from-slate-900/90 to-slate-950/90 backdrop-blur-xl border-r border-slate-800 transition-all duration-300 ${isCollapsed ? "w-20" : "w-64"
        }`}
    >
      {/* Logo Section */}
      <div className="p-6 border-b border-slate-800">
        <div className="flex items-center justify-between">
          {!isCollapsed ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center gap-3"
            >
              <div className="p-3 bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl">
                <HeartPulse className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-white to-purple-200 bg-clip-text text-transparent">
                  Zorgcoördinatie
                </h1>
                <p className="text-xs text-slate-500">Enterprise Suite</p>
              </div>
            </motion.div>
          ) : (
            <div className="flex justify-center w-full">
              <div className="p-3 bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl">
                <HeartPulse className="h-6 w-6 text-white" />
              </div>
            </div>
          )}
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsCollapsed(!isCollapsed)}
                  className="h-8 w-8 text-slate-400 hover:text-white hover:bg-slate-800"
                >
                  {isCollapsed ? (
                    <ChevronRight className="h-4 w-4" />
                  ) : (
                    <ChevronLeft className="h-4 w-4" />
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>{isCollapsed ? "Expand" : "Collapse"} sidebar</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </div>

      {/* User Profile */}
      <div className="p-6 border-b border-slate-800">
        <div className={`flex ${isCollapsed ? "justify-center" : "gap-3"} items-center`}>
          <Avatar className="h-10 w-10 border-2 border-purple-500/20">
            <AvatarImage src="/api/placeholder/40/40" />
            <AvatarFallback className="bg-gradient-to-r from-purple-600 to-pink-600 text-white">
              JD
            </AvatarFallback>
          </Avatar>
          {!isCollapsed && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex-1 overflow-hidden"
            >
              <h3 className="font-semibold text-white truncate">John Doe</h3>
              <p className="text-xs text-slate-400 truncate">Admin </p>
            </motion.div>
          )}
        </div>
      </div>

      {/* Quick Actions
      {!isCollapsed && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 mx-4 my-2 bg-gradient-to-r from-purple-900/20 to-pink-900/20 rounded-xl border border-purple-500/20"
        >
          <p className="text-xs font-medium text-slate-300 mb-2">Quick Actions</p>
          <div className="space-y-2">
            {quickActions.map((action, index) => (
              <Button
                key={index}
                variant="ghost"
                className="w-full justify-start h-8 text-xs hover:bg-slate-800/50"
              >
                <action.icon className={`h-3 w-3 mr-2 ${action.color}`} />
                {action.label}
              </Button>
            ))}
          </div>
        </motion.div>
      )} */}

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {navItems.map((item, index) => {
          const isActive = pathname === item.href;
          return (
            <TooltipProvider key={item.href}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Link href={item.href}>
                      <Button
                        variant={isActive ? "secondary" : "ghost"}
                        className={`w-full justify-start h-10 mb-1 relative overflow-hidden ${isActive
                          ? "bg-gradient-to-r from-purple-600/20 to-pink-600/20 border border-purple-500/30 text-white"
                          : "text-slate-400 hover:text-white hover:bg-slate-800/50"
                          } ${isCollapsed ? "px-2" : "px-3"}`}
                      >
                        <div className="relative flex items-center">
                          <item.icon className="h-4 w-4" />
                          {isActive && (
                            <motion.div
                              layoutId="activeIndicator"
                              className="absolute -left-2 w-1 h-6 bg-gradient-to-b from-purple-400 to-pink-400 rounded-full"
                            />
                          )}
                          {!isCollapsed && (
                            <motion.span
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              className="ml-3 text-sm"
                            >
                              {item.label}
                            </motion.span>
                          )}
                        </div>
                        {item.badge && !isCollapsed && (
                          <Badge className="ml-auto bg-gradient-to-r from-purple-600 to-pink-600 text-xs">
                            {item.badge}
                          </Badge>
                        )}
                      </Button>
                    </Link>
                  </motion.div>
                </TooltipTrigger>
                {isCollapsed && (
                  <TooltipContent side="right">
                    <p>{item.label}</p>
                    {item.badge && (
                      <Badge className="ml-2 bg-gradient-to-r from-purple-600 to-pink-600 text-xs">
                        {item.badge}
                      </Badge>
                    )}
                  </TooltipContent>
                )}
              </Tooltip>
            </TooltipProvider>
          );
        })}
      </nav>

      {/* Bottom Section */}
      <div className="p-4 border-t border-slate-800 space-y-2">
        {/* {!isCollapsed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="px-3 py-2 bg-slate-800/30 rounded-lg"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-400">Storage</p>
                <p className="text-sm text-white">75% used</p>
              </div>
              <Button size="sm" variant="ghost" className="h-6 text-xs">
                Upgrade
              </Button>
            </div>
            <div className="mt-2 h-1 bg-slate-800 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: "75%" }}
                transition={{ duration: 1, delay: 0.5 }}
                className="h-full bg-gradient-to-r from-purple-500 to-pink-500"
              />
            </div>
          </motion.div>
        )} */}

        <Separator className="bg-slate-800" />

        <div className="space-y-1">
          <Link href="/settings/roles">
            <Button
              variant={pathname.startsWith("/settings") ? "secondary" : "ghost"}
              className={`w-full justify-start ${pathname.startsWith("/settings")
                ? "bg-gradient-to-r from-purple-600/20 to-pink-600/20 border border-purple-500/30 text-white"
                : "text-slate-400 hover:text-white hover:bg-slate-800/50"
                } ${isCollapsed ? "px-2" : "px-3"}`}
            >
              <Settings className="h-4 w-4" />
              {!isCollapsed && <span className="ml-3 text-sm">Instellingen</span>}
            </Button>
          </Link>
          <Button
            variant="ghost"
            className={`w-full justify-start text-slate-400 hover:text-white hover:bg-slate-800/50 ${isCollapsed ? "px-2" : "px-3"
              }`}
          >
            <HelpCircle className="h-4 w-4" />
            {!isCollapsed && <span className="ml-3 text-sm">Help & Support</span>}
          </Button>
          <Button
            variant="ghost"
            className={`w-full justify-start text-red-400 hover:text-red-300 hover:bg-red-900/20 ${isCollapsed ? "px-2" : "px-3"
              }`}
          >
            <LogOut className="h-4 w-4" />
            {!isCollapsed && <span className="ml-3 text-sm">Logout</span>}
          </Button>
        </div>
      </div>
    </motion.aside>
  );
}