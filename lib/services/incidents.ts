import api from '@/lib/api';
import { PaginatedResponse, PaginationParams } from '@/lib/types/api';
import { Incident, IncidentStatus, IncidentType, IncidentSeverity } from '@/app/(dashboard)/incidenten/types';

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
  const response = await api.get<PaginatedResponse<Incident>>(
    '/incidents',
    { params }
  );
  return response.data;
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
  const response = await api.post<Incident>('/incidents', request);
  return response.data;
}
