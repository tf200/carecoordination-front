import api from '@/common/api/axios';
import { ApiResponse } from '@/common/types/api';

export const getWsTicket = async (): Promise<string> => {
    const response = await api.post<ApiResponse<{ ticket: string }>>('/ws/auth');
    if (!response.data.success || !response.data.data?.ticket) {
        throw new Error(response.data.message || "Failed to get WebSocket ticket");
    }
    return response.data.data.ticket;
};
