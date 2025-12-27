import api from '@/common/api/axios';
import { PaginatedResponse } from '@/lib/types/api';
import { ApiResponse } from '@/common/types/api';
import { Location, LocationListParams, CreateLocationRequest, CapacityStats } from '@/lib/types/locations';

/**
 * Get paginated list of locations
 * @param params - Optional query parameters for filtering and pagination
 * @returns Paginated response with location data
 */
export async function getLocations(
  params?: LocationListParams
): Promise<PaginatedResponse<Location>> {
  const response = await api.get<ApiResponse<PaginatedResponse<Location>>>('/locations', {
    params,
  });
  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || "Failed to fetch locations");
  }
  return response.data.data;
}

/**
 * Create a new location
 * @param data - Location data to create
 * @returns The created location
 */
export async function createLocation(
  data: CreateLocationRequest
): Promise<Location> {
  const response = await api.post<ApiResponse<Location>>('/locations', data);
  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || "Failed to create location");
  }
  return response.data.data;
}

/**
 * Update an existing location
 * @param id - Location ID to update
 * @param data - Updated location data
 * @returns The updated location
 */
export async function updateLocation(
  id: string,
  data: Partial<CreateLocationRequest>
): Promise<Location> {
  const response = await api.put<ApiResponse<Location>>(`/locations/${id}`, data);
  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || "Failed to update location");
  }
  return response.data.data;
}

/**
 * Delete a location
 * @param id - Location ID to delete
 */
export async function deleteLocation(id: string): Promise<void> {
  const response = await api.delete<ApiResponse<void>>(`/locations/${id}`);
  if (!response.data.success) {
    throw new Error(response.data.message || "Failed to delete location");
  }
}

/**
 * Get location capacity statistics
 * @returns Statistics about location capacity
 */
export async function getCapacityStats(): Promise<CapacityStats> {
  const response = await api.get<ApiResponse<CapacityStats>>('/locations/capacity-stats');
  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || "Failed to fetch capacity stats");
  }
  return response.data.data;
}
