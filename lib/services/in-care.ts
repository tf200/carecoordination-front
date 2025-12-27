import api from '@/common/api/axios';
import { PaginatedResponse, PaginationParams } from '@/lib/types/api';
import { ApiResponse } from '@/common/types/api';
import { InCareClient, CareType, InCareStats, ClientGoal } from '@/app/(dashboard)/inzorg/types';

/**
 * Parameters for listing in-care clients
 */
export interface InCareClientsParams extends PaginationParams {
  care_type?: CareType;
  location_id?: string;
}

/**
 * Get paginated list of in-care clients
 * @param params - Optional query parameters for filtering and pagination
 * @returns Paginated response with in-care client data
 */
export async function getInCareClients(
  params?: InCareClientsParams
): Promise<PaginatedResponse<InCareClient>> {
  const response = await api.get<ApiResponse<PaginatedResponse<InCareClient>>>(
    '/clients/in-care',
    { params }
  );
  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || "Failed to fetch in-care clients");
  }
  return response.data.data;
}

/**
 * Get in-care statistics
 * @returns Statistics about in-care clients
 */
export async function getInCareStats(): Promise<InCareStats> {
  const response = await api.get<ApiResponse<InCareStats>>('/clients/in-care/stats');
  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || "Failed to fetch in-care stats");
  }
  return response.data.data;
}

/**
 * Get goals for a specific client
 * @param clientId - Client ID
 * @returns List of client goals
 */
export async function getClientGoals(clientId: string): Promise<ClientGoal[]> {
  const response = await api.get<ApiResponse<ClientGoal[]>>(`/clients/${clientId}/goals`);
  if (!response.data.success || !response.data.data) {
    console.error("Failed to fetch client goals:", response.data.message);
    return [];
  }
  return response.data.data;
}
