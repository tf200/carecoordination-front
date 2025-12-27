import api from '@/common/api/axios';
import { PaginatedResponse, PaginationParams } from '@/lib/types/api';
import { ApiResponse } from '@/common/types/api';
import {
  WaitingListClient,
  CareType,
  WaitingListPriority,
  MoveClientInCareRequest,
  WaitlistStats,
} from '@/app/(dashboard)/wachtlijst/types';

/**
 * Parameters for listing waiting list clients
 */
export interface WaitingListParams extends PaginationParams {
  care_type?: CareType;
  priority?: WaitingListPriority;
}

/**
 * Get paginated list of waiting list clients
 * @param params - Optional query parameters for filtering and pagination
 * @returns Paginated response with waiting list client data
 */
export async function getWaitingListClients(
  params?: WaitingListParams
): Promise<PaginatedResponse<WaitingListClient>> {
  const response = await api.get<ApiResponse<PaginatedResponse<WaitingListClient>>>(
    '/clients/waiting-list',
    { params }
  );
  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || "Failed to fetch waiting list");
  }
  return response.data.data;
}

/**
 * Move a client from waiting list to in care
 */
export async function moveToInCare(
  id: string,
  data: MoveClientInCareRequest
): Promise<void> {
  const response = await api.post<ApiResponse<void>>(
    `/clients/${id}/move-to-care`,
    data
  );
  if (!response.data.success) {
    throw new Error(response.data.message || "Failed to move client to care");
  }
}

/**
 * Get waiting list statistics
 * @returns Statistics about waiting list clients
 */
export async function getWaitingListStats(): Promise<WaitlistStats> {
  const response = await api.get<ApiResponse<WaitlistStats>>('/clients/waiting-list/stats');
  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || "Failed to fetch waiting list stats");
  }
  return response.data.data;
}
