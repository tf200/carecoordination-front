export type IntakeStatus = 'completed' | 'pending';

export interface Intake {
  id: string;
  registrationFormId: string;
  intakeDate: string; // ISO string from time.Time
  intakeTime: string;
  locationId: string;
  coordinatorId: string;
  mainProvider?: string | null;
  updatedAt: string; // ISO string from time.Time
  clientFirstName?: string | null;
  clientLastName?: string | null;
  clientBsn?: string | null;
  organizationName?: string | null;
  locationName?: string | null;
  coordinatorFirstName?: string | null;
  coordinatorLastName?: string | null;
  status: IntakeStatus;
}
