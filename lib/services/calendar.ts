import api from '@/common/api/axios';
import { ApiResponse } from '@/common/types/api';
import {
    CalendarEventDTO,
    CreateAppointmentRequest,
    CreateAppointmentResponse,
    CreateReminderRequest,
    CreateReminderResponse,
    UpdateAppointmentRequest,
    UpdateReminderRequest,
    AppointmentDetail,
    ReminderDetail,
} from '@/app/(dashboard)/agenda/types';

/**
 * Get calendar view for a date range
 * Returns a unified list of appointments and reminders
 */
export async function getCalendarView(
    start: string,
    end: string,
    employeeId?: string
): Promise<CalendarEventDTO[]> {
    const params: Record<string, string> = { start, end };
    if (employeeId) {
        params.employee_id = employeeId;
    }
    console.log(`[CalendarAPI] getCalendarView params:`, params);

    const response = await api.get<ApiResponse<CalendarEventDTO[]>>(
        '/calendar/view',
        { params }
    );

    if (!response.data.success || !response.data.data) {
        console.error("Failed to fetch calendar events:", response.data.message);
        return [];
    }
    return response.data.data;
}

/**
 * Create a new calendar appointment
 */
export async function createAppointment(
    request: CreateAppointmentRequest
): Promise<CreateAppointmentResponse> {
    const response = await api.post<ApiResponse<CreateAppointmentResponse>>(
        '/calendar/appointments',
        request
    );

    if (!response.data.success || !response.data.data) {
        throw new Error(response.data.message || "Failed to create appointment");
    }
    return response.data.data;
}

/**
 * Create a new reminder
 */
export async function createReminder(
    request: CreateReminderRequest
): Promise<CreateReminderResponse> {
    const response = await api.post<ApiResponse<CreateReminderResponse>>(
        '/calendar/reminders',
        request
    );

    if (!response.data.success || !response.data.data) {
        throw new Error(response.data.message || "Failed to create reminder");
    }
    return response.data.data;
}

/**
 * Update an existing appointment
 */
export async function updateAppointment(
    id: string,
    request: UpdateAppointmentRequest
): Promise<void> {
    const response = await api.patch<ApiResponse<null>>(
        `/calendar/appointments/${id}`,
        request
    );

    if (!response.data.success) {
        throw new Error(response.data.message || "Failed to update appointment");
    }
}

/**
 * Update a reminder's completion status
 */
export async function updateReminder(
    id: string,
    request: UpdateReminderRequest
): Promise<void> {
    const response = await api.patch<ApiResponse<null>>(
        `/calendar/reminders/${id}`,
        request
    );

    if (!response.data.success) {
        throw new Error(response.data.message || "Failed to update reminder");
    }
}

/**
 * Get a specific appointment by ID
 */
export async function getAppointment(id: string): Promise<AppointmentDetail> {
    const response = await api.get<ApiResponse<AppointmentDetail>>(
        `/calendar/appointments/${id}`
    );

    if (!response.data.success || !response.data.data) {
        throw new Error(response.data.message || "Failed to fetch appointment");
    }
    return response.data.data;
}

/**
 * Get a specific reminder by ID
 */
export async function getReminder(id: string): Promise<ReminderDetail> {
    const response = await api.get<ApiResponse<ReminderDetail>>(
        `/calendar/reminders/${id}`
    );

    if (!response.data.success || !response.data.data) {
        throw new Error(response.data.message || "Failed to fetch reminder");
    }
    return response.data.data;
}

/**
 * Delete an appointment by ID
 */
export async function deleteAppointment(id: string): Promise<void> {
    const response = await api.delete<ApiResponse<null>>(
        `/calendar/appointments/${id}`
    );

    if (!response.data.success) {
        throw new Error(response.data.message || "Failed to delete appointment");
    }
}

/**
 * Delete a reminder by ID
 */
export async function deleteReminder(id: string): Promise<void> {
    const response = await api.delete<ApiResponse<null>>(
        `/calendar/reminders/${id}`
    );

    if (!response.data.success) {
        throw new Error(response.data.message || "Failed to delete reminder");
    }
}
