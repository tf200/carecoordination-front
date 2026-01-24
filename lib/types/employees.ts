import { PaginationParams } from './api';

// Employee entity matching backend ListEmployeesResponse
export interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  bsn?: string;
  clientCount?: number;
  contractHours?: number;
  contractType?: string;
  dateOfBirth?: string;
  email?: string;
  gender?: string;
  locationId?: string;
  locationName?: string;
  phoneNumber?: string;
  userId?: string;
  roleId?: string;
  roleName?: string;
}

// Query params for employee list endpoint
export interface EmployeeListParams extends PaginationParams {
  // search is inherited from PaginationParams
}

// Request body for creating a new employee (POST /employees)
export interface CreateEmployeeRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  bsn?: string;
  contractHours?: number;
  contractType?: string;
  dateOfBirth?: string;
  gender?: string;
  locationId?: string;
  phoneNumber?: string;
  role?: string;
}

// Response from GET /employees/me
export interface MyProfileResponse {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  userId: string;
}

export interface EmployeeProfile extends Employee {
  locationAddress?: string;
  locationPostalCode?: string;
}

// Request body for updating an employee (PUT /employees/{id})
export interface UpdateEmployeeRequest {
  bsn?: string;
  contractHours?: number;
  contractType?: string;
  dateOfBirth?: string;
  email?: string;
  firstName?: string;
  gender?: 'male' | 'female' | 'other';
  lastName?: string;
  locationId?: string;
  password?: string;
  phoneNumber?: string;
}
