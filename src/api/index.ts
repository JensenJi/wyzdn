import type { MissingPerson, User, VisitStats } from "@/types";

const API_BASE = "/api";

function getToken(): string | null {
  try {
    const raw = localStorage.getItem("wyzdn_auth");
    if (!raw) return null;
    const data = JSON.parse(raw);
    return data.token || null;
  } catch { return null; }
}

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  const res = await fetch(`${API_BASE}${url}`, { headers, ...options });
  const data = await res.json();
  if (!data.success) throw new Error(data.message || "请求失败");
  return data;
}

// Auth helpers using localStorage
export function getCurrentUser(): User | null {
  try {
    const raw = localStorage.getItem("wyzdn_auth");
    if (!raw) return null;
    const data = JSON.parse(raw);
    return data.user || null;
  } catch { return null; }
}

export function isLoggedIn(): boolean {
  return !!getCurrentUser();
}

export function isSuperAdmin(): boolean {
  const user = getCurrentUser();
  return user?.role === "super_admin";
}

export function isAdmin(): boolean {
  const user = getCurrentUser();
  return user?.role === "super_admin" || user?.role === "admin" || user?.role === "local_admin";
}

export function logout(): void {
  localStorage.removeItem("wyzdn_auth");
}

export const ROLE_LABELS: Record<string, string> = {
  super_admin: "主管理员",
  admin: "管理员",
  local_admin: "局域管理员",
  user: "普通用户",
};

export const PROVINCES: string[] = [
  "北京", "天津", "上海", "重庆", "河北", "山西", "辽宁", "吉林", "黑龙江",
  "江苏", "浙江", "安徽", "福建", "江西", "山东", "河南", "湖北", "湖南",
  "广东", "海南", "四川", "贵州", "云南", "陕西", "甘肃", "青海", "台湾",
  "内蒙古", "广西", "西藏", "宁夏", "新疆",
];

export const api = {
  async login(email: string, password: string): Promise<{ token: string; user: User }> {
    const data = await request<{ token: string; user: User }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    // Persist to localStorage for UI state
    localStorage.setItem("wyzdn_auth", JSON.stringify({ token: data.token, user: data.user }));
    return data;
  },

  async register(email: string, password: string, username: string): Promise<{ token: string; user: User }> {
    const data = await request<{ token: string; user: User }>("/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, password, username }),
    });
    localStorage.setItem("wyzdn_auth", JSON.stringify({ token: data.token, user: data.user }));
    return data;
  },

  async getMissingPersons(): Promise<MissingPerson[]> {
    const data = await request<{ persons: MissingPerson[] }>("/missing-persons");
    return data.persons;
  },

  async getPersonDetail(id: string): Promise<MissingPerson> {
    const data = await request<{ person: MissingPerson }>(`/missing-persons/${id}`);
    return data.person;
  },

  async submitPerson(data: Partial<MissingPerson>): Promise<void> {
    await request("/missing-persons", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  async getVisitStats(): Promise<VisitStats> {
    const data = await request<{ stats: VisitStats }>("/stats");
    return data.stats;
  },

  async updatePersonStatus(id: string, status: string): Promise<void> {
    await request(`/missing-persons/${id}/status`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    });
  },

  async deletePerson(id: string): Promise<void> {
    await request(`/missing-persons/${id}`, { method: "DELETE" });
  },

  async getUsers(): Promise<User[]> {
    const data = await request<{ users: User[] }>("/admin/users");
    return data.users;
  },

  async updateUserRole(id: string, role: string): Promise<void> {
    await request(`/admin/users/${id}/role`, {
      method: "PUT",
      body: JSON.stringify({ role }),
    });
  },

  async updateUserRegion(id: string, region: string): Promise<void> {
    await request(`/admin/users/${id}/region`, {
      method: "PUT",
      body: JSON.stringify({ region }),
    });
  },

  async updateUserStatus(id: string, status: string): Promise<void> {
    await request(`/admin/users/${id}/status`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    });
  },

  async deleteUser(id: string): Promise<void> {
    await request(`/admin/users/${id}`, { method: "DELETE" });
  },

  async changePassword(oldPassword: string, newPassword: string): Promise<void> {
    await request("/auth/change-password", {
      method: "POST",
      body: JSON.stringify({ oldPassword, newPassword }),
    });
  },

  async getDanmakuMessages(): Promise<{ text: string; color: string }[]> {
    const data = await request<{ messages: { text: string; color: string }[] }>("/danmaku");
    return data.messages;
  },

  async submitDanmaku(text: string): Promise<void> {
    await request("/danmaku", {
      method: "POST",
      body: JSON.stringify({ text }),
    });
  },
};
