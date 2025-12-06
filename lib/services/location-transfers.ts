import api from '@/lib/api';
import { PaginatedResponse, PaginationParams } from '@/lib/types/api';
import { LocationTransfer } from '@/app/(dashboard)/doorstroom/types';

/**
 * Parameters for listing location transfers
 */
export interface LocationTransferParams extends PaginationParams {
  // search by client name is already in PaginationParams
}

/**
 * Get paginated list of location transfers
 * @param params - Optional query parameters for filtering and pagination
 * @returns Paginated response with location transfer data
 */
export async function getLocationTransfers(
  params?: LocationTransferParams
): Promise<PaginatedResponse<LocationTransfer>> {
  const response = await api.get<PaginatedResponse<LocationTransfer>>(
    '/location-transfers',
    { params }
  );
  return response.data;
}

/**
 * Request body for creating a location transfer
 */
export interface CreateLocationTransferRequest {
  clientId: string;
  newCoordinatorId: string;
  newLocationId: string;
}

/**
 * Create a new location transfer request
 * @param data - Location transfer data
 * @returns The created location transfer
 */
export async function createLocationTransfer(
  data: CreateLocationTransferRequest
): Promise<LocationTransfer> {
  const response = await api.post<LocationTransfer>(
    '/location-transfers',
    data
  );
  return response.data;
}
