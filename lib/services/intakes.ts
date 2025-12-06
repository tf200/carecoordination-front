import api from '@/lib/api';
import { PaginatedResponse } from '@/lib/types/api';
import { Intake, IntakeListParams, CreateIntakeRequest, MoveToWaitingListRequest } from '@/app/(dashboard)/intakes/types';

/**
 * Get paginated list of intakes
 * @param params - Optional query parameters for filtering and pagination
 * @returns Paginated response with intake data
 */
export async function getIntakes(
  params?: IntakeListParams
): Promise<PaginatedResponse<Intake>> {
  const response = await api.get<PaginatedResponse<Intake>>('/intakes', {
    params,
  });
  return response.data;
}

/**
 * Create a new intake
 * @param data - Intake data to create
 * @returns The created intake
 */
export async function createIntake(
  data: CreateIntakeRequest
): Promise<Intake> {
  const response = await api.post<Intake>('/intakes', data);
  return response.data;
}

/**
 * Move a client from intake form to waiting list
 * @param data - Intake form ID and priority
 */
export async function moveToWaitingList(
  data: MoveToWaitingListRequest
): Promise<void> {
  await api.post('/clients/move-to-waiting-list', data);
}
