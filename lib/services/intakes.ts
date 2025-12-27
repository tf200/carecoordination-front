import api from '@/common/api/axios';
import { PaginatedResponse } from '@/lib/types/api';
import { ApiResponse } from '@/common/types/api';
import { Intake, IntakeListParams, CreateIntakeRequest, MoveToWaitingListRequest, UpdateIntakeRequest, GetIntakeFormResponse, IntakeStats } from '@/app/(dashboard)/intakes/types';

/**
 * Get paginated list of intakes
 * @param params - Optional query parameters for filtering and pagination
 * @returns Paginated response with intake data
 */
export async function getIntakes(
  params?: IntakeListParams
): Promise<PaginatedResponse<Intake>> {
  const response = await api.get<ApiResponse<PaginatedResponse<Intake>>>('/intakes', {
    params,
  });
  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || "Failed to fetch intakes");
  }
  return response.data.data;
}

/**
 * Get a single intake by ID
 * @param id - Intake ID
 * @returns Full intake form details
 */
export async function getIntake(id: string): Promise<GetIntakeFormResponse> {
  const response = await api.get<ApiResponse<GetIntakeFormResponse>>(`/intakes/${id}`);
  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || "Failed to fetch intake");
  }
  return response.data.data;
}

/**
 * Create a new intake
 * @param data - Intake data to create
 * @returns The created intake
 */
export async function createIntake(
  data: CreateIntakeRequest
): Promise<Intake> {
  const response = await api.post<ApiResponse<Intake>>('/intakes', data);
  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || "Failed to create intake");
  }
  return response.data.data;
}

/**
 * Update an existing intake
 * @param id - Intake ID
 * @param data - Updated intake data
 * @returns The updated intake
 */
export async function updateIntake(
  id: string,
  data: UpdateIntakeRequest
): Promise<Intake> {
  const response = await api.put<ApiResponse<Intake>>(`/intakes/${id}`, data);
  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || "Failed to update intake");
  }
  return response.data.data;
}

/**
 * Move a client from intake form to waiting list
 * @param data - Intake form ID and priority
 */
export async function moveToWaitingList(
  data: MoveToWaitingListRequest
): Promise<void> {
  const response = await api.post<ApiResponse<void>>('/clients/move-to-waiting-list', data);
  if (!response.data.success) {
    throw new Error(response.data.message || "Failed to move client to waiting list");
  }
}

/**
 * Get intake statistics
 * @returns Statistics about intakes
 */
export async function getIntakeStats(): Promise<IntakeStats> {
  const response = await api.get<ApiResponse<IntakeStats>>('/intakes/stats');
  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || "Failed to fetch intake stats");
  }
  return response.data.data;
}
