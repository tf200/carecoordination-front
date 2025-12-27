import axios from 'axios';

import { RefreshResponse } from '@/types/auth';
import ApiRoutes from './routes';
import { ApiResponse } from '@/common/types/api';

let isRefreshing = false;

function handleLogout() {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    // window.location.href = '/signin'; // Redirect to login page
}

const api = axios.create({
    baseURL: process.env.NEXT_PUBLIC_BACKEND_URL, // Adjust to your API's base URL
});

api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('accessToken');
        if (token) {
            config.headers['Authorization'] = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);


let failedQueue: { resolve: (token: string) => void; reject: (error: any) => void; }[] = [];

const processQueue = (error: any, token: string | null = null) => {
    failedQueue.forEach(prom => {
        if (error) {
            prom.reject(error);
        } else {
            prom.resolve(token!);
        }
    });

    failedQueue = [];
};

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        console.log({ error: error.response });
        if (error.response?.status === 401 && error.response?.data?.message !== "authorization header is not provided" && !originalRequest._retry) {

            if (isRefreshing) {
                return new Promise(function (resolve, reject) {
                    failedQueue.push({ resolve, reject });
                }).then(token => {
                    originalRequest.headers['Authorization'] = `Bearer ${token}`;
                    return api(originalRequest);
                }).catch(err => {
                    return Promise.reject(err);
                });
            }

            originalRequest._retry = true;
            isRefreshing = true;

            try {
                // Use a new axios instance or the base axios to avoid interceptor loops for the refresh call itself
                const refreshToken = localStorage.getItem('refreshToken');
                if (!refreshToken) throw new Error("No refresh token");

                const response = await axios.post<any>(
                    `${process.env.NEXT_PUBLIC_BACKEND_URL}${ApiRoutes.Auth.Refresh}`,
                    { refreshToken: refreshToken }
                );

                const responseData = response.data;
                const data = responseData.data || responseData;

                if (!data || !data.accessToken) {
                    throw new Error(responseData.message || "Refresh failed - no access token received");
                }

                const { accessToken, refreshToken: newRefreshToken, refresh_token: snakeCaseRefreshToken } = data;
                const validRefreshToken = newRefreshToken || snakeCaseRefreshToken;

                if (accessToken) {
                    localStorage.setItem('accessToken', accessToken);
                }

                if (validRefreshToken) {
                    localStorage.setItem('refreshToken', validRefreshToken);
                }

                api.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
                originalRequest.headers['Authorization'] = `Bearer ${accessToken}`; // Update specific request headers

                processQueue(null, accessToken);

                return api(originalRequest);
            } catch (refreshError) {
                processQueue(refreshError, null);
                console.error('Refresh token expired or invalid', refreshError);
                handleLogout();
                return Promise.reject(refreshError);
            } finally {
                isRefreshing = false;
            }
        }

        return Promise.reject(error);
    }
);

export default api;
