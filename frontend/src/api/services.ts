import { apiRequest } from "./client";
import type { AuthResponse, DashboardStats, Project, Task, TokenResponse, User } from "../types/models";

export interface ProjectListResponse {
  items: Project[];
  total: number;
}

export interface TaskListResponse {
  items: Task[];
  total: number;
}

export const authApi = {
  register: (email: string, fullName: string, password: string) =>
    apiRequest<AuthResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, full_name: fullName, password })
    }, false),
  login: (email: string, password: string) =>
    apiRequest<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password })
    }, false),
  refresh: (refreshToken: string) =>
    apiRequest<TokenResponse>("/auth/refresh", {
      method: "POST",
      body: JSON.stringify({ refresh_token: refreshToken })
    }, false),
  me: () => apiRequest<User>("/auth/me")
};

export const dashboardApi = {
  stats: () => apiRequest<DashboardStats>("/dashboard/stats")
};

export const projectApi = {
  list: (query?: string) => {
    const suffix = query ? `?query=${encodeURIComponent(query)}` : "";
    return apiRequest<ProjectListResponse>(`/projects${suffix}`);
  },
  get: (projectId: number) => apiRequest<Project>(`/projects/${projectId}`),
  create: (payload: { name: string; description?: string; status: string }) =>
    apiRequest<Project>("/projects", {
      method: "POST",
      body: JSON.stringify(payload)
    }),
  update: (projectId: number, payload: { name?: string; description?: string; status?: string }) =>
    apiRequest<Project>(`/projects/${projectId}`, {
      method: "PUT",
      body: JSON.stringify(payload)
    }),
  archive: (projectId: number) =>
    apiRequest<Project>(`/projects/${projectId}/archive`, {
      method: "PATCH"
    }),
  remove: (projectId: number) =>
    apiRequest<{ message: string }>(`/projects/${projectId}`, {
      method: "DELETE"
    })
};

export const taskApi = {
  list: (projectId: number, filters?: { query?: string; status?: string; priority?: string }) => {
    const searchParams = new URLSearchParams();
    if (filters?.query) searchParams.set("query", filters.query);
    if (filters?.status) searchParams.set("status", filters.status);
    if (filters?.priority) searchParams.set("priority", filters.priority);
    const suffix = searchParams.toString() ? `?${searchParams.toString()}` : "";
    return apiRequest<TaskListResponse>(`/projects/${projectId}/tasks${suffix}`);
  },
  get: (projectId: number, taskId: number) => apiRequest<Task>(`/projects/${projectId}/tasks/${taskId}`),
  create: (
    projectId: number,
    payload: {
      title: string;
      description?: string;
      status: string;
      priority: string;
      due_date?: string | null;
      notes?: string;
    }
  ) =>
    apiRequest<Task>(`/projects/${projectId}/tasks`, {
      method: "POST",
      body: JSON.stringify(payload)
    }),
  update: (projectId: number, taskId: number, payload: Record<string, unknown>) =>
    apiRequest<Task>(`/projects/${projectId}/tasks/${taskId}`, {
      method: "PUT",
      body: JSON.stringify(payload)
    }),
  complete: (projectId: number, taskId: number) =>
    apiRequest<Task>(`/projects/${projectId}/tasks/${taskId}/complete`, {
      method: "PATCH"
    }),
  reopen: (projectId: number, taskId: number) =>
    apiRequest<Task>(`/projects/${projectId}/tasks/${taskId}/reopen`, {
      method: "PATCH"
    }),
  remove: (projectId: number, taskId: number) =>
    apiRequest<{ message: string }>(`/projects/${projectId}/tasks/${taskId}`, {
      method: "DELETE"
    }),
  uploadAttachment: async (projectId: number, taskId: number, file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    return apiRequest<Task>(`/projects/${projectId}/tasks/${taskId}/attachments`, {
      method: "POST",
      body: formData
    });
  }
};
