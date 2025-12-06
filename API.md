Registrations Listing API Integration
Implementing the first data-fetching API for the aanmeldingen page and establishing a documented pattern for API services throughout the app.

Proposed Changes
API Types Layer
[NEW] 
api.ts
Common API response types used across all endpoints:

// Standard paginated response structure
export interface PaginatedResponse<T> {
  data: T[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}
// Standard query params for list endpoints
export interface PaginationParams {
  page?: number;
  page_size?: number;
  search?: string;
}
[NEW] 
registrations.ts
Types for the registrations feature:

export type RegistrationStatus = 'completed' | 'pending';
export interface Registration {
  id: string;
  firstName: string;
  lastName: string;
  bsn: string;
  dateOfBirth: string;
  refferingOrgId: string | null;
  orgName: string | null;
  orgContactPerson: string | null;
  orgPhoneNumber: string | null;
  orgEmail: string | null;
  careType: string;
  registrationDate: string;
  registrationReason: string;
  additionalNotes: string | null;
  numberOfAttachments: number;
  status: RegistrationStatus;
}
export interface RegistrationListParams extends PaginationParams {
  status?: RegistrationStatus;
}
API Services Layer
[NEW] 
registrations.ts
Service module for registration API calls following the established pattern:

import api from '@/lib/api';
import { PaginatedResponse } from '@/lib/types/api';
import { Registration, RegistrationListParams } from '@/lib/types/registrations';
// Get paginated list of registrations
export async function getRegistrations(
  params?: RegistrationListParams
): Promise<PaginatedResponse<Registration>> {
  const response = await api.get<PaginatedResponse<Registration>>('/registrations', {
    params,
  });
  return response.data;
}
Page Integration
[MODIFY] 
page.tsx
Update 
StatusFilter
 type and statusConfig to only include completed and pending
Remove 
generateDummyData
 function
Add state for loading, error, and pagination
Add useEffect hook to fetch registrations from API
Handle loading and error states
Add pagination controls
API Pattern Documentation
The app follows this structure for API integration:

lib/
├── api.ts              # Axios instance with auth interceptors
├── auth.ts             # Token management
├── types/
│   ├── api.ts          # Common API types (pagination, responses)
│   └── [feature].ts    # Feature-specific types
└── services/
    └── [feature].ts    # API service functions for each feature
Conventions:

Types are defined in lib/types/
API calls use the 
api
 instance from 
lib/api.ts
 (handles auth automatically)
Service functions return the response data directly
Query params use snake_case (matching backend)
Response/entity properties use camelCase (matching Go JSON tags)
Verification Plan
Manual Testing
Run npm run dev
Log in to the application
Navigate to /aanmeldingen
Verify:
Page shows loading state initially
Data loads from API (check Network tab for /registrations call)
Status filter shows only "Alle", "In behandeling" (pending), "Voltooid" (completed)
Search functionality works
Cards display correct data from API response
NOTE

If the backend returns no data or errors, the page should handle this gracefully with appropriate error/empty states.