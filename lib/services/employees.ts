import api from '@/lib/api';
import { PaginatedResponse } from '@/lib/types/api';
import { Employee, EmployeeListParams } from '@/lib/types/employees';

/**
 * Get paginated list of employees
 * @param params - Optional query parameters for filtering and pagination
 * @returns Paginated response with employee data
 */
export async function getEmployees(
  params?: EmployeeListParams
): Promise<PaginatedResponse<Employee>> {
  const response = await api.get<PaginatedResponse<Employee>>('/employees', {
    params,
  });
  return response.data;
}
