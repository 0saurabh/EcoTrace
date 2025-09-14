export type UserRole = 'citizen' | 'recycler' | 'admin';

export interface User {
  id: string;
  email: string;
  password: string;
  role: UserRole;
  name?: string;
  createdAt: string;
}

export interface Session {
  userId: string;
  role: UserRole;
  email: string;
  rememberMe: boolean;
}

export type ItemStatus = 'registered' | 'received' | 'processing' | 'recycled';

export interface EWasteItem {
  id: string;
  ownerId: string;
  ownerEmail: string;
  deviceType: string;
  deviceName: string;
  condition: string;
  location: string;
  photo?: string;
  status: ItemStatus;
  qrCode: string;
  createdAt: string;
  updatedAt: string;
  statusHistory: StatusUpdate[];
  recyclingReport?: RecyclingReport;
  points?: number;
}

export interface StatusUpdate {
  status: ItemStatus;
  timestamp: string;
  updatedBy: string;
  notes?: string;
}

export interface RecyclingReport {
  notes: string;
  weight: number;
  materialsRecovered: string[];
  completedAt: string;
  completedBy: string;
}

export interface Statistics {
  totalItems: number;
  itemsByStatus: Record<ItemStatus, number>;
  itemsByCategory: Record<string, number>;
  totalWeight: number;
  dailyStats: DailyStat[];
}

export interface DailyStat {
  date: string;
  itemsRecycled: number;
  weight: number;
}