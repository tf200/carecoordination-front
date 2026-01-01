// Waiting list types matching backend ListWaitingListClientsResponse

export type CareType =
  | "protected_living"
  | "semi_independent_living"
  | "independent_assisted_living"
  | "ambulatory_care";

export type Gender = "male" | "female" | "other";

export type WaitingListPriority = "low" | "normal" | "high";

export interface WaitingListClient {
  id: string;
  firstName: string;
  lastName: string;
  bsn: string;
  dateOfBirth: string;
  phoneNumber: string | null;
  gender: Gender;
  careType: CareType;
  waitingListPriority: WaitingListPriority;
  focusAreas: string | null;
  notes: string | null;
  createdAt: string;
  locationId: string;
  locationName: string;
  coordinatorId: string;
  coordinatorFirstName: string;
  coordinatorLastName: string;
  referringOrgName: string | null;
}

export interface WaitlistStats {
  averageDaysWaiting: number;
  countsByPriority: {
    high: number;
    low: number;
    normal: number;
  };
  highPriorityCount: number;
  totalCount: number;
}

// Configuration objects for UI display
export const careTypeConfig: Record<CareType, { label: string; color: string; bgColor: string }> = {
  protected_living: {
    label: "Beschermd Wonen",
    color: "text-purple-400",
    bgColor: "bg-purple-500/10",
  },
  semi_independent_living: {
    label: "Semi-zelfstandig Wonen",
    color: "text-blue-400",
    bgColor: "bg-blue-500/10",
  },
  independent_assisted_living: {
    label: "Begeleid Zelfstandig Wonen",
    color: "text-emerald-400",
    bgColor: "bg-emerald-500/10",
  },
  ambulatory_care: {
    label: "Ambulante Zorg",
    color: "text-pink-400",
    bgColor: "bg-pink-500/10",
  },
};

export const genderConfig: Record<Gender, { label: string }> = {
  male: { label: "Man" },
  female: { label: "Vrouw" },
  other: { label: "Anders" },
};

export const priorityConfig: Record<
  WaitingListPriority,
  { label: string; color: string; bgColor: string; borderColor: string }
> = {
  high: {
    label: "Hoog",
    color: "text-red-400",
    bgColor: "bg-red-500/10",
    borderColor: "border-red-500/30",
  },
  normal: {
    label: "Normaal",
    color: "text-blue-400",
    bgColor: "bg-blue-500/10",
    borderColor: "border-blue-500/30",
  },
  low: {
    label: "Laag",
    color: "text-slate-400",
    bgColor: "bg-slate-500/10",
    borderColor: "border-slate-500/30",
  },
};

// Helper functions
export const getFullName = (client: WaitingListClient): string => {
  return `${client.firstName} ${client.lastName}`;
};

export const getCoordinatorFullName = (client: WaitingListClient): string => {
  return `${client.coordinatorFirstName} ${client.coordinatorLastName}`;
};

export const getInitials = (firstName: string, lastName: string): string => {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
};

export const formatDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString("nl-NL", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

export const getDaysSinceCreated = (createdAt: string): number => {
  const created = new Date(createdAt);
  const now = new Date();
  return Math.floor((now.getTime() - created.getTime()) / (1000 * 60 * 60 * 24));
};

export interface MoveClientInCareRequest {
  careStartDate: string;
  careEndDate?: string;
  ambulatoryWeeklyHours?: number;
}

