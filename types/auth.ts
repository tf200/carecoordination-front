export type LoginInput = {
    email: string;
    password: string;
};
export type LoginResponse = {
    accessToken: string;
    refreshToken: string;
    mfaRequired?: boolean;
    preAuthToken?: string;
};
export type RefreshResponse = {
    accessToken: string;
    refreshToken: string;
};