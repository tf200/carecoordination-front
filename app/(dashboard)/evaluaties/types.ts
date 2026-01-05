// Evaluation types and mock data for the evaluations dashboard

export type EvaluationStatus = "up_to_date" | "due_soon" | "overdue";
export type EvaluationType = "periodic" | "initial" | "final";

export interface Evaluation {
  id: string;
  clientId: string;
  clientFirstName: string;
  clientLastName: string;
  clientLocation: string;
  goalName: string;
  evaluationType: EvaluationType;
  status: EvaluationStatus;
  dueDate: string;
  completedDate: string | null;
  coordinatorFirstName: string;
  coordinatorLastName: string;
  score: number | null;
  notes: string | null;
}

export interface UpcomingEvaluationDTO {
  id: string; // Client ID
  firstName: string;
  lastName: string;
  locationName: string;
  coordinatorFirstName: string;
  coordinatorLastName: string;
  nextEvaluationDate: string;
  evaluationIntervalWeeks: number;
  waitingListPriority?: "low" | "normal" | "high";
  hasDraft?: boolean;
  draftId?: string;
}

export interface GlobalRecentEvaluationDTO {
  evaluationId: string;
  clientId: string;
  clientFirstName: string;
  clientLastName: string;
  evaluationDate: string;
  coordinatorFirstName: string;
  coordinatorLastName: string;
  goalsAchieved: number;
  totalGoals: number;
}

// ===========================================
// API Request/Response Types
// ===========================================

// Goal Progress Status
// Goal Progress Status
export type GoalProgressStatus =
  | 'not_started'
  | 'starting'
  | 'in_progress'
  | 'on_track'
  | 'delayed'
  | 'stagnant'
  | 'deteriorating'
  | 'adjusted'
  | 'not_applicable'
  | 'achieved';

export const GoalProgressStatusLabels: Record<GoalProgressStatus, string> = {
  not_started: 'Niet gestart',
  starting: 'Opstartend',
  in_progress: 'In uitvoering',
  on_track: 'Op schema',
  delayed: 'Vertraagd',
  stagnant: 'Stagneert',
  deteriorating: 'Achteruitgang',
  adjusted: 'Bijgesteld',
  not_applicable: 'Niet van toepassing',
  achieved: 'Behaald',
};

export const GoalProgressStatusColors: Record<GoalProgressStatus, { color: string; bgColor: string; borderColor: string }> = {
  not_started: { color: 'text-slate-400', bgColor: 'bg-slate-500/10', borderColor: 'border-slate-500/30' },
  starting: { color: 'text-blue-400', bgColor: 'bg-blue-500/10', borderColor: 'border-blue-500/30' },
  in_progress: { color: 'text-cyan-400', bgColor: 'bg-cyan-500/10', borderColor: 'border-cyan-500/30' },
  on_track: { color: 'text-emerald-400', bgColor: 'bg-emerald-500/10', borderColor: 'border-emerald-500/30' },
  delayed: { color: 'text-amber-400', bgColor: 'bg-amber-500/10', borderColor: 'border-amber-500/30' },
  stagnant: { color: 'text-orange-400', bgColor: 'bg-orange-500/10', borderColor: 'border-orange-500/30' },
  deteriorating: { color: 'text-red-400', bgColor: 'bg-red-500/10', borderColor: 'border-red-500/30' },
  adjusted: { color: 'text-indigo-400', bgColor: 'bg-indigo-500/10', borderColor: 'border-indigo-500/30' },
  not_applicable: { color: 'text-slate-500', bgColor: 'bg-slate-500/5', borderColor: 'border-slate-500/20' },
  achieved: { color: 'text-emerald-500', bgColor: 'bg-emerald-500/20', borderColor: 'border-emerald-500/40' },
};

// GoalProgressDTO for create/update requests
export interface GoalProgressDTO {
  goalId: string;
  status: GoalProgressStatus;
  progressNotes?: string;
}

// GoalProgressItemDTO for responses (includes goal title)
export interface GoalProgressItemDTO {
  goalId: string;
  goalTitle: string;
  status: string;
  progressNotes?: string;
}

// Create Evaluation Request
export interface CreateEvaluationRequest {
  clientId: string;
  coordinatorId: string;
  evaluationDate: string;
  isDraft?: boolean;
  overallNotes?: string;
  progressLogs: GoalProgressDTO[];
}

// Create Evaluation Response
export interface CreateEvaluationResponse {
  id: string;
  isDraft?: boolean;
  nextEvaluationDate?: string; // Only set when not draft
}

// Update Evaluation Request
export interface UpdateEvaluationRequest {
  evaluationDate: string;
  overallNotes?: string;
  progressLogs: GoalProgressDTO[];
}

// Save Draft Request
export interface SaveDraftRequest {
  clientId: string;
  coordinatorId: string;
  evaluationDate: string;
  overallNotes?: string;
  progressLogs?: GoalProgressDTO[];
}

// Save Draft Response
export interface SaveDraftResponse {
  id: string;
  updatedAt: string;
}

// Draft Evaluation List Item (for list view)
export interface DraftEvaluationListItemDTO {
  evaluationId: string;
  clientId: string;
  clientFirstName: string;
  clientLastName: string;
  evaluationDate: string;
  goalsCount: number;
  updatedAt: string;
}

// Draft Evaluation Details (for edit view)
export interface DraftEvaluationDTO {
  evaluationId: string;
  clientId: string;
  clientFirstName: string;
  clientLastName: string;
  coordinatorFirstName: string;
  coordinatorLastName: string;
  evaluationDate: string;
  overallNotes?: string;
  goalProgress: GoalProgressItemDTO[];
  createdAt: string;
  updatedAt: string;
}

// Evaluation History Item
export interface EvaluationHistoryItem {
  evaluationId: string;
  evaluationDate: string;
  goalId: string;
  goalTitle: string;
  status: string;
  progressNotes?: string;
  coordinatorFirstName: string;
  coordinatorLastName: string;
  overallNotes?: string;
}

// Coordinator Info DTO
export interface CoordinatorInfoDTO {
  firstName: string;
  lastName: string;
}

// Last Evaluation DTO (detailed view for a client)
export interface LastEvaluationDTO {
  evaluationId: string;
  evaluationDate: string;
  coordinator: CoordinatorInfoDTO;
  goalProgress: GoalProgressItemDTO[];
  overallNotes?: string;
}


// Status configuration for UI display
export const statusConfig: Record<
  EvaluationStatus,
  { label: string; color: string; bgColor: string; borderColor: string }
> = {
  up_to_date: {
    label: "Actueel",
    color: "text-emerald-400",
    bgColor: "bg-emerald-500/10",
    borderColor: "border-emerald-500/30",
  },
  due_soon: {
    label: "Binnenkort",
    color: "text-amber-400",
    bgColor: "bg-amber-500/10",
    borderColor: "border-amber-500/30",
  },
  overdue: {
    label: "Achterstallig",
    color: "text-red-400",
    bgColor: "bg-red-500/10",
    borderColor: "border-red-500/30",
  },
};

export const evaluationTypeConfig: Record<
  EvaluationType,
  { label: string; color: string }
> = {
  periodic: { label: "Periodiek", color: "text-blue-400" },
  initial: { label: "Initieel", color: "text-purple-400" },
  final: { label: "Afsluitend", color: "text-pink-400" },
};

// Helper functions
export const getClientFullName = (evaluation: Evaluation): string => {
  return `${evaluation.clientFirstName} ${evaluation.clientLastName}`;
};

export const getCoordinatorFullName = (evaluation: Evaluation): string => {
  return `${evaluation.coordinatorFirstName} ${evaluation.coordinatorLastName}`;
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

export const getDaysUntilDue = (dueDate: string): number => {
  const due = new Date(dueDate);
  const now = new Date();
  return Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
};

export const getDaysOverdue = (dueDate: string): number => {
  const days = getDaysUntilDue(dueDate);
  return days < 0 ? Math.abs(days) : 0;
};

export const getStatusFromDueDate = (
  dueDate: string,
  completedDate: string | null
): EvaluationStatus => {
  if (completedDate) return "up_to_date";
  const daysUntil = getDaysUntilDue(dueDate);
  if (daysUntil < 0) return "overdue";
  if (daysUntil <= 7) return "due_soon";
  return "up_to_date";
};

export const getAchievementPercentage = (achieved: number, total: number): number => {
  if (total === 0) return 0;
  return Math.round((achieved / total) * 100);
};

export type CompletedEvaluationDTO = GlobalRecentEvaluationDTO;

// Generate mock data
const generateMockEvaluations = (): Evaluation[] => {
  const clients = [
    { id: "c1", firstName: "Jan", lastName: "de Vries", location: "Locatie Noord" },
    { id: "c2", firstName: "Maria", lastName: "Jansen", location: "Locatie Zuid" },
    { id: "c3", firstName: "Pieter", lastName: "Bakker", location: "Locatie Oost" },
    { id: "c4", firstName: "Sophie", lastName: "Mulder", location: "Locatie West" },
    { id: "c5", firstName: "Thomas", lastName: "de Groot", location: "Locatie Centrum" },
    { id: "c6", firstName: "Emma", lastName: "Visser", location: "Locatie Noord" },
    { id: "c7", firstName: "Lucas", lastName: "Smit", location: "Locatie Zuid" },
    { id: "c8", firstName: "Anna", lastName: "Meijer", location: "Locatie Oost" },
  ];

  const goals = [
    "Zelfstandig wonen",
    "Medicatiebeheer",
    "Sociaal contact",
    "Werk en dagbesteding",
    "Financieel beheer",
    "Huishoudelijke taken",
    "Persoonlijke verzorging",
    "Omgaan met stress",
  ];

  const coordinators = [
    { firstName: "Lisa", lastName: "van den Berg" },
    { firstName: "Mark", lastName: "Peters" },
    { firstName: "Sarah", lastName: "de Jong" },
  ];

  const now = new Date();
  const evaluations: Evaluation[] = [];

  // Generate some overdue evaluations
  for (let i = 0; i < 4; i++) {
    const client = clients[i % clients.length];
    const coordinator = coordinators[i % coordinators.length];
    const daysOverdue = Math.floor(Math.random() * 14) + 1;
    const dueDate = new Date(now);
    dueDate.setDate(dueDate.getDate() - daysOverdue);

    evaluations.push({
      id: `eval-overdue-${i}`,
      clientId: client.id,
      clientFirstName: client.firstName,
      clientLastName: client.lastName,
      clientLocation: client.location,
      goalName: goals[i % goals.length],
      evaluationType: "periodic",
      status: "overdue",
      dueDate: dueDate.toISOString(),
      completedDate: null,
      coordinatorFirstName: coordinator.firstName,
      coordinatorLastName: coordinator.lastName,
      score: null,
      notes: null,
    });
  }

  // Generate some due soon evaluations
  for (let i = 0; i < 5; i++) {
    const client = clients[(i + 2) % clients.length];
    const coordinator = coordinators[(i + 1) % coordinators.length];
    const daysUntil = Math.floor(Math.random() * 7) + 1;
    const dueDate = new Date(now);
    dueDate.setDate(dueDate.getDate() + daysUntil);

    evaluations.push({
      id: `eval-due-${i}`,
      clientId: client.id,
      clientFirstName: client.firstName,
      clientLastName: client.lastName,
      clientLocation: client.location,
      goalName: goals[(i + 3) % goals.length],
      evaluationType: i === 0 ? "initial" : "periodic",
      status: "due_soon",
      dueDate: dueDate.toISOString(),
      completedDate: null,
      coordinatorFirstName: coordinator.firstName,
      coordinatorLastName: coordinator.lastName,
      score: null,
      notes: null,
    });
  }

  // Generate some completed (up to date) evaluations
  for (let i = 0; i < 6; i++) {
    const client = clients[(i + 4) % clients.length];
    const coordinator = coordinators[(i + 2) % coordinators.length];
    const daysAgo = Math.floor(Math.random() * 30) + 1;
    const completedDate = new Date(now);
    completedDate.setDate(completedDate.getDate() - daysAgo);
    const dueDate = new Date(completedDate);
    dueDate.setDate(dueDate.getDate() + 7); // Was due 7 days after completion

    evaluations.push({
      id: `eval-complete-${i}`,
      clientId: client.id,
      clientFirstName: client.firstName,
      clientLastName: client.lastName,
      clientLocation: client.location,
      goalName: goals[(i + 5) % goals.length],
      evaluationType: i === 5 ? "final" : "periodic",
      status: "up_to_date",
      dueDate: dueDate.toISOString(),
      completedDate: completedDate.toISOString(),
      coordinatorFirstName: coordinator.firstName,
      coordinatorLastName: coordinator.lastName,
      score: Math.floor(Math.random() * 4) + 6, // Score between 6-10
      notes: i % 2 === 0 ? "Goede voortgang geboekt" : null,
    });
  }

  return evaluations;
};

export const mockEvaluations: Evaluation[] = generateMockEvaluations();
