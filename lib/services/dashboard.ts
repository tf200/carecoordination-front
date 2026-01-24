import api from '@/common/api/axios';
import { ApiResponse } from '@/common/types/api';

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

export interface OverviewStats {
    totalActiveClients: number;
    waitingListCount: number;
    pendingRegistrations: number;
    totalCoordinators: number;
    totalEmployees: number;
    openIncidents: number;
}

export interface CriticalAlert {
    id: string;
    type: 'evaluation' | 'contract' | 'incident';
    title: string;
    description: string;
    severity: 'critical' | 'warning';
    link: string;
    count: number;
}

export interface CriticalAlertsResponse {
    alerts: CriticalAlert[];
}

export interface PipelineStats {
    registrations: number;
    intakes: number;
    waitingList: number;
    inCare: number;
    discharged: number;
}

export interface CareTypeDistributionItem {
    careType: string;
    label: string;
    count: number;
    percentage: number;
}

export interface CareTypeDistributionResponse {
    distribution: CareTypeDistributionItem[];
    total: number;
}

export interface LocationCapacityItem {
    id: string;
    name: string;
    capacity: number;
    occupied: number;
    available: number;
    percentage: number;
}

export interface LocationCapacityTotals {
    totalCapacity: number;
    totalOccupied: number;
    totalAvailable: number;
    overallPercentage: number;
}

export interface LocationCapacityResponse {
    locations: LocationCapacityItem[];
    totals: LocationCapacityTotals;
}

export interface EvaluationStats {
    total: number;
    completed: number;
    overdue: number;
    dueSoon: number;
    completionRate: number;
}

export interface DischargeStats {
    thisMonth: number;
    thisYear: number;
    plannedRate: number;
    averageDaysInCare: number;
}

export interface TodayAppointment {
    id: string;
    title: string;
    type: string;
    clientId: string;
    clientName: string;
    startTime: string;
    endTime: string;
    locationName: string;
}

export interface TodayAppointmentsResponse {
    appointments: TodayAppointment[];
    count: number;
}

// ============================================================================
// API FUNCTIONS
// ============================================================================

/**
 * Get dashboard overview statistics
 */
export async function getOverviewStats(): Promise<OverviewStats> {
    const response = await api.get<ApiResponse<OverviewStats>>(
        '/dashboard/overview-stats'
    );

    if (!response.data.success || !response.data.data) {
        console.error("Failed to fetch overview stats:", response.data.message);
        return {
            totalActiveClients: 0,
            waitingListCount: 0,
            pendingRegistrations: 0,
            totalCoordinators: 0,
            totalEmployees: 0,
            openIncidents: 0,
        };
    }
    return response.data.data;
}

/**
 * Get critical alerts for the admin dashboard
 */
export async function getCriticalAlerts(): Promise<CriticalAlertsResponse> {
    const response = await api.get<ApiResponse<CriticalAlertsResponse>>(
        '/dashboard/critical-alerts'
    );

    if (!response.data.success || !response.data.data) {
        console.error("Failed to fetch critical alerts:", response.data.message);
        return { alerts: [] };
    }
    return response.data.data;
}

/**
 * Get pipeline statistics
 */
export async function getPipelineStats(): Promise<PipelineStats> {
    const response = await api.get<ApiResponse<PipelineStats>>(
        '/dashboard/pipeline-stats'
    );

    if (!response.data.success || !response.data.data) {
        console.error("Failed to fetch pipeline stats:", response.data.message);
        return {
            registrations: 0,
            intakes: 0,
            waitingList: 0,
            inCare: 0,
            discharged: 0,
        };
    }
    return response.data.data;
}

/**
 * Get care type distribution for in-care clients
 */
export async function getCareTypeDistribution(): Promise<CareTypeDistributionResponse> {
    const response = await api.get<ApiResponse<CareTypeDistributionResponse>>(
        '/dashboard/care-type-distribution'
    );

    if (!response.data.success || !response.data.data) {
        console.error("Failed to fetch care type distribution:", response.data.message);
        return { distribution: [], total: 0 };
    }
    return response.data.data;
}

/**
 * Get location capacity statistics
 */
export async function getLocationCapacity(
    limit: number = 4,
    sort: 'occupancy_desc' | 'occupancy_asc' | 'name' = 'occupancy_desc'
): Promise<LocationCapacityResponse> {
    const response = await api.get<ApiResponse<LocationCapacityResponse>>(
        '/dashboard/location-capacity',
        { params: { limit, sort } }
    );

    if (!response.data.success || !response.data.data) {
        console.error("Failed to fetch location capacity:", response.data.message);
        return {
            locations: [],
            totals: {
                totalCapacity: 0,
                totalOccupied: 0,
                totalAvailable: 0,
                overallPercentage: 0,
            },
        };
    }
    return response.data.data;
}

/**
 * Get evaluation statistics for all coordinators
 */
export async function getEvaluationStats(): Promise<EvaluationStats> {
    const response = await api.get<ApiResponse<EvaluationStats>>(
        '/dashboard/evaluation-stats'
    );

    if (!response.data.success || !response.data.data) {
        console.error("Failed to fetch evaluation stats:", response.data.message);
        return {
            total: 0,
            completed: 0,
            overdue: 0,
            dueSoon: 0,
            completionRate: 0,
        };
    }
    return response.data.data;
}

/**
 * Get discharge statistics
 */
export async function getDischargeStats(): Promise<DischargeStats> {
    const response = await api.get<ApiResponse<DischargeStats>>(
        '/dashboard/discharge-stats'
    );

    if (!response.data.success || !response.data.data) {
        console.error("Failed to fetch discharge stats:", response.data.message);
        return {
            thisMonth: 0,
            thisYear: 0,
            plannedRate: 0,
            averageDaysInCare: 0,
        };
    }
    return response.data.data;
}

/**
 * Get today's appointments for the logged-in user
 */
export async function getTodayAppointments(): Promise<TodayAppointmentsResponse> {
    const response = await api.get<ApiResponse<TodayAppointmentsResponse>>(
        '/dashboard/today-appointments'
    );

    if (!response.data.success || !response.data.data) {
        console.error("Failed to fetch today's appointments:", response.data.message);
        return { appointments: [], count: 0 };
    }
    return response.data.data;
}
