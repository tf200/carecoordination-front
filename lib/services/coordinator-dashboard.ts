import api from '@/common/api/axios';
import { ApiResponse } from '@/common/types/api';

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

export interface CoordinatorStats {
    myActiveClients: number;
    myPendingIntakes: number;
    myUpcomingEvaluations: number;
    myWaitingListClients: number;
}

export interface CoordinatorClient {
    id: string;
    firstName: string;
    lastName: string;
    careType: string;
    location: string;
    daysUntilEnd: number;
    status: string;
    nextEvaluation: string;
    evaluationStatus: string;
}

export interface CoordinatorClientsResponse {
    clients: CoordinatorClient[];
}

export interface UrgentAlert {
    id: string;
    type: 'evaluation' | 'contract' | 'draft' | string;
    title: string;
    description: string;
    severity: 'critical' | 'warning' | 'info';
    link: string;
    count: number;
    clientIds: string[];
}

export interface UrgentAlertsResponse {
    alerts: UrgentAlert[];
}

export interface TodayAppointment {
    id: string;
    time: string;
    type: string;
    clientId: string;
    clientName: string;
    locationId: string;
    locationName: string;
    status: string;
    endTime: string;
}

export interface TodayScheduleResponse {
    appointments: TodayAppointment[];
    count: number;
    date: string;
}

export interface GoalsProgress {
    onTrack: number;
    delayed: number;
    achieved: number;
    notStarted: number;
    total: number;
}

export interface Incident {
    id: string;
    client: string;
    type: string;
    severity: string;
    date: string;
    status: string;
}

export interface IncidentsResponse {
    incidents: Incident[];
}

export interface Reminder {
    id: string;
    title: string;
    client: string;
    dueDate: string;
    priority: string;
}

export interface RemindersResponse {
    reminders: Reminder[];
}

// ============================================================================
// API FUNCTIONS
// ============================================================================

/**
 * Get personal statistics for the coordinator's dashboard summary
 */
export async function getCoordinatorStats(): Promise<CoordinatorStats> {
    const response = await api.get<ApiResponse<CoordinatorStats>>(
        '/dashboard/coordinator/stats'
    );

    if (!response.data.success || !response.data.data) {
        console.error("Failed to fetch coordinator stats:", response.data.message);
        return {
            myActiveClients: 0,
            myPendingIntakes: 0,
            myUpcomingEvaluations: 0,
            myWaitingListClients: 0,
        };
    }
    return response.data.data;
}

/**
 * Get list of clients assigned to this coordinator
 */
export async function getCoordinatorClients(): Promise<CoordinatorClientsResponse> {
    const response = await api.get<ApiResponse<CoordinatorClientsResponse>>(
        '/dashboard/coordinator/clients'
    );

    if (!response.data.success || !response.data.data) {
        console.error("Failed to fetch coordinator clients:", response.data.message);
        return { clients: [] };
    }
    return response.data.data;
}

/**
 * Get urgent alerts for the logged-in coordinator's clients
 */
export async function getUrgentAlerts(): Promise<UrgentAlertsResponse> {
    const response = await api.get<ApiResponse<UrgentAlertsResponse>>(
        '/dashboard/coordinator/urgent-alerts'
    );

    if (!response.data.success || !response.data.data) {
        console.error("Failed to fetch urgent alerts:", response.data.message);
        return { alerts: [] };
    }
    return response.data.data;
}

/**
 * Get today's schedule for the logged-in coordinator
 */
export async function getTodaySchedule(): Promise<TodayScheduleResponse> {
    const response = await api.get<ApiResponse<TodayScheduleResponse>>(
        '/dashboard/coordinator/today-schedule'
    );

    if (!response.data.success || !response.data.data) {
        console.error("Failed to fetch today schedule:", response.data.message);
        return { appointments: [], count: 0, date: "" };
    }
    return response.data.data;
}

/**
 * Get aggregated goals progress for all coordinator's clients
 */
export async function getGoalsProgress(): Promise<GoalsProgress> {
    const response = await api.get<ApiResponse<GoalsProgress>>(
        '/dashboard/coordinator/goals-progress'
    );

    if (!response.data.success || !response.data.data) {
        console.error("Failed to fetch goals progress:", response.data.message);
        return {
            achieved: 0,
            delayed: 0,
            notStarted: 0,
            onTrack: 0,
            total: 0,
        };
    }
    return response.data.data;
}

/**
 * Get incidents for coordinator's assigned clients
 */
export async function getCoordinatorIncidents(): Promise<IncidentsResponse> {
    const response = await api.get<ApiResponse<IncidentsResponse>>(
        '/dashboard/coordinator/incidents'
    );

    if (!response.data.success || !response.data.data) {
        console.error("Failed to fetch coordinator incidents:", response.data.message);
        return { incidents: [] };
    }
    return response.data.data;
}

/**
 * Get pending reminders and tasks for the coordinator
 */
export async function getCoordinatorReminders(): Promise<RemindersResponse> {
    const response = await api.get<ApiResponse<RemindersResponse>>(
        '/dashboard/coordinator/reminders'
    );

    if (!response.data.success || !response.data.data) {
        console.error("Failed to fetch coordinator reminders:", response.data.message);
        return { reminders: [] };
    }
    return response.data.data;
}
