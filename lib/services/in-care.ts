import api from '@/lib/api';
import { PaginatedResponse, PaginationParams } from '@/lib/types/api';
import { InCareClient, CareType } from '@/app/(dashboard)/inzorg/types';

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
  const response = await api.get<PaginatedResponse<InCareClient>>(
    '/clients/in-care',
    { params }
  );
  return response.data;
}
