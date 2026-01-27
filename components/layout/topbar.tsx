"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { formatDistanceToNow } from "date-fns";
import { nl } from "date-fns/locale"; // Dutch locale if appropriate
import { getNotifications, markAllAsRead, markAsRead, getUnreadCount } from "@/lib/services/notifications";
import { Notification } from "@/lib/types/notifications";
import { useWebSocket } from "@/lib/hooks/use-websocket";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "next-themes";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/auth/use-auth";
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
  Monitor,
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
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [notificationsList, setNotificationsList] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const { lastMessage } = useWebSocket();
  const router = useRouter();
  const { logout } = useAuth({ autoFetch: false });

  const handleLogout = async () => {
    try {
      await logout({ displayProgress: true, displaySuccess: true });
      router.push("/login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  // Prevent hydration mismatch
  useEffect(() => {
    setMounted(true);
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const [res, unread] = await Promise.all([
        getNotifications({ page: 1, page_size: 5 }),
        getUnreadCount()
      ]);

      // Always set unread count if available
      if (typeof unread === 'number') {
        setUnreadCount(unread);
      }

      // Handle list if available
      if (res && res.data) {
        setNotificationsList(res.data);
      }
    } catch (error) {
      console.error("Failed to fetch notifications", error);
    }
  };


  const handleMarkAllRead = async () => {
    try {
      await markAllAsRead();
      setUnreadCount(0);
      setNotificationsList(prev => prev.map(n => ({ ...n, is_read: true })));
    } catch (error) {
      console.error("Failed to mark all read", error);
    }
  };

  const handleMarkAsRead = async (id: string, isRead: boolean) => {
    if (isRead) return;
    try {
      await markAsRead(id);
      setNotificationsList(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error("Failed to mark read", error);
    }
  };

  // Handle Realtime updates
  useEffect(() => {
    if (!lastMessage) return;
    try {
      const event = JSON.parse(lastMessage.data);
      // Assuming event structure: { type: 'notification_created', data: Notification }
      // Adjust based on actual backend
      if (event && (event.type === 'notification' || event.title)) {
        const newNotif = event.data || event;
        setNotificationsList(prev => [newNotif, ...prev]);
        setUnreadCount(prev => prev + 1);
      }
    } catch (e) {
      // Ignore parse errors (ping/pong)
    }
  }, [lastMessage]);

  const toggleTheme = () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  };

  return (
    <motion.header
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="sticky top-0 z-50 flex items-center justify-between h-16 px-6 bg-background/80 backdrop-blur-xl border-b border-border transition-colors duration-300"
    >
      {/* Left Section */}
      <div className="flex items-center gap-6">
        {/* Search */}
        <motion.div
          whileHover={{ scale: 1.02 }}
          className="relative hidden lg:block"
        >
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search anything..."
            className="w-64 pl-10 bg-muted/50 border-input text-foreground placeholder:text-muted-foreground"
          />
        </motion.div>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-4">
        {/* Theme Toggle */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <motion.div whileTap={{ scale: 0.95 }}>
              <Button
                variant="ghost"
                size="icon"
                className="text-muted-foreground hover:text-foreground hover:bg-accent"
              >
                {mounted && (
                  <>
                    {resolvedTheme === "dark" ? (
                      <Moon className="h-4 w-4" />
                    ) : (
                      <Sun className="h-4 w-4" />
                    )}
                  </>
                )}
              </Button>
            </motion.div>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-40 bg-popover border-border">
            <DropdownMenuItem
              onClick={() => setTheme("light")}
              className={`cursor-pointer ${theme === "light" ? "bg-accent" : ""} text-muted-foreground hover:text-foreground hover:bg-accent`}
            >
              <Sun className="mr-2 h-4 w-4" />
              <span>Light</span>
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => setTheme("dark")}
              className={`cursor-pointer ${theme === "dark" ? "bg-accent" : ""} text-muted-foreground hover:text-foreground hover:bg-accent`}
            >
              <Moon className="mr-2 h-4 w-4" />
              <span>Dark</span>
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => setTheme("system")}
              className={`cursor-pointer ${theme === "system" ? "bg-accent" : ""} text-muted-foreground hover:text-foreground hover:bg-accent`}
            >
              <Monitor className="mr-2 h-4 w-4" />
              <span>System</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Notifications */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <motion.div whileTap={{ scale: 0.95 }}>
              <Button
                variant="ghost"
                size="icon"
                className="relative text-muted-foreground hover:text-foreground hover:bg-accent overflow-visible"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-1 -right-1 z-10"
                  >
                    <Badge className="h-5 w-5 flex items-center justify-center p-0 bg-gradient-to-r from-red-500 to-pink-500 text-xs text-white border-white">
                      {unreadCount}
                    </Badge>
                  </motion.div>
                )}
              </Button>
            </motion.div>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80 bg-popover border-border">
            <DropdownMenuLabel className="text-foreground">
              <div className="flex items-center justify-between">
                <span>Notifications</span>
                <Badge
                  variant="secondary"
                  className="cursor-pointer text-xs hover:bg-accent"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleMarkAllRead();
                  }}
                >
                  Mark all read
                </Badge>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-border" />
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
                    className={`flex flex-col items-start p-3 cursor-pointer hover:bg-accent ${!notification.is_read ? "border-l-2 border-purple-500" : ""
                      }`}
                    onClick={(e) => {
                      e.preventDefault(); // Keep menu open? Or let it close. 
                      // Usually clicking a notification navigates. 
                      // If we just mark read, we might want to stay or close.
                      // User request: "Mark notification as read".
                      // I'll mark read and let it close (default behavior of DropdownMenuItem).
                      handleMarkAsRead(notification.id, notification.is_read);
                    }}
                  >
                    <div className="flex items-start justify-between w-full">
                      <p className="text-sm text-foreground">{notification.title || notification.message}</p>
                      {!notification.is_read && (
                        <div className="h-2 w-2 bg-purple-500 rounded-full" />
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {notification.created_at ? formatDistanceToNow(new Date(notification.created_at), { addSuffix: true }) : ''}
                    </p>
                  </DropdownMenuItem>
                </motion.div>
              ))}
            </AnimatePresence>
            <DropdownMenuSeparator className="bg-border" />
            <DropdownMenuItem asChild className="justify-center text-muted-foreground hover:text-foreground hover:bg-accent cursor-pointer">
              <Link href="/notifications">
                View all notifications
              </Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Separator orientation="vertical" className="h-6 bg-border" />

        {/* User Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center gap-2 px-2 py-1 rounded-lg hover:bg-accent cursor-pointer"
            >
              <Avatar className="h-8 w-8 border border-purple-500/30">
                <AvatarImage src="/api/placeholder/32/32" />
                <AvatarFallback className="bg-gradient-to-r from-purple-600 to-pink-600 text-white">
                  JD
                </AvatarFallback>
              </Avatar>
              <div className="hidden md:block">
                <p className="text-sm font-medium text-foreground">John Doe</p>
                <p className="text-xs text-muted-foreground">Administrator</p>
              </div>
              <ChevronDown className="h-4 w-4 text-muted-foreground hidden md:block" />
            </motion.div>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 bg-popover border-border">
            <DropdownMenuLabel className="text-foreground">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium leading-none">John Doe</p>
                <p className="text-xs leading-none text-muted-foreground">john@example.com</p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-border" />
            <DropdownMenuItem asChild className="text-muted-foreground hover:text-foreground hover:bg-accent cursor-pointer">
              <Link href="/profile" className="flex items-center w-full">
                <User className="mr-2 h-4 w-4" />
                <span>Profile</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem className="text-muted-foreground hover:text-foreground hover:bg-accent cursor-pointer">
              <Mail className="mr-2 h-4 w-4" />
              <span>Inbox</span>
              <Badge className="ml-auto bg-gradient-to-r from-purple-600 to-pink-600">5</Badge>
            </DropdownMenuItem>
            <DropdownMenuItem className="text-muted-foreground hover:text-foreground hover:bg-accent cursor-pointer">
              <Settings className="mr-2 h-4 w-4" />
              <span>Settings</span>
            </DropdownMenuItem>
            <DropdownMenuItem className="text-muted-foreground hover:text-foreground hover:bg-accent cursor-pointer">
              <HelpCircle className="mr-2 h-4 w-4" />
              <span>Support</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-border" />
            <DropdownMenuItem
              className="text-red-500 dark:text-red-400 hover:text-red-600 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/20 cursor-pointer"
              onClick={handleLogout}
            >
              <span>Log out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </motion.header>
  );
}