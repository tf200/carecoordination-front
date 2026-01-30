"use client";

import { useState, useEffect } from "react";
import { formatDistanceToNow } from "date-fns";
import { nl } from "date-fns/locale";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";

import { Bell, ChevronLeft, ChevronRight, CheckCircle, Clock, Trash2, Check } from "lucide-react";
import { getNotifications, markAllAsRead, markAsRead, deleteNotification } from "@/lib/services/notifications";
import { Notification } from "@/lib/types/notifications";
import { useRouter } from "next/navigation";
import withAuth from "@/common/hocs/with-auth";

function NotificationsPage() {
    const router = useRouter();
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [totalCount, setTotalCount] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [filter, setFilter] = useState<"all" | "unread" | "read">("all");

    useEffect(() => {
        fetchNotifications();
    }, [page, pageSize, filter]);

    const fetchNotifications = async () => {
        setLoading(true);
        try {
            const isRead = filter === "read" ? true : filter === "unread" ? false : undefined;
            const res = await getNotifications({ page, page_size: pageSize, is_read: isRead });

            if (res.data) {
                setNotifications(res.data);
                setTotalCount(res.totalCount);
                setTotalPages(res.totalPages);
            }
        } catch (error) {
            console.error("Failed to fetch notifications", error);
        } finally {
            setLoading(false);
        }
    };

    const handleMarkAllRead = async () => {
        try {
            await markAllAsRead();
            setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
            // Optional: refresh total unread count if we had it here
        } catch (error) {
            console.error("Failed to mark all read", error);
        }
    };

    const handleMarkAsRead = async (id: string, isRead: boolean) => {
        if (isRead) return;
        try {
            await markAsRead(id);
            setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
        } catch (error) {
            console.error("Failed to mark read", error);
        }
    };

    const handleDelete = async (id: string) => {
        try {
            await deleteNotification(id);
            setNotifications(prev => prev.filter(n => n.id !== id));
            setTotalCount(prev => prev - 1);
        } catch (error) {
            console.error("Failed to delete", error);
        }
    };

    return (
        <div className="container mx-auto py-8 max-w-4xl space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Notifications</h1>
                    <p className="text-muted-foreground mt-1">
                        View and manage your system updates and alerts.
                    </p>
                </div>
                <Badge variant="outline" className="px-3 py-1">
                    Total: {totalCount}
                </Badge>
            </div>

            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                    <CardTitle className="text-base font-medium">
                        Recent Activity
                    </CardTitle>
                    <div className="flex items-center gap-2">
                        <Select
                            value={filter}
                            onValueChange={(v: any) => setFilter(v)}
                        >
                            <SelectTrigger className="w-[140px]">
                                <SelectValue placeholder="Filter by" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All</SelectItem>
                                <SelectItem value="unread">Unread</SelectItem>
                                <SelectItem value="read">Read</SelectItem>
                            </SelectContent>
                        </Select>
                        <Button variant="outline" size="sm" onClick={fetchNotifications}>
                            Refresh
                        </Button>
                        <Button variant="outline" size="sm" onClick={handleMarkAllRead}>
                            Mark all read
                        </Button>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {loading ? (
                            Array.from({ length: 5 }).map((_, i) => (
                                <div key={i} className="flex items-center gap-4 p-4 border rounded-lg">
                                    <Skeleton className="h-10 w-10 rounded-full" />
                                    <div className="space-y-2 flex-1">
                                        <Skeleton className="h-4 w-[250px]" />
                                        <Skeleton className="h-4 w-[200px]" />
                                    </div>
                                </div>
                            ))
                        ) : notifications.length === 0 ? (
                            <div className="text-center py-12 text-muted-foreground">
                                <Bell className="mx-auto h-12 w-12 opacity-20 mb-4" />
                                <p>No notifications found.</p>
                            </div>
                        ) : (
                            notifications.map((notif) => (
                                <div
                                    key={notif.id}
                                    className={`flex gap-4 p-4 rounded-lg border transition-colors group ${!notif.is_read ? 'bg-accent/50 border-purple-500/30' : 'bg-card hover:bg-accent/20'
                                        }`}
                                >
                                    <div className={`mt-1 h-3 w-3 rounded-full shrink-0 ${!notif.is_read ? 'bg-purple-500' : 'bg-muted'
                                        }`} />

                                    <div className="flex-1 space-y-1">
                                        <div className="flex items-center justify-between">
                                            <p className={`text-sm font-medium leading-none ${!notif.is_read ? 'text-foreground' : 'text-muted-foreground'}`}>
                                                {notif.title || "Notification"}
                                            </p>
                                            <span className="text-xs text-muted-foreground whitespace-nowrap ml-2 flex items-center gap-1">
                                                <Clock className="w-3 h-3" />
                                                {notif.created_at ? formatDistanceToNow(new Date(notif.created_at), { addSuffix: true }) : ''}
                                            </span>
                                        </div>
                                        <p className="text-sm text-muted-foreground">
                                            {notif.message}
                                        </p>
                                    </div>
                                    <div className="flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        {!notif.is_read && (
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8 text-muted-foreground hover:text-primary"
                                                onClick={() => handleMarkAsRead(notif.id, false)}
                                                title="Mark as read"
                                            >
                                                <Check className="h-4 w-4" />
                                            </Button>
                                        )}
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-8 w-8 text-muted-foreground hover:text-destructive"
                                            onClick={() => handleDelete(notif.id)}
                                            title="Delete"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    {/* Pagination */}
                    {totalPages > 1 && (
                        <div className="flex items-center justify-end space-x-2 mt-6">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setPage(p => Math.max(1, p - 1))}
                                disabled={page === 1 || loading}
                            >
                                <ChevronLeft className="h-4 w-4" />
                                Previous
                            </Button>
                            <div className="text-sm text-muted-foreground">
                                Page {page} of {totalPages}
                            </div>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                disabled={page === totalPages || loading}
                            >
                                Next
                                <ChevronRight className="h-4 w-4" />
                            </Button>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
export default withAuth(NotificationsPage);
