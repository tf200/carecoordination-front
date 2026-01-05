import {
    GoalProgressItemDTO as GlobalGoalProgressItemDTO,
    LastEvaluationDTO as GlobalLastEvaluationDTO,
    GoalProgressDTO as GlobalGoalProgressDTO,
    GoalProgressStatus,
    GoalProgressStatusLabels,
    GoalProgressStatusColors
} from "../types";

// Re-export types
export type GoalStatus = GoalProgressStatus;
export type LastEvaluationDTO = GlobalLastEvaluationDTO;
export type GoalProgressDTO = GlobalGoalProgressDTO; // For submission

export { GoalProgressStatusLabels, GoalProgressStatusColors };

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
// Helper function to get status label
export const getStatusLabel = (status: GoalStatus | string): string => {
    return GoalProgressStatusLabels[status as GoalProgressStatus] || status;
};

// Helper function to get status color
// Helper function to get status color
export const getStatusColor = (status: GoalStatus | string): string => {
    const config = GoalProgressStatusColors[status as GoalProgressStatus];
    if (config) {
        return `${config.bgColor} ${config.color} ${config.borderColor}`;
    }
    return "bg-slate-500/20 text-slate-400 border-slate-500/30";
};

