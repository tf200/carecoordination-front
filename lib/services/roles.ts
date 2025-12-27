import api from '@/common/api/axios';
import { PaginatedResponse } from '@/lib/types/api';
import { ApiResponse } from '@/common/types/api';
import {
    Role,
    RoleListParams,
    Permission,
    CreateRoleRequest,
    UpdateRoleRequest,
    PermissionListParams,
} from '@/lib/types/roles';

/**
 * Get paginated list of roles
 */
export async function getRoles(params?: RoleListParams): Promise<PaginatedResponse<Role>> {
    const response = await api.get<ApiResponse<PaginatedResponse<Role>>>('/admin/roles', {
        params,
    });
    // Unwrap the ApiResponse wrapper
    if (response.data.data) {
        return response.data.data;
    }
    // Fallback: if the API returns data directly without wrapper
    return response.data as unknown as PaginatedResponse<Role>;
}

/**
 * Get a single role by ID
 */
export async function getRole(id: string): Promise<Role> {
    const response = await api.get<ApiResponse<Role>>(`/admin/roles/${id}`);
    if (!response.data.success || !response.data.data) {
        throw new Error(response.data.message || "Failed to fetch role");
    }
    return response.data.data;
}

/**
 * Create a new role
 */
export async function createRole(data: CreateRoleRequest): Promise<Role> {
    const response = await api.post<ApiResponse<Role>>('/admin/roles', data);
    if (!response.data.success || !response.data.data) {
        throw new Error(response.data.message || "Failed to create role");
    }
    return response.data.data;
}

/**
 * Update a role
 */
export async function updateRole(id: string, data: UpdateRoleRequest): Promise<Role> {
    // Note: permissionIds might not be handled by PUT in some APIs, 
    // but we pass them just in case or for APIs that do support it.
    const response = await api.put<ApiResponse<Role>>(`/admin/roles/${id}`, data);
    if (!response.data.success || !response.data.data) {
        throw new Error(response.data.message || "Failed to update role");
    }
    return response.data.data;
}

/**
 * Delete a role
 */
export async function deleteRole(id: string): Promise<void> {
    const response = await api.delete<ApiResponse<void>>(`/admin/roles/${id}`);
    if (!response.data.success) {
        throw new Error(response.data.message || "Failed to delete role");
    }
}

/**
 * Get paginated list of permissions
 */
export async function getPermissions(params?: PermissionListParams): Promise<PaginatedResponse<Permission>> {
    const response = await api.get<ApiResponse<PaginatedResponse<Permission>>>('/admin/permissions', {
        params,
    });
    // Unwrap the ApiResponse wrapper
    if (response.data.data) {
        return response.data.data;
    }
    // Fallback: if the API returns data directly without wrapper
    return response.data as unknown as PaginatedResponse<Permission>;
}

/**
 * Get permissions for a specific role
 */
export async function getRolePermissions(roleId: string): Promise<Permission[]> {
    const response = await api.get<ApiResponse<Permission[]>>(`/admin/roles/${roleId}/permissions`);
    if (!response.data.success || !response.data.data) {
        throw new Error(response.data.message || "Failed to fetch role permissions");
    }
    return response.data.data;
}

/**
 * Add permissions to a role
 */
export async function addRolePermissions(roleId: string, permissionIds: string[]): Promise<void> {
    // Assuming the API accepts a list of IDs in the body
    const response = await api.post<ApiResponse<void>>(`/admin/roles/${roleId}/permissions`, { permissionIds });
    if (!response.data.success) {
        throw new Error(response.data.message || "Failed to add role permissions");
    }
}

/**
 * Remove a permission from a role
 */
export async function removeRolePermission(roleId: string, permissionId: string): Promise<void> {
    const response = await api.delete<ApiResponse<void>>(`/admin/roles/${roleId}/permissions/${permissionId}`);
    if (!response.data.success) {
        throw new Error(response.data.message || "Failed to remove role permission");
    }
}
