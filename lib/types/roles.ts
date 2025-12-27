import { PaginationParams } from './api';

export interface Permission {
    id: string;
    action: string;
    resource: string;
    description: string;
    name?: string; // Derived/optional if API doesn't provide
    category?: string; // Derived/optional
}

export interface Role {
    id: string;
    name: string;
    description: string;
    permissionCount: number; // API returns this
    userCount: number; // API returns this NOT in response usually, but swagger said so.

    // UI specific (optional or computed)
    type?: "system" | "custom";
    color?: string;
}

export interface RoleListParams extends PaginationParams {
    search?: string;
}

export interface CreateRoleRequest {
    name: string;
    description: string;
    permissionIds: string[];
}

export interface UpdateRoleRequest {
    name?: string;
    description?: string;
    permissionIds?: string[];
}

export interface PermissionListParams extends PaginationParams {
    search?: string;
}
