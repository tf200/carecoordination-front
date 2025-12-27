import api from '@/common/api/axios';
import { PaginatedResponse } from '@/lib/types/api';
import { ApiResponse } from '@/common/types/api';
import {
  Registration,
  RegistrationListParams,
  ReferringOrganization,
  ReferringOrgListParams,
  CreateReferringOrgRequest,
  UpdateReferringOrgRequest,
  CreateRegistrationRequest,
  AttachmentResponse,
  GetRegistrationFormResponse,
  UpdateRegistrationFormRequest,
  UpdateRegistrationFormResponse,
  RegistrationStats,
  ReferringOrgStats,
} from '@/lib/types/registrations';

/**
 * Get paginated list of registrations
 * @param params - Optional query parameters for filtering and pagination
 * @returns Paginated response with registration data
 */
export async function getRegistrations(
  params?: RegistrationListParams
): Promise<PaginatedResponse<Registration>> {
  const response = await api.get<ApiResponse<PaginatedResponse<Registration>>>('/registrations', {
    params,
  });

  if (response.data.data) {
    return response.data.data;
  }

  return response.data as unknown as PaginatedResponse<Registration>;
}

/**
 * Get paginated list of referring organizations
 * @param params - Optional query parameters for search and pagination
 * @returns Paginated response with referring organization data
 */
export async function getReferringOrganizations(
  params?: ReferringOrgListParams
): Promise<PaginatedResponse<ReferringOrganization>> {
  const response = await api.get<ApiResponse<PaginatedResponse<ReferringOrganization>>>('/referring-orgs', {
    params,
  });

  if (response.data.data) {
    return response.data.data;
  }

  return response.data as unknown as PaginatedResponse<ReferringOrganization>;
}

/**
 * Create a new referring organization
 * @param data - Referring organization data
 * @returns The created referring organization
 */
export async function createReferringOrganization(
  data: CreateReferringOrgRequest
): Promise<ReferringOrganization> {
  const response = await api.post<ApiResponse<ReferringOrganization>>('/referring-orgs', data);
  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || "Failed to create referring organization");
  }
  return response.data.data;
}

/**
 * Upload an attachment file
 * @param file - The file to upload
 * @returns The attachment response with id
 */
export async function uploadAttachment(file: File): Promise<AttachmentResponse> {
  const formData = new FormData();
  formData.append('file', file);

  const response = await api.post<ApiResponse<AttachmentResponse | string>>('/attachments', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  if (!response.data) {
    throw new Error("Failed to upload attachment");
  }

  const data = response.data;
  // Handle case where API returns just the ID string
  if (typeof data === 'string') {
    return { id: data };
  }
  // Handle case where API returns object { id: "..." }
  return data as unknown as AttachmentResponse;
}

/**
 * Create a new registration
 * @param data - Registration data
 * @returns The created registration
 */
export async function createRegistration(
  data: CreateRegistrationRequest
): Promise<Registration> {
  const { attachmentIds, ...rest } = data;
  const payload = {
    ...rest,
    attachment_ids: attachmentIds
  };

  const response = await api.post<ApiResponse<Registration>>('/registrations', payload);
  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || "Failed to create registration");
  }
  return response.data.data;
}

/**
 * Get a single registration by ID
 * @param id - Registration ID
 * @returns The registration form details
 */
export async function getRegistration(id: string): Promise<GetRegistrationFormResponse> {
  const response = await api.get<ApiResponse<GetRegistrationFormResponse & { attachment_ids?: string[] }>>(`/registrations/${id}`);
  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || "Failed to fetch registration");
  }

  // Map snake_case attachment_ids to camelCase attachmentIds if present
  const data = response.data.data;
  if (data.attachment_ids && !data.attachmentIds) {
    data.attachmentIds = data.attachment_ids;
  }

  return data;
}

/**
 * Update an existing registration
 * @param id - Registration ID
 * @param data - Updated registration data
 * @returns The update response with ID
 */
export async function updateRegistration(
  id: string,
  data: UpdateRegistrationFormRequest
): Promise<UpdateRegistrationFormResponse> {
  const { attachmentIds, ...rest } = data;
  const payload = {
    ...rest,
    attachment_ids: attachmentIds
  };

  const response = await api.put<ApiResponse<UpdateRegistrationFormResponse>>(`/registrations/${id}`, payload);
  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || "Failed to update registration");
  }
  return response.data.data;
}

/**
 * Delete a registration (soft delete)
 * @param id - Registration ID
 */
export async function deleteRegistration(id: string): Promise<void> {
  const response = await api.delete<ApiResponse<void>>(`/registrations/${id}`);
  if (!response.data.success) {
    throw new Error(response.data.message || "Failed to delete registration");
  }
}

/**
 * Update an existing referring organization
 * @param id - Referring organization ID
 * @param data - Updated data
 * @returns The updated referring organization
 */
export async function updateReferringOrganization(
  id: string,
  data: UpdateReferringOrgRequest
): Promise<ReferringOrganization> {
  const response = await api.put<ApiResponse<ReferringOrganization>>(`/referring-orgs/${id}`, data);
  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || "Failed to update referring organization");
  }
  return response.data.data;
}

/**
 * Get registration statistics
 * @returns Statistics about registrations
 */
export async function getRegistrationStats(): Promise<RegistrationStats> {
  const response = await api.get<ApiResponse<RegistrationStats>>('/registrations/stats');
  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || "Failed to fetch registration stats");
  }
  return response.data.data;
}

/**
 * Get referring organization statistics
 * @returns Statistics about referring organizations
 */
export async function getReferringOrgStats(): Promise<ReferringOrgStats> {
  const response = await api.get<ApiResponse<ReferringOrgStats>>('/referring-orgs/stats');
  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || "Failed to fetch referring organization stats");
  }
  return response.data.data;
}
