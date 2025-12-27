import { PaginationParams } from '@/lib/types/api';

export type IntakeStatus = 'completed' | 'pending';

export interface Intake {
  id: string;
  registrationFormId: string;
  intakeDate: string; // ISO string from time.Time
  intakeTime: string;
  locationId: string;
  locationName: string;
  coordinatorId: string;
  coordinatorFirstName: string;
  coordinatorLastName: string;
  mainProvider: string;
  organizationName: string;
  clientFirstName: string;
  clientLastName: string;
  clientBsn: string;
  status: IntakeStatus;
  updatedAt: string; // ISO string from time.Time
}

// Query params for intake list endpoint
export interface IntakeListParams extends PaginationParams {
  // search is inherited from PaginationParams
}

// Goal DTO for intake forms
export interface GoalDTO {
  id?: string;
  title: string;
  description?: string;
}

// Create intake request matching backend CreateIntakeFormRequest
export interface CreateIntakeRequest {
  registrationFormId: string;
  intakeDate: string; // ISO date string
  intakeTime: string;
  locationId: string;
  coordinatorId: string;
  mainProvider?: string;
  familySituation?: string;
  focusAreas?: string;
  goals?: GoalDTO[];
  limitations?: string;
  notes?: string;
  evaluationIntervalWeeks?: number;
}

// Waiting list priority enum
export type WaitingListPriority = 'low' | 'normal' | 'high';

// Move to waiting list request
export interface MoveToWaitingListRequest {
  intakeFormId: string;
  waitingListPriority: WaitingListPriority;
}

// Update intake request matching backend UpdateIntakeFormRequest
export interface UpdateIntakeRequest {
  intakeDate?: string;
  intakeTime?: string;
  locationId?: string;
  coordinatorId?: string;
  mainProvider?: string;
  familySituation?: string;
  focusAreas?: string;
  goals?: GoalDTO[];
  limitations?: string;
  notes?: string;
  evaluationIntervalWeeks?: number;
  status?: IntakeStatus;
}

// Full intake form response (GET /intakes/{id})
export interface GetIntakeFormResponse extends Intake {
  familySituation: string;
  focusAreas: string;
  goals: GoalDTO[];
  limitations: string;
  notes: string;
  evaluationIntervalWeeks?: number;
  hasClient?: boolean;
  careType?: string;
  clientEmail?: string;
  clientPhone?: string;
  clientDateOfBirth?: string;
  clientGender?: string;
}

export interface IntakeStats {
  conversionPercentage: number;
  pendingCount: number;
  totalCount: number;
}
