export interface MissingPerson {
  id: string;
  systemId: string;
  name: string;
  gender: "male" | "female";
  age: number;
  idCard: string;
  image?: string;
  photos?: string[];
  missingDate: string;
  missingLocation: string;
  province: string;
  city: string;
  district?: string;
  phone: string;
  qq?: string;
  wechat?: string;
  homeAddress: string;
  missingReason: string;
  height?: string;
  weight?: string;
  characteristics?: string;
  clothing?: string;
  description?: string;
  status: "pending" | "approved" | "rejected";
  concernCount?: number;
  shareCount?: number;
  missingYear?: number;
  createdAt: string;
}

export interface User {
  id: string;
  username: string;
  email: string;
  password?: string;
  role: "super_admin" | "admin" | "local_admin" | "user";
  status?: "active" | "banned";
  region?: string;
  createdAt: string;
}

export interface DanmakuMsg {
  id: number;
  text: string;
  color: string;
  speed: number;
  top: number;
  fontSize: number;
}

export interface VisitStats {
  total: number;
  loggedIn: number;
  browsers: Record<string, number>;
  devices: Record<string, number>;
  provinces: Record<string, number>;
  deviceModels?: Record<string, number>;
  locations?: Record<string, number>;
}

export interface RecentStats {
  date: string;
  total: number;
  loggedIn: number;
}

export interface Clue {
  id: string;
  personId: string;
  content: string;
  date: string;
  location: string;
  image?: string;
  createdAt: string;
  userId: string;
  userName: string;
}
