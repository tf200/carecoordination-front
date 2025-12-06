import api from '@/lib/api';
import { PaginatedResponse } from '@/lib/types/api';
import {
  Registration,
  RegistrationListParams,
  ReferringOrganization,
  ReferringOrgListParams,
  CreateReferringOrgRequest,
  CreateRegistrationRequest,
  AttachmentResponse,
} from '@/lib/types/registrations';

/**
 * Get paginated list of registrations
 * @param params - Optional query parameters for filtering and pagination
 * @returns Paginated response with registration data
 */
export async function getRegistrations(
  params?: RegistrationListParams
): Promise<PaginatedResponse<Registration>> {
  const response = await api.get<PaginatedResponse<Registration>>('/registrations', {
    params,
  });
  return response.data;
}

/**
 * Get paginated list of referring organizations
 * @param params - Optional query parameters for search and pagination
 * @returns Paginated response with referring organization data
 */
export async function getReferringOrganizations(
  params?: ReferringOrgListParams
): Promise<PaginatedResponse<ReferringOrganization>> {
  const response = await api.get<PaginatedResponse<ReferringOrganization>>('/referring-orgs', {
    params,
  });
  return response.data;
}

/**
 * Create a new referring organization
 * @param data - Referring organization data
 * @returns The created referring organization
 */
export async function createReferringOrganization(
  data: CreateReferringOrgRequest
): Promise<ReferringOrganization> {
  const response = await api.post<ReferringOrganization>('/referring-orgs', data);
  return response.data;
}

/**
 * Upload an attachment file
 * @param file - The file to upload
 * @returns The attachment response with id
 */
export async function uploadAttachment(file: File): Promise<AttachmentResponse> {
  const formData = new FormData();
  formData.append('file', file);

  const response = await api.post<AttachmentResponse>('/attachments', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
}

/**
 * Create a new registration
 * @param data - Registration data
 * @returns The created registration
 */
export async function createRegistration(
  data: CreateRegistrationRequest
): Promise<Registration> {
  const response = await api.post<Registration>('/registrations', data);
  return response.data;
}
