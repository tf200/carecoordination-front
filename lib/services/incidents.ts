import api from '@/common/api/axios';
import { PaginatedResponse, PaginationParams } from '@/lib/types/api';
import { ApiResponse } from '@/common/types/api';
import { Incident, IncidentStatus, IncidentType, IncidentSeverity, IncidentStats } from '@/app/(dashboard)/incidenten/types';

/**
 * Parameters for listing incidents
 */
export interface IncidentsParams extends PaginationParams {
  search?: string;
  status?: IncidentStatus;
  incidentType?: IncidentType;
  severity?: IncidentSeverity;
}

/**
 * Get paginated list of incidents
 * @param params - Optional query parameters for filtering and pagination
 * @returns Paginated response with incident data
 */
export async function getIncidents(
  params?: IncidentsParams
): Promise<PaginatedResponse<Incident>> {
  const response = await api.get<ApiResponse<PaginatedResponse<Incident>>>(
    '/incidents',
    { params }
  );
  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || "Failed to fetch incidents");
  }
  return response.data.data;
}

/**
 * Request body for creating a new incident
 */
export interface CreateIncidentRequest {
  clientId: string;
  coordinatorId: string;
  locationId: string;
  incidentDate: string; // Format: "2006-01-02" (YYYY-MM-DD)
  incidentTime: string; // Format: "HH:MM"
  incidentType: IncidentType;
  incidentSeverity: IncidentSeverity;
  incidentDescription: string;
  actionTaken: string;
  otherParties?: string;
  status: IncidentStatus;
}

/**
 * Create a new incident
 * @param request - Incident data
 * @returns The created incident
 */
export async function createIncident(
  request: CreateIncidentRequest
): Promise<Incident> {
  const response = await api.post<ApiResponse<Incident>>('/incidents', request);
  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || "Failed to create incident");
  }
  return response.data.data as Incident;
}

/**
 * Get a single incident by ID
 * @param id - Incident ID
 * @returns Incident details
 */
export async function getIncident(id: string): Promise<Incident> {
  const response = await api.get<ApiResponse<Incident>>(`/incidents/${id}`);
  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || "Failed to fetch incident details");
  }
  return response.data.data as Incident;
}

/**
 * Request body for updating an incident
 */
export interface UpdateIncidentRequest {
  actionTaken?: string;
  coordinatorId?: string;
  incidentDate?: string;
  incidentDescription?: string;
  incidentSeverity?: IncidentSeverity;
  incidentTime?: string;
  incidentType?: IncidentType;
  locationId?: string;
  otherParties?: string;
  status?: IncidentStatus;
}

/**
 * Update an existing incident
 * @param id - Incident ID
 * @param request - Updated incident data
 * @returns Success response
 */
export async function updateIncident(
  id: string,
  request: UpdateIncidentRequest
): Promise<{ success: boolean }> {
  const response = await api.patch<ApiResponse<{ success: boolean }>>(`/incidents/${id}`, request);
  if (!response.data.success) {
    throw new Error(response.data.message || "Failed to update incident");
  }
  return response.data.data || { success: true };
}

/**
 * Delete an incident
 * @param id - Incident ID
 * @returns Success response
 */
export async function deleteIncident(id: string): Promise<{ success: boolean }> {
  const response = await api.delete<ApiResponse<{ success: boolean }>>(`/incidents/${id}`);
  if (!response.data.success) {
    throw new Error(response.data.message || "Failed to delete incident");
  }
  return response.data.data || { success: true };
}

/**
 * Get incident statistics
 * @returns Statistics about incidents
 */
export async function getIncidentStats(): Promise<IncidentStats> {
  const response = await api.get<ApiResponse<IncidentStats>>('/incidents/stats');
  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || "Failed to fetch incident stats");
  }
  return response.data.data;
}
