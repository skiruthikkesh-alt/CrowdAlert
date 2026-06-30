export type UserProfile = {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar: string;
  reportsCount: number;
  safetyScore: number;
  memberSince: string;
};

export const MOCK_USER: UserProfile = {
  id: 'u1',
  name: 'Alex Johnson',
  email: 'alex.johnson@email.com',
  phone: '+1 (555) 012-3456',
  avatar: 'AJ',
  reportsCount: 12,
  safetyScore: 87,
  memberSince: 'Jan 2025',
};
