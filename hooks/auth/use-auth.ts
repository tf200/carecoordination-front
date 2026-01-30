import api from "@/common/api/axios";
import useSWR from "swr";
import ApiRoutes from "@/common/api/routes";
import { useSnackbar } from "notistack";
import useProgressBar from "@/common/hooks/use-progress-bar";
import { LoginInput, LoginResponse } from "@/types/auth";
import { useApi } from "@/common/hooks/use-api";
import { ApiOptions } from "@/common/types/api";
import { Employee } from "@/types/employee";

export function useAuth({ autoFetch = true }: { autoFetch?: boolean }) {
	const accessToken =
		typeof window !== "undefined" ? localStorage.getItem("accessToken") : null;

	const shouldFetch = autoFetch && !!accessToken;
	const {
		data: user,
		error,
		mutate,
		isLoading,
	} = useSWR<Employee | null>(
		shouldFetch ? ApiRoutes.Employee.Profile : null, // Endpoint to fetch Employee details
		async (url) => {
			if (!url) {
				return null;
			}
			const response = await api.get(url);
			if (!response.data.data) {
				return null;
			}
			return response.data.data; // Assuming API returns data inside a "data" field
		},
		{ shouldRetryOnError: false }
	);
	const { enqueueSnackbar } = useSnackbar();
	const { start: startProgress, stop: stopProgress } = useProgressBar();

	// const isLoading = !user && !error;

	const login = async (credentials: LoginInput, options?: ApiOptions) => {
		const { displayProgress = false, displaySuccess = false } = options || {};
		try {
			// Display progress bar
			if (displayProgress) startProgress();
			const { message, success, data, error } = await useApi<LoginResponse>(
				ApiRoutes.Auth.Login,
				"POST",
				{},
				credentials
			);
			if (!data)
				throw new Error(error || message || "An unknown error occurred");

			if (data.mfaRequired) {
				return data; // Return early if MFA is required, let UI handle it
			}

			const { accessToken, refreshToken } = data;

			// Save token
			localStorage.setItem("accessToken", accessToken);
			localStorage.setItem("refreshToken", refreshToken);

			// Update user data in SWR cache
			mutate();
			// Display success message
			if (displaySuccess && success) {
				enqueueSnackbar("Login successful!", { variant: "success" });
			}
			return data;
		} catch (err: any) {
			enqueueSnackbar(err?.response?.data?.message || "Login failed", {
				variant: "error",
			});
			throw err;
		} finally {
			if (displayProgress) stopProgress();
		}
	};

	const logout = async (options?: ApiOptions) => {
		const { displayProgress = false, displaySuccess = false } = options || {};

		try {
			// Display progress bar
			if (displayProgress) startProgress();
			const { message, success, error } = await useApi<LoginResponse>(
				ApiRoutes.Auth.Logout,
				"POST",
				{},
				{ refreshToken: localStorage.getItem("refreshToken") }
			);
			if (!success)
				throw new Error(error || message || "An unknown error occurred");
			// Remove token
			localStorage.removeItem("accessToken");
			localStorage.removeItem("refreshToken");

			// Update SWR cache
			mutate(null);
			// Display success message
			if (displaySuccess) {
				enqueueSnackbar("Logout successful!", { variant: "success" });
			}
		} catch (err: any) {
			enqueueSnackbar(err?.response?.data?.message || "Logout failed", {
				variant: "error",
			});
			throw err;
		} finally {
			if (displayProgress) stopProgress();
		}
	};

	// changePassword
	const changePassword = async (
		oldPassword: string,
		newPassword: string,
		confirmPassword: string,
		options?: ApiOptions
	) => {
		const { displayProgress = false, displaySuccess = false } = options || {};
		try {
			// Display progress bar
			if (displayProgress) startProgress();
			if (!user) {
				throw new Error("User not authenticated");
			}
			if (oldPassword === newPassword) {
				throw new Error("New password must be different from old password");
			}
			if (confirmPassword !== newPassword) {
				throw new Error("New password and confirmation do not match");
			}

			const { message, success, error } = await useApi(
				ApiRoutes.Auth.ChangePassword,
				"POST",
				{},
				{ old_password: oldPassword, new_password: newPassword }
			);
			if (!success)
				throw new Error(error || message || "An unknown error occurred");

			// Display success message
			if (displaySuccess) {
				enqueueSnackbar("Password changed successfully!", {
					variant: "success",
				});
			}
		} catch (err: any) {
			enqueueSnackbar(
				err?.response?.data?.message || "Change password failed",
				{ variant: "error" }
			);
			throw err;
		} finally {
			if (displayProgress) stopProgress();
		}
	};

	const setupMFA = async (options?: ApiOptions) => {
		const { displayProgress = false, displaySuccess = false } = options || {};
		try {
			if (displayProgress) startProgress();

			const { message, success, error, data } = await useApi<{
				otpAuthUrl: string;
				secret: string;
			}>(ApiRoutes.Auth.MFA.Setup, "POST", {}, {});

			if (!success || !data)
				throw new Error(error || message || "An unknown error occurred");

			if (displaySuccess) {
				enqueueSnackbar("MFA setup initiated!", { variant: "success" });
			}
			return data;
		} catch (err: any) {
			enqueueSnackbar(err?.response?.data?.message || "MFA setup failed", {
				variant: "error",
			});
			throw err;
		} finally {
			if (displayProgress) stopProgress();
		}
	};

	const enableMFA = async (code: string, options?: ApiOptions) => {
		const { displayProgress = false, displaySuccess = false } = options || {};
		try {
			if (displayProgress) startProgress();

			const { message, success, error, data } = await useApi<{
				backupCodes: string[];
			}>(ApiRoutes.Auth.MFA.Enable, "POST", {}, { code });

			if (!success) {
				throw new Error(error || message || "An unknown error occurred");
			}

			if (displaySuccess) {
				enqueueSnackbar("MFA enabled successfully!", { variant: "success" });
			}
			mutate(); // Refresh user profile to reflect MFA status
			return data;
		} catch (err: any) {
			enqueueSnackbar(err?.response?.data?.message || "MFA enable failed", {
				variant: "error",
			});
			throw err;
		} finally {
			if (displayProgress) stopProgress();
		}
	};

	const disableMFA = async (password: string, options?: ApiOptions) => {
		const { displayProgress = false, displaySuccess = false } = options || {};
		try {
			if (displayProgress) startProgress();

			const { message, success, error } = await useApi(
				ApiRoutes.Auth.MFA.Disable,
				"POST",
				{},
				{ password }
			);

			if (!success) {
				throw new Error(error || message || "An unknown error occurred");
			}

			if (displaySuccess) {
				enqueueSnackbar("MFA disabled successfully!", { variant: "success" });
			}
			mutate(); // Refresh user profile
		} catch (err: any) {
			enqueueSnackbar(err?.response?.data?.message || "MFA disable failed", {
				variant: "error",
			});
			throw err;
		} finally {
			if (displayProgress) stopProgress();
		}
	};

	const Verify2FA = async (
		temp_token: string,
		validation_code: string,
		options?: ApiOptions
	) => {
		const { displayProgress = false, displaySuccess = false } = options || {};
		try {
			// Display progress bar
			if (displayProgress) startProgress();

			const { message, success, error, data } = await useApi<{
				accessToken: string;
				refreshToken: string;
			}>(ApiRoutes.Auth.MFA.Verify, "POST", {}, { code: validation_code, preAuthToken: temp_token });
			if (!success || !data) {
				throw new Error(error || message || "An unknown error occurred");
			}
			localStorage.setItem("accessToken", data.accessToken);
			localStorage.setItem("refreshToken", data.refreshToken);

			// Display success message
			if (displaySuccess) {
				enqueueSnackbar("2FA verified successfully!", { variant: "success" });
			}
			mutate();
			return data;
		} catch (err: any) {
			enqueueSnackbar(
				err?.response?.data?.message || "2FA verification failed",
				{ variant: "error" }
			);
			throw err;
		} finally {
			if (displayProgress) stopProgress();
		}
	};

	return {
		user,
		isLoading,
		isAuthenticated: !!user,
		login,
		logout,
		error,
		changePassword,
		setupMFA,
		enableMFA,
		disableMFA,
		Verify2FA,
	};
}
