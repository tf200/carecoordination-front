// Location transfer types matching backend ListLocationTransfersResponse

export interface LocationTransfer {
  id: string;
  clientId: string;
  clientFirstName: string;
  clientLastName: string;
  fromLocationId: string;
  fromLocationName: string;
  toLocationId: string;
  toLocationName: string;
  currentCoordinatorId: string;
  currentCoordinatorFirstName: string;
  currentCoordinatorLastName: string;
  newCoordinatorId: string;
  newCoordinatorFirstName: string;
  newCoordinatorLastName: string;
  reason: string;
  rejectionReason?: string;
  status: string;
  transferDate: string;
}

export interface LocationTransferStats {
  approvalRate: number;
  countsByStatus: {
    approved: number;
    pending: number;
    rejected: number;
  };
  pendingCount: number;
  totalCount: number;
}

// Helper functions
export const getClientFullName = (transfer: LocationTransfer): string => {
  return `${transfer.clientFirstName} ${transfer.clientLastName}`;
};

export const getCurrentCoordinatorFullName = (transfer: LocationTransfer): string => {
  return `${transfer.currentCoordinatorFirstName} ${transfer.currentCoordinatorLastName}`;
};

export const getNewCoordinatorFullName = (transfer: LocationTransfer): string => {
  return `${transfer.newCoordinatorFirstName} ${transfer.newCoordinatorLastName}`;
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

export const getDaysUntilTransfer = (transferDate: string): number => {
  const transfer = new Date(transferDate);
  const now = new Date();
  return Math.ceil((transfer.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
};

export const getDaysSinceTransfer = (transferDate: string): number => {
  const transfer = new Date(transferDate);
  const now = new Date();
  return Math.floor((now.getTime() - transfer.getTime()) / (1000 * 60 * 60 * 24));
};

export const getTransferStatus = (
  daysUntilTransfer: number
): { label: string; color: string; bgColor: string; borderColor: string } => {
  if (daysUntilTransfer < 0) {
    return {
      label: "Voltooid",
      color: "text-green-400",
      bgColor: "bg-green-500/10",
      borderColor: "border-green-500/30",
    };
  }
  if (daysUntilTransfer === 0) {
    return {
      label: "Vandaag",
      color: "text-purple-400",
      bgColor: "bg-purple-500/10",
      borderColor: "border-purple-500/30",
    };
  }
  if (daysUntilTransfer <= 7) {
    return {
      label: "Deze week",
      color: "text-amber-400",
      bgColor: "bg-amber-500/10",
      borderColor: "border-amber-500/30",
    };
  }
  if (daysUntilTransfer <= 30) {
    return {
      label: "Gepland",
      color: "text-blue-400",
      bgColor: "bg-blue-500/10",
      borderColor: "border-blue-500/30",
    };
  }
  return {
    label: "Toekomstig",
    color: "text-slate-400",
    bgColor: "bg-slate-500/10",
    borderColor: "border-slate-500/30",
  };
};
