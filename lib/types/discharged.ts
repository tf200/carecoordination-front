// Gender enum matching backend
export type Gender = "male" | "female" | "other";

export const GenderEnum = {
  Male: "male" as Gender,
  Female: "female" as Gender,
  Other: "other" as Gender,
} as const;

// Care type enum matching backend
export type CareType =
  | "protected_living"
  | "semi_independent_living"
  | "independent_assisted_living"
  | "ambulatory_care";

export const CareTypeEnum = {
  ProtectedLiving: "protected_living" as CareType,
  SemiIndependentLiving: "semi_independent_living" as CareType,
  IndependentAssistedLiving: "independent_assisted_living" as CareType,
  AmbulatoryCare: "ambulatory_care" as CareType,
} as const;

// Discharge reason enum matching backend
export type DischargeReason =
  | "treatment_completed"
  | "terminated_by_mutual_agreement"
  | "terminated_by_client"
  | "terminated_by_provider"
  | "terminated_due_to_external_factors"
  | "other";

export const DischargeReasonEnum = {
  TreatmentCompleted: "treatment_completed" as DischargeReason,
  TerminatedByMutualAgreement: "terminated_by_mutual_agreement" as DischargeReason,
  TerminatedByClient: "terminated_by_client" as DischargeReason,
  TerminatedByProvider: "terminated_by_provider" as DischargeReason,
  TerminatedDueToExternalFactors: "terminated_due_to_external_factors" as DischargeReason,
  Other: "other" as DischargeReason,
} as const;

// Discharge status enum matching backend
export type DischargeStatus = "in_progress" | "completed";

export const DischargeStatusEnum = {
  InProgress: "in_progress" as DischargeStatus,
  Completed: "completed" as DischargeStatus,
} as const;

// Discharged client interface matching backend response
export interface DischargedClient {
  id: string;
  bsn: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: Gender;
  phoneNumber: string;
  careType: CareType;
  careStartDate: string;
  dischargeDate: string;
  dischargeStatus: DischargeStatus;
  reasonForDischarge: DischargeReason;
  coordinatorId: string;
  coordinatorFirstName: string;
  coordinatorLastName: string;
  locationId: string;
  locationName: string;
  referringOrgName: string;
  evaluationReport: string | null;
  closingReport: string | null;
}

export interface DischargeStats {
  averageDaysInCare: number;
  completedDischarges: number;
  dischargeCompletionRate: number;
  prematureDischarges: number;
  totalCount: number;
  countsByStatus: {
    in_progress: number;
    completed: number;
  };
}

// Display labels for discharge reasons (Dutch)
export const DischargeReasonLabels: Record<DischargeReason, string> = {
  treatment_completed: "Volgens Plan",
  terminated_by_mutual_agreement: "In Overeenstemming",
  terminated_by_client: "Eenzijdig Cliënt",
  terminated_by_provider: "Eenzijdig Aanbieder",
  terminated_due_to_external_factors: "Externe Omstandigheden",
  other: "Anders",
};

// Display labels for discharge status (Dutch)
export const DischargeStatusLabels: Record<DischargeStatus, string> = {
  in_progress: "In Behandeling",
  completed: "Afgerond",
};

// Display labels for care types (Dutch)
export const CareTypeLabels: Record<CareType, string> = {
  protected_living: "Beschermd Wonen",
  semi_independent_living: "Begeleid Zelfstandig Wonen",
  independent_assisted_living: "Zelfstandig Wonen met Begeleiding",
  ambulatory_care: "Ambulante Zorg",
};

// Display labels for gender (Dutch)
export const GenderLabels: Record<Gender, string> = {
  male: "Man",
  female: "Vrouw",
  other: "Anders",
};
