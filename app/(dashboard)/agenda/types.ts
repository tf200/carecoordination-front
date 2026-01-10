// Calendar Types

export interface CalendarEventExtendedProps {
    description?: string;
    isCompleted?: boolean;
    isRecurring?: boolean;
    location?: string;
    originalEventId?: string;
    status?: string;
    type?: string;
}

export interface CalendarEventDTO {
    id: string;
    title: string;
    start: string;
    end: string;
    allDay: boolean;
    backgroundColor?: string;
    type?: string;
    extendedProps?: CalendarEventExtendedProps;
}

export interface CalendarViewResponse {
    data: CalendarEventDTO[];
    message: string;
    success: boolean;
}

// Appointment Types
export type AppointmentStatus = "confirmed" | "tentative" | "cancelled";
export type AppointmentType = "general" | "meeting" | "evaluation" | "intake" | "visit";
export type ParticipantType = "employee" | "client";

export interface Participant {
    id: string;
    type: ParticipantType;
}

export interface CreateAppointmentRequest {
    title: string;
    description?: string;
    startTime: string;
    endTime: string;
    location?: string;
    participants?: Participant[];
    status?: AppointmentStatus;
    type?: AppointmentType;
    recurrenceRule?: string;
}

export interface CreateAppointmentResponse {
    id: string;
}

// Reminder Types
export interface CreateReminderRequest {
    title: string;
    description?: string;
    dueTime: string;
}

export interface CreateReminderResponse {
    id: string;
}

// Update Types
export interface UpdateAppointmentRequest {
    title?: string;
    description?: string;
    startTime?: string;
    endTime?: string;
    location?: string;
    participants?: Participant[];
    status?: AppointmentStatus;
    type?: AppointmentType;
    recurrenceRule?: string;
}

export interface UpdateReminderRequest {
    isCompleted?: boolean;
}

// Detail Types (GET by ID responses)
export interface AppointmentDetail {
    id: string;
    title: string;
    description?: string;
    startTime: string;
    endTime: string;
    location?: string;
    participants?: Participant[];
    status: AppointmentStatus;
    type: AppointmentType;
    organizerId?: string;
    recurrenceRule?: string;
    createdAt: string;
    updatedAt: string;
}

export interface ReminderDetail {
    id: string;
    title: string;
    description?: string;
    dueTime: string;
    isCompleted: boolean;
    userId?: string;
    createdAt: string;
    updatedAt: string;
}
