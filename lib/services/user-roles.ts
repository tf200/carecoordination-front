import api from '@/common/api/axios';
import { ApiResponse } from '@/common/types/api';
import { Role } from '@/lib/types/roles';

/**
 * Request body for assigning a role to a user
 */
export interface AssignRoleToUserRequest {
    userId: string;
    roleId: string;
}

/**
 * Assign a role to a user
 * @param data - User ID and Role ID
 */
export async function assignRoleToUser(
    data: AssignRoleToUserRequest
): Promise<void> {
    const response = await api.post<ApiResponse<void>>('/admin/user-roles', data);
    if (!response.data.success) {
        throw new Error(response.data.message || "Failed to assign role to user");
    }
}

/**
 * Remove a role from a user
 * @param data - User ID and Role ID
 */
export async function removeRoleFromUser(
    data: AssignRoleToUserRequest
): Promise<void> {
    const response = await api.delete<ApiResponse<void>>('/admin/user-roles', { data });
    if (!response.data.success) {
        throw new Error(response.data.message || "Failed to remove role from user");
    }
}

/**
 * Get the role assigned to a specific user
 * @param userId - User ID
 * @returns The role assigned to the user
 */
export async function getUserRole(userId: string): Promise<Role> {
    const response = await api.get<ApiResponse<Role>>(`/admin/user-roles/user/${userId}`);
    if (!response.data.success || !response.data.data) {
        throw new Error(response.data.message || "Failed to fetch user role");
    }
    return response.data.data;
}
