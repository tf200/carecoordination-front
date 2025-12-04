"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bell,
  Search,
  Sun,
  Moon,
  User,
  Mail,
  Settings,
  HelpCircle,
  ChevronDown,
  Sparkles,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

export default function Topbar() {
  const [darkMode, setDarkMode] = useState(true);
  const [notifications, setNotifications] = useState(3);

  const notificationsList = [
    { id: 1, text: "New user registered", time: "2 min ago", unread: true },
    { id: 2, text: "Project update completed", time: "1 hour ago", unread: true },
    { id: 3, text: "Security alert resolved", time: "3 hours ago", unread: false },
    { id: 4, text: "Monthly report ready", time: "1 day ago", unread: false },
  ];

  return (
    <motion.header
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="sticky top-0 z-50 flex items-center justify-between h-16 px-6 bg-gradient-to-r from-slate-900/90 to-slate-950/90 backdrop-blur-xl border-b border-slate-800"
    >
      {/* Left Section */}
      <div className="flex items-center gap-6">
        {/* Search */}
        <motion.div
          whileHover={{ scale: 1.02 }}
          className="relative hidden lg:block"
        >
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-500" />
          <Input
            placeholder="Search anything..."
            className="w-64 pl-10 bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500"
          />
        </motion.div>

        {/* Quick Stats */}
        <div className="hidden md:flex items-center gap-4">
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-purple-900/30 to-pink-900/30 rounded-lg border border-purple-500/20"
          >
            <Zap className="h-3 w-3 text-yellow-400" />
            <span className="text-sm text-white">99.9% Uptime</span>
          </motion.div>
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-blue-900/30 to-cyan-900/30 rounded-lg border border-blue-500/20"
          >
            <Sparkles className="h-3 w-3 text-blue-400" />
            <span className="text-sm text-white">AI Ready</span>
          </motion.div>
        </div>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-4">
        {/* Theme Toggle */}
        <motion.div whileTap={{ scale: 0.95 }}>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setDarkMode(!darkMode)}
            className="text-slate-400 hover:text-white hover:bg-slate-800"
          >
            {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
        </motion.div>

        {/* Notifications */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <motion.div whileTap={{ scale: 0.95 }}>
              <Button
                variant="ghost"
                size="icon"
                className="relative text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <Bell className="h-4 w-4" />
                {notifications > 0 && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-1 -right-1"
                  >
                    <Badge className="h-5 w-5 flex items-center justify-center p-0 bg-gradient-to-r from-red-500 to-pink-500 text-xs">
                      {notifications}
                    </Badge>
                  </motion.div>
                )}
              </Button>
            </motion.div>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80 bg-slate-900 border-slate-700">
            <DropdownMenuLabel className="text-white">
              <div className="flex items-center justify-between">
                <span>Notifications</span>
                <Badge 
                  variant="secondary" 
                  className="cursor-pointer text-xs hover:bg-slate-800"
                  onClick={() => setNotifications(0)}
                >
                  Mark all read
                </Badge>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-slate-700" />
            <AnimatePresence>
              {notificationsList.map((notification, index) => (
                <motion.div
                  key={notification.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <DropdownMenuItem
                    className={`flex flex-col items-start p-3 cursor-pointer hover:bg-slate-800/50 ${
                      notification.unread ? "border-l-2 border-purple-500" : ""
                    }`}
                    onClick={() => {
                      if (notification.unread) {
                        setNotifications(prev => prev - 1);
                      }
                    }}
                  >
                    <div className="flex items-start justify-between w-full">
                      <p className="text-sm text-white">{notification.text}</p>
                      {notification.unread && (
                        <div className="h-2 w-2 bg-purple-500 rounded-full" />
                      )}
                    </div>
                    <p className="text-xs text-slate-400 mt-1">{notification.time}</p>
                  </DropdownMenuItem>
                </motion.div>
              ))}
            </AnimatePresence>
            <DropdownMenuSeparator className="bg-slate-700" />
            <DropdownMenuItem className="justify-center text-slate-400 hover:text-white hover:bg-slate-800/50">
              View all notifications
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Separator orientation="vertical" className="h-6 bg-slate-700" />

        {/* User Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center gap-2 px-2 py-1 rounded-lg hover:bg-slate-800/50 cursor-pointer"
            >
              <Avatar className="h-8 w-8 border border-purple-500/30">
                <AvatarImage src="/api/placeholder/32/32" />
                <AvatarFallback className="bg-gradient-to-r from-purple-600 to-pink-600 text-white">
                  JD
                </AvatarFallback>
              </Avatar>
              <div className="hidden md:block">
                <p className="text-sm font-medium text-white">John Doe</p>
                <p className="text-xs text-slate-400">Administrator</p>
              </div>
              <ChevronDown className="h-4 w-4 text-slate-400 hidden md:block" />
            </motion.div>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 bg-slate-900 border-slate-700">
            <DropdownMenuLabel className="text-white">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium leading-none">John Doe</p>
                <p className="text-xs leading-none text-slate-400">john@example.com</p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-slate-700" />
            <DropdownMenuItem className="text-slate-300 hover:text-white hover:bg-slate-800/50 cursor-pointer">
              <User className="mr-2 h-4 w-4" />
              <span>Profile</span>
            </DropdownMenuItem>
            <DropdownMenuItem className="text-slate-300 hover:text-white hover:bg-slate-800/50 cursor-pointer">
              <Mail className="mr-2 h-4 w-4" />
              <span>Inbox</span>
              <Badge className="ml-auto bg-gradient-to-r from-purple-600 to-pink-600">5</Badge>
            </DropdownMenuItem>
            <DropdownMenuItem className="text-slate-300 hover:text-white hover:bg-slate-800/50 cursor-pointer">
              <Settings className="mr-2 h-4 w-4" />
              <span>Settings</span>
            </DropdownMenuItem>
            <DropdownMenuItem className="text-slate-300 hover:text-white hover:bg-slate-800/50 cursor-pointer">
              <HelpCircle className="mr-2 h-4 w-4" />
              <span>Support</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-slate-700" />
            <motion.div whileHover={{ scale: 1.02 }}>
              <DropdownMenuItem className="text-red-400 hover:text-red-300 hover:bg-red-900/20 cursor-pointer">
                <span>Log out</span>
              </DropdownMenuItem>
            </motion.div>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </motion.header>
  );
}