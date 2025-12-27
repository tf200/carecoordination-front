// Incident types matching backend ListIncidentsResponse

// Incident Type Enum
export type IncidentType =
  | "aggression"
  | "medical_emergency"
  | "safety_concern"
  | "unwanted_behavior"
  | "other";

export const IncidentTypeLabels: Record<IncidentType, string> = {
  aggression: "Agressie",
  medical_emergency: "Medisch Noodgeval",
  safety_concern: "Veiligheid",
  unwanted_behavior: "Ongewenst Gedrag",
  other: "Anders",
};

// Incident Severity Enum
export type IncidentSeverity = "minor" | "moderate" | "severe";

export const IncidentSeverityLabels: Record<IncidentSeverity, string> = {
  minor: "Laag",
  moderate: "Middel",
  severe: "Hoog",
};

// Incident Status Enum
export type IncidentStatus = "pending" | "under_investigation" | "completed";

export const IncidentStatusLabels: Record<IncidentStatus, string> = {
  pending: "Nieuw",
  under_investigation: "In Onderzoek",
  completed: "Afgerond",
};

// Full incident interface matching backend ListIncidentsResponse
export interface Incident {
  id: string;
  clientId: string;
  clientFirstName: string;
  clientLastName: string;
  incidentDate: string; // ISO date string
  incidentTime: string;
  incidentType: IncidentType;
  incidentSeverity: IncidentSeverity;
  locationId: string;
  locationName: string;
  coordinatorId: string;
  coordinatorFirstName: string;
  coordinatorLastName: string;
  incidentDescription: string;
  actionTaken: string;
  otherParties: string | null;
  status: IncidentStatus;
  createdAt: string; // ISO date string
}

export interface IncidentStats {
  countsBySeverity: {
    minor: number;
    moderate: number;
    severe: number;
  };
  countsByStatus: {
    completed: number;
    pending: number;
    underInvestigation: number;
  };
  countsByType: {
    aggression: number;
    medicalEmergency: number;
    other: number;
    safetyConcern: number;
    unwantedBehavior: number;
  };
  totalCount: number;
}

// Helper functions
export const getClientFullName = (incident: Incident): string => {
  return `${incident.clientFirstName} ${incident.clientLastName}`;
};

export const getCoordinatorFullName = (incident: Incident): string => {
  return `${incident.coordinatorFirstName} ${incident.coordinatorLastName}`;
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
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
};
