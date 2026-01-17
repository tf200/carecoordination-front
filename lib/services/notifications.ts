import api from '@/common/api/axios';
import { PaginatedResponse } from '@/lib/types/api';
import { ApiResponse } from '@/common/types/api';
import { Notification, NotificationListParams } from '@/lib/types/notifications';

export const getNotifications = async (params?: NotificationListParams): Promise<PaginatedResponse<Notification>> => {
    const response = await api.get<ApiResponse<PaginatedResponse<Notification>>>('/notifications', {
        params,
    });
    if (!response.data.success || !response.data.data) {
        throw new Error(response.data.message || "Failed to fetch notifications");
    }
    return response.data.data;
};

export const getUnreadCount = async (): Promise<number> => {
    const response = await api.get<ApiResponse<any>>('/notifications/unread-count');
    if (!response.data.success) {
        throw new Error(response.data.message || "Failed to fetch unread count");
    }
    const data = response.data.data;
    // Handle both { count: 9 } and raw 9
    if (typeof data === 'object' && data !== null && 'count' in data) {
        return data.count;
    }
    return Number(data);
};

export const markAsRead = async (id: string): Promise<void> => {
    const response = await api.patch<ApiResponse<void>>(`/notifications/${id}/read`);
    if (!response.data.success) {
        throw new Error(response.data.message || "Failed to mark as read");
    }
};

export const markAllAsRead = async (): Promise<void> => {
    const response = await api.patch<ApiResponse<void>>('/notifications/read-all');
    if (!response.data.success) {
        throw new Error(response.data.message || "Failed to mark all as read");
    }
};

export const deleteNotification = async (id: string): Promise<void> => {
    const response = await api.delete<ApiResponse<void>>(`/notifications/${id}`);
    if (!response.data.success) {
        throw new Error(response.data.message || "Failed to delete notification");
    }
};
