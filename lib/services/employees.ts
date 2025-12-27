import api from '@/common/api/axios';
import { PaginatedResponse } from '@/lib/types/api';
import { ApiResponse } from '@/common/types/api';
import { Employee, EmployeeListParams, CreateEmployeeRequest, MyProfileResponse } from '@/lib/types/employees';

/**
 * Get paginated list of employees
 * @param params - Optional query parameters for filtering and pagination
 * @returns Paginated response with employee data
 */
export async function getEmployees(
  params?: EmployeeListParams
): Promise<PaginatedResponse<Employee>> {
  const response = await api.get<ApiResponse<PaginatedResponse<Employee>>>('/employees', {
    params,
  });
  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || "Failed to fetch employees");
  }
  return response.data.data;
}

/**
 * Create a new employee
 * @param data - Employee data to create
 * @returns The created employee
 */
export async function createEmployee(
  data: CreateEmployeeRequest
): Promise<Employee> {
  const response = await api.post<ApiResponse<Employee>>('/employees', data);
  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || "Failed to create employee");
  }
  return response.data.data;
}

/**
 * Get the employee profile of the currently authenticated user
 * @returns The logged-in user's employee profile
 */
export async function getMyProfile(): Promise<MyProfileResponse> {
  const response = await api.get<ApiResponse<MyProfileResponse>>('/employees/me');
  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || "Failed to fetch profile");
  }
  return response.data.data;
}
