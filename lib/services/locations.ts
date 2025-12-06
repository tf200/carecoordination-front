import api from '@/lib/api';
import { PaginatedResponse } from '@/lib/types/api';
import { Location, LocationListParams, CreateLocationRequest } from '@/lib/types/locations';

/**
 * Get paginated list of locations
 * @param params - Optional query parameters for filtering and pagination
 * @returns Paginated response with location data
 */
export async function getLocations(
  params?: LocationListParams
): Promise<PaginatedResponse<Location>> {
  const response = await api.get<PaginatedResponse<Location>>('/locations', {
    params,
  });
  return response.data;
}

/**
 * Create a new location
 * @param data - Location data to create
 * @returns The created location
 */
export async function createLocation(
  data: CreateLocationRequest
): Promise<Location> {
  const response = await api.post<Location>('/locations', data);
  return response.data;
}
