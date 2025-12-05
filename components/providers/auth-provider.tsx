"use client";

import {
    createContext,
    useContext,
    useEffect,
    useState,
    useCallback,
    ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import {
    AuthTokens,
    LoginRequest,
    setTokens,
    clearTokens,
    getAccessToken,
} from "@/lib/auth";

interface AuthContextType {
    isAuthenticated: boolean;
    isLoading: boolean;
    login: (email: string, password: string) => Promise<void>;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
    children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const router = useRouter();

    // Check auth status on mount
    useEffect(() => {
        const token = getAccessToken();
        setIsAuthenticated(!!token);
        setIsLoading(false);
    }, []);

    const login = useCallback(
        async (email: string, password: string) => {
            const credentials: LoginRequest = { email, password };

            const response = await api.post<AuthTokens>("/auth/login", credentials);
            const tokens = response.data;

            setTokens(tokens);
            setIsAuthenticated(true);

            // Redirect to dashboard after login
            router.push("/dashboard");
        },
        [router]
    );

    const logout = useCallback(() => {
        clearTokens();
        setIsAuthenticated(false);
        router.push("/login");
    }, [router]);

    return (
        <AuthContext.Provider
            value={{
                isAuthenticated,
                isLoading,
                login,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
}
