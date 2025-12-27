import { PaginationParams } from './api';

// Employee entity matching backend ListEmployeesResponse
export interface Employee {
  id: string;
  firstName: string;
  lastName: string;
}

// Query params for employee list endpoint
export interface EmployeeListParams extends PaginationParams {
  // search is inherited from PaginationParams
}

// Request body for creating a new employee
export interface CreateEmployeeRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

// Response from GET /employees/me
export interface MyProfileResponse {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  userId: string;
}
