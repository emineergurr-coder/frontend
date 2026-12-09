import apiClient from "./client";
import type { User } from "../types/campus-event";

export interface AuthResponse {
  token: string;
  user: User;
}

export async function registerUser(name: string, email: string, password: string): Promise<User> {
  const res = await apiClient.post("/auth/register", { name, email, password });
  return res.data.user || res.data;
}

export async function loginUser(email: string, password: string): Promise<AuthResponse> {
  const res = await apiClient.post("/auth/login", { email, password });
  return res.data;
}

export async function getCurrentUser(): Promise<User> {
  const res = await apiClient.get("/auth/me");
  return res.data.user || res.data;
}