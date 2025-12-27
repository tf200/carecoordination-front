// In-care client types matching backend ListInCareClientsResponse

import { CareType, Gender, genderConfig as baseGenderConfig } from "../wachtlijst/types";

// Re-export shared types
export type { CareType, Gender };
export { baseGenderConfig as genderConfig };

export interface ClientGoal {
  id: string;
  clientId: string;
  title: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export interface InCareClient {
  id: string;
  firstName: string;
  lastName: string;
  bsn: string;
  dateOfBirth: string;
  phoneNumber: string | null;
  gender: Gender;
  careType: CareType;
  careStartDate: string;
  careEndDate: string;
  locationId: string;
  locationName: string;
  coordinatorId: string;
  coordinatorFirstName: string;
  coordinatorLastName: string;
  referringOrgName: string | null;
  // For protected_living, semi_independent_living, independent_assisted_living
  weeksInAccommodation: number | null;
  // For ambulatory_care only
  usedAmbulatoryHours: number | null;
  // Client goals for evaluations
  goals?: ClientGoal[];
}

export interface InCareStats {
  averageDaysInCare: number;
  countsByCareType: {
    ambulatoryCare: number;
    independentAssistedLiving: number;
    protectedLiving: number;
    semiIndependentLiving: number;
  };
  totalCount: number;
}

// Configuration objects for UI display
export const careTypeConfig: Record<
  CareType,
  { label: string; color: string; bgColor: string; icon: string }
> = {
  protected_living: {
    label: "Beschermd Wonen",
    color: "text-purple-400",
    bgColor: "bg-purple-500/10",
    icon: "Shield",
  },
  semi_independent_living: {
    label: "Semi-zelfstandig Wonen",
    color: "text-blue-400",
    bgColor: "bg-blue-500/10",
    icon: "Home",
  },
  independent_assisted_living: {
    label: "Begeleid Zelfstandig Wonen",
    color: "text-emerald-400",
    bgColor: "bg-emerald-500/10",
    icon: "Users",
  },
  ambulatory_care: {
    label: "Ambulante Zorg",
    color: "text-amber-400",
    bgColor: "bg-amber-500/10",
    icon: "Stethoscope",
  },
};

// Helper functions
export const getFullName = (client: InCareClient): string => {
  return `${client.firstName} ${client.lastName}`;
};

export const getCoordinatorFullName = (client: InCareClient): string => {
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

export const formatShortDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString("nl-NL", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export const getDaysInCare = (careStartDate: string): number => {
  const start = new Date(careStartDate);
  const now = new Date();
  return Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
};

export const getWeeksInCare = (careStartDate: string): number => {
  return Math.floor(getDaysInCare(careStartDate) / 7);
};

export const getDaysUntilEnd = (careEndDate: string): number => {
  const end = new Date(careEndDate);
  const now = new Date();
  return Math.ceil((end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
};

export const getCareEndStatus = (
  daysUntilEnd: number
): { label: string; color: string; bgColor: string } => {
  if (daysUntilEnd <= 0) {
    return {
      label: "Verlopen",
      color: "text-red-400",
      bgColor: "bg-red-500/10",
    };
  }
  if (daysUntilEnd <= 30) {
    return {
      label: "Bijna verlopen",
      color: "text-amber-400",
      bgColor: "bg-amber-500/10",
    };
  }
  if (daysUntilEnd <= 90) {
    return {
      label: "Actueel",
      color: "text-blue-400",
      bgColor: "bg-blue-500/10",
    };
  }
  return {
    label: "Actief",
    color: "text-green-400",
    bgColor: "bg-green-500/10",
  };
};

// Check if care type uses weeks (accommodation-based)
export const usesWeeks = (careType: CareType): boolean => {
  return careType !== "ambulatory_care";
};

// Check if care type uses hours (ambulatory)
export const usesHours = (careType: CareType): boolean => {
  return careType === "ambulatory_care";
};
