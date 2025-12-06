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
