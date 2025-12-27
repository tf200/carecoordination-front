import { PaginationParams } from './api';

// Location entity matching backend ListLocationsResponse
export interface Location {
  id: string;
  name: string;
  postalCode: string;
  address: string;
  capacity: number;
  occupied: number;
}

// Query params for location list endpoint
export interface LocationListParams extends PaginationParams {
  // search is inherited from PaginationParams
}

// Request body for creating a new location
export interface CreateLocationRequest {
  name: string;
  postalCode: string;
  address: string;
  capacity: number;
  occupied: number;
}

export interface CapacityStats {
  capacityUsed: number;
  freeCapacity: number;
  totalCapacity: number;
}
