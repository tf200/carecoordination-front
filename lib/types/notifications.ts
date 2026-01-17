export interface Notification {
    id: string;
    title: string;
    message: string;
    type: string;
    priority: string;
    is_read: boolean;
    read_at?: string;
    resource_id?: string;
    resource_type?: string;
    created_at: string;
}

export interface NotificationListParams {
    page?: number;
    page_size?: number;
    is_read?: boolean;
}
