import api from '@/lib/api';
import { PaginatedResponse, PaginationParams } from '@/lib/types/api';
import { DischargedClient, DischargeStatus, DischargeReason } from '@/lib/types/discharged';

/**
 * Parameters for listing discharged clients
 */
export interface DischargedClientsParams extends PaginationParams {
  dischargeStatus?: DischargeStatus;
}

/**
 * Get paginated list of discharged clients
 * @param params - Optional query parameters for filtering and pagination
 * @returns Paginated response with discharged client data
 */
export async function getDischargedClients(
  params?: DischargedClientsParams
): Promise<PaginatedResponse<DischargedClient>> {
  const response = await api.get<PaginatedResponse<DischargedClient>>(
    '/clients/discharged',
    { params }
  );
  return response.data;
}

/**
 * Request body for starting discharge process
 */
export interface StartDischargeRequest {
  dischargeDate: string; // Format: "2006-01-02" (YYYY-MM-DD)
  reasonForDischarge: DischargeReason;
}

/**
 * Start discharge process for a client
 * Client remains in care with discharge_status = in_progress
 * @param clientId - ID of the in-care client
 * @param request - Discharge date and reason
 */
export async function startDischarge(
  clientId: string,
  request: StartDischargeRequest
): Promise<void> {
  await api.post(`/clients/${clientId}/start-discharge`, request);
}

/**
 * Request body for completing discharge process
 */
export interface CompleteDischargeRequest {
  closingReport: string;
  evaluationReport: string;
  dischargeAttachmentIds?: string[];
}

/**
 * Complete the discharge process for a client
 * Requires closing and evaluation reports. Client status changes to discharged.
 * @param clientId - ID of the client with discharge in progress
 * @param request - Reports and optional attachments
 */
export async function completeDischarge(
  clientId: string,
  request: CompleteDischargeRequest
): Promise<void> {
  await api.post(`/clients/${clientId}/complete-discharge`, request);
}
