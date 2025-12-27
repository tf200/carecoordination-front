import api from '@/common/api/axios';
import { PaginatedResponse, PaginationParams } from '@/lib/types/api';
import { ApiResponse } from '@/common/types/api';
import { LocationTransfer, LocationTransferStats } from '@/app/(dashboard)/doorstroom/types';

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
  const response = await api.get<ApiResponse<PaginatedResponse<LocationTransfer>>>(
    '/location-transfers',
    { params }
  );
  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || "Failed to fetch location transfers");
  }
  return response.data.data;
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
  const response = await api.post<ApiResponse<LocationTransfer>>(
    '/location-transfers',
    data
  );
  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || "Failed to create location transfer");
  }
  return response.data.data;
}

/**
 * Get a single location transfer by ID
 * @param id - Location transfer ID
 * @returns Location transfer details
 */
export async function getLocationTransfer(id: string): Promise<LocationTransfer> {
  const response = await api.get<ApiResponse<LocationTransfer>>(
    `/location-transfers/${id}`
  );
  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || "Failed to fetch location transfer");
  }
  return response.data.data;
}

/**
 * Request body for updating a location transfer
 */
export interface UpdateLocationTransferRequest {
  newCoordinatorId?: string;
  newLocationId?: string;
  reason?: string;
}

/**
 * Update a pending location transfer
 * @param id - Location transfer ID
 * @param data - Update data
 */
export async function updateLocationTransfer(
  id: string,
  data: UpdateLocationTransferRequest
): Promise<void> {
  const response = await api.put<ApiResponse<void>>(
    `/location-transfers/${id}`,
    data
  );
  if (!response.data.success) {
    throw new Error(response.data.message || "Failed to update location transfer");
  }
}

/**
 * Confirm a pending location transfer
 * @param id - Location transfer ID
 */
export async function confirmLocationTransfer(id: string): Promise<void> {
  const response = await api.post<ApiResponse<void>>(
    `/location-transfers/${id}/confirm`
  );
  if (!response.data.success) {
    throw new Error(response.data.message || "Failed to confirm location transfer");
  }
}

/**
 * Request body for refusing a location transfer
 */
export interface RefuseLocationTransferRequest {
  reason: string;
}

/**
 * Refuse a pending location transfer
 * @param id - Location transfer ID
 * @param data - Refusal data with reason
 */
export async function refuseLocationTransfer(
  id: string,
  data: RefuseLocationTransferRequest
): Promise<void> {
  const response = await api.post<ApiResponse<void>>(
    `/location-transfers/${id}/refuse`,
    data
  );
  if (!response.data.success) {
    throw new Error(response.data.message || "Failed to refuse location transfer");
  }
}

/**
 * Get location transfer statistics
 * @returns Statistics about location transfers
 */
export async function getLocationTransferStats(): Promise<LocationTransferStats> {
  const response = await api.get<ApiResponse<LocationTransferStats>>(
    '/location-transfers/stats'
  );
  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || "Failed to fetch location transfer stats");
  }
  return response.data.data;
}
