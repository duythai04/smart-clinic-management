import axios from "axios";
import { api, authApi, refreshSession, clearSession } from "./api";

import type { AuthResponse, AuthUser, LoginRequest } from "../types/auth";

import type { ChangePasswordRequest } from "../types/user";

export const authService = {
  async login(data: LoginRequest): Promise<AuthResponse> {
    const response = await authApi.post<AuthResponse>("/auth/login", data);

    return response.data;
  },

  async refresh(): Promise<AuthResponse> {
    return refreshSession();
  },

  async me(): Promise<AuthUser> {
    const response = await api.get<AuthUser>("/auth/me");

    return response.data;
  },

  async logout(): Promise<void> {
    await authApi.post("/auth/logout");
  },

  async changePassword(data: ChangePasswordRequest): Promise<void> {
    let session: AuthResponse;

    try {
      session = await refreshSession();
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        clearSession();
        window.dispatchEvent(new Event("auth:expired"));
      }

      throw error;
    }

    await authApi.post("/auth/change-password", data, {
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
      },
    });
  },
};
