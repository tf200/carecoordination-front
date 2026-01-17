/**
 * Audit Log entry from the API
 */
export interface AuditLog {
    id: string;
    action: string;
    resource_type: string;
    resource_id: string;
    user_id: string;
    user_email: string;
    employee_id: string;
    employee_name: string;
    client_id: string;
    client_name: string;
    old_value: Record<string, unknown> | null;
    new_value: Record<string, unknown> | null;
    ip_address: string;
    user_agent: string;
    status: string;
    failure_reason: string;
    request_id: string;
    current_hash: string;
    prev_hash: string;
    sequence_number: number;
    created_at: string;
}

/**
 * Query parameters for listing audit logs
 */
export interface AuditLogListParams {
    user_id?: string;
    resource_type?: string;
    resource_id?: string;
    action?: string;
    start_date?: string;
    end_date?: string;
    page?: number;
    page_size?: number;
}

/**
 * Possible audit log actions
 */
export type AuditAction = 'read' | 'create' | 'update' | 'delete';

/**
 * Common resource types that can be audited
 */
export type AuditResourceType = 'client' | 'intake_form' | 'user' | 'role' | 'permission' | 'evaluation' | 'incident';

/**
 * Audit log statistics from the API (last 24 hours)
 */
export interface AuditStats {
    total_logs: number;
    read_count: number;
    create_count: number;
    update_count: number;
    delete_count: number;
    failure_count: number;
}
