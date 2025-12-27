// Types for evaluation modal - re-exporting from main types to ensure consistency
import {
    GoalProgressItemDTO as GlobalGoalProgressItemDTO,
    LastEvaluationDTO as GlobalLastEvaluationDTO,
    GoalProgressDTO as GlobalGoalProgressDTO,
    GoalProgressStatus
} from "../types";

// Re-export types
export type GoalStatus = GoalProgressStatus;
export type LastEvaluationDTO = GlobalLastEvaluationDTO;
export type GoalProgressDTO = GlobalGoalProgressDTO; // For submission

// Extended type for UI usage (potentially null vs undefined differences)
export interface GoalProgressItemDTO extends Omit<GlobalGoalProgressItemDTO, 'progressNotes'> {
    progressNotes: string | null;
}

// Form data type for the new evaluation (includes temporary title and nulls)
export interface GoalProgressFormData {
    goalId: string;
    status: GoalStatus;
    progressNotes: string | null;
    _goalTitle?: string;
}

// Helper function to get status label
export const getStatusLabel = (status: GoalStatus | string): string => {
    const labels: Record<string, string> = {
        starting: "Beginnend",
        on_track: "Op Schema",
        delayed: "Vertraagd",
        achieved: "Behaald",
    };
    return labels[status] || status;
};

// Helper function to get status color
export const getStatusColor = (status: GoalStatus | string): string => {
    const colors: Record<string, string> = {
        starting: "bg-blue-500/20 text-blue-400 border-blue-500/30",
        on_track: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
        delayed: "bg-amber-500/20 text-amber-400 border-amber-500/30",
        achieved: "bg-purple-500/20 text-purple-400 border-purple-500/30",
    };
    return colors[status] || "bg-slate-500/20 text-slate-400 border-slate-500/30";
};

