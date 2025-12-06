import api from '@/lib/api';
import { PaginatedResponse, PaginationParams } from '@/lib/types/api';
import {
  WaitingListClient,
  CareType,
  WaitingListPriority,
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
  const response = await api.get<PaginatedResponse<WaitingListClient>>(
    '/clients/waiting-list',
    { params }
  );
  return response.data;
}
