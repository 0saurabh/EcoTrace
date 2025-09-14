import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User, Session, EWasteItem, ItemStatus, StatusUpdate, RecyclingReport } from '@/types';

interface Store {
  // Users
  users: User[];
  session: Session | null;
  
  // Items
  items: EWasteItem[];
  
  // Actions - Auth
  register: (email: string, password: string, role: string, name?: string) => boolean;
  login: (email: string, password: string, rememberMe: boolean) => boolean;
  logout: () => void;
  
  // Actions - Items
  addItem: (item: Omit<EWasteItem, 'id' | 'createdAt' | 'updatedAt' | 'statusHistory'>) => void;
  updateItemStatus: (itemId: string, status: ItemStatus, notes?: string) => void;
  addRecyclingReport: (itemId: string, report: RecyclingReport) => void;
  getItemById: (itemId: string) => EWasteItem | undefined;
  getUserItems: (userId: string) => EWasteItem[];
  
  // Statistics
  getStatistics: () => {
    totalItems: number;
    itemsByStatus: Record<ItemStatus, number>;
    itemsByCategory: Record<string, number>;
    totalWeight: number;
  };
}

// Initialize with demo accounts
const demoUsers: User[] = [
  {
    id: 'demo-citizen',
    email: 'citizen@demo.com',
    password: 'citizen123',
    role: 'citizen',
    name: 'Demo Citizen',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'demo-recycler',
    email: 'recycler@demo.com',
    password: 'recycler123',
    role: 'recycler',
    name: 'Demo Recycler',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'demo-admin',
    email: 'admin@demo.com',
    password: 'admin123',
    role: 'admin',
    name: 'Demo Admin',
    createdAt: new Date().toISOString(),
  },
];

// Initialize with demo items
const demoItems: EWasteItem[] = [
  {
    id: 'demo-item-1',
    ownerId: 'demo-citizen',
    ownerEmail: 'citizen@demo.com',
    deviceType: 'laptop',
    deviceName: 'Dell Laptop',
    condition: 'working',
    location: 'New York, NY',
    status: 'recycled',
    qrCode: 'DEMO-QR-001',
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    statusHistory: [
      { status: 'registered', timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(), updatedBy: 'citizen@demo.com' },
      { status: 'received', timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), updatedBy: 'recycler@demo.com' },
      { status: 'processing', timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), updatedBy: 'recycler@demo.com' },
      { status: 'recycled', timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), updatedBy: 'recycler@demo.com' },
    ],
    recyclingReport: {
      notes: 'Successfully recycled. All components recovered.',
      weight: 2.5,
      materialsRecovered: ['Aluminum', 'Copper', 'Plastic', 'Gold'],
      completedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      completedBy: 'recycler@demo.com',
    },
    points: 50,
  },
  {
    id: 'demo-item-2',
    ownerId: 'demo-citizen',
    ownerEmail: 'citizen@demo.com',
    deviceType: 'phone',
    deviceName: 'iPhone 12',
    condition: 'broken',
    location: 'Los Angeles, CA',
    status: 'processing',
    qrCode: 'DEMO-QR-002',
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    statusHistory: [
      { status: 'registered', timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), updatedBy: 'citizen@demo.com' },
      { status: 'received', timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), updatedBy: 'recycler@demo.com' },
      { status: 'processing', timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), updatedBy: 'recycler@demo.com' },
    ],
    points: 0,
  },
];

export const useStore = create<Store>()(
  persist(
    (set, get) => ({
      users: demoUsers,
      session: null,
      items: demoItems,

      register: (email, password, role, name) => {
        const { users } = get();
        if (users.find(u => u.email === email)) {
          return false;
        }
        
        const newUser: User = {
          id: `user-${Date.now()}`,
          email,
          password,
          role: role as User['role'],
          name,
          createdAt: new Date().toISOString(),
        };
        
        set({ users: [...users, newUser] });
        return true;
      },

      login: (email, password, rememberMe) => {
        const { users } = get();
        const user = users.find(u => u.email === email && u.password === password);
        
        if (user) {
          const session: Session = {
            userId: user.id,
            email: user.email,
            role: user.role,
            rememberMe,
          };
          set({ session });
          return true;
        }
        return false;
      },

      logout: () => {
        set({ session: null });
      },

      addItem: (item) => {
        const { items, session } = get();
        const newItem: EWasteItem = {
          ...item,
          id: `item-${Date.now()}`,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          statusHistory: [
            {
              status: 'registered',
              timestamp: new Date().toISOString(),
              updatedBy: session?.email || 'unknown',
            },
          ],
          points: 0,
        };
        set({ items: [...items, newItem] });
      },

      updateItemStatus: (itemId, status, notes) => {
        const { items, session } = get();
        const updatedItems = items.map(item => {
          if (item.id === itemId) {
            const update: StatusUpdate = {
              status,
              timestamp: new Date().toISOString(),
              updatedBy: session?.email || 'unknown',
              notes,
            };
            
            const points = status === 'recycled' ? 
              (item.deviceType === 'laptop' ? 50 : 
               item.deviceType === 'phone' ? 30 : 
               item.deviceType === 'tablet' ? 40 : 20) : item.points;
            
            return {
              ...item,
              status,
              updatedAt: new Date().toISOString(),
              statusHistory: [...item.statusHistory, update],
              points,
            };
          }
          return item;
        });
        set({ items: updatedItems });
      },

      addRecyclingReport: (itemId, report) => {
        const { items } = get();
        const updatedItems = items.map(item => {
          if (item.id === itemId) {
            return {
              ...item,
              recyclingReport: report,
              updatedAt: new Date().toISOString(),
            };
          }
          return item;
        });
        set({ items: updatedItems });
      },

      getItemById: (itemId) => {
        const { items } = get();
        return items.find(item => item.id === itemId);
      },

      getUserItems: (userId) => {
        const { items } = get();
        return items.filter(item => item.ownerId === userId);
      },

      getStatistics: () => {
        const { items } = get();
        
        const itemsByStatus: Record<ItemStatus, number> = {
          registered: 0,
          received: 0,
          processing: 0,
          recycled: 0,
        };
        
        const itemsByCategory: Record<string, number> = {};
        let totalWeight = 0;
        
        items.forEach(item => {
          itemsByStatus[item.status]++;
          
          if (!itemsByCategory[item.deviceType]) {
            itemsByCategory[item.deviceType] = 0;
          }
          itemsByCategory[item.deviceType]++;
          
          if (item.recyclingReport?.weight) {
            totalWeight += item.recyclingReport.weight;
          }
        });
        
        return {
          totalItems: items.length,
          itemsByStatus,
          itemsByCategory,
          totalWeight,
        };
      },
    }),
    {
      name: 'ewaste-storage',
    }
  )
);