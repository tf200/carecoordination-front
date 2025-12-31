import api from '@/common/api/axios';
import { ApiResponse } from '@/common/types/api';
import { PaginatedResponse, PaginationParams } from '@/lib/types/api';
import {
    UpcomingEvaluationDTO,
    GlobalRecentEvaluationDTO,
    CreateEvaluationRequest,
    CreateEvaluationResponse,
    UpdateEvaluationRequest,
    SaveDraftRequest,
    SaveDraftResponse,
    DraftEvaluationListItemDTO,
    DraftEvaluationDTO,
    EvaluationHistoryItem,
    LastEvaluationDTO,
} from '@/app/(dashboard)/evaluaties/types';

/**
 * Get upcoming evaluations (scheduled between 8 and 30 days from now)
 */
export async function getUpcomingEvaluations(
    params?: PaginationParams
): Promise<PaginatedResponse<UpcomingEvaluationDTO>> {
    const response = await api.get<ApiResponse<PaginatedResponse<UpcomingEvaluationDTO>>>(
        '/evaluations/scheduled',
        { params }
    );

    if (!response.data.success || !response.data.data) {
        console.error("Failed to fetch upcoming evaluations:", response.data.message);
        return {
            items: [],
            total: 0,
            page: 1,
            pageSize: 10,
            totalPages: 0
        } as any;
    }
    return response.data.data;
}

/**
 * Get recent evaluations (last 20 submitted)
 */
export async function getRecentEvaluations(
    params?: PaginationParams
): Promise<PaginatedResponse<GlobalRecentEvaluationDTO>> {
    const response = await api.get<ApiResponse<PaginatedResponse<GlobalRecentEvaluationDTO>>>(
        '/evaluations/recent',
        { params }
    );

    if (!response.data.success || !response.data.data) {
        console.error("Failed to fetch recent evaluations:", response.data.message);
        return {
            items: [],
            total: 0,
            page: 1,
            pageSize: 10,
            totalPages: 0
        } as any;
    }
    return response.data.data;
}

/**
 * Get critical evaluations (due within 7 days or overdue)
 */
export async function getCriticalEvaluations(
    params?: PaginationParams
): Promise<PaginatedResponse<UpcomingEvaluationDTO>> {
    const response = await api.get<ApiResponse<PaginatedResponse<UpcomingEvaluationDTO>>>(
        '/evaluations/critical',
        { params }
    );

    if (!response.data.success || !response.data.data) {
        console.error("Failed to fetch critical evaluations:", response.data.message);
        return {
            items: [],
            total: 0,
            page: 1,
            pageSize: 10,
            totalPages: 0
        } as any;
    }
    return response.data.data;
}

/**
 * Create a new evaluation
 */
export async function createEvaluation(
    request: CreateEvaluationRequest
): Promise<CreateEvaluationResponse> {
    const response = await api.post<ApiResponse<CreateEvaluationResponse>>(
        '/evaluations',
        request
    );

    if (!response.data.success || !response.data.data) {
        throw new Error(response.data.message || "Failed to create evaluation");
    }
    return response.data.data;
}

/**
 * Get a specific submitted evaluation
 */
export async function getEvaluationById(id: string): Promise<DraftEvaluationDTO> {
    const response = await api.get<ApiResponse<DraftEvaluationDTO>>(
        `/evaluations/${id}`
    );

    if (!response.data.success || !response.data.data) {
        throw new Error(response.data.message || "Failed to fetch evaluation details");
    }
    return response.data.data;
}

/**
 * Update a submitted evaluation
 */
export async function updateEvaluation(
    id: string,
    request: UpdateEvaluationRequest
): Promise<SaveDraftResponse> {
    const response = await api.put<ApiResponse<SaveDraftResponse>>(
        `/evaluations/${id}`,
        request
    );

    if (!response.data.success || !response.data.data) {
        throw new Error(response.data.message || "Failed to update evaluation");
    }
    return response.data.data;
}

/**
 * Get all draft evaluations for a coordinator
 */
export async function getDrafts(
    params?: PaginationParams
): Promise<PaginatedResponse<DraftEvaluationListItemDTO>> {
    const response = await api.get<ApiResponse<PaginatedResponse<DraftEvaluationListItemDTO>>>(
        '/evaluations/drafts',
        { params }
    );

    if (!response.data.success || !response.data.data) {
        console.error("Failed to fetch draft evaluations:", response.data.message);
        return {
            items: [],
            total: 0,
            page: 1,
            pageSize: 10,
            totalPages: 0
        } as any; // Cast to any to bypass type mismatch if PaginatedResponse structure differs slightly in strictness
    }
    // API returns { data: { data: [...], ... } } so response.data.data is the PaginatedResponse object
    return response.data.data;
}

/**
 * Get a specific draft evaluation
 */
export async function getDraft(id: string): Promise<DraftEvaluationDTO> {
    const response = await api.get<ApiResponse<DraftEvaluationDTO>>(
        `/evaluations/drafts/${id}`
    );

    if (!response.data.success || !response.data.data) {
        throw new Error(response.data.message || "Failed to fetch draft evaluation");
    }
    return response.data.data;
}

/**
 * Save or update a draft evaluation
 */
export async function saveDraft(
    request: SaveDraftRequest
): Promise<SaveDraftResponse> {
    const response = await api.post<ApiResponse<SaveDraftResponse>>(
        '/evaluations/drafts',
        request
    );

    if (!response.data.success || !response.data.data) {
        throw new Error(response.data.message || "Failed to save draft evaluation");
    }
    return response.data.data;
}

/**
 * Delete a draft evaluation
 */
export async function deleteDraft(id: string): Promise<{ success: boolean }> {
    const response = await api.delete<ApiResponse<any>>(
        `/evaluations/drafts/${id}`
    );

    if (!response.data.success) {
        throw new Error(response.data.message || "Failed to delete draft evaluation");
    }
    return { success: true };
}

/**
 * Submit a draft evaluation (convert to submitted)
 */
export async function submitDraft(id: string): Promise<CreateEvaluationResponse> {
    const response = await api.post<ApiResponse<CreateEvaluationResponse>>(
        `/evaluations/drafts/${id}/submit`
    );

    if (!response.data.success || !response.data.data) {
        throw new Error(response.data.message || "Failed to submit draft evaluation");
    }
    return response.data.data;
}

/**
 * Get evaluation history for a client
 */
export async function getEvaluationHistory(
    clientId: string
): Promise<EvaluationHistoryItem[]> {
    const response = await api.get<ApiResponse<EvaluationHistoryItem[]>>(
        `/evaluations/history/${clientId}`
    );

    if (!response.data.success || !response.data.data) {
        console.error("Failed to fetch evaluation history:", response.data.message);
        return [];
    }
    return response.data.data;
}

/**
 * Get last evaluation for a client
 */
export async function getLastEvaluation(
    clientId: string
): Promise<LastEvaluationDTO | null> {
    const response = await api.get<ApiResponse<LastEvaluationDTO>>(
        `/evaluations/last/${clientId}`
    );

    if (!response.data.success || !response.data.data) {
        return null; // Client may not have any evaluations yet
    }
    return response.data.data;
}
