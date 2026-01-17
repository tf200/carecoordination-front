import api from '@/common/api/axios';
import { PaginatedResponse } from '@/lib/types/api';
import { ApiResponse } from '@/common/types/api';
import { AuditLog, AuditLogListParams, AuditStats } from '@/lib/types/audit-logs';

/**
 * Get paginated list of audit logs with optional filters
 */
export async function getAuditLogs(params?: AuditLogListParams): Promise<PaginatedResponse<AuditLog>> {
    const response = await api.get<ApiResponse<PaginatedResponse<AuditLog>>>('/audit/logs', {
        params,
    });
    // Unwrap the ApiResponse wrapper
    if (response.data.data) {
        return response.data.data;
    }
    // Fallback: if the API returns data directly without wrapper
    return response.data as unknown as PaginatedResponse<AuditLog>;
}

/**
 * Get audit log statistics for the last 24 hours
 */
export async function getAuditStats(): Promise<AuditStats> {
    const response = await api.get<ApiResponse<AuditStats>>('/audit/stats');
    if (response.data.data) {
        return response.data.data;
    }
    // Fallback with default values
    return {
        total_logs: 0,
        read_count: 0,
        create_count: 0,
        update_count: 0,
        delete_count: 0,
        failure_count: 0,
    };
}

/**
 * Get a specific audit log entry by ID
 */
export async function getAuditLog(id: string): Promise<AuditLog> {
    const response = await api.get<ApiResponse<AuditLog>>(`/audit/logs/${id}`);
    if (!response.data.success || !response.data.data) {
        throw new Error(response.data.message || "Failed to fetch audit log");
    }
    return response.data.data;
}

