import { PaginationParams } from './api';

// Status enum matching backend IntakeStatusEnum
export type RegistrationStatus = 'completed' | 'pending' | 'approved';

// Registration entity matching backend ListRegistrationFormsResponse
export interface Registration {
  id: string;
  firstName: string;
  lastName: string;
  bsn: string;
  gender: string;
  dateOfBirth: string; // ISO date string from Go time.Time
  refferingOrgId: string | null;
  orgName: string | null;
  orgContactPerson: string | null;
  orgPhoneNumber: string | null;
  orgEmail: string | null;
  careType: string;
  registrationDate: string; // ISO date string from Go time.Time
  registrationReason: string;
  additionalNotes: string | null;
  numberOfAttachments: number;
  status: RegistrationStatus;
  intakeCompleted: boolean;
}

// Query params for registration list endpoint
export interface RegistrationListParams extends PaginationParams {
  status?: RegistrationStatus;
  intakeCompleted?: boolean;
}

// Referring Organization types
export interface ReferringOrganization {
  id: string;
  name: string;
  contactPerson: string;
  phoneNumber: string;
  email: string;
  inCareCount?: number | null;
  waitingListCount?: number | null;
  dischargedCount?: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateReferringOrgRequest {
  name: string;
  contactPerson: string;
  phoneNumber: string;
  email: string;
}

export interface ReferringOrgListParams extends PaginationParams {
  includeCounts?: boolean;
}

// Update referring organization request
export interface UpdateReferringOrgRequest {
  name?: string;
  contactPerson?: string;
  phoneNumber?: string;
  email?: string;
}

// Create registration request
export interface CreateRegistrationRequest {
  firstName: string;
  lastName: string;
  bsn: string;
  dateOfBirth: string;
  gender: string;
  refferingOrgId: string;
  careType: string;
  registrationDate: string;
  registrationReason: string;
  additionalNotes?: string;
  attachmentIds?: string[];
}

// Attachment response
export interface AttachmentResponse {
  id: string;
}

// Get registration form response (detailed view)
export interface GetRegistrationFormResponse {
  id: string;
  firstName: string;
  lastName: string;
  bsn: string;
  gender: string;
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
  attachmentIds: string[];
  status: string | null;
  intakeCompleted: boolean;
  hasClient: boolean;
}

// Update registration form request
export interface UpdateRegistrationFormRequest {
  firstName?: string;
  lastName?: string;
  bsn?: string;
  dateOfBirth?: string;
  gender?: string;
  refferingOrgId?: string;
  careType?: string;
  registrationDate?: string;
  registrationReason?: string;
  additionalNotes?: string;
  status?: string;
  attachmentIds?: string[];
}

// Update registration form response
export interface UpdateRegistrationFormResponse {
  id: string;
}

export interface RegistrationStats {
  approvedCount: number;
  inReviewCount: number;
  totalCount: number;
}

export interface ReferringOrgStats {
  orgsWithInCareClients: number;
  orgsWithWaitlistClients: number;
  totalClientsReferred: number;
  totalOrgs: number;
}
